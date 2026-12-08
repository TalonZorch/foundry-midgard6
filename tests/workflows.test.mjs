import test from 'node:test';
import assert from 'node:assert/strict';
let input=null, messages=[], warnings=[], confirmations=true, face=15,lastDialog=null;
class BaseSheet {async submit(){} async _prepareContext(){return {editable:true};} _processFormData(event,form,fd){return structuredClone(fd.object);} render(){}}
globalThis.foundry={applications:{api:{HandlebarsApplicationMixin:C=>C,DialogV2:{input:async options=>{lastDialog=options;return input;},confirm:async()=>confirmations}},sheets:{ActorSheetV2:BaseSheet,ItemSheetV2:BaseSheet},ux:{TextEditor:{implementation:{enrichHTML:async value=>value??''}}}}};
globalThis.ui={notifications:{warn:m=>warnings.push(m),info:m=>warnings.push(m),error:m=>{throw Error(m);}}};
globalThis.game={settings:{get:()=> 'publicroll'}};
globalThis.ChatMessage={getSpeaker:({actor})=>({actor:actor.id})};
globalThis.Roll=class {
  constructor(formula){this.formula=formula;this.total=3;this.dice=[{results:[{result:face,active:true}]}];}
  async evaluate(){return this;}async toMessage(data,options){messages.push({data,options,formula:this.formula});}
  static validate(f){return /^\d+d\d+(\+\d+)?$/.test(f);}
};
const {M6ActorSheet,M6ItemSheet}=await import('../scripts/sheets.mjs');
const {rollCheck,rollItem}=await import('../scripts/rolls.mjs');
function makeActor(type='character') {
  const items=[];items.get=id=>items.find(i=>i.id===id);
  return {id:'a',uuid:'Actor.a',isOwner:true,type,items,system:{coins:3,lp:{value:8,max:8},ap:{value:2,max:4},breath:{value:3,max:3},skills:{melee:5}},
    updates:[],async update(data){this.updates.push(data);for(const [path,val] of Object.entries(data)){const keys=path.split('.');let o=this;for(const key of keys.slice(0,-1))o=o[key]??={};o[keys.at(-1)]=val;}},getRollData(){return {};}};
}
async function operate(actor,op,rest={}) {
  const sheet=new M6ActorSheet();sheet.actor=actor;
  await M6ActorSheet.operate.call(sheet,null,{dataset:{op,...rest}});
  return sheet;
}
test('Schicksalsmünzen nicht auf 3 gedeckelt; Ausgeben nicht unter 0',async()=>{
  const actor=makeActor();await operate(actor,'coin',{delta:'1'});assert.equal(actor.system.coins,4);
  actor.system.coins=0;await operate(actor,'coin',{delta:'-1'});assert.equal(actor.system.coins,0);
});
test('Nichtbesitzer können keine Ressourcen verändern',async()=>{
  const actor=makeActor();actor.isOwner=false;await operate(actor,'coin',{delta:'1'});assert.equal(actor.updates.length,0);
});
test('Durchatmen reduziert Zähler und deckelt AP; volle AP verbrauchen nichts',async()=>{
  const actor=makeActor();await operate(actor,'breath');assert.equal(actor.system.ap.value,4);assert.equal(actor.system.breath.value,2);
  await operate(actor,'breath');assert.equal(actor.system.breath.value,2);
});
test('Zauberkosten ohne ausreichende AP verändern nichts',async()=>{
  const actor=makeActor();actor.system.skills.spellcasting=5;actor.items.push({id:'s',name:'Testzauber',type:'spell',system:{apCost:3}});input={};
  await operate(actor,'itemRoll',{id:'s'});assert.equal(actor.system.ap.value,2);
  actor.system.ap.value=4;await operate(actor,'itemRoll',{id:'s'});assert.equal(actor.system.ap.value,1);
});
test('Abgebrochener Wurf erzeugt keine Nachricht und keine Ressourcenänderung',async()=>{
  const actor=makeActor();input=null;messages=[];await rollCheck(actor,{label:'Nahkampf',value:5,skill:'melee'});
  assert.equal(messages.length,0);assert.equal(actor.updates.length,0);
});
test('Würfeldialog übernimmt nur die passende Spezialisierung und verrechnet Vorteile',async()=>{
  const actor=makeActor();actor.items.push({id:'spec',name:'Klingen <Test>',type:'specialization',system:{skill:'melee',level:2}});
  input={specialization:'spec',advantages:2,disadvantages:1};messages=[];face=15;
  const result=await rollCheck(actor,{label:'Nahkampf',value:5,skill:'melee'});
  assert.equal(result.total,23);assert.equal(messages[0].formula,'2d20kh1 + 8');
  assert.match(messages[0].data.flavor,/&lt;Test&gt;/);
});
test('Kritischer Misserfolg weist auf Münze hin und verändert sie nicht stillschweigend',async()=>{
  const actor=makeActor();face=1;input={};messages=[];
  await rollCheck(actor,{label:'Nahkampf',value:5});
  assert.match(messages[0].data.flavor,/Chataktion/);assert.equal(actor.system.coins,3);
});
test('Nebenfigurenzauber würfeln mit Bonus und keine separaten Fertigkeiten',async()=>{
  const actor=makeActor('npc');actor.system.bonus=11;input={};messages=[];face=15;
  const result=await rollItem(actor,{name:'Testzauber',type:'spell',system:{}},'check');assert.equal(result.bonus,11);
});
test('Schadensanwendung aus Dialog schützt LP durch Rüstung, AP bleiben ungeschützt',async()=>{
  const actor=makeActor();actor.system.ap.value=4;input={amount:4,kind:'heavy',armor:3};
  await operate(actor,'applyDamage');assert.equal(actor.system.lp.value,7);assert.equal(actor.system.ap.value,0);
});

