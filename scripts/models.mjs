import {inventoryEntries} from './inventory.mjs';
import {SKILLS, RESISTANCES} from './config.mjs';
import {clampResource,carryingState} from './rules.mjs';
import {emptyRollMods} from './effect-mods.mjs';
import {textToHTML} from './html.mjs';
const {StringField, NumberField, BooleanField, SchemaField, ArrayField} = foundry.data.fields;
const number = (initial = 0, min = 0) => new NumberField({required:true, nullable:false, integer:true, initial, min});
const text = () => new StringField({required:true, nullable:false, blank:true, initial:''});
const html = () => new foundry.data.fields.HTMLField({required:true, nullable:false, blank:true, initial:''});
export const IDENTITY_KEYS = Object.freeze(['species','culture','archetype','faith','moon']);
export const STORY_KEYS = Object.freeze(['appearance','quirk','motivation','history','relationships','languages','legends','origins','notes']);
const conditions = () => new SchemaField({
  exhaustion:new StringField({required:true,initial:'auto',choices:['auto','on','off']}),
  wounds:new StringField({required:true,initial:'auto',choices:['auto','on','off']}),
  woundThreshold:number(4,1), fumbleMax:new NumberField({required:true,nullable:false,integer:true,initial:1,min:1,max:2}), allowIncapacitated:new BooleanField({initial:false})
});
const pool = initial => new SchemaField({value:number(initial), max:number(initial,1)});
export class CharacterData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      conditions:conditions(),
      // Kurzangaben als Text, Hintergrund-Texte als HTML (ProseMirror im Bereich Hintergrund).
      biography:new SchemaField({...Object.fromEntries(IDENTITY_KEYS.map(k=>[k,text()])),...Object.fromEntries(STORY_KEYS.map(k=>[k,html()]))}),
      skills:new SchemaField(Object.fromEntries(Object.keys(SKILLS).map(k=>[k,number(5)]))),
      resistances:new SchemaField(Object.fromEntries(Object.keys(RESISTANCES).map(k=>[k,number(4)]))),
      lp:pool(8), ap:pool(4), coins:number(3), coinStart:number(3), breath:new SchemaField({value:number(3), max:number(3)}),
      grade:number(1,1), experience:new SchemaField({free:number(), spent:number()}),
      legendList:new ArrayField(new SchemaField({title:text(),category:new StringField({required:true,nullable:false,blank:true,initial:'',choices:['','combat','body','mind','expression','magic']})}),{initial:[]}),
      carryingCapacity:number(8), carryingModifier:new NumberField({required:true,nullable:false,integer:true,initial:0}), money:new SchemaField({gold:number(), silver:number(), copper:number()})
    };
  }
  /** Klartext älterer Versionen (z. B. vorgefertigte Figuren) als HTML-Absätze lesen. */
  static migrateData(source) {
    for (const key of STORY_KEYS) if (typeof source.biography?.[key] === 'string') source.biography[key] = textToHTML(source.biography[key]);
    return super.migrateData(source);
  }
  /** Zähler für Active Effects (nicht gespeichert), siehe effect-mods.mjs. */
  prepareBaseData() {this.rollMods=emptyRollMods();}
  prepareDerivedData() {
    this.lp.value = clampResource(this.lp.value,this.lp.max);
    this.ap.value = clampResource(this.ap.value,this.ap.max);
    this.breath.value = clampResource(this.breath.value,this.breath.max);
    // Abgeleitet, nicht gespeichert: Tragkraft und Last nach S. 77/108. Das alte Feld carryingCapacity bleibt nur für Altdaten.
    const items=inventoryEntries(this.parent?.items);
    this.carrying=carryingState({athletics:this.skills.athletics,modifier:this.carryingModifier,items,coins:this.money.gold+this.money.silver+this.money.copper});
  }
}
export class NPCData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {conditions:conditions(), competence:new NumberField({required:true,nullable:false,integer:true,initial:1,min:1,max:10}), bonus:number(9), lp:pool(11), ap:pool(5), armor:number(), armorModifier:new NumberField({required:true,nullable:false,integer:true,initial:0}), morale:text(), noLP:new BooleanField({initial:false}), infiniteAP:new BooleanField({initial:false}), notes:html()};
  }
  static migrateData(source) {
    if (typeof source.notes === 'string') source.notes = textToHTML(source.notes);
    return super.migrateData(source);
  }
  /** Zähler für Active Effects (nicht gespeichert), siehe effect-mods.mjs. */
  prepareBaseData() {this.rollMods=emptyRollMods();}
  prepareDerivedData() {
    this.lp.value = clampResource(this.lp.value,this.lp.max);
    this.ap.value = clampResource(this.ap.value,this.ap.max);
  }
}
export class ItemData extends foundry.abstract.TypeDataModel {
  /** Klartext-Beschreibungen älterer Versionen als HTML-Absätze lesen. */
  static migrateData(source) {
    if (typeof source.description === 'string') source.description = textToHTML(source.description);
    return super.migrateData(source);
  }
  static defineSchema() {
    return {description:html(), quantity:number(1), weight:number(), availability:text(), cost:text(), equipped:new BooleanField({initial:false}),
      inBackpack:new BooleanField({initial:false}), tiny:new BooleanField({initial:false}), backpack:new BooleanField({initial:false}),
      equipmentCategory:new StringField({required:true,nullable:false,initial:'general',choices:['general','clothing','keepsake']}), specializationId:text(),
      skill:new StringField({required:true, initial:'melee', choices:Object.keys(SKILLS)}),
      catalogMigrated:new BooleanField({initial:false}),
      destinyCategory:new StringField({required:true,nullable:false,blank:true,initial:'',choices:['','combat','body','mind','expression','magic']}), destinyRoll:new NumberField({required:true,nullable:false,integer:true,initial:0,min:0,max:20}), destinyUsed:new BooleanField({initial:false}),
      injury:new BooleanField({initial:false}), injuryEffects:new ArrayField(new StringField({required:true,blank:false}),{initial:[]}), injuryNote:text(), healDays:number(), healRemaining:number(), healPendingId:text(),
      propertyRefs:new ArrayField(new SchemaField({uuid:text(),name:text(),weaponEffect:new StringField({required:true,nullable:false,blank:true,initial:'',choices:['','penetration','damage','heavy']}),penaltySkill:new StringField({required:true,nullable:false,blank:true,initial:'',choices:['','agility','stealth','perception','spellcasting']}),hasValue:new BooleanField({initial:false}),value:number(1)}),{initial:[]}),
      propertyTarget:new StringField({required:true,initial:'weapon',choices:['weapon','armor','both']}),
      propertyHasValue:new BooleanField({initial:false}), propertyValueLabel:text(),
      penaltySkill:new StringField({required:true,nullable:false,blank:true,initial:'',choices:['','agility','stealth','perception','spellcasting']}),
      weaponEffect:new StringField({required:true,nullable:false,blank:true,initial:'',choices:['','penetration','damage','heavy']}),
      armorSpellAP:number(),
      damage:new StringField({required:true, initial:'1d6'}), protection:number(), penalties:text(), traits:text(),
      level:new NumberField({required:true, integer:true, initial:1, min:1, max:3}),
      spellEffectKey:text(),spellEffects:new ArrayField(new SchemaField({kind:new StringField({required:true,initial:'protection',choices:['protection','advantage','disadvantage']}),target:text(),value:number(1)}),{initial:[]}),
      spellLevel:new NumberField({required:true,nullable:false,integer:true,initial:0,min:0,max:3}), origin:text(), origins:new ArrayField(new StringField({required:true,choices:['Chaotisch','Elementar','Harmonisch','Palganisch','Spirituell','Verdorben']}),{initial:[]}), originsConfigured:new BooleanField({initial:false}),
      apCostModifier:new NumberField({required:true,nullable:false,integer:true,initial:0}), apCost:number(1), range:text(), duration:text(), page:text(),
      spellMode:new StringField({required:true,nullable:false,initial:'normal',choices:['normal','influence','attack']}),
      spellSkill:new StringField({required:true,nullable:false,initial:'spellcasting',choices:['spellcasting','thaumaturgy']}),
      spellResistance:new StringField({required:true,nullable:false,initial:'will',choices:['will','toughness']}),
      castingTime:text(), spellTarget:text(), spellDamage:text(), durationRounds:number(),
      requiresConcentration:new BooleanField({initial:false}),
      catalogKind:new StringField({required:true,nullable:false,initial:'source',choices:['source','execution','target','range','duration','casting']}),
      sourceRef:new SchemaField({uuid:text(),name:text()}),
      executionRef:new SchemaField({uuid:text(),name:text()}),
      castingRef:new SchemaField({uuid:text(),name:text()}),
      targetRef:new SchemaField({uuid:text(),name:text()}),rangeRef:new SchemaField({uuid:text(),name:text()}),
      durationValue:number(),durationRef:new SchemaField({uuid:text(),name:text(),unit:text(),plural:text()}),
      catalogUnit:new StringField({required:true,initial:'manual',choices:['manual','instant','round','turn','minute','hour','day','week','month','year','night']}),catalogPlural:text()};
  }
}
