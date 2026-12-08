import {startSpell,respondSpell} from '../scripts/spells.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {initiativeOrder,turnBudget,spendBudget,initiativeValue} from '../scripts/turn-rules.mjs';
import {createCombatClass,configureInitiative,rollDirection,combatantFor,spendTurn,refundTurn,turnContext,renderTurnTracker,syncTurnMarkers} from '../scripts/turns.mjs';
import {rollCheck,rollItem} from '../scripts/rolls.mjs';
import {startWeaponAttack,defendAttack} from '../scripts/combat.mjs';
let queue=null;
let counter=0,input={},messages=[],notices=[],failRoll=false,refreshes=0;
globalThis.game={user:{isGM:true,id:'gm'},settings:{get:()=> 'publicroll'}};
globalThis.ui={notifications:{warn:m=>notices.push(m),info:m=>notices.push(m),error:m=>notices.push(m)},combat:{render:()=>refreshes++}};
globalThis.foundry={utils:{randomID:()=>`receipt${++counter}`},applications:{api:{DialogV2:{input:async()=>queue?.length?queue.shift():input,confirm:async()=>true}}}};
globalThis.ChatMessage={getSpeaker:()=>({})};
globalThis.Roll=class {constructor(formula){this.formula=formula;this.total=2;this.dice=[{results:[{result:10,active:true}]}];}async evaluate(){if(failRoll)throw Error('Würfel kaputt');return this;}async toMessage(data){messages.push(data);const m={...data,id:'msg'+messages.length,isContentVisible:true,visible:true,timestamp:messages.length};game.messages?.set(m.id,m);return m;}};
const updateObject=(object,data)=>{for(const [path,value] of Object.entries(data)){const keys=path.split('.');let target=object;for(const key of keys.slice(0,-1))target=target[key]??={};const leaf=keys.at(-1);if(value&&typeof value==='object'&&!Array.isArray(value)){target[leaf]??={};updateObject(target[leaf],value);}else target[leaf]=value;}};
function member(id,type='character',value=8){const actor={uuid:'Actor.'+id,name:id,type,documentName:'Actor',flags:{},isOwner:true,items:[],system:{lp:{value:12},ap:{value:10},skills:{agility:value,melee:value},bonus:value},async update(data){updateObject(this,data);}};return {id,uuid:'Combat.c.Combatant.'+id,name:id,actor,token:{uuid:'Scene.s.Token.'+id},visible:true,flags:{},canUserModify:()=>true,async update(data){updateObject(this,data);}};}
class Base {
 constructor(list){this.id='c';this.flags={};this.round=0;this.turn=0;this.combatants=list;}
 get started(){return this.round>0;}get turns(){return [...this.combatants].sort((a,b)=>this._sortCombatants(a,b));}get combatant(){return this.turns[this.turn];}
 _sortCombatants(a,b){return a.id.localeCompare(b.id);}async _preUpdate(){} _onUpdate(){}
 async update(data){await this._preUpdate(data,{},game.user);updateObject(this,data);this._onUpdate(data,{},game.user.id);return this;}
 async updateEmbeddedDocuments(type,data){for(const d of data)updateObject(this.combatants.find(c=>c.id===d._id),d);}
 async startCombat(){return this.update({round:1,turn:0});}
}
const Combat=createCombatClass(Base);
function setup(){const list=[member('a'),member('b'),member('n','npc')],combat=new Combat(list);game.user.isGM=true;delete game.combats;game.combat=combat;input={};queue=null;messages=[];notices=[];failRoll=false;combat.flags.midgard6={initiative:{mode:'table',firstRound:['a','b','n'],laterRounds:['a','b','n']},roundEpoch:1};combat.round=1;return {combat,list,a:list[0],b:list[1]};}
test('Tischfolge: beginnende Nebenfigur, dann Spielende, dann übrige SL-Gruppe',()=>{
 const list=[member('p1'),member('p2'),member('n1','npc'),member('n2','npc')];
 const order=initiativeOrder(list,{first:'n1',positions:{p1:1,p2:2,n1:3,n2:3}});
 assert.deepEqual(order.firstRound,['n1','p1','p2','n2']);assert.deepEqual(order.laterRounds,order.firstRound);
 assert.deepEqual(initiativeOrder(list,{first:'n1',positions:{p1:1,p2:2,n1:3,n2:3},reverse:true}).firstRound,['n1','p2','p1','n2']);
});
test('Tischfolge ab Spielfigur behält die SL-Gruppe zusammen',()=>{
 const list=[member('p1'),member('p2'),member('n1','npc'),member('n2','npc')];
 assert.deepEqual(initiativeOrder(list,{first:'p2',positions:{p1:1,p2:2,n1:3,n2:3}}).firstRound,['p2','n1','n2','p1']);
});
test('Statisch: erste Aktion hat Vorrang in Runde 1, danach Beweglichkeit/Bonus; Patt zugunsten Spielfiguren',()=>{
 const list=[member('n','npc',9),member('p','character',9),member('x','character',5)];
 const result=initiativeOrder(list,{mode:'static',first:'x',positions:{n:1,p:2,x:3}});
 assert.deepEqual(result.firstRound,['x','p','n']);assert.deepEqual(result.laterRounds,['p','n','x']);assert.equal(initiativeValue(list[0]),9);
});
test('Statische Gleichstände derselben Art folgen frei gewählten Positionen',()=>{
 const list=[member('a'),member('b')];
 assert.deepEqual(initiativeOrder(list,{mode:'static',first:'a',positions:{a:2,b:1}}).laterRounds,['b','a']);
 assert.throws(()=>initiativeOrder(list,{first:'missing'}));
});
test('Rundenwechsel und Rücksprung verwenden frische Budgets, nie einen alten Verbrauch',()=>{
 const {combat,a}=setup();a.flags.midgard6={economy:{epoch:1,round:1,actionUsed:true,movementUsed:true}};
 assert.equal(turnBudget(combat,a).actionUsed,true);combat.round=2;combat.flags.midgard6.roundEpoch=2;assert.equal(turnBudget(combat,a).actionUsed,false);
 combat.round=1;combat.flags.midgard6.roundEpoch=3;assert.equal(turnBudget(combat,a).actionUsed,false);
});
test('Verteidigungshaltung kostet genau einmal die Aktion und bleibt die Runde bestehen',()=>{
 const {combat,a}=setup(),first=spendBudget(turnBudget(combat,a),'defend','1');
 assert.equal(first.actionUsed,true);assert.equal(first.defending,true);assert.deepEqual(spendBudget(first,'defend','2'),first);assert.throws(()=>spendBudget(first,'action','3'));
 assert.throws(()=>spendBudget(spendBudget(turnBudget(combat,a),'action','1'),'defend','2'));
});
test('Rennen erlaubt eine zweite Bewegung, aber keine zweite Aktion',()=>{
 const {combat,a}=setup();let b=spendBudget(turnBudget(combat,a),'movement','1');b=spendBudget(b,'run','2');b=spendBudget(b,'movement','3');
 assert.equal(b.extraMovement,0);assert.throws(()=>spendBudget(b,'movement','4'));assert.throws(()=>spendBudget(b,'action','5'));
});
test('Aktionsverzicht ist außerhalb des eigenen Zuges erlaubt; reguläre Aktion nicht',async()=>{
 const {combat,b}=setup();await assert.rejects(spendTurn(combat,b,'action'),/nicht an der Reihe/);
 await spendTurn(combat,b,'defend');assert.equal(turnBudget(combat,b).defending,true);
 b.actor.isOwner=false;await assert.rejects(spendTurn(combat,b,'defend'),/Schreibrechte/);
});
test('Rückgabe einer fehlgeschlagenen Aktion bewahrt separat verbrauchte Bewegung',async()=>{
 const {combat,a}=setup(),r=await spendTurn(combat,a,'action');await spendTurn(combat,a,'movement');await refundTurn(r);
 assert.equal(turnBudget(combat,a).actionUsed,false);assert.equal(turnBudget(combat,a).movementUsed,true);
});
test('Alte Rückgabe verändert keine neue Runde oder andere Aktionsbuchung',async()=>{
 const {combat,a}=setup(),r=await spendTurn(combat,a,'action');combat.flags.midgard6.roundEpoch=2;await refundTurn(r);assert.equal(turnBudget(combat,a).actionUsed,false);
 const next=await spendTurn(combat,a,'action');await refundTurn(r);assert.equal(turnBudget(combat,a).actionReceipt,next.after.actionReceipt);
});
test('Tokenzuordnung ist exakt; mehrere Tokens desselben Actors erfordern konkreten Token',()=>{
 const {combat,a}=setup(),clone=member('clone');clone.actor=a.actor;combat.combatants.push(clone);
 assert.throws(()=>combatantFor(a.actor),/Mehrere/);assert.equal(combatantFor(a.actor,'Scene.s.Token.a').combatant,a);
});
test('Abgebrochener Würfeldialog verbraucht keine Aktion; erfolgreiche Aktion sperrt zweite',async()=>{
 const {combat,a}=setup();input=null;await rollCheck(a.actor,{label:'Angriff',value:8,skill:'melee',context:turnContext(a.actor,'action')});assert.equal(turnBudget(combat,a).actionUsed,false);
 input={};await rollCheck(a.actor,{label:'Angriff',value:8,skill:'melee',context:turnContext(a.actor,'action')});assert.equal(turnBudget(combat,a).actionUsed,true);
 await assert.rejects(rollCheck(a.actor,{label:'Angriff',value:8,skill:'melee',context:turnContext(a.actor,'action')}),/bereits verbraucht/);assert.equal(messages.length,1);
});
test('Technischer Würfelfehler gibt Aktion und bezahlte AP zurück',async()=>{
 const {combat,a}=setup();failRoll=true;
 await assert.rejects(rollCheck(a.actor,{label:'Zauber',value:8,spell:{system:{apCost:2}},context:turnContext(a.actor,'action')}),/Würfel kaputt/);
 assert.equal(turnBudget(combat,a).actionUsed,false);assert.equal(a.actor.system.ap.value,10);
});
test('Freie Aktionsausnahme verbraucht keine Aktion, bezahlt aber weiterhin Zauber-AP',async()=>{
 const {combat,a}=setup();input={freeAction:true};await rollCheck(a.actor,{label:'Zauber',value:8,spell:{system:{apCost:2}},context:turnContext(a.actor,'action')});
 assert.equal(turnBudget(combat,a).actionUsed,false);assert.equal(a.actor.system.ap.value,8);
});
test('Ein Rundenwechsel während des Würfeldialogs verhindert alte Aktionsbuchung',async()=>{
 const {combat,a}=setup(),context=turnContext(a.actor,'action');await combat.update({round:2});
 await assert.rejects(context.acquire(),/Kampfrunde/);assert.equal(turnBudget(combat,a).actionUsed,false);
});
test('Vor Kampfbeginn wird die Initiative eingerichtet; W6 wird nur für Tischrichtung gewürfelt',async()=>{
 const {combat}=setup();combat.round=0;combat.flags={};input={mode:'table',first:'a',direction:'roll',position0:1,position1:2,position2:3};
 assert.equal(await configureInitiative(combat),true);assert.equal(combat.flags.midgard6.initiative.pendingDirection,true);assert.equal(messages.length,0);
 await combat.startCombat();assert.equal(combat.round,1);assert.equal(combat.combatant.id,'a');assert.equal(combat.flags.midgard6.roundEpoch,1);
 await assert.rejects(rollDirection(combat),/erste Aktion/);await combat.nextTurn();assert.equal(combat.turn,0);
 await spendTurn(combat,combat.combatant,'action');await rollDirection(combat);assert.equal(combat.flags.midgard6.initiative.die,2);assert.equal(messages.length,1);assert.equal(await rollDirection(combat),false);
});
test('Dokumentklasse sortiert statisch ab Runde 2 anders, ohne erste Figur doppelt einzufügen',async()=>{
 const {combat}=setup();combat.flags.midgard6.initiative={mode:'static',firstRound:['b','a','n'],laterRounds:['n','a','b']};
 assert.deepEqual(combat.turns.map(c=>c.id),['b','a','n']);await combat.update({round:2});assert.deepEqual(combat.turns.map(c=>c.id),['n','a','b']);assert.equal(turnBudget(combat,combat.combatants[0]).actionUsed,false);
});
test('Kein eingerichteter aktiver Kampf bedeutet keine Aktionsautomatik',()=>{
 const {combat,a}=setup();combat.round=0;assert.deepEqual(turnContext(a.actor,'action'),{});combat.round=1;combat.flags={};assert.deepEqual(turnContext(a.actor,'action'),{});
});
test('Handlungsunfähige oder besiegte Figuren können keinen Verbrauch auslösen',async()=>{
 const {combat,a}=setup();a.actor.system.lp.value=0;await assert.rejects(spendTurn(combat,a,'action'),/handlungsunfähig/);
 a.actor.system.lp.value=12;a.defeated=true;await assert.rejects(spendTurn(combat,a,'movement'),/besiegt/);
});
test('Native Tracker-Erweiterung verbirgt versteckte Gegner vor Spielern',()=>{
 const {combat,a,b}=setup();b.hidden=true;combat.combatants[2].visible=false;game.user.isGM=false;
 class Node{constructor(){this.children=[];}append(c){this.children.push(c);}addEventListener(){}querySelector(){return null;}remove(){}}
 const root=new Node();root.ownerDocument={createElement:()=>new Node()};renderTurnTracker({viewed:combat},root);
 const panel=root.children[0];assert.equal(panel.children.filter(c=>c.className==='m6-turn-row').length,1);
});