test('Gegenstandsformular speichert Merkmals-UUIDs und entfernt technische Auswahlfelder',()=>{
 const sheet=new M6ItemSheet();sheet.item={type:'weapon',system:{propertyRefs:[],catalogMigrated:false}};
 sheet._propertyOptions=[{key:'source%2Eid',uuid:'source.id',name:'Durchdringend',hasValue:true}];
 sheet._preparedPropertyRefs=[];
 const data=sheet._processFormData(null,null,{object:{name:'Schwert',m6Selected:{'source%2Eid':true},m6Values:{'source%2Eid':2},system:{damage:'1d6'}}});
 assert.equal(data.name,'Schwert');assert.equal(data.system.damage,'1d6');assert.equal(data.system.propertyRefs[0].value,2);
 assert.equal(data.system.catalogMigrated,true);assert.ok(!('m6Selected' in data));assert.ok(!('m6Values' in data));
});
test('Merkmalslink öffnet die Quelle und beachtet deren Leserechte',async()=>{
 let opened=0;game.user={};globalThis.fromUuid=async()=>({testUserPermission:()=>true,sheet:{render(){opened++;}}});
 await M6ItemSheet.openProperty(null,{dataset:{uuid:'Compendium.world.traits.Item.x'}});assert.equal(opened,1);
 globalThis.fromUuid=async()=>({testUserPermission:()=>false,sheet:{render(){opened++;}}});
 await M6ItemSheet.openProperty(null,{dataset:{uuid:'Compendium.world.hidden.Item.x'}});assert.equal(opened,1);
});

test('Fehlgeschlagene Gegenstandsanlage öffnet keinen nicht vorhandenen Bogen',async()=>{
 const actor=makeActor();actor.createEmbeddedDocuments=async()=>[];const before=warnings.length;
 await operate(actor,'create',{type:'weapon'});assert.equal(warnings.length,before+1);
 actor.createEmbeddedDocuments=async()=>undefined;
 await operate(actor,'create',{type:'armor'});assert.equal(warnings.length,before+2);
});

