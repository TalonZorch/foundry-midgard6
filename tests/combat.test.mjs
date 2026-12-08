import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveCombat,defenseModes} from '../scripts/combat-rules.mjs';
import {evaluateCheck} from '../scripts/rules.mjs';
import {startWeaponAttack,defendAttack,finishCombat,linkedCombat} from '../scripts/combat.mjs';
let inputs=[],faces=[],notices=[],confirm=true,docs=new Map(),counter=0;
globalThis.foundry={applications:{api:{DialogV2:{input:async()=>inputs.shift()??null,confirm:async()=>confirm}}}};
globalThis.fromUuid=async uuid=>docs.get(uuid)??null;
globalThis.ui={notifications:{warn:m=>notices.push(m),info:m=>notices.push(m),error:m=>notices.push(m)}};
globalThis.ChatMessage={getSpeaker:({actor})=>({actor:actor.id})};
globalThis.Roll=class {
 constructor(formula){this.formula=formula;this.total=5;this.dice=[];}
 async evaluate(){if(this.formula.includes('d20')){this.dice=[{results:[{result:faces.shift()??10,active:true}]}];}return this;}
 async toMessage(data){const message={...data,id:'m'+(++counter),visible:true,isContentVisible:true,timestamp:counter,whisper:data.whisper??[],blind:data.blind??false};game.messages.set(message.id,message);return message;}
 static validate(){return true;}
};
function reset(){inputs=[];faces=[];notices=[];confirm=true;counter=0;docs=new Map();const messages=new Map();messages.filter=fn=>[...messages.values()].filter(fn);messages.find=fn=>[...messages.values()].find(fn);globalThis.game={user:{id:'gm',targets:new Set()},messages,actors:{filter:()=>[]},settings:{get:()=> 'publicroll'}};}
function actor(uuid,npc=false) {
 const a={uuid,id:uuid,name:uuid,documentName:'Actor',type:npc?'npc':'character',isOwner:true,flags:{},items:[],system:{ap:{value:10,max:10},lp:{value:12,max:12},bonus:8,skills:{melee:8,ranged:8,agility:8},resistances:{reflex:8}},updates:[],getRollData:()=>({}),async update(data){this.updates.push(data);for(const [path,value] of Object.entries(data)){const keys=path.split('.');let target=this;for(const key of keys.slice(0,-1))target=target[key]??={};target[keys.at(-1)]=value;}}};a.items.get=id=>a.items.find(item=>item.id===id);docs.set(uuid,a);return a;
}
async function setupAttack(face=15,skill='melee'){
 reset();const attacker=actor('Actor.attacker'),defender=actor('Actor.defender');
 const weapon={id:'w',uuid:'Actor.attacker.Item.w',name:'Schwert',type:'weapon',system:{skill,damage:'1d6',propertyRefs:[]}};
 game.user.targets=new Set([{actor:defender,name:'Zieltoken',document:{uuid:'Scene.s.Token.t'}}]);docs.set('Scene.s.Token.t',{documentName:'Token',actor:defender});
 inputs=[{target:'Scene.s.Token.t'},{}];faces=[face];await startWeaponAttack(attacker,weapon);
 return {attacker,defender,weapon,attack:game.messages.get('m1')};
}
async function defend(attack,face=10,mode='passive',payment='ap'){
 inputs=[{mode,payment},{}];faces=[face];await defendAttack(attack);return game.messages.filter(m=>m.flags?.midgard6?.defense)[0];
}
test('Geringer vergleichender Angriffserfolg verursacht nur leichten Schaden',()=>{
 const r=resolveCombat(evaluateCheck(6,10),evaluateCheck(2,10));assert.equal(r.attackOutcome,'partial');assert.deepEqual(r.allowedKinds,['light']);assert.equal(r.apLoss,0);
});
test('Patt kostet 2 AP; zwei natürliche 20 und zwei natürliche 1 ergeben Patt',()=>{
 for(const face of [1,10,20]){const r=resolveCombat(evaluateCheck(face,8),evaluateCheck(face,8));assert.equal(r.hit,false);assert.equal(r.apLoss,2);assert.equal(r.attackOutcome,'tie');}
});
test('Kritischer Angriffsfehlschlag kostet 4 AP, normale Niederlage 2',()=>{
 assert.equal(resolveCombat(evaluateCheck(1,40),evaluateCheck(2,5)).apLoss,4);
 assert.equal(resolveCombat(evaluateCheck(19,12),evaluateCheck(19,13)).apLoss,2);
});
test('Natürliche 20 schlägt höhere Summe; kritischer Abwehrfehlschlag gibt +2 Schaden',()=>{
 assert.equal(resolveCombat(evaluateCheck(20,5),evaluateCheck(19,20)).attackOutcome,'criticalSuccess');
 const r=resolveCombat(evaluateCheck(10,8),evaluateCheck(1,40));assert.equal(r.damageBonus,2);assert.equal(r.defaultKind,'light');
});
test('Fernkampfangriff erlaubt keine Abwehr mit Faust oder Nahkampfwaffe',()=>{
 assert.deepEqual(defenseModes('ranged').map(([key])=>key),['passive','dodge','shield']);
});
test('Angriffskarte speichert genaues Ziel und Waffensnapshot, keine isolierte Trefferentscheidung',async()=>{
 const {attack,weapon}=await setupAttack();assert.equal(attack.flags.midgard6.attack.target.uuid,'Scene.s.Token.t');
 weapon.system.damage='9d6';assert.equal(attack.flags.midgard6.attack.weapon.system.damage,'1d6');
 assert.match(attack.flavor,/Auswertung im Vergleich/);
});
test('Passive Abwehr ist kostenfrei und bereitet Erfolgsschaden vor',async()=>{
 const {attack,attacker,defender}=await setupAttack(15);const response=await defend(attack,5);
 assert.equal(defender.system.ap.value,10);assert.equal(linkedCombat(response).result.hit,true);
 await finishCombat(response);const damage=game.messages.find(m=>m.flags?.midgard6?.damage);
 assert.ok(damage);assert.equal(damage.flags.midgard6.damage.attackId,attack.id);assert.deepEqual(damage.flags.midgard6.damage.allowedKinds,['heavy','light']);assert.equal(attacker.system.ap.value,10);
});
test('Aktive Abwehr bezahlt 2 AP, auch wenn sie scheitert',async()=>{
 const {attack,defender}=await setupAttack(15);await defend(attack,5,'dodge','ap');assert.equal(defender.system.ap.value,8);
});
test('Aktive Abwehr mit Verzicht auf Aktion funktioniert erschöpft, ohne AP-Zahlung',async()=>{
 const {attack,defender}=await setupAttack();defender.system.ap.value=0;
 const response=await defend(attack,12,'dodge','action');assert.ok(response);assert.equal(defender.system.ap.value,0);assert.equal(response.flags.midgard6.defense.payment,'action');
});
test('Aktive AP-Abwehr bei zu wenig AP und Schild bei Erschöpfung werden blockiert',async()=>{
 const {attack,defender}=await setupAttack();defender.system.ap.value=1;
 assert.equal(await defend(attack,12,'dodge','ap'),undefined);assert.equal(defender.system.ap.value,1);
 defender.system.ap.value=0;assert.equal(await defend(attack,12,'shield','action'),undefined);
});
test('Abgebrochener Abwehr-Würfeldialog verbraucht keine AP',async()=>{
 const {attack,defender}=await setupAttack();inputs=[{mode:'dodge',payment:'ap'},null];await defendAttack(attack);assert.equal(defender.system.ap.value,10);assert.equal(game.messages.size,1);
});
test('Fremdes Ziel kann nicht verteidigt werden; Abwehr lässt sich nicht doppelt bezahlen',async()=>{
 const {attack,defender}=await setupAttack();defender.isOwner=false;await defend(attack);assert.equal(game.messages.size,1);
 defender.isOwner=true;await defend(attack,10,'dodge','ap');assert.equal(defender.system.ap.value,8);
 await defend(attack,10,'dodge','ap');assert.equal(defender.system.ap.value,8);assert.equal(game.messages.size,2);
});
test('Misslungener Angriff verliert AP genau einmal und bei 0 AP keine LP',async()=>{
 const {attack,attacker}=await setupAttack(2);const response=await defend(attack,15);attacker.system.ap.value=1;
 await finishCombat(response);assert.equal(attacker.system.ap.value,0);assert.equal(attacker.system.lp.value,12);
 await finishCombat(response);assert.equal(attacker.system.lp.value,12);assert.equal(game.messages.size,2);
});
test('Kritischer Angriffsmisserfolg verbucht 4 AP',async()=>{
 const {attack,attacker}=await setupAttack(1);const response=await defend(attack,10);await finishCombat(response);assert.equal(attacker.system.ap.value,6);
});
test('Kritischer Abwehr-Misserfolg wird dem vorbereiteten Schaden zugeschlagen',async()=>{
 const {attack}=await setupAttack(15);const response=await defend(attack,1);await finishCombat(response);
 assert.equal(game.messages.find(m=>m.flags?.midgard6?.damage).flags.midgard6.damage.damageBonus,2);
});
test('Schaden kann pro Angriff nur einmal vorbereitet werden',async()=>{
 const {attack}=await setupAttack();const response=await defend(attack,5);await finishCombat(response);await finishCombat(response);
 assert.equal(game.messages.filter(m=>m.flags?.midgard6?.damage).length,1);
});
test('Nur Besitzer des Angreifers oder SL kann dessen Ergebnis abschließen',async()=>{
 const {attack,attacker}=await setupAttack();const response=await defend(attack,5);attacker.isOwner=false;await finishCombat(response);assert.equal(game.messages.size,2);
});
test('Private Angriffe behalten ihre Empfänger bei der Abwehrantwort',async()=>{
 const {attack}=await setupAttack();attack.whisper=['gmOnly'];attack.blind=true;
 const response=await defend(attack,10);assert.deepEqual(response.whisper,['gmOnly']);assert.equal(response.blind,true);
});
test('Geringer Treffer erzeugt eine Schadenskarte nur für leichten Schaden',async()=>{
 const {attack}=await setupAttack(8);const response=await defend(attack,2);await finishCombat(response);
 const damage=game.messages.find(m=>m.flags?.midgard6?.damage).flags.midgard6.damage;
 assert.deepEqual(damage.allowedKinds,['light']);assert.equal(damage.defaultKind,'light');
});
test('Abbruch der Schadensvorbereitung verändert weder AP noch Abschlussbeleg',async()=>{
 const {attack,attacker}=await setupAttack();const response=await defend(attack,5);confirm=false;await finishCombat(response);
 assert.equal(attacker.system.ap.value,10);assert.equal(attacker.flags.midgard6?.combatResolutions,undefined);assert.equal(game.messages.size,2);
});
test('Kritische Abwehr verhindert Schaden und nennt den frei wählbaren Bonuseffekt',()=>{
 const result=resolveCombat(evaluateCheck(15,8),evaluateCheck(20,5));assert.equal(result.hit,false);assert.match(result.criticalNote,/Kritische Abwehr/);
});