function linkedSetup(){
 const s=setup();game.messages=new Map();game.messages.filter=fn=>[...game.messages.values()].filter(fn);game.messages.find=fn=>[...game.messages.values()].find(fn);
 game.user.targets=new Set([{name:'Ziel',actor:s.b.actor,document:{uuid:s.b.token.uuid}}]);game.actors={filter:()=>[]};
 const docs=new Map([[s.a.actor.uuid,s.a.actor],[s.b.actor.uuid,s.b.actor],[s.b.token.uuid,{documentName:'Token',actor:s.b.actor}]]);
 globalThis.fromUuid=async uuid=>docs.get(uuid)??null;
 return {...s,weapon:{uuid:'Actor.a.Item.s',name:'Schwert',system:{skill:'melee',damage:'1d6',propertyRefs:[]}}};
}
test('Verknüpfter Waffenangriff und aktive Abwehr per Haltung verbrauchen die richtigen Aktionen',async()=>{
 const {combat,a,b,weapon}=linkedSetup();queue=[{target:b.token.uuid},{}];await startWeaponAttack(a.actor,weapon);
 const attack=game.messages.get('msg1');assert.equal(turnBudget(combat,a).actionUsed,true);assert.equal(turnBudget(combat,b).actionUsed,false);
 queue=[{mode:'dodge',payment:'action'},{}];await defendAttack(attack);
 assert.equal(turnBudget(combat,b).defending,true);assert.equal(b.actor.system.ap.value,10);
 // A specifically declared free attack still permits the established stance.
 queue=[{target:b.token.uuid},{freeAction:true}];await startWeaponAttack(a.actor,weapon);
 queue=[{mode:'dodge',payment:'action'},{}];await defendAttack(game.messages.get('msg3'));
 assert.equal(messages.length,4);assert.equal(turnBudget(combat,b).defending,true);
});
test('Eine zuvor verbrauchte Aktion verhindert den ersten Wechsel in Verteidigungshaltung',async()=>{
 const {combat,a,b,weapon}=linkedSetup();combat.turn=1;await spendTurn(combat,b,'action');combat.turn=0;
 queue=[{target:b.token.uuid},{}];await startWeaponAttack(a.actor,weapon);
 queue=[{mode:'dodge',payment:'action'},{}];await defendAttack(game.messages.get('msg1'));
 assert.equal(messages.length,1);assert.equal(turnBudget(combat,b).defending,false);assert.equal(b.actor.system.ap.value,10);
});
test('Verspätete Abwehr auf Angriff aus früherer Runde verbraucht keine neue Aktion',async()=>{
 const {combat,a,b,weapon}=linkedSetup();queue=[{target:b.token.uuid},{}];await startWeaponAttack(a.actor,weapon);await combat.update({round:2});
 queue=[{mode:'dodge',payment:'action'},{}];await defendAttack(game.messages.get('msg1'));
 assert.equal(messages.length,1);assert.equal(turnBudget(combat,b).actionUsed,false);assert.ok(notices.some(n=>n.includes('anderen Kampfrunde')));
});
test('Konkreter Zaubergegenstand wird automatisch an die Aktion angebunden',async()=>{
 const {combat,a}=setup();await rollItem(a.actor,{name:'Zauber',type:'spell',system:{apCost:2}},'check');
 assert.equal(turnBudget(combat,a).actionUsed,true);assert.equal(a.actor.system.ap.value,8);
});