function armor(name,penaltySkill,{equipped=true,ap=0}={}) {
 return {name,type:'armor',system:{equipped,armorSpellAP:ap,propertyRefs:penaltySkill?[{uuid:'unavailable-'+penaltySkill,name:penaltySkill,penaltySkill}]:[]}};
}
test('Angelegte Rüstung ergänzt passenden Wurf und verrechnet sich mit Vorteil',async()=>{
 const actor=makeActor();actor.items.push(armor('Kette','agility'));globalThis.fromUuid=async()=>null;
 input={advantages:1,disadvantages:0};messages=[];face=15;
 await rollCheck(actor,{label:'Beweglichkeit',skill:'agility',value:5});assert.equal(messages[0].formula,'1d20 + 5');
 assert.match(lastDialog.content,/Rüstung: 1 Nachteil/);assert.match(lastDialog.content,/Kette/);
 input={advantages:0,disadvantages:1};messages=[];
 await rollCheck(actor,{label:'Beweglichkeit',skill:'agility',value:5});assert.equal(messages[0].formula,'2d20kl1 + 5');
 assert.equal(messages[0].data.flags.midgard6.check.disadvantages,2);
});
test('Unpassende und abgelegte Rüstung beeinflusst den Wurf nicht',async()=>{
 const actor=makeActor();actor.items.push(armor('Kette','stealth'),armor('Helm','perception',{equipped:false}));globalThis.fromUuid=async()=>null;
 input={};messages=[];await rollCheck(actor,{label:'Wahrnehmung',skill:'perception',value:5});assert.equal(messages[0].formula,'1d20 + 5');
});
test('Rüstungsnachteil kann für eine Regelausnahme im Dialog ausgesetzt werden',async()=>{
 const actor=makeActor();actor.items.push(armor('Kette','agility'));globalThis.fromUuid=async()=>null;
 input={ignoreArmorPenalty:true};messages=[];await rollCheck(actor,{label:'Beweglichkeit',skill:'agility',value:5});
 assert.equal(messages[0].formula,'1d20 + 5');assert.match(messages[0].data.flavor,/ausgesetzt/);
});
test('Zauber kostet Basis plus Rüstung und funktioniert mit den letzten AP',async()=>{
 const actor=makeActor();actor.system.ap.value=4;actor.system.skills.spellcasting=8;actor.items.push(armor('Kette','spellcasting',{ap:1}));globalThis.fromUuid=async()=>null;
 const spell={name:'Testzauber',type:'spell',system:{apCost:3}};input={};messages=[];
 const result=await rollItem(actor,spell,'check');assert.ok(result);assert.equal(actor.system.ap.value,0);assert.equal(messages.length,1);
 assert.equal(messages[0].formula,'2d20kl1 + 8');assert.match(messages[0].data.flavor,/3 Basis \+ 1 Rüstung = 4 AP/);
});
test('Abbruch eines Zauberdialogs kostet keine AP, auch nicht mit Rüstung',async()=>{
 const actor=makeActor();actor.system.ap.value=4;actor.items.push(armor('Kette','',{ap:1}));input=null;messages=[];
 await rollItem(actor,{name:'Testzauber',type:'spell',system:{apCost:3}},'check');
 assert.equal(actor.system.ap.value,4);assert.equal(actor.updates.length,0);assert.equal(messages.length,0);
});
test('Zu wenig AP einschließlich Rüstung verhindert Zahlung und Würfeln',async()=>{
 const actor=makeActor();actor.system.ap.value=3;actor.items.push(armor('Kette','',{ap:1}));input={};messages=[];
 await rollItem(actor,{name:'Testzauber',type:'spell',system:{apCost:3}},'check');
 assert.equal(actor.system.ap.value,3);assert.equal(actor.updates.length,0);assert.equal(messages.length,0);
});
test('Technisch fehlgeschlagener Wurf erstattet bereits abgezogene AP',async()=>{
 const actor=makeActor();actor.system.ap.value=4;actor.system.skills.spellcasting=5;input={};
 const original=Roll.prototype.evaluate;Roll.prototype.evaluate=async()=>{throw Error('Testfehler Würfel');};
 try {await assert.rejects(rollItem(actor,{name:'Testzauber',type:'spell',system:{apCost:3}},'check'));assert.equal(actor.system.ap.value,4);}
 finally {Roll.prototype.evaluate=original;}
});

