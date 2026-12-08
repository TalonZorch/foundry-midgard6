// Legenden und Schicksalsgaben (GRW S. 152–153).
import test from 'node:test';
import assert from 'node:assert/strict';
import {categoryOf, rollOf, pickGift, giftsForLegends, swapCheck, normalizeLegends} from '../scripts/destiny-rules.mjs';

test('S. 154–162: Kategorie aus Feld, Ordner (Kapitelüberschrift) oder Beschreibung', () => {
  assert.equal(categoryOf({category: 'magic'}), 'magic');
  assert.equal(categoryOf({folderName: 'Gaben des Körpers'}), 'body');
  assert.equal(categoryOf({description: '<p><strong>Gaben des Ausdrucks</strong> · W20: 7</p>'}), 'expression');
  assert.equal(categoryOf({}), '');
});
test('W20-Nummer aus Feld oder Beschreibung; Ziehen nach Nummer', () => {
  assert.equal(rollOf({roll: 12}), 12);
  assert.equal(rollOf({description: '… · W20: 7</p>'}), 7);
  const pool = [{name: 'A', roll: 1}, {name: 'B', roll: 7}, {name: 'C', roll: 20}];
  assert.equal(pickGift(pool, 7).name, 'B');
  assert.equal(pickGift(pool, 20).name, 'C');
  assert.equal(pickGift(pool, 5).name, 'B'); // ohne passende Nummer reihum: (5-1) % 3 = 1
  assert.equal(pickGift([], 3), null);
});
test('S. 153: je Legende mit Kategorie eine Gabe; höchstens 5 Legenden', () => {
  assert.deepEqual(giftsForLegends([{category: 'combat'}, {category: ''}, {category: 'mind'}]), ['combat', 'mind']);
  const legends = normalizeLegends({0: {title: ' Koboldwehr ', category: 'combat'}, 1: {title: 'x', category: 'unsinn'}});
  assert.equal(legends.length, 5);
  assert.deepEqual(legends[0], {title: 'Koboldwehr', category: 'combat'});
  assert.equal(legends[1].category, '');
});
test('S. 153: Tausch kostet 3 SchiM, einmal pro Sitzung', () => {
  assert.equal(swapCheck({coins: 2, session: 1}).ok, false);
  assert.equal(swapCheck({coins: 3, lastSwapSession: null, session: 1}).ok, true);
  assert.equal(swapCheck({coins: 5, lastSwapSession: 1, session: 1}).ok, false);
  assert.equal(swapCheck({coins: 5, lastSwapSession: 1, session: 2}).ok, true);
});
