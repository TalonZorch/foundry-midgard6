import test from 'node:test';
import assert from 'node:assert/strict';
import {weaponPenetration,targetProtection,effectiveProtection} from '../scripts/weapons.mjs';
import {applyDamageFromMessage,damagePreview,damageTargetChoices,rollWeaponDamage} from '../scripts/damage.mjs';
let inputs=[],confirmed=true,notices=[],lastConfirm=null,docs=new Map(),rolls=[];
globalThis.foundry={applications:{api:{DialogV2:{input:async()=>inputs.shift()??null,confirm:async options=>{lastConfirm=options;return typeof confirmed==='function'?confirmed():confirmed;}}}}};
globalThis.ui={notifications:{warn:m=>notices.push(m),info:m=>notices.push(m),error:m=>notices.push(m)}};
globalThis.ChatMessage={getSpeaker:({actor})=>({actor:actor.id})};
globalThis.fromUuid=async uuid=>docs.get(uuid)??null;
globalThis.Roll=class {constructor(formula){this.formula=formula;this.total=5;}async evaluate(){return this;}async toMessage(data,options){rolls.push({data,options});return data;}static validate(){return true;}};
function actor(uuid='Actor.target',{lp=12,ap=10,protection=4,npc=true,owner=true}={}) {
 const a={uuid,id:uuid,name:'Ziel',documentName:'Actor',type:npc?'npc':'character',isOwner:owner,flags:{},items:[],system:{lp:{value:lp,max:lp},ap:{value:ap,max:ap},armor:protection},updates:[],getRollData:()=>({}),
 async update(data){this.updates.push(data);for(const [path,value] of Object.entries(data)){let node=this;const keys=path.split('.');for(const k of keys.slice(0,-1))node=node[k]??={};node[keys.at(-1)]=value;}}};docs.set(uuid,a);return a;
}
function reset() {inputs=[];confirmed=true;notices=[];lastConfirm=null;docs=new Map();rolls=[];globalThis.game={user:{id:'gm',targets:new Set()},actors:{filter:()=>[]},settings:{get:()=> 'publicroll'}};}
function message(targets=[{uuid:'Actor.target',name:'Ziel'}]){return {id:'msg1',isContentVisible:true,flags:{midgard6:{damage:{amount:5,penetration:2,weaponName:'Waffe',targets}}}};}
function choice(kind='heavy',extra={}){inputs=[{target:'Actor.target',kind,protection:'',penetration:2,...extra}];}
const def=(effect='penetration',target='weapon')=>({name:'Umbenannt',type:'property',system:{weaponEffect:effect,propertyTarget:target},testUserPermission:()=>true});
test('Durchdringend senkt Schutz bis mindestens 0; kein LP-Schutz bei leichtem Schaden',()=>{
 reset();assert.equal(effectiveProtection(4,2),2);assert.equal(effectiveProtection(1,3),0);
 const a=actor();assert.deepEqual(damagePreview(a,5,'heavy',4,2).after,{lp:9,ap:5});
 assert.deepEqual(damagePreview(a,5,'light',4,2).after,{lp:12,ap:5});
 a.system.ap.value=0;assert.deepEqual(damagePreview(a,5,'light',4,2).after,{lp:11,ap:0});
});
test('Zielschutz: getragene Rüstung und Helm gelten auch für Nebenfiguren',()=>{
 reset();const a=actor('Actor.pc',{npc:false});
 a.items=[{type:'armor',system:{equipped:true,protection:3}},{type:'armor',system:{equipped:true,protection:1}},{type:'armor',system:{equipped:false,protection:9}}];
 assert.equal(targetProtection(a),4);a.type='npc';a.system.armor=2;assert.equal(targetProtection(a),4);
});
test('Waffenwirkung kommt aus Definition, nicht aus dem Namen; stärkster Wert statt Addition',async()=>{
 reset();docs.set('trait1',def());docs.set('trait2',def());
 const weapon={system:{propertyRefs:[{uuid:'trait1',name:'A',value:2},{uuid:'trait2',name:'B',value:3}]}};
 assert.equal((await weaponPenetration(weapon)).value,3);
 docs.set('trait1',def(''));docs.set('trait2',def('','armor'));
 assert.equal((await weaponPenetration(weapon)).value,0);
});
test('Fehlende Waffenquelle nutzt Snapshot oder kennzeichnet ungeklärte Wirkung',async()=>{
 reset();const result=await weaponPenetration({system:{propertyRefs:[{uuid:'known',name:'A',weaponEffect:'penetration',value:2},{uuid:'unknown',name:'B',value:9}]}});
 assert.equal(result.value,2);assert.deepEqual(result.fallback,['A']);assert.deepEqual(result.unresolved,['B']);
});
test('Schadenskarte bewahrt Waffe, Ziel und Durchdringend vom Zeitpunkt des Wurfs',async()=>{
 reset();const source=actor('Actor.attacker');docs.set('trait',def());
 const tokenActor=actor();game.user.targets=new Set([{actor:tokenActor,name:'Tokenziel',document:{uuid:'Scene.s.Token.t'}}]);
 const weapon={uuid:'Actor.attacker.Item.w',name:'Testwaffe',system:{damage:'1d6',propertyRefs:[{uuid:'trait',value:2}]}};
 await rollWeaponDamage(source,weapon);const data=rolls[0].data.flags.midgard6.damage;
 assert.equal(data.penetration,2);assert.equal(data.weaponUuid,weapon.uuid);assert.equal(data.amount,5);assert.equal(data.targets[0].uuid,'Scene.s.Token.t');
 weapon.system.propertyRefs[0].value=9;game.user.targets.clear();assert.equal(data.penetration,2);assert.equal(data.targets.length,1);
});
test('Bestätigte Anwendung verrechnet Durchdringend nur mit LP-Schutz',async()=>{
 reset();const target=actor();choice();const receipt=await applyDamageFromMessage(message());
 assert.equal(target.system.lp.value,9);assert.equal(target.system.ap.value,5);assert.equal(receipt.effectiveProtection,2);
 assert.match(lastConfirm.content,/4 − Durchdringend 2/);assert.equal(target.flags.midgard6.damageApplications.msg1.amount,5);
});
test('Abbruch in Auswahl oder Vorschau verändert keine Ressourcen',async()=>{
 reset();const target=actor();inputs=[null];await applyDamageFromMessage(message());assert.equal(target.updates.length,0);
 choice();confirmed=false;await applyDamageFromMessage(message());assert.equal(target.updates.length,0);
});
test('Fremdes Ziel ohne Eigentumsrechte wird nicht verändert',async()=>{
 reset();const target=actor('Actor.target',{owner:false});choice();await applyDamageFromMessage(message());
 assert.equal(target.updates.length,0);assert.ok(notices.some(m=>m.includes('Besitzer')));
});
test('Verdeckter Wurf ist nicht über die Aktion auswertbar',async()=>{
 reset();const target=actor();choice();const msg=message();msg.isContentVisible=false;await applyDamageFromMessage(msg);assert.equal(target.updates.length,0);
});
test('Derselbe Schadenswurf wird auf dasselbe Ziel nur einmal angewendet',async()=>{
 reset();const target=actor();choice();await applyDamageFromMessage(message());choice();await applyDamageFromMessage(message());assert.equal(target.updates.length,1);
});
test('Verschiedene nicht verknüpfte Tokens behalten getrennte Ressourcen und Belege',async()=>{
 reset();const base=actor('Actor.base'),a=actor('Scene.s.Token.a.Actor.base'),b=actor('Scene.s.Token.b.Actor.base');
 docs.set('Scene.s.Token.a',{documentName:'Token',actor:a});docs.set('Scene.s.Token.b',{documentName:'Token',actor:b});
 const msg=message([{uuid:'Scene.s.Token.a',name:'A'},{uuid:'Scene.s.Token.b',name:'B'}]);
 choice('heavy',{target:'Scene.s.Token.a'});await applyDamageFromMessage(msg);choice('heavy',{target:'Scene.s.Token.b'});await applyDamageFromMessage(msg);
 assert.equal(a.system.lp.value,9);assert.equal(b.system.lp.value,9);assert.equal(base.system.lp.value,12);
});
test('Mehrere Ziele verlangen eine ausdrückliche Auswahl; gelöschtes Ziel wird nicht ersetzt',async()=>{
 reset();actor('Actor.a');actor('Actor.b');
 const result=await damageTargetChoices(message([{uuid:'Actor.a',name:'A'},{uuid:'Actor.b',name:'B'}]).flags.midgard6.damage);assert.equal(result.proposed,'');
 game.actors={filter:predicate=>[...docs.values()].filter(predicate)};
 const missing=await damageTargetChoices(message([{uuid:'Actor.deleted',name:'Gelöscht'}]).flags.midgard6.damage);assert.equal(missing.proposed,'');
});
test('Während der Vorschau geänderte Zielwerte führen zum Abbruch',async()=>{
 reset();const target=actor();choice();confirmed=()=>{target.system.lp.value=11;return true;};
 await applyDamageFromMessage(message());assert.equal(target.updates.length,0);assert.equal(target.system.lp.value,11);
});
test('Manueller Schutz 0 ist gültig; ungültige Eingabe wird nicht als 0 interpretiert',async()=>{
 reset();const target=actor();choice('heavy',{protection:'0'});await applyDamageFromMessage(message());assert.equal(target.system.lp.value,7);
 reset();const second=actor();choice('heavy',{protection:'abc'});await applyDamageFromMessage(message());assert.equal(second.updates.length,0);
});
test('Schadensart muss bewusst gewählt werden',async()=>{
 reset();const target=actor();choice('');await applyDamageFromMessage(message());assert.equal(target.updates.length,0);
});
test('Aus geringem Angriffserfolg abgeleitete Karte erlaubt keinen schweren Schaden',async()=>{
 reset();const target=actor();const msg=message();msg.flags.midgard6.damage.allowedKinds=['light'];choice('heavy');
 await applyDamageFromMessage(msg);assert.equal(target.updates.length,0);
});

test('Nebenfigur: automatische Schadensanwendung verwendet getragenen Schutz plus Modifikator',async()=>{
 reset();const a=actor('Actor.target',{protection:9});a.system.armorModifier=1;
 a.items=[{name:'Kette',type:'armor',system:{equipped:true,quantity:1,protection:3}}];choice();
 await applyDamageFromMessage(message());
 assert.equal(a.system.lp.value,9);assert.equal(a.system.ap.value,5);
 assert.equal(a.flags.midgard6.damageApplications.msg1.protection,4);
 assert.equal(a.system.armor,9);
});