test('Zustände und Rüstung summieren sich, Vorteile verrechnen alle Quellen',async()=>{
 const actor=makeActor();actor.system.lp.value=4;actor.system.ap.value=0;
 actor.items.push({name:'Rüstung',type:'armor',system:{equipped:true,quantity:1,propertyRefs:[{uuid:'missing',name:'Beweglichkeit',penaltySkill:'agility'}]}});
 globalThis.fromUuid=async()=>null;
 input={advantages:2,physicalCheck:true};messages=[];face=15;
 await rollCheck(actor,{label:'Beweglichkeit',value:5,skill:'agility'});
 assert.equal(messages[0].formula,'2d20kl1 + 5');
 const check=messages[0].data.flags.midgard6.check;
 assert.equal(check.disadvantages,3);assert.equal(check.armorDisadvantages,1);assert.equal(check.conditionDisadvantages,2);
 assert.deepEqual(check.conditionSources,['Erschöpft','Verwundet']);assert.match(messages[0].data.flavor,/Erschöpft, Verwundet/);
});
test('Körperliche Vorauswahl lässt sich im Würfeldialog ändern',async()=>{
 const actor=makeActor();actor.system.lp.value=4;input={physicalCheck:false};messages=[];
 await rollCheck(actor,{label:'Nahkampf',value:5,skill:'melee'});
 assert.equal(messages[0].formula,'1d20 + 5');
 input={physicalCheck:true};messages=[];
 await rollCheck(actor,{label:'Handwerk',value:5,skill:'craft'});
 assert.equal(messages[0].formula,'2d20kl1 + 5');
});
test('Reflexwurf vom Bogen übergibt Resistenz für Verwundung',async()=>{
 const actor=makeActor();actor.system.lp.value=4;actor.system.resistances={reflex:4};input={};messages=[];
 await operate(actor,'check',{group:'resistances',key:'reflex'});
 assert.equal(messages[0].data.flags.midgard6.check.resistance,'reflex');assert.equal(messages[0].formula,'2d20kl1 + 4');
});
test('0 LP sperrt Erfolgswürfe; ausdrückliche Ausnahme erlaubt sie',async()=>{
 const actor=makeActor();actor.system.lp.value=0;input={};messages=[];
 await rollCheck(actor,{label:'Nahkampf',value:5,skill:'melee'});assert.equal(messages.length,0);
 actor.system.conditions={allowIncapacitated:true};
 await rollCheck(actor,{label:'Nahkampf',value:5,skill:'melee'});assert.equal(messages.length,1);
});
test('Erzwungene Erschöpfung verhindert AP-Aktionen auch mit verbleibenden AP',async()=>{
 const actor=makeActor();actor.system.conditions={exhaustion:'on'};input={};messages=[];
 await rollCheck(actor,{label:'Zaubern',value:5,spell:{system:{apCost:1}}});
 assert.equal(messages.length,0);assert.equal(actor.updates.length,0);
});
test('Die letzten AP lösen Erschöpfung erst für den folgenden Wurf aus',async()=>{
 const actor=makeActor();actor.system.ap.value=2;input={};messages=[];
 await rollCheck(actor,{label:'Abwehr',value:5,skill:'agility',activePayment:true});
 assert.equal(actor.system.ap.value,0);assert.equal(messages[0].formula,'1d20 + 5');
 await rollCheck(actor,{label:'Reflexe',value:4,resistance:'reflex'});
 assert.equal(messages[1].formula,'2d20kl1 + 4');
});
test('Geänderte Zustände während des Dialogs brechen ohne AP-Zahlung ab',async()=>{
 const actor=makeActor();input={};messages=[];
 const original=foundry.applications.api.DialogV2.input;
 foundry.applications.api.DialogV2.input=async()=>{actor.system.lp.value=4;return {};};
 try{await rollCheck(actor,{label:'Abwehr',value:5,skill:'agility',activePayment:true});}
 finally{foundry.applications.api.DialogV2.input=original;}
 assert.equal(messages.length,0);assert.equal(actor.system.ap.value,2);assert.equal(actor.updates.length,0);
});

test('Nebenfigurenbogen zeigt automatische Rüstung und erhält den manuellen Rückfallwert',async()=>{
 const actor=makeActor('npc');actor.system.armor=7;actor.system.armorModifier=1;
 const armor={name:'Kette',type:'armor',system:{equipped:true,quantity:1,protection:3}};actor.items.push(armor);
 const sheet=new M6ActorSheet();sheet.actor=actor;
 let context=await sheet._prepareContext({});assert.equal(context.armorProtection.total,4);assert.equal(context.armorProtection.fromEquipment,true);
 armor.system.equipped=false;context=await sheet._prepareContext({});assert.equal(context.armorProtection.total,7);assert.equal(context.armorProtection.fromEquipment,false);
});
test('Manueller Schadendialog schlägt bei Nebenfiguren denselben berechneten Schutz vor',async()=>{
 const actor=makeActor('npc');actor.system.armor=9;actor.system.armorModifier=2;
 actor.items.push({name:'Rüstung',type:'armor',system:{equipped:true,quantity:1,protection:3}});input=null;
 await operate(actor,'applyDamage');assert.match(lastDialog.content,/name="armor"[^>]*value="5"/);assert.equal(actor.system.armor,9);
});