test('Passive Abwehr berücksichtigt Verwundung über Reflexe',async()=>{
 const {attack,defender}=await setupAttack();defender.system.lp.value=4;
 const response=await defend(attack);
 assert.equal(response.flags.midgard6.check.resistance,'reflex');assert.deepEqual(response.flags.midgard6.check.conditionSources,['Verwundet']);
});
test('Erschöpfte aktive Abwehr mit Aktionsverzicht erhält Zustandsnachteil',async()=>{
 const {attack,defender}=await setupAttack();defender.system.ap.value=0;
 const response=await defend(attack,10,'dodge','action');assert.deepEqual(response.flags.midgard6.check.conditionSources,['Erschöpft']);
});

test('Waffenangriff ohne Ziel erlaubt Keiner als Wurf ohne Abwehr- oder Schadensautomation',async()=>{reset();const a=actor('Actor.manual');const w={name:'Schwert',type:'weapon',system:{skill:'melee',damage:'1d6'}};inputs=[{target:'none'},{}];faces=[15];await startWeaponAttack(a,w);const m=game.messages.get('m1');assert.equal(m.flags.midgard6.attack,undefined);assert.equal(m.flags.midgard6.manualAttack,true);assert.match(m.flavor,/Keine Ziel- oder Schadensautomation/);assert.equal(a.system.ap.value,10);});

