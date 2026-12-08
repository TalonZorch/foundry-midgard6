// EEW nach GRW S. 172–173 (Erwartungen aus dem Buch).
import test from 'node:test';
import assert from 'node:assert/strict';
import {extendedStep, extendedResult, extendedState, EXTENDED_COMPLEXITY} from '../scripts/rules.mjs';

test('S. 172: vier Komplexitätsstufen 2/4/6/8', () => {
  assert.deepEqual(Object.keys(EXTENDED_COMPLEXITY).map(Number), [2, 4, 6, 8]);
});
test('S. 173: Phasenergebnis → Fortschritt bzw. Komplexität', () => {
  assert.deepEqual(extendedStep('criticalFailure'), {progress: 0, complexity: 2});
  assert.deepEqual(extendedStep('failure'), {progress: 0, complexity: 1});
  assert.deepEqual(extendedStep('partial'), {progress: 1, complexity: 0});
  assert.deepEqual(extendedStep('success'), {progress: 2, complexity: 0});
  assert.deepEqual(extendedStep('criticalSuccess'), {progress: 3, complexity: 0});
});
test('S. 173: Ausgang – Grenzen bei 0, halber, einfacher und doppelter Komplexität', () => {
  assert.equal(extendedResult(0, 4), 'criticalFailure');
  assert.equal(extendedResult(2, 4), 'failure');          // gleich halbe Komplexität → Scheitern
  assert.equal(extendedResult(3, 4), 'partial');          // größer als die Hälfte
  assert.equal(extendedResult(4, 4), 'success');
  assert.equal(extendedResult(7, 4), 'success');
  assert.equal(extendedResult(8, 4), 'criticalSuccess');
  assert.equal(extendedResult(2, 5), 'failure');          // 2 ≤ 2,5
  assert.equal(extendedResult(3, 5), 'partial');          // 3 > 2,5
});
test('S. 173: Beispiel Aralia – Komplexität 4; geringer Erfolg (Münze), Misserfolg, kritischer Erfolg → 4 gegen 5, teilweise gelungen', () => {
  assert.deepEqual(extendedState(4, ['partial', 'failure', 'criticalSuccess']),
    {progress: 4, complexity: 5, phases: 3, open: false, result: 'partial'});
});