test('Zauberbogen zeigt Resistenz nur für Einflusszauber und erhält ausgeblendeten Wert',async()=>{const sheet=new M6ItemSheet();sheet.item={type:'spell',system:{spellMode:'attack',spellResistance:'toughness'}};let ctx=await sheet._prepareContext({});assert.equal(ctx.influenceSpell,false);sheet.item.system.spellMode='influence';ctx=await sheet._prepareContext({});assert.equal(ctx.influenceSpell,true);assert.equal(ctx.spellResistanceOptions.find(o=>o.selected).key,'toughness');const saved=sheet._processFormData(null,null,{object:{system:{spellMode:'attack',spellTarget:'1 Wesen'}}});assert.equal(saved.system.spellTarget,'1 Wesen');assert.equal(saved.system.spellResistance,undefined);});

test('Quellenwahl speichert UUID und Name sowie bisherige Seite getrennt',async()=>{const sheet=new M6ItemSheet();sheet.item={type:'spell',system:{page:'219',sourceRef:{uuid:'old',name:'Bisher'}}};sheet._sourceOptions=[{uuid:'new',name:'Erweiterung'}];sheet._executionOptions=[{uuid:'cast',name:'Geste'}];const data=sheet._processFormData(null,null,{object:{m6Source:'new',m6Execution:'cast',system:{page:'45',origin:'Elementar'}}});assert.deepEqual(data.system.sourceRef,{uuid:'new',name:'Erweiterung'});assert.deepEqual(data.system.executionRef,{uuid:'cast',name:'Geste'});assert.equal(data.system.page,'45');assert.equal(data.m6Source,undefined);});
test('Ausgelassene Katalogfelder überschreiben keine bisherigen Referenzen oder Seiten',async()=>{const sheet=new M6ItemSheet();sheet.item={type:'weapon',system:{page:'190',sourceRef:{uuid:'missing',name:'GRW'}}};const data=sheet._processFormData(null,null,{object:{system:{damage:'1d6'}}});assert.equal(data.system.sourceRef,undefined);assert.equal(data.system.page,undefined);assert.equal(sheet.item.system.page,'190');});

test('Zauberformular speichert Ursprungshäkchen, Ziel/Reichweite und strukturierte Rundendauer',()=>{const sheet=new M6ItemSheet();sheet.item={type:'spell',system:{origin:'Elementar'}};sheet._targetChoices=[{uuid:'target',name:'1 Wesen',kind:'target'}];sheet._rangeChoices=[{uuid:'range',name:'sehr weit',kind:'range'}];sheet._durationChoices=[{uuid:'duration',name:'Runde',plural:'Runden',unit:'round',kind:'duration'}];const data=sheet._processFormData(null,null,{object:{m6OriginsPresent:'1',m6Origins:{1:true,3:true},m6Target:'target',m6Range:'range',m6Duration:'duration',system:{durationValue:5,requiresConcentration:true,apCostModifier:-1}}});assert.deepEqual(data.system.origins,['Elementar','Palganisch']);assert.equal(data.system.spellTarget,'1 Wesen');assert.equal(data.system.range,'sehr weit');assert.equal(data.system.duration,'5 Runden');assert.equal(data.system.durationRounds,5);assert.equal(data.system.apCostModifier,-1);assert.equal(data.m6Duration,undefined);});
test('Unerkannte alte Dauer und Zieltexte werden beim Bearbeiten anderer Felder nicht überschrieben',()=>{const sheet=new M6ItemSheet();sheet.item={type:'spell',system:{duration:'2W3 Runden',spellTarget:'Spezialziel'}};const data=sheet._processFormData(null,null,{object:{m6Duration:'legacy',m6Target:'legacy',system:{spellLevel:2}}});assert.equal(data.system.duration,undefined);assert.equal(data.system.spellTarget,undefined);});

