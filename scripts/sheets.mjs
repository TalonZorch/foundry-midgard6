import {EQUIPMENT_CATEGORIES,physicalItem,inventoryLoad,inventoryEntries} from './inventory.mjs';
import {takeRest} from './rest.mjs';
import {initializeExampleSpells} from './spell-examples.mjs';
import {EFFECT_KINDS,EFFECT_TARGETS,normalizeSpellEffects,grantedContext} from './granted-rules.mjs';
import {removeGrantedEffect} from './granted.mjs';
import {availableOrigins,spellOriginLabel,textReferenceChoices,durationFields,formatDuration,CATALOG_LABELS,DURATION_UNITS} from './spell-fields.mjs';
import {ongoingContext,beginConcentration,endOngoing,adjustOngoing,requestConcentrationCheck,rollConcentration,finishConcentration} from './ongoing.mjs';
import {originOptions,loadReferenceOptions,referenceChoices,referenceFromForm,initializeReferenceCatalogs} from './references.mjs';
import {SPELL_MODES,SPELL_RESISTANCES} from './spell-rules.mjs';
import {conditionState} from './conditions.mjs';
import {startWeaponAttack} from './combat.mjs';
import {startExtended} from './extended.mjs';
import {startContest} from './contest.mjs';
import {destinyContext,drawGift,useGift,swapGift,newGrade} from './destiny.mjs';
import {normalizeLegends} from './destiny-rules.mjs';
import {spellAPCost,armorProtection} from './armor.mjs';
import {SKILLS, SKILL_GROUPS, RESISTANCES, ITEM_TYPES, ICONS} from './config.mjs';
import {themeChoices,setTheme} from './theme.mjs';
import {actorAcceptsItem,postFeature} from './features.mjs';
import {injuryContext,createInjury,startHealing,finishHealing,missedDay,magicHealing,toggleFallInjury} from './injuries.mjs';
import {injuriesEnabled,normalizeInjuryEffects} from './injury-rules.mjs';
const themeContext=()=>themeChoices().map(t=>({...t,icon:ICONS[{light:'sun',night:'moon',auto:'auto'}[t.key]]}));
/** HTML-Feld für die Anzeige anreichern (Links, Würfe, Geheimnisse nur für Besitzer). */
const enrichField=(doc,value)=>foundry.applications.ux.TextEditor.implementation.enrichHTML(value??'',{secrets:doc.isOwner,rollData:doc.getRollData?.()??{},relativeTo:doc});
const STORY_LABELS=Object.freeze({appearance:'Erscheinung',quirk:'Marotte',motivation:'Motivation',history:'Geschichte',relationships:'Beziehungen',languages:'Sprachen',legends:'Legenden – Erzählung',origins:'Magische Ursprünge',notes:'Notizen'});
const pct=(value,max)=>Math.max(0,Math.min(100,Math.round(100*integer(value)/Math.max(1,integer(max)))));
import {rollCheck, rollItem, escape} from './rolls.mjs';
import {clampResource, damageResources, integer, npcBaseline, limitResources, followCompetence, resourceRules} from './rules.mjs';
import {loadPropertyOptions, proposeLegacy, selectionFromForm, initializePropertyCatalogs} from './properties.mjs';
const {HandlebarsApplicationMixin, DialogV2} = foundry.applications.api;
// Sort display copies; never change Foundry's stored item order or skill groups.
const itemNameOrder=new Intl.Collator('de',{sensitivity:'base',numeric:true});
export class M6ActorSheet extends HandlebarsApplicationMixin(foundry.applications.sheets.ActorSheetV2) {
  section = 'values';
  static DEFAULT_OPTIONS = {
    classes:['m6-sheet','m6-actor-sheet'], tag:'form', position:{width:1040,height:900},
    window:{resizable:true}, dragDrop:[{dragSelector:'.m6-item, .m6-feature',dropSelector:'.m6-root'}], form:{submitOnChange:true,closeOnSubmit:false},
    actions:{navigate:M6ActorSheet.navigate, operate:M6ActorSheet.operate, theme:M6ActorSheet.theme}
  };
  static PARTS = {main:{template:'systems/midgard6/templates/actor.hbs',scrollable:['.m6-body']}};
  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const s = this.actor.system;
    const items=Array.from(this.actor.items).sort((a,b)=>itemNameOrder.compare(a.name??'',b.name??''));
    const state=conditionState(this.actor);
    Object.assign(ctx,{
      rootId:this.id??`m6-${this.actor.id}`,actor:this.actor, system:s, isCharacter:this.actor.type === 'character',
      sections:{values:this.section === 'values',items:this.section === 'items',story:this.section === 'story',legends:this.section === 'legends'},
      navigation:[['values','Spielwerte'],['items','Besitz & Fähigkeiten'],['story','Hintergrund'],...(this.actor.type==='character'?[['legends','Legenden']]:[])].map(([id,label])=>({id,label,active:this.section===id})),
      skillGroups:SKILL_GROUPS.map(group=>({id:group.id,label:group.label,icon:`systems/midgard6/assets/icons/${group.id}.svg`,skills:group.skills.map(key=>({key,label:SKILLS[key],value:s.skills?.[key],specializations:items.filter(i=>i.type==='specialization'&&i.system.skill===key).map(i=>({id:i.id,name:i.name,bonus:integer(i.system.level)+1}))}))})),
      resistances:Object.entries(RESISTANCES).map(([key,label])=>({key,label,value:s.resistances?.[key],icon:ICONS[key]})),
      ...injuryContext(this.actor),
      ...(this.actor.type==='character'?destinyContext(this.actor):{}),
      themes:themeContext(), portraitIcon:ICONS.portrait, armorIcon:ICONS.armor,
      coinPips:Array.from({length:Math.min(10,Math.max(0,integer(s.coins)))},(_,i)=>i), coinOverflow:integer(s.coins)>10,
      competencePips:this.actor.type==='npc'?Array.from({length:10},(_,i)=>({filled:i<integer(s.competence,1)})):[],
      npcHalf:this.actor.type==='npc'?Math.floor(integer(s.bonus)/2):0,
      ...state,...ongoingContext(this.actor),...grantedContext(this.actor),
      armorProtection:armorProtection(this.actor), npcBaseline:this.actor.type==='npc'?npcBaseline(s.competence):null,
      frontTraits:[['boon','Gunst'],['flaw','Makel']].map(([type,label])=>({type,label,equipment:['weapon','armor','equipment'].includes(type),items:items.filter(i=>i.type===type).map(i=>({id:i.id,name:i.name,injury:type==='flaw'&&!!i.system.injury&&injuriesEnabled(),flawCoin:type==='flaw',flawUsed:type==='flaw'&&this.actor.flags?.midgard6?.flawCoins?.[i.id]===integer(this.actor.flags?.midgard6?.sessionSerial)}))})),
      wornArmor:items.filter(i=>i.type==='armor'&&i.system.equipped&&i.system.quantity!==0).map(i=>({id:i.id,name:i.name,protection:i.system.protection})),
      readyWeapons:items.filter(i=>i.type==='weapon'&&i.system.equipped&&i.system.quantity!==0).map(i=>({id:i.id,name:i.name,summary:itemSummary(i,this.actor)})),
      npcFeatures:this.actor.type==='npc'?await Promise.all(items.filter(i=>i.type==='feature').map(async i=>({id:i.id,name:i.name,descriptionHTML:await enrichField(i,i.system.description)}))):[],
      npcAttacks:items.filter(i=>i.type==='weapon'&&i.system.quantity!==0).map(i=>({id:i.id,name:i.name,summary:itemSummary(i,this.actor)})),
      conditionModes:['exhaustion','wounds'].map(key=>({key,label:key==='exhaustion'?'Erschöpfung':'Verwundung',options:[['auto','Aus LP/AP ableiten'],['on','Zusätzlich aktiv'],['off','Wirkung aussetzen (Regelausnahme)']].map(([value,label])=>({value,label,selected:value===(s.conditions?.[key]??'auto')}))})),
      conditionThreshold:s.conditions?.woundThreshold??4, fumbleMax:s.conditions?.fumbleMax??1, allowIncapacitated:!!s.conditions?.allowIncapacitated,
      resources:[{key:'lp',label:'Lebenspunkte',shortLabel:'LP',...s.lp,icon:ICONS.lp,pct:pct(s.lp.value,s.lp.max),...(resourceRules(s).noLP?{special:'—',specialTitle:'Keine LP (Geisterwesen, S. 270)'}:{})},{key:'ap',label:'Ausdauerpunkte',shortLabel:'AP',...s.ap,icon:ICONS.ap,pct:pct(s.ap.value,s.ap.max),...(resourceRules(s).infiniteAP?{special:'∞',specialTitle:'Unendliche AP (S. 270)'}:{})}],
      hiddenItems:items.filter(i=>this.actor.type==='npc'&&!actorAcceptsItem(this.actor.type,i.type)).map(i=>({id:i.id,name:i.name,typeLabel:ITEM_TYPES[i.type]??i.type})),
      biography:Object.entries({species:'Spezies',culture:'Kultur',archetype:'Abenteurertyp',faith:'Glaube',moon:'Mondgestalt'}).map(([key,label])=>({key,label,value:s.biography?.[key]})),
      storyFields:await this._enrichStory(),
      notesHTML:this.actor.type==='npc'?await enrichField(this.actor,s.notes):'',
      groups:Object.entries(ITEM_TYPES).filter(([type])=>!['property','catalog'].includes(type)&&actorAcceptsItem(this.actor.type,type)).map(([type,label])=>({type,label,equipment:['weapon','armor','equipment'].includes(type),items:items.filter(i=>i.type===type).map(i=>({id:i.id,name:i.name,summary:itemSummary(i,this.actor),physical:physicalItem(i),equipped:!!i.system.equipped,inBackpack:!!i.system.inBackpack,backpack:!!i.system.backpack,specialization:i.type==='specialization',weapon:i.type==='weapon',spell:i.type==='spell',spellCost:i.type==='spell'?spellAPCost(this.actor,i).total:0,roll:['weapon','spell'].includes(i.type)}))}))
    });
    // Kleidung und Andenken bleiben Ausrüstung; nur die Anzeige wird getrennt.
    const gearGroup=ctx.groups.find(g=>g.type==='equipment');
    if(gearGroup) {
      const at=ctx.groups.indexOf(gearGroup);
      ctx.groups.splice(at,1,...Object.entries(EQUIPMENT_CATEGORIES).map(([category,label])=>({...gearGroup,label,category,items:gearGroup.items.filter(row=>(this.actor.items.get(row.id).system.equipmentCategory??'general')===category)})));
    }
    ctx.inventory=inventoryLoad(inventoryEntries(items),(s.money?.gold??0)+(s.money?.silver??0)+(s.money?.copper??0));
    // Laufende Zauber & Konzentration: bei Nebenfiguren nur, wenn sie zaubern oder eine Wirkung läuft.
    ctx.showOngoing=this.actor.type==='character'||items.some(i=>i.type==='spell')||!!ctx.concentrating||!!ctx.ongoing?.length||!!ctx.concentrationChecks?.length;
    return ctx;
  }
  _processFormData(event,form,formData) {
    const data=super._processFormData(event,form,formData);
    if(this.actor.type==='npc'&&data.system?.competence!==undefined) {
      // S. 271–272: Bonus, LP und AP ziehen mit, solange sie noch den Baukastenwerten entsprechen.
      const follow=followCompetence(this.actor.system,data.system.competence);
      if(follow.bonus!==undefined)data.system.bonus=follow.bonus;
      for(const key of ['lp','ap'])if(follow[key])data.system[key]={...(data.system[key]??{}),...follow[key]};
    }
    if(this.actor.type==='character'&&data.system?.legendList!==undefined)data.system.legendList=normalizeLegends(data.system.legendList);
    if(this.actor.type==='character'&&data.system?.coins!==undefined&&Number(data.system.coins)!==this.actor.system.coins) {data.flags??={};data.flags.midgard6??={};data.flags.midgard6.fateActionSerial=integer(this.actor.flags?.midgard6?.fateActionSerial)+1;}
    return data;
  }
  static async theme(event,target) {await setTheme(target.dataset.theme);}
  async _enrichStory() {
    const b=this.actor.system.biography??{};
    return Promise.all(Object.entries(STORY_LABELS).map(async([key,label])=>({key,label,value:b[key]??'',enriched:await enrichField(this.actor,b[key])})));
  }
  static async navigate(event,target) {
    if (!['values','items','story','legends'].includes(target.dataset.section)) return;
    if (this.isEditable) await this.submit();
    this.section=target.dataset.section;
    this.render();
  }
  static async operate(event,target) {
    if (!this.actor.isOwner || this._m6Busy) return;
    this._m6Busy=true;
    try {
      await this.submit();
      const s=this.actor.system, op=target.dataset.op;
      const item=this.actor.items.get(target.dataset.id);
      if(op==='removeGranted')return await removeGrantedEffect(this.actor,target.dataset.id);
      if(op==='beginConcentration')return await beginConcentration(this.actor);
      if(op==='endOngoing')return await endOngoing(this.actor,target.dataset.id);
      if(op==='adjustOngoing')return await adjustOngoing(this.actor,target.dataset.id);
      if(op==='disruptConcentration')return await requestConcentrationCheck(this.actor);
      if(op==='rollConcentration')return await rollConcentration(this.actor,target.dataset.id);
      if(op==='finishConcentration'){const id=this.actor.flags?.midgard6?.concentrationChecks?.[target.dataset.id]?.messageId;const message=game.messages.get(id);if(message)return await finishConcentration(message);return ui.notifications.warn('Die Konzentrationsprobe ist nicht mehr im Chat verfügbar. Mit der SL manuell klären.');}
      if (op==='npcBaseline' && this.actor.type==='npc') {
        const b=npcBaseline(s.competence);
        if(!await DialogV2.confirm({window:{title:'Werte aus Kompetenz'},content:`<p>Bonus +${b.bonus}, LP ${b.lp}, AP ${b.ap} setzen (aktuelle LP/AP auf das neue Maximum)?</p>`,rejectClose:false}))return;
        return await this.actor.update({'system.bonus':b.bonus,'system.lp.max':b.lp,'system.lp.value':b.lp,'system.ap.max':b.ap,'system.ap.value':b.ap},{m6ResourceAutomation:true});
      }
      if (op==='extended') return await startExtended(this.actor);
      if (op==='contest') return await startContest(this.actor);
      if (op==='destinyUse' && item) return await useGift(this.actor,item);
      if (op==='destinySwap' && item) return await swapGift(this.actor,item);
      if (op==='destinyNewGrade') return await newGrade(this.actor);
      if (op==='destinyDraw') return await drawGift(this.actor,target.closest('.m6-draw')?.querySelector('select')?.value,'Von Hand gezogen');
      if (op==='createInjury') return await createInjury(this.actor);
      if (op==='injuryHeal' && item) return await (item.system.healPendingId&&game.messages.get(item.system.healPendingId)?finishHealing(this.actor,item):startHealing(this.actor,item));
      if (op==='injuryMissed' && item) return await missedDay(this.actor,item);
      if (op==='injuryMagic' && item) return await magicHealing(this.actor,item);
      if (op==='fallInjury') return await toggleFallInjury(this.actor,target.dataset.active==='true');
      if(op==='toggleEquipped'&&physicalItem(item))return await item.update({'system.equipped':!item.system.equipped,...(!item.system.equipped?{'system.inBackpack':false}:{})});
      if(op==='toggleBackpack'&&physicalItem(item)&&!item.system.backpack)return await item.update({'system.inBackpack':!item.system.inBackpack,...(!item.system.inBackpack?{'system.equipped':false}:{})});
      if(op==='specializationRoll'&&item?.type==='specialization'&&this.actor.type==='character') {
        const skill=item.system.skill;
        if(!Object.hasOwn(SKILLS,skill))return;
        return await rollCheck(this.actor,{label:SKILLS[skill],skill,value:s.skills[skill],context:{specializationId:item.id}});
      }
      if (op==='check') {
        const key=target.dataset.key;
        if (this.actor.type==='npc') return await rollCheck(this.actor,{label:'Nebenfigur',value:s.bonus,context:{npcTier:target.dataset.tier}});
        const isRes=target.dataset.group==='resistances';
        const labels=isRes?RESISTANCES:SKILLS;
        if (!(key in labels)) return;
        return await rollCheck(this.actor,{label:labels[key],value:(isRes?s.resistances:s.skills)[key],skill:isRes?null:key,resistance:isRes?key:null});
      }
      if (op==='create' && target.dataset.type in ITEM_TYPES) {
        const type=target.dataset.type;
        const data={name:`Neue ${ITEM_TYPES[type]}`,type};
        if(type==='equipment'&&Object.hasOwn(EQUIPMENT_CATEGORIES,target.dataset.category??''))data.system={equipmentCategory:target.dataset.category};
        if(type==='specialization'&&Object.hasOwn(SKILLS,target.dataset.skill??''))data.system={skill:target.dataset.skill};
        const createdItems=await this.actor.createEmbeddedDocuments('Item',[data]);
        const created=createdItems?.[0];
        if(!created)return ui.notifications.warn('Gegenstand konnte nicht angelegt werden. Bitte die erste Validierungsfehlermeldung prüfen.');
        return created.sheet.render({force:true});
      }
      if (op==='edit' && item) return item.sheet.render({force:true});
      if (op==='delete' && item) {
        if (await DialogV2.confirm({window:{title:'Eintrag löschen'},content:`<p>${escape(item.name)} löschen?</p>`,rejectClose:false})) await item.delete();
      }
      if(op==='postFeature' && item?.type==='feature')return await postFeature(this.actor,item);
      if(op==='itemRoll' && item?.type==='weapon')return await startWeaponAttack(this.actor,item);
      if (['itemRoll','damage'].includes(op) && item) return await rollItem(this.actor,item,op==='damage'?'damage':'check');
      if (op==='applyDamage') {
        const input=await DialogV2.input({window:{title:'Schaden anwenden'},rejectClose:false,
          content:`<div class="form-group"><label>Schaden</label><input name="amount" type="number" value="0" min="0" step="1"></div>
          <div class="form-group"><label>Art</label><select name="kind"><option value="light">Leicht</option><option value="heavy">Schwer</option></select></div>
          <div class="form-group"><label>Wirksamer Rüstungsschutz (für diesen Treffer)</label><input name="armor" type="number" value="${armorProtection(this.actor).total}" min="0" step="1"></div>
          <p>Rüstungsschutz selbst festlegen. Bei ungeschütztem Schaden 0 verwenden.</p>`,ok:{label:'Anwenden'}});
        if (!input) return;
        const next=limitResources(s,{lp:s.lp.value,ap:s.ap.value},damageResources({lp:s.lp.value,ap:s.ap.value,damage:input.amount,heavy:input.kind==='heavy',armor:input.armor}));
        await this.actor.update({'system.lp.value':next.lp,'system.ap.value':next.ap},{m6ResourceAutomation:true});
      }
      if (this.actor.type!=='character') return;
      if (op==='coin') {const next=Math.max(0,s.coins+integer(target.dataset.delta));await this.actor.update({'system.coins':next,'flags.midgard6.fateSpent':integer(this.actor.flags?.midgard6?.fateSpent)+Math.max(0,s.coins-next)});}
      if (op==='session' && await DialogV2.confirm({window:{title:'Sitzungsbeginn'},content:`<p>Schicksalsmünzen dieser Figur auf ${integer(s.coinStart,3)} setzen? Makel können danach wieder je einmal Münzen bringen.</p>`,rejectClose:false})) await this.actor.update({'system.coins':Math.max(0,integer(s.coinStart,3)),'flags.midgard6.fateActionSerial':integer(this.actor.flags?.midgard6?.fateActionSerial)+1,'flags.midgard6.sessionSerial':integer(this.actor.flags?.midgard6?.sessionSerial)+1},{m6CoinReset:true});
      if (op==='flawCoin' && item?.type==='flaw') {
        const session=integer(this.actor.flags?.midgard6?.sessionSerial);
        if(this.actor.flags?.midgard6?.flawCoins?.[item.id]===session)return ui.notifications.warn(`${item.name} wurde in dieser Sitzung bereits für eine Schicksalsmünze eingesetzt.`);
        if(!await DialogV2.confirm({window:{title:'Makel einsetzen'},content:`<p>Einen Erfolgswurf ohne Würfeln zum Misserfolg erklären, begründet mit <strong>${escape(item.name)}</strong>, und dafür 1 Schicksalsmünze erhalten (S. 174; je Makel einmal pro Sitzung)?</p>`,rejectClose:false}))return;
        await this.actor.update({'system.coins':Math.max(0,s.coins)+1,[`flags.midgard6.flawCoins.${item.id}`]:session},{m6CoinAutomation:true});
        return await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor:this.actor}),content:`<div class="m6-fate-audit"><strong>Makel eingesetzt: ${escape(item.name)}</strong><p>Erfolgswurf ohne Würfeln zum Misserfolg erklärt. +1 Schicksalsmünze, frühestens ab der nächsten Aktion nutzbar.</p></div>`});
      }
      if (op==='rest') return await takeRest(this.actor);
      if (op==='breath') {
        if (s.breath.value<=0) return ui.notifications.warn('Kein Durchatmen mehr verfügbar.');
        if (s.ap.value>=s.ap.max) return ui.notifications.info('AP sind bereits vollständig.');
        const roll=await new Roll('1d6').evaluate();
        await this.actor.update({'system.ap.value':clampResource(s.ap.value+roll.total,s.ap.max),'system.breath.value':s.breath.value-1},{m6ResourceAutomation:true});
        await roll.toMessage({speaker:ChatMessage.getSpeaker({actor:this.actor}),flavor:'Durchatmen · Dauer: 1 Zug · AP wiederhergestellt (bis Maximum)'},{rollMode:game.settings.get('core','rollMode')});
      }
    } catch(error) {if(error.m6Expected)return ui.notifications.warn(error.message);console.error('Midgard 6 |',error);ui.notifications.error(`Midgard 6: ${error.message}`);}
    finally {this._m6Busy=false;}
  }
}
export class M6ItemSheet extends HandlebarsApplicationMixin(foundry.applications.sheets.ItemSheetV2) {
  static DEFAULT_OPTIONS={classes:['m6-sheet'],tag:'form',position:{width:600,height:740},window:{resizable:true},form:{submitOnChange:true,closeOnSubmit:false},
    actions:{theme:M6ActorSheet.theme,addInjuryEffect:M6ItemSheet.addInjuryEffect,removeInjuryEffect:M6ItemSheet.removeInjuryEffect,initializeExamples:M6ItemSheet.initializeExamples,addSpellEffect:M6ItemSheet.addSpellEffect,removeSpellEffect:M6ItemSheet.removeSpellEffect,initializeReferences:M6ItemSheet.initializeReferences,openProperty:M6ItemSheet.openProperty,refreshProperties:M6ItemSheet.refreshProperties,initializeCatalogs:M6ItemSheet.initializeCatalogs,removeMissing:M6ItemSheet.removeMissing}};
  static PARTS={main:{template:'systems/midgard6/templates/item.hbs',scrollable:['.m6-body']}};
  async _prepareContext(options) {
    const ctx=await super._prepareContext(options);
    ctx.themes=themeContext();
    ctx.descriptionHTML=await enrichField(this.item,this.item.system.description);
    ctx.injuryModule=this.item.type==='flaw'&&injuriesEnabled();
    ctx.injuryRows=(this.item.system.injuryEffects??[]).map((target,index)=>({index,options:Object.entries(EFFECT_TARGETS).map(([key,label])=>({key,label,selected:key===target}))}));
    const gear=['weapon','armor'].includes(this.item.type);
    let propertyOptions=[],missingProperties=[],catalogFailed=0;
    if(gear) {
      await game.midgard6?.catalogsReady;
      const loaded=await loadPropertyOptions(this.item.type);
      const refs=proposeLegacy(this.item,loaded.options);
      this._propertyOptions=loaded.options;
      this._preparedPropertyRefs=refs;
      propertyOptions=loaded.options.map(option=>{
        const ref=refs.find(r=>r.uuid===option.uuid);
        return {...option,selected:!!ref,value:ref?.value??1};
      });
      const found=new Set(loaded.options.map(o=>o.uuid));
      missingProperties=refs.filter(r=>!found.has(r.uuid));
      catalogFailed=loaded.failed;
    }
    let referenceOptions=[],referenceFailed=0;
    if(this.item.type!=='catalog') {
      await game.midgard6?.referenceCatalogsReady;
      const loaded=await loadReferenceOptions();referenceOptions=loaded.options;referenceFailed=loaded.failed;
    }
    const sourceOptions=referenceChoices(referenceOptions,'source',this.item.system.sourceRef);
    const executionOptions=referenceChoices(referenceOptions,'execution',this.item.system.executionRef);
    this._sourceOptions=sourceOptions;this._executionOptions=executionOptions;
    const origins=originOptions(this.item.system.origin),selectedOrigins=availableOrigins(this.item.system);
    const castingChoices=textReferenceChoices(referenceOptions,'casting',this.item.system.castingRef,this.item.system.castingTime);
    this._castingChoices=castingChoices;
    const targetChoices=textReferenceChoices(referenceOptions,'target',this.item.system.targetRef,this.item.system.spellTarget);
    const rangeChoices=textReferenceChoices(referenceOptions,'range',this.item.system.rangeRef,this.item.system.range);
    const duration=durationFields(this.item.system,referenceOptions);
    this._targetChoices=targetChoices;this._rangeChoices=rangeChoices;this._durationChoices=duration.options;
    return Object.assign(ctx,{item:this.item,system:this.item.system,typeLabel:ITEM_TYPES[this.item.type],
      configuredSpellEffects:(this.item.system.spellEffects??[]).map((row,index)=>({...row,index,kindOptions:Object.entries(EFFECT_KINDS).map(([key,label])=>({key,label,selected:key===row.kind})),effectTargetOptions:Object.entries(EFFECT_TARGETS).map(([key,label])=>({key,label,selected:key===row.target}))})),
      catalog:this.item.type==='catalog',sourceOptions,executionOptions,referenceFailed,
      originOptions:origins.options.map((o,index)=>({...o,index,selected:selectedOrigins.includes(o.name),icon:`systems/midgard6/assets/icons/origin-${index}.svg?v=0.14.2`})),legacyOrigin:origins.legacy,emptyOrigin:origins.empty,
      castingChoices,targetChoices,rangeChoices,durationChoices:duration.options,durationValue:duration.value,durationConcentration:duration.concentration,
      durationUnitOptions:Object.entries(DURATION_UNITS).map(([key,label])=>({key,label,selected:key===(this.item.system.catalogUnit??'manual')})),
      durationCatalog:this.item.type==='catalog'&&this.item.system.catalogKind==='duration',
      spellAP:spellAPCost(this.item.parent?.system?this.item.parent:{items:[]},this.item),
      catalogKindOptions:Object.entries(CATALOG_LABELS).map(([key,label])=>({key,label})).map(o=>({...o,selected:o.key===this.item.system.catalogKind})),
      weapon:this.item.type==='weapon',armor:this.item.type==='armor',spell:this.item.type==='spell',specialization:this.item.type==='specialization',property:this.item.type==='property',feature:this.item.type==='feature',
      influenceSpell:this.item.type==='spell'&&this.item.system.spellMode==='influence',
      spellSkillOptions:[['spellcasting','Zaubern'],['thaumaturgy','Thaumaturgie (Zaubersalz, S. 205: kein Rüstungsnachteil)']].map(([key,label])=>({key,label,selected:key===(this.item.system.spellSkill??'spellcasting')})),
      spellModeOptions:Object.entries(SPELL_MODES).map(([key,label])=>({key,label,selected:key===(this.item.system.spellMode??'normal')})),
      spellResistanceOptions:Object.entries(SPELL_RESISTANCES).map(([key,label])=>({key,label,selected:key===(this.item.system.spellResistance??'will')})),
      gear,propertyOptions,missingProperties,catalogFailed,hasPropertyOptions:propertyOptions.length>0,isGM:!!game.user?.isGM,
      legacyTraits:gear?this.item.system.traits:'',legacyPenalties:this.item.type==='armor'?this.item.system.penalties:'',
      targetOptions:[{key:'weapon',label:'Waffe'},{key:'armor',label:'Rüstung'},{key:'both',label:'Waffe und Rüstung'}].map(o=>({...o,selected:o.key===this.item.system.propertyTarget})),
      weaponEffectOptions:[{key:'',label:'Keine Automatisierung'},{key:'penetration',label:'Durchdringend (Rüstungsschutz reduzieren)'},{key:'damage',label:'Schaden +X (z. B. Scharf, Präzise, Verheerend)'},{key:'heavy',label:'Schwer (Nachteil auf Angriff und Abwehr)'}].map(o=>({...o,selected:o.key===this.item.system.weaponEffect})),
      penaltyOptions:[{key:'',label:'Kein fest zugeordneter Nachteil'},{key:'agility',label:'Beweglichkeit'},{key:'stealth',label:'Heimlichkeit'},{key:'perception',label:'Wahrnehmung'},{key:'spellcasting',label:'Zaubern'}].map(o=>({...o,selected:o.key===this.item.system.penaltySkill})),
      equipment:this.item.type==='equipment',
      equipmentCategories:Object.entries(EQUIPMENT_CATEGORIES).map(([key,label])=>({key,label,selected:key===(this.item.system.equipmentCategory??'general')})),
      specializationChoices:this.item.parent?.type==='character'?Array.from(this.item.parent.items).filter(i=>i.type==='specialization'&&i.system.skill===this.item.system.skill).sort((a,b)=>itemNameOrder.compare(a.name,b.name)).map(i=>({id:i.id,name:i.name,selected:i.id===this.item.system.specializationId})):[],
      missingSpecialization:!!this.item.system.specializationId&&(!this.item.parent?.items?.get(this.item.system.specializationId)||this.item.parent.items.get(this.item.system.specializationId).system.skill!==this.item.system.skill),
      physical:['weapon','armor','equipment'].includes(this.item.type),
      skillOptions:Object.entries(SKILLS).map(([key,label])=>({key,label,selected:key===this.item.system.skill}))});
  }
  _processFormData(event,form,formData) {
    const data=super._processFormData(event,form,formData);
    if(physicalItem(this.item)&&data.system) {
      if(data.system.equipped&&!this.item.system.equipped)data.system.inBackpack=false;
      else if(data.system.inBackpack&&!this.item.system.inBackpack)data.system.equipped=false;
      if(data.system.backpack??this.item.system.backpack)data.system.inBackpack=false;
    }
    if(this.item.type!=='catalog') {
      if(data.m6Source!==undefined){data.system??={};data.system.sourceRef=referenceFromForm(this.item.system.sourceRef,this._sourceOptions??[],data.m6Source);}
      if(this.item.type==='spell'&&data.m6Execution!==undefined){data.system??={};data.system.executionRef=referenceFromForm(this.item.system.executionRef,this._executionOptions??[],data.m6Execution);}
    }
    if(this.item.type==='flaw'&&data.system?.injuryEffects!==undefined)data.system.injuryEffects=normalizeInjuryEffects(data.system.injuryEffects);
    if(this.item.type==='spell') {
      if(data.system?.spellEffects!==undefined)data.system.spellEffects=normalizeSpellEffects(data.system.spellEffects);
      if(data.m6OriginsPresent){data.system??={};data.system.origins=originOptions().options.filter((_o,i)=>[true,'true','on',1,'1'].includes(data.m6Origins?.[i])).map(o=>o.name);data.system.originsConfigured=true;data.system.origin=data.system.origins.length===1?data.system.origins[0]:!data.system.origins.length&&originOptions(this.item.system.origin).legacy?this.item.system.origin:'';}
      for(const [field,refField,textField,options] of [['m6Casting','castingRef','castingTime',this._castingChoices],['m6Target','targetRef','spellTarget',this._targetChoices],['m6Range','rangeRef','range',this._rangeChoices]]) {
        if(data[field]!==undefined&&data[field]!=='legacy'){data.system??={};const ref=referenceFromForm(this.item.system[refField],options??[],data[field]);data.system[refField]=ref;data.system[textField]=ref.name;}
        delete data[field];
      }
      if(data.m6Duration!==undefined&&data.m6Duration!=='legacy') {
        data.system??={};const ref=referenceFromForm(this.item.system.durationRef,this._durationChoices??[],data.m6Duration);
        const value=integer(data.system.durationValue,this.item.system.durationValue??0);
        data.system.durationRef=ref;data.system.duration=formatDuration(value,ref);data.system.durationRounds=ref.unit==='round'?Math.max(0,value):0;
      }
      delete data.m6Duration;
    }
    delete data.m6Origins;delete data.m6OriginsPresent;
    delete data.m6Source;delete data.m6Execution;
    if(this.item.type==='property' && ['penetration','damage'].includes(data.system?.weaponEffect))data.system.propertyHasValue=true;
    if(['weapon','armor'].includes(this.item.type) && this._propertyOptions) {
      data.system??={};
      data.system.propertyRefs=selectionFromForm(this._preparedPropertyRefs??this.item.system.propertyRefs??[],this._propertyOptions,data.m6Selected??{},data.m6Values??{});
      data.system.catalogMigrated=!!this.item.system.catalogMigrated || this._propertyOptions.length>0;
      delete data.m6Selected;delete data.m6Values;
    }
    return data;
  }
  static async initializeExamples(){if(!game.user.isGM)return;try{await initializeExampleSpells({force:true});this.render({force:true});}catch(error){ui.notifications.warn(error.message);}}
  static async addInjuryEffect(){if(!this.isEditable)return;await this.submit();const used=new Set(this.item.system.injuryEffects??[]);const next=Object.keys(EFFECT_TARGETS).find(k=>!used.has(k));if(next)await this.item.update({'system.injuryEffects':[...used,next]});}
  static async removeInjuryEffect(event,target){if(!this.isEditable)return;await this.submit();const index=Number(target.dataset.index);if(!Number.isSafeInteger(index)||index<0)return;await this.item.update({'system.injuryEffects':(this.item.system.injuryEffects??[]).filter((_,i)=>i!==index)});}
  static async addSpellEffect(){if(!this.isEditable)return;await this.submit();await this.item.update({'system.spellEffects':[...(this.item.system.spellEffects??[]),{kind:'protection',target:'',value:1}]});}
  static async removeSpellEffect(event,target){if(!this.isEditable)return;await this.submit();const index=Number(target.dataset.index);if(!Number.isSafeInteger(index)||index<0)return;await this.item.update({'system.spellEffects':(this.item.system.spellEffects??[]).filter((_r,i)=>i!==index)});}
  static async initializeReferences() {
    if(!game.user.isGM)return;
    try{await this.submit();await initializeReferenceCatalogs({force:true});this.render({force:true});}
    catch(error){console.error('Midgard 6 | Kataloge',error);ui.notifications.warn(error.message);}
  }
  static async openProperty(event,target) {
    try {
      const doc=await fromUuid(target.dataset.uuid);
      if(!doc || !doc.testUserPermission(game.user,'OBSERVER'))return ui.notifications.warn('Eintrag ist nicht verfügbar oder nicht lesbar.');
      doc.sheet.render({force:true});
    }catch(error){console.error('Midgard 6 |',error);ui.notifications.warn('Eintrag konnte nicht geöffnet werden.');}
  }
  static async refreshProperties() {
    if(this.isEditable)await this.submit();
    this.render({force:true});
  }
  static async initializeCatalogs() {
    if(!game.user.isGM)return;
    if(!await DialogV2.confirm({window:{title:'Merkmalskompendien einrichten'},content:'<p>Grundkataloge anlegen beziehungsweise fehlende Grundeinträge ergänzen? Vorhandene Einträge und deren Änderungen bleiben erhalten.</p>',rejectClose:false}))return;
    try{await initializePropertyCatalogs({force:true});this.render({force:true});}
    catch(error){console.error('Midgard 6 |',error);ui.notifications.error(error.message);}
  }
  static async removeMissing(event,target) {
    if(!this.isEditable)return;
    await this.submit();
    await this.item.update({'system.propertyRefs':this.item.system.propertyRefs.filter(r=>r.uuid!==target.dataset.uuid)});
  }
}

