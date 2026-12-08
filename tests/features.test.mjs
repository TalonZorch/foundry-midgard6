// Besonderheiten von Nebenfiguren (GRW S. 268, 270).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {actorAcceptsItem, featureChatContent, blockNpcOnlyItems} from '../scripts/features.mjs';
import {ITEM_TYPES} from '../scripts/config.mjs';

test('S. 268: Besonderheiten nur für Nebenfiguren, andere Typen für beide', () => {
  assert.equal(actorAcceptsItem('npc', 'feature'), true);
  assert.equal(actorAcceptsItem('character', 'feature'), false);
  assert.equal(actorAcceptsItem('character', 'weapon'), true);
  assert.equal(actorAcceptsItem('npc', 'weapon'), true);
});
test('Anlegen auf Spielfigur wird mit Hinweis verhindert, Kompendium und NSC bleiben erlaubt', () => {
  const warnings = [];
  globalThis.ui = {notifications: {warn: m => warnings.push(m)}};
  assert.equal(blockNpcOnlyItems({type: 'feature', parent: {type: 'character'}}), false);
  assert.equal(warnings.length, 1);
  assert.equal(blockNpcOnlyItems({type: 'feature', parent: {type: 'npc'}}), undefined);
  assert.equal(blockNpcOnlyItems({type: 'feature', parent: null}), undefined);
  assert.equal(blockNpcOnlyItems({type: 'weapon', parent: {type: 'character'}}), undefined);
  assert.equal(warnings.length, 1);
});
test('Chatkarte maskiert Namen und übernimmt die Beschreibung', () => {
  const html = featureChatContent('Sichel<mähre>', 'Schnell & leise', '<p>Hat eine zweite Bewegung pro Runde.</p>');
  assert.match(html, /Sichel&lt;mähre&gt;/);
  assert.match(html, /<h3>Schnell &amp; leise<\/h3>/);
  assert.match(html, /<p>Hat eine zweite Bewegung pro Runde.<\/p>/);
  assert.doesNotMatch(featureChatContent('A', 'B', ''), /m6-enriched/);
});
test('Typ „feature“ ist in Konfiguration, system.json und Sprachdatei eingetragen', () => {
  const system = JSON.parse(fs.readFileSync(new URL('../system.json', import.meta.url)));
  const lang = JSON.parse(fs.readFileSync(new URL('../lang/de.json', import.meta.url)));
  assert.equal(ITEM_TYPES.feature, 'Besonderheit');
  assert.deepEqual(Object.keys(system.documentTypes.Item).sort(), Object.keys(ITEM_TYPES).sort());
  assert.equal(lang['TYPES.Item.feature'], 'Besonderheit');
});
