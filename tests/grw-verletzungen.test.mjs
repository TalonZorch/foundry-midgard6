// Regelmodul „Schwere Verletzungen“ (GRW S. 195) und Würfelmodifikatoren aus Active Effects.
import test from 'node:test';
import assert from 'node:assert/strict';
import {injuryDay, injuryChanges, normalizeInjuryEffects, injuriesEnabled} from '../scripts/injury-rules.mjs';
import {rollModSources, emptyRollMods} from '../scripts/effect-mods.mjs';

test('S. 195: erster gelungener Heilkunst-EW würfelt 2W6+4 aus, der Tag zählt bereits', () => {
  assert.deepEqual(injuryDay({days: 0, remaining: 0}, 'success', 11), {days: 11, remaining: 10, healed: false, rolled: true});
  assert.throws(() => injuryDay({days: 0}, 'success', 5), RangeError);
  assert.throws(() => injuryDay({days: 0}, 'success', 17), RangeError);
});
test('S. 195: vor dem ersten Erfolg ändert ein Misserfolg nichts', () => {
  assert.deepEqual(injuryDay({days: 0, remaining: 0}, 'failure'), {days: 0, remaining: 0, healed: false, rolled: false});
});
test('S. 195: misslungener oder ausbleibender EW verlängert um 1 Tag (Restdauer bleibt, da der Tag vergeht)', () => {
  assert.deepEqual(injuryDay({days: 11, remaining: 10}, 'failure'), {days: 12, remaining: 10, healed: false, rolled: false});
  assert.deepEqual(injuryDay({days: 11, remaining: 10}, 'criticalFailure'), {days: 12, remaining: 10, healed: false, rolled: false});
});
test('S. 195: gelungene EW zählen herunter; geringer Erfolg gilt als gelungen; bei 0 verheilt', () => {
  assert.deepEqual(injuryDay({days: 11, remaining: 10}, 'partial'), {days: 11, remaining: 9, healed: false, rolled: false});
  assert.deepEqual(injuryDay({days: 11, remaining: 1}, 'success'), {days: 11, remaining: 0, healed: true, rolled: false});
});
test('Einschränkungen werden zu Active-Effect-Änderungen (je 1 Nachteil, Art add)', () => {
  assert.deepEqual(normalizeInjuryEffects({0: 'skill:melee', 1: 'skill:melee', 2: 'unsinn', 3: 'resistance:will'}), ['skill:melee', 'resistance:will']);
  assert.deepEqual(injuryChanges(['skill:dexterity']), [{key: 'system.rollMods.disadvantage.skill.dexterity', type: 'add', value: 1, phase: 'initial'}]);
});
test('Regelmodul ohne Foundry-Einstellung gilt als ausgeschaltet', () => {
  assert.equal(injuriesEnabled(), false);
});
test('Würfelmodifikatoren: beitragende aktive Effekte mit Namen; inaktive und fremde Schlüssel zählen nicht', () => {
  const effect = (name, changes, active = true) => ({name, active, system: {changes}});
  const actor = {allApplicableEffects: function* () {
    yield effect('Gebrochener Arm', [{key: 'system.rollMods.disadvantage.skill.melee', type: 'add', value: 1}]);
    yield effect('Sturz', [{key: 'system.rollMods.disadvantage.physical', type: 'add', value: 1}]);
    yield effect('Segen', [{key: 'system.rollMods.advantage.all', type: 'add', value: 1}]);
    yield effect('Aus', [{key: 'system.rollMods.disadvantage.skill.melee', type: 'add', value: 1}], false);
    yield effect('Fremd', [{key: 'system.lp.max', type: 'add', value: 2}]);
  }};
  const melee = rollModSources(actor, {skill: 'melee', physical: true});
  assert.deepEqual(melee.disadvantage.map(e => e.label), ['Gebrochener Arm', 'Sturz']);
  assert.deepEqual(melee.advantage.map(e => e.label), ['Segen']);
  assert.deepEqual(rollModSources(actor, {skill: 'education', physical: false}).disadvantage, []);
  assert.deepEqual(rollModSources(actor, {resistance: 'will'}).disadvantage, []);
  assert.equal(emptyRollMods().disadvantage.skill.melee, 0);
});