function itemSummary(item,actor) {
  const s=item.system;
  const location=s.inBackpack&&!s.equipped?' · im Rucksack':'';
  const tiny=s.tiny?' · winzig':'';
  if(item.type==='weapon') return `${SKILLS[s.skill]} · ${s.damage}${s.range?` · Reichweite ${s.range}`:''}${s.equipped?' · angelegt':''}${propertySummary(s)}${location}${tiny}`;
  if(item.type==='armor') return `Schutz ${s.protection}${s.equipped?' · angelegt':''}${propertySummary(s)}${s.armorSpellAP?` · Zaubern +${s.armorSpellAP} AP`:''}${location}${tiny}`;
  if(item.type==='spell') {const cost=spellAPCost(actor,item);return `${SPELL_MODES[s.spellMode??'normal']} · Stufe ${s.spellLevel} · ${cost.total} AP${cost.armor?` (davon +${cost.armor} Rüstung)`:''} · ${spellOriginLabel(s)}${s.executionRef?.name?` · ${s.executionRef.name}`:''}`;}
  if(item.type==='specialization') return `${SKILLS[s.skill]} · Stufe ${s.level}`;
  if(item.type==='equipment')return `Menge ${s.quantity} · Gewicht ${s.tiny?0:s.weight}${s.equipped?' · angelegt':''}${location}${tiny}${s.backpack?' · Rucksack (Kapazität 2)':''}${s.traits?` · ${s.traits}`:''}`;
  return s.traits||'';
}

function propertySummary(system) {
  const labels=(system.propertyRefs??[]).map(r=>r.name+(r.hasValue?` ${r.value}`:''));
  return labels.length?' · '+labels.join(', '):'';
}