test('SL kann interne Reihenfolge einer gemeinsamen Gruppe explizit festlegen',()=>{
 const list=[member('p'),member('n1','npc'),member('n2','npc')];
 assert.deepEqual(initiativeOrder(list,{first:'p',positions:{p:1,n1:2,n2:2},tieOrder:{n1:2,n2:1}}).firstRound,['p','n2','n1']);
});
test('Rundenwechsel löscht eine Verteidigungshaltung und gewährte Laufbewegung',async()=>{
 const {combat,a,b}=setup();await spendTurn(combat,b,'defend');await spendTurn(combat,a,'run');
 await combat.update({round:2});assert.equal(turnBudget(combat,b).defending,false);assert.equal(turnBudget(combat,a).extraMovement,0);assert.equal(turnBudget(combat,a).actionUsed,false);
});

test('Richtungswurf liest aktuellen Combat statt einer alten Referenz aus dem gerenderten Button',async()=>{
 const {combat:old}=setup();old.flags.midgard6.initiative={mode:'table',first:'a',positions:{a:1,b:2,n:3},pendingDirection:true,firstRound:['a','b','n'],laterRounds:['a','b','n']};
 const live=new Combat([member('a'),member('b'),member('n','npc')]);live.flags=structuredClone(old.flags);live.round=1;
 game.combat=live;game.combats=new Map([['c',live]]);await spendTurn(live,live.combatants[0],'action');
 assert.equal(turnBudget(old,old.combatants[0]).actionUsed,false);
 assert.equal(await rollDirection(old),true);assert.equal(live.flags.midgard6.initiative.pendingDirection,false);assert.equal(messages.length,1);
});
class CachedBase extends Base {
 constructor(list){super(list);this.cached=[...list];this.setupCount=0;}
 get turns(){return this.cached;}
 setupTurns(){this.setupCount++;this.cached=[...this.combatants].sort((a,b)=>this._sortCombatants(a,b));return this.cached;}
}
const CachedCombat=createCombatClass(CachedBase);
test('Kampfbeginn synchronisiert gecachte native Reihenfolge mit der gewählten Startfigur',async()=>{
 setup();const combat=new CachedCombat([member('a'),member('b'),member('n','npc')]);game.combat=combat;
 combat.flags.midgard6={initiative:{mode:'table',first:'b',firstRound:['b','a','n'],laterRounds:['b','a','n']}};
 await combat.startCombat();assert.equal(combat.combatant.id,'b');assert.ok(combat.setupCount>=2);
});
test('Richtungsänderung baut gecachte native Reihenfolge sofort neu auf',async()=>{
 setup();const combat=new CachedCombat([member('a'),member('b'),member('n','npc')]);game.combat=combat;combat.round=1;
 combat.flags.midgard6={roundEpoch:1,initiative:{mode:'table',first:'a',positions:{a:1,b:3,n:2},pendingDirection:true,firstRound:['a','b','n'],laterRounds:['a','b','n']}};
 await spendTurn(combat,combat.combatants[0],'action');await rollDirection(combat);
 assert.deepEqual(combat.turns.map(c=>c.id),['a','n','b']);assert.equal(combat.combatant.id,'a');
});
test('Bestehender Kampf kann nach bestätigtem Abgleich seine tatsächliche erste Aktion verwenden',async()=>{
 const {combat,a}=setup();combat.flags.midgard6.initiative={mode:'table',first:'b',positions:{a:1,b:2,n:3},pendingDirection:true,firstRound:['b','a','n'],laterRounds:['b','a','n']};combat.turn=1;
 await spendTurn(combat,a,'action');const receipt=turnBudget(combat,a).actionReceipt;
 assert.equal(await rollDirection(combat),true);assert.equal(combat.flags.midgard6.initiative.first,'a');assert.equal(combat.combatant.id,'a');assert.equal(turnBudget(combat,a).actionReceipt,receipt);
});
test('Abgelehnter Abgleich verändert weder Beginn noch Verbrauch und würfelt nicht',async()=>{
 const {combat,a}=setup();combat.flags.midgard6.initiative={mode:'table',first:'b',positions:{a:1,b:2,n:3},pendingDirection:true,firstRound:['b','a','n'],laterRounds:['b','a','n']};combat.turn=1;
 await spendTurn(combat,a,'action');const original=foundry.applications.api.DialogV2.confirm;foundry.applications.api.DialogV2.confirm=async()=>false;
 try{assert.equal(await rollDirection(combat),false);}finally{foundry.applications.api.DialogV2.confirm=original;}
 assert.equal(combat.flags.midgard6.initiative.first,'b');assert.equal(turnBudget(combat,a).actionUsed,true);assert.equal(messages.length,0);
});
test('Alte Würfelreferenz erkennt eine bereits im aktuellen Combat gewechselte Runde',async()=>{
 const {combat:old,a}=setup(),context=turnContext(a.actor,'action');
 const live=new Combat([member('a'),member('b'),member('n','npc')]);live.flags=structuredClone(old.flags);live.flags.midgard6.roundEpoch=2;live.round=2;game.combat=live;game.combats=new Map([['c',live]]);
 await assert.rejects(context.acquire(),/Kampfrunde/);assert.equal(turnBudget(live,live.combatants[0]).actionUsed,false);
});


