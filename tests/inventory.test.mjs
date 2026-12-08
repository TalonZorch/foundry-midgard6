import test from 'node:test';
import assert from 'node:assert/strict';
import {inventoryLoad,weaponSpecialization} from '../scripts/inventory.mjs';
import {carryingState} from '../scripts/rules.mjs';

test('Winzige Gegenstände und Münzen zählen gemeinsam je volle 100 Stück',()=>{
  assert.equal(carryingState({items:[{quantity:99,tiny:true,weight:9}]}).load,0);
  assert.equal(carryingState({items:[{quantity:99,tiny:true}],coins:1}).load,1);
  assert.equal(carryingState({items:[{quantity:250,tiny:true}],coins:150}).load,4);
});
test('Rucksack entlastet nur bis zur Kapazität vorhandener Rucksäcke; Überschuss bleibt Last',()=>{
  const packed={quantity:3,weight:1,inBackpack:true};
  assert.equal(carryingState({items:[packed]}).load,3);
  assert.equal(carryingState({items:[{backpack:true,quantity:1,weight:1},packed]}).load,2);
  const info=inventoryLoad([{backpack:true,quantity:1,weight:1},packed]);
  assert.equal(info.backpackCapacity,2);assert.equal(info.packedLoad,3);assert.equal(info.backpackOverflow,true);
});
test('Winzige Gegenstände belegen Rucksackkapazität und werden nicht doppelt entlastet',()=>{
  const bag={backpack:true,quantity:1,weight:0};
  assert.equal(carryingState({items:[bag,{quantity:299,tiny:true,inBackpack:true}],coins:1}).load,1);
  assert.equal(carryingState({items:[bag,{quantity:2,weight:1,inBackpack:true},{quantity:99,tiny:true,inBackpack:true}],coins:1}).load,1);
});
test('Getragene Kleidung und Rüstung entlasten; bereit schließt Verstauen aus',()=>{
  assert.equal(carryingState({items:[{wornClothing:true,quantity:1,weight:2},{wornArmor:true,quantity:1,weight:3}]}).load,0);
  assert.equal(carryingState({items:[{backpack:true,quantity:1},{quantity:1,weight:2,inBackpack:true,equipped:true}]}).load,2);
});
test('Waffenverknüpfung gilt nur für vorhandene passende Spezialisierung der Spielfigur',()=>{
  const spec={id:'s',type:'specialization',system:{skill:'melee'}};
  const actor={type:'character',items:new Map([['s',spec]])};
  const weapon={system:{skill:'melee',specializationId:'s'}};
  assert.equal(weaponSpecialization(actor,weapon),'s');
  actor.type='npc';assert.equal(weaponSpecialization(actor,weapon),'');actor.type='character';
  weapon.system.skill='ranged';assert.equal(weaponSpecialization(actor,weapon),'');
  actor.items.clear();assert.equal(weaponSpecialization(actor,weapon),'');
});
