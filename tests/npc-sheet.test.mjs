// NSC-Bogen nach GRW S. 267–272: Kompetenz zieht Baukastenwerte mit, Sonderfälle LP „—“ / AP „—“.
import test from 'node:test';
import assert from 'node:assert/strict';
import {followCompetence, limitResources, resourceRules, damageResources} from '../scripts/rules.mjs';
import {conditionState} from '../scripts/conditions.mjs';
import {actorAcceptsItem} from '../scripts/features.mjs';

const npc = (extra = {}) => ({competence:3, bonus:11, lp:{value:13, max:13}, ap:{value:15, max:15}, ...extra});

test('S. 272: Kompetenz 3 → 5 zieht Bonus, LP und AP mit, volle Ressourcen bleiben voll', () => {
  assert.deepEqual(followCompetence(npc(), 5), {bonus:13, lp:{max:15, value:15}, ap:{max:25, value:25}});
});
test('Von Hand angepasste Werte bleiben unangetastet (z. B. Variante 12 LP / 28 AP, S. 272)', () => {
  assert.deepEqual(followCompetence(npc({bonus:12, lp:{value:12, max:12}, ap:{value:28, max:28}}), 5), {});
  assert.deepEqual(followCompetence(npc({lp:{value:20, max:20}}), 5), {bonus:13, ap:{max:25, value:25}});
});
test('Angeschlagene Ressourcen werden nur auf das neue Maximum begrenzt', () => {
  const out = followCompetence(npc({lp:{value:13, max:13}, ap:{value:4, max:15}}), 1);
  assert.deepEqual(out, {bonus:9, lp:{max:11, value:11}, ap:{max:5, value:4}});
  assert.deepEqual(followCompetence(npc({ap:{value:9, max:15}}), 1).ap, {max:5, value:5});
});
test('Gleiche Kompetenz ändert nichts; keine LP / unendliche AP werden nicht nachgeführt', () => {
  assert.deepEqual(followCompetence(npc(), 3), {});
  assert.deepEqual(followCompetence(npc({noLP:true, infiniteAP:true}), 5), {bonus:13});
});
test('S. 270: ohne LP bleibt LP bei Schaden unverändert, unendliche AP sinken nie', () => {
  const before = {lp:1, ap:20};
  const hit = damageResources({...before, damage:6, heavy:true, armor:0});
  assert.deepEqual(limitResources({noLP:true}, before, hit), {lp:1, ap:14});
  assert.deepEqual(limitResources({infiniteAP:true}, before, hit), {lp:0, ap:20});
  assert.deepEqual(limitResources({}, before, hit), hit);
  assert.deepEqual(resourceRules(undefined), {noLP:false, infiniteAP:false});
});
test('S. 270: Geisterwesen nie verwundet, bei 0 AP gebannt; unendliche AP nie erschöpft', () => {
  const ghost = conditionState({system:{noLP:true, lp:{value:1}, ap:{value:0}, conditions:{}}});
  assert.deepEqual([ghost.wounded, ghost.dying, ghost.incapacitated, ghost.banished, ghost.exhausted], [false, false, false, true, true]);
  const undead = conditionState({system:{infiniteAP:true, lp:{value:3}, ap:{value:0}, conditions:{}}});
  assert.deepEqual([undead.exhausted, undead.wounded, undead.banished], [false, true, false]);
});
test('S. 267: Nebenfiguren nehmen keine Spezialisierung, Gunst, Makel oder Schicksalsgabe an', () => {
  for (const type of ['specialization', 'boon', 'flaw', 'destiny']) {
    assert.equal(actorAcceptsItem('npc', type), false, type);
    assert.equal(actorAcceptsItem('character', type), true, type);
  }
  for (const type of ['weapon', 'armor', 'equipment', 'spell']) assert.equal(actorAcceptsItem('npc', type), true, type);
});
