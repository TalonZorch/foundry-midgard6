import test from 'node:test';
import assert from 'node:assert/strict';
import {diceFormula,evaluateCheck,specializationBonus,compareChecks,clampResource,damageResources} from '../scripts/rules.mjs';
test('Erfolgsschwellen und natürliche Ergebnisse haben korrekte Priorität',()=>{
  assert.equal(evaluateCheck(14,5).outcome,'failure');
  assert.equal(evaluateCheck(15,5).outcome,'success');
  assert.equal(evaluateCheck(19,11).outcome,'criticalSuccess');
  assert.equal(evaluateCheck(20,0).outcome,'criticalSuccess');
  assert.equal(evaluateCheck(1,40).outcome,'criticalFailure');
});
test('Spezialisierungen: Stufen 1/2/3 ergeben +2/+3/+4',()=>{
  assert.deepEqual([0,1,2,3].map(specializationBonus),[0,2,3,4]);
  assert.throws(()=>specializationBonus(4),RangeError);
});
test('Vor- und Nachteile verrechnen sich vor Begrenzung auf zwei Würfel',()=>{
  assert.equal(diceFormula(2,1),'2d20kh1');
  assert.equal(diceFormula(2,3),'2d20kl1');
  assert.equal(diceFormula(3,3),'1d20');
  assert.equal(diceFormula(9,0),'2d20kh1');
});
test('Wahrscheinlichkeit bei +5 entspricht GRW S.169',()=>{
  const wins=f=>evaluateCheck(f,5).outcome.endsWith('Success')||evaluateCheck(f,5).outcome==='success';
  let normal=0,adv=0,dis=0;
  for(let a=1;a<=20;a++) {normal+=Number(wins(a));for(let b=1;b<=20;b++){adv+=Number(wins(Math.max(a,b)));dis+=Number(wins(Math.min(a,b)));}}
  assert.equal(normal/20,.3);assert.equal(adv/400,.51);assert.equal(dis/400,.09);
});
test('VEW-Kern: natürliche 20 schlägt höhere Summe, doppelte 20/1 sind Patt',()=>{
  assert.deepEqual(compareChecks(evaluateCheck(20,5),evaluateCheck(18,12)),{winner:'a',outcome:'criticalSuccess'});
  assert.equal(compareChecks(evaluateCheck(20,5),evaluateCheck(20,12)).outcome,'tie');
  assert.equal(compareChecks(evaluateCheck(1,50),evaluateCheck(1,5)).outcome,'tie');
  assert.equal(compareChecks(evaluateCheck(1,50),evaluateCheck(2,5)).winner,'b');
  assert.equal(compareChecks(evaluateCheck(10,5),evaluateCheck(9,5)).outcome,'partial');
  assert.equal(compareChecks(evaluateCheck(15,5),evaluateCheck(10,5)).outcome,'success');
});
test('Leichter Schaden bei bereits 0 AP kostet 1 LP; kein Überlauf beim Erschöpfen',()=>{
  assert.deepEqual(damageResources({lp:8,ap:0,damage:6}),{lp:7,ap:0});
  assert.deepEqual(damageResources({lp:8,ap:2,damage:6}),{lp:8,ap:0});
  assert.deepEqual(damageResources({lp:8,ap:0,damage:0}),{lp:8,ap:0});
});
test('Schwerer Schaden: Rüstung schützt nur LP, Ressourcen nie negativ',()=>{
  assert.deepEqual(damageResources({lp:12,ap:12,damage:4,heavy:true,armor:3}),{lp:11,ap:8});
  assert.deepEqual(damageResources({lp:12,ap:12,damage:4,heavy:true,armor:9}),{lp:12,ap:8});
  assert.deepEqual(damageResources({lp:2,ap:2,damage:6,heavy:true,armor:0}),{lp:0,ap:0});
  assert.deepEqual(damageResources({lp:12,ap:12,damage:4,heavy:true,armor:9,ignoreArmor:true}),{lp:8,ap:8});
});
test('Erholung begrenzt sich auf das Maximum',()=>{
  assert.equal(clampResource(15,12),12);assert.equal(clampResource(-5,12),0);
});
