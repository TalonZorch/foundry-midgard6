// Zahlenfeld mit −/+ im Würfeldialog.
import test from 'node:test';
import assert from 'node:assert/strict';
import {stepperField, onStepperClick} from '../scripts/html.mjs';

test('Stepper: Knopf „−“ links, Feld, Knopf „+“ rechts; Name und Beschriftung maskiert', () => {
  const html = stepperField('advantages', 'Zusätzliche Vorteile');
  assert.match(html, /data-m6-step="-1"[^]*name="advantages"[^]*data-m6-step="1"/);
  assert.match(html, /min="0"/);
  assert.match(stepperField('x', '<b>'), /&lt;b&gt;/);
});

function fakeClick(step, value, min = '0') {
  const events = [];
  const input = {value, min, max: '', disabled: false, readOnly: false, dispatchEvent: e => events.push(e.type)};
  const button = {dataset: {m6Step: String(step)}, parentElement: {querySelector: () => input}};
  const event = {target: {closest: () => button}, preventDefault() {}};
  globalThis.Event ??= class {constructor(type) { this.type = type; }};
  onStepperClick(event);
  return {input, events};
}

test('Stepper: erhöht, verringert, bleibt bei 0 und meldet die Änderung', () => {
  assert.equal(fakeClick(1, '0').input.value, '1');
  assert.equal(fakeClick(-1, '2').input.value, '1');
  assert.equal(fakeClick(-1, '0').input.value, '0');
  assert.equal(fakeClick(1, '').input.value, '1');
  assert.deepEqual(fakeClick(1, '0').events, ['input', 'change']);
});
test('Stepper: Klicks außerhalb werden ignoriert', () => {
  assert.doesNotThrow(() => onStepperClick({target: {closest: () => null}}));
});