test('Unbekannter alter Ursprung bleibt bei wiederholtem Speichern erhalten',()=>{const sheet=new M6ItemSheet();sheet.item={type:'spell',system:{origin:'Alte Sondervariante',originsConfigured:true}};const data=sheet._processFormData(null,null,{object:{m6OriginsPresent:'1',m6Origins:{},system:{page:'12'}}});assert.equal(data.system.origin,'Alte Sondervariante');assert.deepEqual(data.system.origins,[]);});

test('Zauberdauer-Auswahl speichert Referenz und kompatiblen Text',()=>{const sheet=new M6ItemSheet();sheet.item={type:'spell',system:{castingTime:'1 Aktion'}};sheet._castingChoices=[{uuid:'casting1',name:'1 Minute',kind:'casting'}];const data=sheet._processFormData(null,null,{object:{m6Casting:'casting1',system:{page:'219'}}});assert.deepEqual(data.system.castingRef,{uuid:'casting1',name:'1 Minute'});assert.equal(data.system.castingTime,'1 Minute');assert.equal(data.m6Casting,undefined);});
test('Besondere alte Zauberdauer bleibt bei unveränderter Auswahl erhalten',()=>{const sheet=new M6ItemSheet();sheet.item={type:'spell',system:{castingTime:'Eigene Sonderdauer'}};const data=sheet._processFormData(null,null,{object:{m6Casting:'legacy',system:{page:'219'}}});assert.equal(data.system.castingTime,undefined);assert.equal(data.system.castingRef,undefined);});

test('Konfigurierte Wirkungszeilen werden aus dem Formular als Array gespeichert',()=>{const sheet=new M6ItemSheet();sheet.item={type:'spell',system:{}};const data=sheet._processFormData(null,null,{object:{system:{spellEffects:{0:{kind:'protection',target:'',value:'4'},1:{kind:'advantage',target:'skill:athletics',value:'1'}}}}});assert.deepEqual(data.system.spellEffects,[{kind:'protection',target:'',value:4},{kind:'advantage',target:'skill:athletics',value:1}]);});
test('NSC-Bogen: ausgeblendete Typen, Laufende Zauber nur bei Zaubernden, Kompetenz zieht mit',async()=>{
 const actor=makeActor('npc');Object.assign(actor.system,{competence:3,bonus:11,lp:{value:13,max:13},ap:{value:15,max:15},conditions:{}});
 actor.items.push({id:'b',name:'Glück',type:'boon',system:{}},{id:'w',name:'Speer',type:'weapon',system:{quantity:1,skill:'melee',damage:'1d6+1',propertyRefs:[]}});
 const sheet=new M6ActorSheet();sheet.actor=actor;
 let ctx=await sheet._prepareContext({});
 assert.deepEqual(ctx.hiddenItems.map(i=>i.name),['Glück']);
 assert.equal(ctx.groups.some(g=>['boon','flaw','specialization','destiny'].includes(g.type)),false);
 assert.equal(ctx.showOngoing,false);
 actor.items.push({id:'s',name:'Angst',type:'spell',system:{spellLevel:1,apCostModifier:0,origins:[]}});
 ctx=await sheet._prepareContext({});assert.equal(ctx.showOngoing,true);
 const data=sheet._processFormData(null,null,{object:{system:{competence:5,bonus:11,lp:{value:13,max:13},ap:{value:15,max:15}}}});
 assert.deepEqual([data.system.bonus,data.system.lp.max,data.system.ap.max],[13,15,25]);
});

