import test from 'node:test';
import assert from 'node:assert/strict';
import {conditionState,conditionEffects} from '../scripts/conditions.mjs';
const actor=(lp=8,ap=4,conditions={})=>({system:{lp:{value:lp},ap:{value:ap},conditions}});
test('Alte Figuren ohne Zustandsdaten verwenden LP/AP und Schwelle 4',()=>{
  const a=actor(4,0);delete a.system.conditions;
  assert.equal(conditionState(a).wounded,true);assert.equal(conditionState(a).exhausted,true);
  a.system.lp.value=5;a.system.ap.value=1;
  assert.equal(conditionState(a).wounded,false);assert.equal(conditionState(a).exhausted,false);
});
test('Verwundbar kann Schwelle 6 verwenden; 0 LP macht handlungsunfähig',()=>{
  assert.equal(conditionState(actor(6,4,{woundThreshold:6})).wounded,true);
  assert.equal(conditionState(actor(0)).incapacitated,true);
  const state=conditionState(actor(0,4,{allowIncapacitated:true}));
  assert.equal(state.incapacitated,false);assert.equal(state.dying,true);
});
test('Zustände können zusätzlich aktiviert oder für Regelausnahmen ausgesetzt werden',()=>{
  assert.equal(conditionState(actor(8,4,{exhaustion:'on',wounds:'on'})).exhausted,true);
  assert.equal(conditionState(actor(8,4,{wounds:'on'})).wounded,true);
  const state=conditionState(actor(4,0,{exhaustion:'off',wounds:'off'}));
  assert.equal(state.exhausted,false);assert.equal(state.wounded,false);
  assert.equal(state.exhaustedByAP,true);assert.equal(state.woundedByLP,true);
});
test('Erschöpfung und Verwundung liefern je einen Nachteil; geistige Probe nur Erschöpfung',()=>{
  assert.deepEqual(conditionEffects(actor(4,0),{skill:'melee'}).sources,['Erschöpft','Verwundet']);
  assert.deepEqual(conditionEffects(actor(4,0),{skill:'education'}).sources,['Erschöpft']);
});
test('Verwundung betrifft Reflexe und Zähigkeit, nicht Willenskraft',()=>{
  for(const resistance of ['reflex','toughness'])assert.equal(conditionEffects(actor(4),{resistance}).disadvantages,1);
  assert.equal(conditionEffects(actor(4),{resistance:'will'}).disadvantages,0);
});
test('Körperlicher Einsatz einer Fertigkeit kann explizit abweichen',()=>{
  assert.equal(conditionEffects(actor(4),{skill:'melee',physical:false}).disadvantages,0);
  assert.equal(conditionEffects(actor(4),{skill:'craft',physical:true}).disadvantages,1);
});
