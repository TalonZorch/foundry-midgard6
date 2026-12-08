// Nebenfiguren nach GRW S. 267, 271–272 (Erwartungen aus dem Buch).
import test from 'node:test';
import assert from 'node:assert/strict';
import {npcBaseline, npcRollBonus} from '../scripts/rules.mjs';

test('S. 272: Tabelle Kompetenz → Bonus, halber Bonus, AP-Maximum', () => {
  const table = [[1, 9, 4, 5], [2, 10, 5, 10], [3, 11, 5, 15], [4, 12, 6, 20], [5, 13, 6, 25], [6, 14, 7, 30], [7, 15, 7, 35], [8, 16, 8, 40], [9, 17, 8, 45], [10, 18, 9, 50]];
  for (const [k, bonus, half, ap] of table) {
    const b = npcBaseline(k);
    assert.deepEqual([b.bonus, b.halfBonus, b.ap], [bonus, half, ap], `Kompetenz ${k}`);
  }
});
test('S. 267: LP-Maximum normalgroß = 10 + Kompetenz; Kompetenz auf 1–10 begrenzt', () => {
  assert.equal(npcBaseline(5).lp, 15);
  assert.equal(npcBaseline(0).competence, 1);
  assert.equal(npcBaseline(12).competence, 10);
});
test('S. 271: Beispiel Neroa (Kompetenz 3): voll +11, halb +5, miserabel 1W3', () => {
  assert.deepEqual(npcRollBonus(11, 'full'), {value: 11, extraDie: ''});
  assert.deepEqual(npcRollBonus(11, 'half'), {value: 5, extraDie: ''});
  assert.deepEqual(npcRollBonus(11, 'poor'), {value: 0, extraDie: '1d3'});
});
test('S. 271: Beispiel Mietschwert (Kompetenz 4): +12 / Willenskraft +6', () => {
  assert.equal(npcRollBonus(npcBaseline(4).bonus, 'half').value, 6);
});