test('Inventar-Knöpfe wechseln zwischen bereit und Rucksack ohne Item zu öffnen',async()=>{
 const actor=makeActor();
 const item={id:'w',type:'weapon',system:{equipped:false,inBackpack:true},async update(data){for(const [key,val]of Object.entries(data))this.system[key.slice(7)]=val;}};
 actor.items.push(item);await operate(actor,'toggleEquipped',{id:'w'});
 assert.equal(item.system.equipped,true);assert.equal(item.system.inBackpack,false);
 await operate(actor,'toggleBackpack',{id:'w'});assert.equal(item.system.equipped,false);assert.equal(item.system.inBackpack,true);
 await operate(actor,'toggleBackpack',{id:'w'});assert.equal(item.system.inBackpack,false);
 item.system.backpack=true;await operate(actor,'toggleBackpack',{id:'w'});assert.equal(item.system.inBackpack,false);
});
test('Spezialisierungs-Klick öffnet Wurf mit passender Vorauswahl, die abwählbar bleibt',async()=>{
 const actor=makeActor();actor.items.push({id:'s',name:'Schwert',type:'specialization',system:{skill:'melee',level:2}});
 input=null;await operate(actor,'specializationRoll',{id:'s'});
 assert.match(lastDialog.content,/<option value="s" selected>Schwert/);
 assert.match(lastDialog.content,/<option value="">Keine<\/option>/);
});
test('Waffenformular bewahrt Reichweite und Spezialisierungs-ID',()=>{
 const sheet=new M6ItemSheet();sheet.item={type:'weapon',system:{equipped:false,inBackpack:true}};
 const data=sheet._processFormData(null,null,{object:{system:{range:'weit',specializationId:'s',equipped:true,inBackpack:true}}});
 assert.equal(data.system.range,'weit');assert.equal(data.system.specializationId,'s');assert.equal(data.system.inBackpack,false);
 const backpack=sheet._processFormData(null,null,{object:{system:{equipped:false,inBackpack:true,backpack:true}}});
 assert.equal(backpack.system.inBackpack,false);
});
test('Neue Andenken erhalten die Kategorie, ohne eigenen Item-Typ einzuführen',async()=>{
 const actor=makeActor();let data;
 actor.createEmbeddedDocuments=async(_type,rows)=>{data=rows[0];return [{sheet:{render(){}}}];};
 await operate(actor,'create',{type:'equipment',category:'keepsake'});
 assert.equal(data.type,'equipment');assert.equal(data.system.equipmentCategory,'keepsake');
});

test('Kleidung und Andenken erscheinen getrennt, bleiben alphabetisch und als Ausrüstung erhalten',async()=>{
 const actor=makeActor();actor.items.push(
  {id:'z',name:'Zinnbecher',type:'equipment',system:{quantity:1,weight:1}},
  {id:'k',name:'Kleidung',type:'equipment',system:{quantity:1,weight:2,equipped:true,equipmentCategory:'clothing'}},
  {id:'a',name:'Amulett',type:'equipment',system:{quantity:1,tiny:true,equipmentCategory:'keepsake'}},
  {id:'b',name:'Becher',type:'equipment',system:{quantity:1,weight:1}}
 );
 const sheet=new M6ActorSheet();sheet.actor=actor;const ctx=await sheet._prepareContext({});
 const groups=ctx.groups.filter(g=>g.type==='equipment');
 assert.deepEqual(groups.map(g=>g.label),['Ausrüstung','Kleidung','Andenken']);
 assert.deepEqual(groups[0].items.map(i=>i.name),['Becher','Zinnbecher']);
 assert.equal(groups[1].items[0].equipped,true);assert.equal(groups[2].items[0].name,'Amulett');
 assert.equal(actor.items.filter(i=>i.type==='equipment').length,4);
});

test('Physische Itembögen bereiten ihre Werte und passende Waffenspezialisierung auf',async()=>{
 const actor=makeActor();actor.items.push({id:'s',name:'Klingen',type:'specialization',system:{skill:'melee',level:2}},{id:'r',name:'Bogen',type:'specialization',system:{skill:'ranged',level:1}});
 for(const type of ['weapon','armor','equipment']) {
  const sheet=new M6ItemSheet();sheet.item={type,parent:actor,system:{skill:'melee',specializationId:'s',equipmentCategory:'keepsake',range:'weit'}};
  const ctx=await sheet._prepareContext({});assert.equal(ctx.physical,true);assert.equal(ctx.system.range,'weit');
  assert.deepEqual(ctx.specializationChoices.map(i=>i.id),['s']);assert.equal(ctx.specializationChoices[0].selected,true);
  assert.equal(ctx.equipment,type==='equipment');assert.equal(ctx.equipmentCategories.find(c=>c.selected).key,'keepsake');
 }
 const sheet=new M6ItemSheet();sheet.item={type:'weapon',system:{skill:'melee',specializationId:'missing'}};
 const ctx=await sheet._prepareContext({});assert.equal(ctx.missingSpecialization,true);assert.deepEqual(ctx.specializationChoices,[]);
});