test('Konzentration sperrt aktive Waffenabwehr und gibt passiver Reflexabwehr einen Nachteil',async()=>{const {defender,attack}=await setupAttack();defender.flags.midgard6={ongoingSpells:{focus:{name:'Zauber',status:'active',concentrating:true}}};await defend(attack,10,'dodge');assert.equal(game.messages.filter(m=>m.flags?.midgard6?.defense).length,0);const response=await defend(attack,10,'passive');assert.equal(response.flags.midgard6.check.conditionDisadvantages,1);assert.ok(response.flags.midgard6.check.conditionSources.includes('Konzentration'));assert.equal(defender.system.ap.value,10);});

test('Verknüpfte Waffenspezialisierung wird bei Zielangriff und freiem Wurf vorausgewählt',async()=>{
 for(const manual of [true,false]) {
  reset();const attacker=actor('Actor.attacker'),defender=actor('Actor.defender');
  attacker.items.push({id:'s',name:'Klingen',type:'specialization',system:{skill:'melee',level:2}});
  const weapon={type:'weapon',name:'Schwert',system:{skill:'melee',specializationId:'s',damage:'1d6',propertyRefs:[]}};
  game.actors.filter=()=>[defender];
  const dialogs=[],original=foundry.applications.api.DialogV2.input;
  inputs=[{target:manual?'none':defender.uuid},null];
  foundry.applications.api.DialogV2.input=async options=>{dialogs.push(options);return inputs.shift()??null;};
  try {await startWeaponAttack(attacker,weapon);assert.equal(dialogs.length,2);assert.match(dialogs[1].content,/<option value="s" selected>Klingen/);}
  finally {foundry.applications.api.DialogV2.input=original;}
 }
});
