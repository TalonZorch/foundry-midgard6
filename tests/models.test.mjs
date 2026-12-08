import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
// Check the exported schema options and seed/default data. This is a schema
// contract harness, not a replacement for Foundry's own validation runtime.
class Field {constructor(options={}){this.options=options;}}
class StringField extends Field {}
class NumberField extends Field {}
class BooleanField extends Field {}
class SchemaField extends Field {constructor(fields){super();this.fields=fields;}}
class HTMLField extends StringField {}
class ArrayField extends Field {constructor(element,options){super(options);this.element=element;}}
globalThis.foundry={data:{fields:{StringField,HTMLField,NumberField,BooleanField,SchemaField,ArrayField}},abstract:{TypeDataModel:class{}}};
const {ItemData,CharacterData,NPCData}=await import('../scripts/models.mjs');
function validate(field,value) {
 if(value===undefined)value=field.options.initial;
 if(field instanceof SchemaField){for(const [key,child] of Object.entries(field.fields))validate(child,value?.[key]);return;}
 if(field instanceof ArrayField){for(const row of value??[])validate(field.element,row);return;}
 if(field instanceof StringField){
  assert.equal(typeof value,'string');
  if(value==='')assert.equal(field.options.blank,true,'Empty initial string must be explicitly permitted');
  if(field.options.choices)assert.ok(field.options.choices.includes(value),`Invalid choice ${value}`);
 }
 if(field instanceof NumberField){assert.equal(typeof value,'number');if(field.options.min!==undefined)assert.ok(value>=field.options.min);if(field.options.max!==undefined)assert.ok(value<=field.options.max);}
}
function validateModel(model,data={}){for(const [key,field] of Object.entries(model.defineSchema()))validate(field,data[key]);}
test('Waffen und Rüstungen haben gültige Standardwerte einschließlich leerem penaltySkill',()=>{
 validateModel(ItemData);const field=ItemData.defineSchema().penaltySkill;
 validate(field,'');validate(field,'agility');assert.throws(()=>validate(field,'unknown'));
});
test('Alle 24 Merkmals-Grundeinträge erfüllen den Schema-Vertrag',()=>{
 const seeds=JSON.parse(fs.readFileSync(new URL('../data/property-catalogs.json',import.meta.url),'utf8'));
 for(const row of [...seeds.weapon,...seeds.armor])validateModel(ItemData,row.system);
});
test('Optionale Figuren- und Nebenfigurentexte erlauben leere Standardwerte',()=>{
 validateModel(CharacterData);validateModel(NPCData);
});

test('Quellen- und Ausführungskataloge sowie leere Referenzen erfüllen das Schema',()=>{validateModel(ItemData,{catalogKind:'execution',sourceRef:{uuid:'',name:''},executionRef:{uuid:'Compendium.world.test.Item.a',name:'Geste'}});validateModel(ItemData,{catalogKind:'source'});});

test('Neue Zauberfelder und alle erweiterten Katalogseeds erfüllen das Schema',()=>{const seeds=JSON.parse(fs.readFileSync(new URL('../data/spell-catalogs.json',import.meta.url),'utf8'));for(const row of Object.values(seeds).flat())validateModel(ItemData,row.system);validateModel(ItemData,{spellLevel:3,apCostModifier:-2,origins:['Chaotisch','Verdorben'],durationRef:{uuid:'a',name:'Runde',unit:'round',plural:'Runden'}});});

test('Eisenhaut-Beispiel und Effektzeilen sind schemafähig',async()=>{const {ironSkinExample}=await import('../scripts/spell-examples.mjs');validateModel(ItemData,ironSkinExample().system);validateModel(ItemData,{spellEffects:[{kind:'advantage',target:'skill:athletics',value:1},{kind:'disadvantage',target:'resistance:reflex',value:1}]});});
test('Nebenfigur hat ein leeres Moral-Feld (S. 268)',()=>{const f=NPCData.defineSchema().morale;assert.ok(f);validate(f,undefined);assert.equal(f.options.initial,'');});
