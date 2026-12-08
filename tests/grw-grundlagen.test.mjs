// Prüfvektoren aus dem Grundregelwerk V1.01 (gedruckte Seiten). Erwartungen stammen aus dem Buch,
// nicht aus dem Code. Ergänzt rules.test.mjs im Rahmen von docs/REGELABGLEICH.md (AP 1 / AP T).
import test from 'node:test';
import assert from 'node:assert/strict';
import {diceFormula, evaluateCheck, specializationBonus, compareChecks} from '../scripts/rules.mjs';

const isSuccess = outcome => outcome === 'success' || outcome === 'criticalSuccess';

test('S. 169: Erfolgschancen-Tabelle für Werte +5 bis +19 (unverändert, Vorteil, Nachteil)', () => {
  // Wert: [unverändert, mit Vorteil, mit Nachteil] in Prozent laut Tabelle S. 169
  const table = {5: [30, 51, 9], 6: [35, 57.75, 12.25], 7: [40, 64, 16], 8: [45, 69.75, 20.25], 9: [50, 75, 25],
    10: [55, 79.75, 30.25], 11: [60, 84, 36], 12: [65, 87.75, 42.25], 13: [70, 91, 49], 14: [75, 93.75, 56.25],
    15: [80, 96, 64], 16: [85, 97.75, 72.25], 17: [90, 99, 81], 18: [95, 99.75, 90.25], 19: [95, 99.75, 90.25]};
  for (const [value, [plain, adv, dis]] of Object.entries(table)) {
    let p = 0, a = 0, d = 0;
    for (let x = 1; x <= 20; x++) {
      p += isSuccess(evaluateCheck(x, value).outcome);
      for (let y = 1; y <= 20; y++) {
        a += isSuccess(evaluateCheck(Math.max(x, y), value).outcome);
        d += isSuccess(evaluateCheck(Math.min(x, y), value).outcome);
      }
    }
    // in Hundertstelprozent vergleichen (ganzzahlig, ohne Gleitkommarest)
    assert.equal(p * 500, Math.round(plain * 100), `+${value} unverändert`);
    assert.equal(a * 25, Math.round(adv * 100), `+${value} Vorteil`);
    assert.equal(d * 25, Math.round(dis * 100), `+${value} Nachteil`);
  }
});

test('S. 165: Beispiel Elaksan (Zauberwissen +8): 14 → 22 Erfolg, 9 → 17 Misserfolg', () => {
  assert.deepEqual(evaluateCheck(14, 8), {face: 14, bonus: 8, total: 22, outcome: 'success'});
  assert.deepEqual(evaluateCheck(9, 8), {face: 9, bonus: 8, total: 17, outcome: 'failure'});
});

test('S. 165: Schwellen 19/20 und 29/30 exakt', () => {
  assert.equal(evaluateCheck(11, 8).outcome, 'failure');
  assert.equal(evaluateCheck(12, 8).outcome, 'success');
  assert.equal(evaluateCheck(18, 11).outcome, 'success');
  assert.equal(evaluateCheck(19, 11).outcome, 'criticalSuccess');
});

test('S. 168: Beispiel Elaksan mit Vorteil: 6 und 15 → 15 + 8 = 23 Erfolg', () => {
  assert.equal(diceFormula(1, 0), '2d20kh1');
  assert.equal(evaluateCheck(Math.max(6, 15), 8).total, 23);
});

test('S. 138: Beispiel Pawina, Bildung +8 mit Geschichte 1 → +10', () => {
  assert.equal(8 + specializationBonus(1), 10);
});

test('S. 170: Beispiel Pawina gegen Wanderprediger (beide +10): 13 gegen 8 → Pawina Erfolg', () => {
  assert.deepEqual(compareChecks(evaluateCheck(13, 10), evaluateCheck(8, 10)), {winner: 'a', outcome: 'success'});
});

test('S. 170: VEW-Stufen des Siegers: höchstes Ergebnis < 20 geringer Erfolg, ≥ 30 kritisch; Gleichstand Patt', () => {
  assert.deepEqual(compareChecks(evaluateCheck(9, 10), evaluateCheck(5, 10)), {winner: 'a', outcome: 'partial'});
  assert.deepEqual(compareChecks(evaluateCheck(5, 10), evaluateCheck(19, 11)), {winner: 'b', outcome: 'criticalSuccess'});
  assert.deepEqual(compareChecks(evaluateCheck(10, 10), evaluateCheck(12, 8)), {winner: null, outcome: 'tie'});
});

test('S. 171: Beispiel Aart (+5, Augenzahl 20) gegen Bandenanführer (+12, 18 → 30): Aart gewinnt kritisch', () => {
  assert.deepEqual(compareChecks(evaluateCheck(20, 5), evaluateCheck(18, 12)), {winner: 'a', outcome: 'criticalSuccess'});
});

test('S. 171: Kritischer Misserfolg verliert unabhängig vom Ergebnis; beide 1 = Patt', () => {
  assert.equal(compareChecks(evaluateCheck(1, 40), evaluateCheck(2, 0)).winner, 'b');
  assert.equal(compareChecks(evaluateCheck(1, 40), evaluateCheck(1, 0)).outcome, 'tie');
});

test('S. 137: Makel Verflucht – Augenzahl 1 oder 2 ist kritischer Misserfolg, auch bei hohem Ergebnis', async () => {
  const {isFumble} = await import('../scripts/rules.mjs');
  assert.equal(evaluateCheck(2, 18, 2).outcome, 'criticalFailure');
  assert.equal(evaluateCheck(2, 18, 2).total, 20);
  assert.equal(evaluateCheck(3, 18, 2).outcome, 'success');
  assert.equal(evaluateCheck(2, 18).outcome, 'success');
  assert.equal(isFumble(evaluateCheck(2, 18, 2)), true);
  assert.equal(isFumble(evaluateCheck(2, 18)), false);
  // VEW: kritischer Misserfolg verliert unabhängig vom Ergebnis (S. 171)
  assert.equal(compareChecks(evaluateCheck(2, 40, 2), evaluateCheck(3, 0)).winner, 'b');
});

test('Hintergrundtexte: Klartext älterer Versionen wird zu HTML-Absätzen, vorhandenes HTML bleibt', async () => {
  const {textToHTML} = await import('../scripts/html.mjs');
  assert.equal(textToHTML('Zeile 1\nZeile 2\n\nAbsatz <2> & mehr'), '<p>Zeile 1<br>Zeile 2</p><p>Absatz &lt;2&gt; &amp; mehr</p>');
  assert.equal(textToHTML('<p>schon HTML</p>'), '<p>schon HTML</p>');
  assert.equal(textToHTML(''), '');
});
