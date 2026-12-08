// Zauberregeln nach GRW S. 202, 207 (Erwartungen aus dem Buch).
import test from 'node:test';
import assert from 'node:assert/strict';
import {criticalChoices, criticalRefund, criticalStronger} from '../scripts/spell-rules.mjs';

test('S. 202: kritischer Erfolg – stärkere Wirkung oder Hälfte der AP (abgerundet)', () => {
  assert.deepEqual(criticalChoices('Elementar', 20), ['stronger', 'refund']);
  assert.equal(criticalRefund('refund', 9), 4);
  assert.equal(criticalRefund('stronger', 9), 0);
});
test('S. 207: Spirituelle Kraft nur mit gewürfelter 20 – stärker + halbe AP oder normal + volle AP', () => {
  assert.deepEqual(criticalChoices('Spirituell', 20), ['spiritStronger', 'spiritFull']);
  assert.deepEqual(criticalChoices('Spirituell', 15), ['stronger', 'refund']); // 15 + Wert ≥ 30 ist kritisch, aber keine gewürfelte 20
  assert.equal(criticalRefund('spiritStronger', 9), 4);
  assert.equal(criticalRefund('spiritFull', 9), 9);
  assert.equal(criticalStronger('spiritStronger'), true);
  assert.equal(criticalStronger('spiritFull'), false);
});
