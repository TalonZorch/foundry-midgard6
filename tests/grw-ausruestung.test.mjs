// Waffenmerkmale nach GRW S. 320–321 (Erwartungen aus dem Buch).
import test from 'node:test';
import assert from 'node:assert/strict';
const defs = {
  scharf: {type: 'property', name: 'Scharf', system: {propertyTarget: 'weapon', weaponEffect: 'damage'}},
  verheerend: {type: 'property', name: 'Verheerend', system: {propertyTarget: 'weapon', weaponEffect: 'damage'}},
  schwer: {type: 'property', name: 'Schwer', system: {propertyTarget: 'weapon', weaponEffect: 'heavy'}},
  durch: {type: 'property', name: 'Durchdringend', system: {propertyTarget: 'weapon', weaponEffect: 'penetration'}},
  lang: {type: 'property', name: 'Lang', system: {propertyTarget: 'weapon', weaponEffect: ''}}
};
globalThis.game = {user: {}};
globalThis.fromUuid = async uuid => defs[uuid] ? {...defs[uuid], testUserPermission: () => true} : null;
const {weaponEffects} = await import('../scripts/weapons.mjs');
const weapon = refs => ({system: {propertyRefs: refs.map(([uuid, value = 1]) => ({uuid, name: uuid, value}))}});

test('S. 321: Scharf/Verheerend +1 Schaden, Schwer liefert Nachteilsquelle, Lang ohne Automatik', async () => {
  const e = await weaponEffects(weapon([['scharf'], ['schwer'], ['lang']]));
  assert.equal(e.damage.value, 1);
  assert.deepEqual(e.heavy.sources.map(s => s.name), ['Schwer']);
  assert.equal(e.penetration.value, 0);
});
test('S. 320: Durchdringend X nimmt den stärksten Wert; Schadensboni addieren sich', async () => {
  const e = await weaponEffects(weapon([['durch', 1], ['durch', 2], ['scharf'], ['verheerend']]));
  assert.equal(e.penetration.value, 2);
  assert.equal(e.damage.value, 2);
});
test('Unlesbare Definition ohne gespeicherte Wirkung wird gemeldet, nicht geraten', async () => {
  const e = await weaponEffects({system: {propertyRefs: [{uuid: 'fehlt', name: 'Scharf', value: 1, weaponEffect: ''}]}});
  assert.equal(e.damage.value, 0);
  assert.deepEqual(e.unresolved, ['Scharf']);
});

test('S. 108: Tragkraft = Athletik, mindestens 10; Modifikator (Packesel +2)', async () => {
  const {carryingState} = await import('../scripts/rules.mjs');
  assert.equal(carryingState({athletics: 5}).capacity, 10);
  assert.equal(carryingState({athletics: 11}).capacity, 11);
  assert.equal(carryingState({athletics: 5, modifier: 2}).capacity, 12);
});
test('S. 77: Last – getragene Rüstung zählt nicht, je 100 Münzen Gewicht 1 (350 → 3), Überlastet/Höchstlast', async () => {
  const {carryingState} = await import('../scripts/rules.mjs');
  const items = [{quantity: 1, weight: 2}, {quantity: 3, weight: 1}, {quantity: 1, weight: 4, wornArmor: true}];
  assert.deepEqual(carryingState({athletics: 5, items, coins: 350}), {capacity: 10, load: 8, itemLoad: 5, coinLoad: 3, overloaded: false, maxLoad: false});
  assert.equal(carryingState({athletics: 5, items: [{quantity: 11, weight: 1}]}).overloaded, true);
  assert.equal(carryingState({athletics: 5, items: [{quantity: 10, weight: 1}]}).overloaded, false);
  assert.equal(carryingState({athletics: 5, items: [{quantity: 21, weight: 1}]}).maxLoad, true);
});
