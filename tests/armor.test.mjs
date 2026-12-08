import test from 'node:test';
import assert from 'node:assert/strict';
import {armorEffects,spellAPCost,equippedArmor} from '../scripts/armor.mjs';
const armor=(name,refs=[],equipped=true,extra=0)=>({name,type:'armor',system:{equipped,quantity:1,propertyRefs:refs,armorSpellAP:extra}});
const ref=(uuid,penaltySkill='')=>({uuid,name:uuid,penaltySkill});
const definition=(penaltySkill,target='armor')=>({type:'property',system:{penaltySkill,propertyTarget:target},testUserPermission:()=>true});
globalThis.game={user:{}};
test('Nur angelegte Rüstung mit vorhandener Menge zählt',()=>{
 const empty=armor('Leerer Eintrag');empty.system.quantity=0;
 const actor={items:[armor('Kette'),armor('Abgelegt',[],false),empty,{type:'equipment',system:{equipped:true}}]};
 assert.deepEqual(equippedArmor(actor).map(i=>i.name),['Kette']);
});
test('Sternensilber: AP-Zuschlag funktioniert unabhängig vom Zaubern-Nachteil',async()=>{
 const actor={items:[armor('Sternensilber',[],true,2),armor('Helm',[],true,0),armor('Abgelegt',[],false,5)]};
 const cost=spellAPCost(actor,{system:{apCost:3}});assert.equal(cost.armor,2);assert.equal(cost.total,5);
 assert.equal((await armorEffects(actor)).bySkill.spellcasting.length,0);
});
test('Zauberbasis beträgt mindestens 1 AP; eingetragene Zuschläge werden addiert',()=>{
 const actor={items:[armor('A',[],true,1),armor('B',[],true,2)]};
 assert.equal(spellAPCost(actor,{system:{apCost:0}}).total,4);
});
test('Alte Zuordnungen ohne Nachteilssnapshot lesen die Definition live',async()=>{
 globalThis.fromUuid=async()=>definition('stealth');
 const actor={items:[armor('Kette',[ref('old')])]};
 const effects=await armorEffects(actor);assert.deepEqual(effects.bySkill.stealth,['Kette']);assert.deepEqual(effects.unresolved,[]);
});
test('Geänderte Definition wird berücksichtigt; Name und alte Metadaten entscheiden nicht',async()=>{
 globalThis.fromUuid=async()=>definition('agility');
 const effects=await armorEffects({items:[armor('Kette',[ref('same','stealth')])]});
 assert.deepEqual(effects.bySkill.agility,['Kette']);assert.deepEqual(effects.bySkill.stealth,[]);
 globalThis.fromUuid=async()=>definition('agility','weapon');
 assert.deepEqual((await armorEffects({items:[armor('Kette',[ref('same','stealth')])]})).bySkill.stealth,[]);
});
test('Unzugängliche Quelle nutzt gespeicherte Zuordnung; unbekannte Wirkung wird gemeldet',async()=>{
 globalThis.fromUuid=async()=>null;
 const effects=await armorEffects({items:[armor('Kette',[ref('known','stealth'),ref('unknown')])]});
 assert.deepEqual(effects.bySkill.stealth,['Kette']);assert.equal(effects.fallback.length,1);assert.equal(effects.unresolved.length,1);
});
test('Mehrere Markierungen derselben Rüstung erzeugen keine doppelten Quellen',async()=>{
 globalThis.fromUuid=async()=>definition('perception');
 const effects=await armorEffects({items:[armor('Helm',[ref('a'),ref('b')])]});
 assert.deepEqual(effects.bySkill.perception,['Helm']);
});

test('Nebenfigur: Rüstung ersetzt manuellen Schutz; Modifikator wird addiert und 0 ist die Untergrenze',async()=>{
 const {armorProtection}=await import('../scripts/armor.mjs');
 const a={type:'npc',system:{armor:7,armorModifier:2},items:[{name:'Kette',type:'armor',system:{equipped:true,quantity:1,protection:3}},{name:'Helm',type:'armor',system:{equipped:true,quantity:1,protection:1}}]};
 assert.equal(armorProtection(a).total,6);assert.equal(armorProtection(a).fromEquipment,true);assert.equal(a.system.armor,7);
 a.system.armorModifier=-9;assert.equal(armorProtection(a).total,0);
});
test('Nebenfigur: Ablegen stellt erhaltenen manuellen Schutz wieder her; leerer Besitz zählt nicht',async()=>{
 const {armorProtection}=await import('../scripts/armor.mjs');
 const gear={name:'Kette',type:'armor',system:{equipped:false,quantity:1,protection:3}};
 const a={type:'npc',system:{armor:2,armorModifier:5},items:[gear]};
 assert.equal(armorProtection(a).total,2);assert.equal(armorProtection(a).fromEquipment,false);
 gear.system.equipped=true;assert.equal(armorProtection(a).total,8);
 gear.system.quantity=0;assert.equal(armorProtection(a).total,2);assert.equal(armorProtection(a).fromEquipment,false);
});
test('Getragene Rüstung mit Schutz 0 schaltet trotzdem auf Ausrüstungsberechnung',async()=>{
 const {armorProtection}=await import('../scripts/armor.mjs');
 const a={type:'npc',system:{armor:8},items:[{name:'Leicht',type:'armor',system:{equipped:true,protection:0}}]};
 assert.equal(armorProtection(a).total,0);assert.equal(armorProtection(a).fromEquipment,true);
});