class MarkerBase extends CachedBase {
  constructor(list){super(list);this.marker=null;this.markerRefreshes=0;}
  _updateTurnMarkers(){this.marker=this.combatant?.id;this.markerRefreshes++;}
  // Emulate a native update path which leaves turn index 0 / a round-only change stale.
  _onUpdate(changed){if(changed.turn)this._updateTurnMarkers();}
}
const MarkerCombat=createCombatClass(MarkerBase);
function markerSetup(){
 setup();const combat=new MarkerCombat([member('a'),member('orc','npc')]);game.combat=combat;combat.round=1;
 combat.flags.midgard6={initiative:{mode:'table',first:'a',firstRound:['a','orc'],laterRounds:['a','orc']},roundEpoch:1};combat.setupTurns();return combat;
}
test('Rundenwechsel vom letzten Gegner auf Turn 0 aktualisiert den Tokenmarker nach nativem Update',async()=>{
 const combat=markerSetup();combat.turn=1;combat._updateTurnMarkers();assert.equal(combat.marker,'orc');
 await combat.update({round:2,turn:0});assert.equal(combat.combatant.id,'a');assert.equal(combat.marker,'a');
});
test('Zugwechsel auf Index 0 ohne Rundenwechsel aktualisiert den Tokenmarker',async()=>{
 const combat=markerSetup();combat.turn=1;combat._updateTurnMarkers();await combat.update({turn:0});assert.equal(combat.marker,'a');
});
test('Statischer Rundenwechsel aktualisiert Marker auch bei gleichbleibendem Turnindex',async()=>{
 const combat=markerSetup();combat.flags.midgard6.initiative.firstRound=['orc','a'];combat.setupTurns();combat._updateTurnMarkers();assert.equal(combat.marker,'orc');
 await combat.update({round:2});assert.equal(combat.marker,'a');
});
test('Canvas-Neuaufbau stellt den Marker des aktuellen Zuges wieder her; inaktive Kämpfe bleiben unberührt',()=>{
 const combat=markerSetup();syncTurnMarkers(combat);assert.equal(combat.marker,'a');const count=combat.markerRefreshes;
 combat.isActive=false;syncTurnMarkers(combat);assert.equal(combat.markerRefreshes,count);
});
test('Richtungsanzeige erklärt den Wechsel bei zwei Figuren und nennt aktuellen Teilnehmer',()=>{
 const combat=markerSetup();combat.flags.midgard6.initiative.die=2;
 class Node{constructor(){this.children=[];}append(c){this.children.push(c);}addEventListener(){}querySelector(){return null;}remove(){}}
 const root=new Node();root.ownerDocument={createElement:()=>new Node()};renderTurnTracker({viewed:combat},root);
 const texts=root.children[0].children.map(c=>c.textContent??'').join(' ');
 assert.match(texts,/W6 2/);assert.match(texts,/Bei zwei Teilnehmern bleibt der Wechsel gleich/);assert.match(texts,/Reihenfolge: a → orc/);assert.match(texts,/Am Zug: a/);
});


test('Magieablauf verbraucht eine Aktion; aktive Zauberabwehr kann auf eigene Aktion verzichten',async()=>{
 const {combat,a,b}=linkedSetup();a.actor.system.skills.spellcasting=8;
 game.user.targets=new Set([{actor:b.actor,name:b.name,document:{uuid:b.token.uuid}}]);
 queue=[{target0:true},{}];await startSpell(a.actor,{name:'Magie',type:'spell',system:{spellMode:'attack',apCost:3}});
 assert.equal(turnBudget(combat,a).actionUsed,true);assert.equal(a.actor.system.ap.value,7);
 queue=[{mode:'dodge',payment:'action'},{}];await respondSpell(game.messages.get('msg1'),b.token.uuid);
 assert.equal(turnBudget(combat,b).defending,true);assert.equal(b.actor.system.ap.value,10);
});
