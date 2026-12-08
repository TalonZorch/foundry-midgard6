// AP 1 – Erfolgswürfe über die Oberfläche (GRW S. 165–168).
// Erwartungen stammen aus dem Buch, nicht aus dem Code:
//   S. 165: Ergebnis = W20 + Wert. ≤ 19 Misserfolg, ≥ 20 Erfolg, ≥ 30 kritischer Erfolg.
//           Augenzahl 1 = kritischer Misserfolg unabhängig vom Ergebnis, Augenzahl 20 = kritischer Erfolg.
//   S. 168: Vorteil = 2W20, höhere zählt; Nachteil = niedrigere; mehrere zählen wie einer; sie heben sich auf.
// Beispiele: Elaksan, Zauberwissen +8 (S. 165: 14 → 22 Erfolg, 9 → 17 Misserfolg; S. 168: Vorteil 6/15 → 23).

/** Fertigkeit per Klick im Bogen würfeln, Dialog mit Vor-/Nachteilen absenden, Chatkarte lesen. */
async function rollSkill(h, actorId, skill, {dice, advantages = 0, disadvantages = 0}) {
  await h.forceDice(dice);
  const sheet = await h.openSheet(actorId);
  await sheet.locator(`button[data-op="check"][data-group="skills"][data-key="${skill}"]`).click();
  const before = await h.submitDialog({advantages, disadvantages}, {selector: '.m6-roll-dialog'});
  const msg = await h.newMessage(before);
  return {msg, check: msg.flags.check ?? {}, left: await h.diceLeft()};
}

const actor = (h, value) => h.createActor({name: `EW Zauberwissen ${value}`, type: 'character', system: {skills: {magicLore: value}}});

const cases = [
  // [id, Wert, Augenzahlen, Vorteile, Nachteile, erwartete Augenzahl, Ergebnis, Stufe, Quelle]
  ['beispiel-erfolg', 8, [14], 0, 0, 14, 22, 'success', 'S. 165 Beispiel'],
  ['beispiel-misserfolg', 8, [9], 0, 0, 9, 17, 'failure', 'S. 165 Beispiel'],
  ['grenze-20', 8, [12], 0, 0, 12, 20, 'success', 'S. 165: 20 oder höher'],
  ['grenze-19', 8, [11], 0, 0, 11, 19, 'failure', 'S. 165: 19 oder niedriger'],
  ['grenze-30', 11, [19], 0, 0, 19, 30, 'criticalSuccess', 'S. 165: 30 oder höher'],
  ['grenze-29', 11, [18], 0, 0, 18, 29, 'success', 'S. 165'],
  ['nat-20-niedriger-wert', 0, [20], 0, 0, 20, 20, 'criticalSuccess', 'S. 165: Augenzahl 20'],
  ['nat-1-hoher-wert', 29, [1], 0, 0, 1, 30, 'criticalFailure', 'S. 165: Augenzahl 1 unabhängig vom Ergebnis'],
  ['beispiel-vorteil', 8, [6, 15], 1, 0, 15, 23, 'success', 'S. 168 Beispiel'],
  ['nachteil', 8, [6, 15], 0, 1, 6, 14, 'failure', 'S. 168: niedrigere Augenzahl'],
  ['drei-vorteile-zwei-wuerfel', 8, [6, 15], 3, 0, 15, 23, 'success', 'S. 168: trotzdem nur zwei W20'],
  ['zwei-vorteile-ein-nachteil', 8, [6, 15], 2, 1, 15, 23, 'success', 'S. 168: ein Vorteil bleibt'],
  ['zwei-vorteile-drei-nachteile', 8, [6, 15], 2, 3, 6, 14, 'failure', 'S. 168: ein Nachteil bleibt'],
  ['aufheben', 8, [9], 1, 1, 9, 17, 'failure', 'S. 168: heben sich auf → ein W20'],
];

const steppers = {
  id: 'ew-plus-minus-knoepfe', ap: 1, page: 'S. 168', title: 'Würfeldialog: Vor-/Nachteile mit −/+ einstellen (nicht unter 0)',
  async run({h, check, page}) {
    const actorId = await actor(h, 8);
    await h.forceDice([6, 15]);
    const sheet = await h.openSheet(actorId);
    await sheet.locator('button[data-op="check"][data-group="skills"][data-key="magicLore"]').click();
    const d = await h.dialog('.m6-roll-dialog');
    const adv = d.locator('input[name="advantages"]'), dis = d.locator('input[name="disadvantages"]');
    const btn = (name, step) => d.locator(`.m6-stepper:has(input[name="${name}"]) button[data-m6-step="${step}"]`);
    const order = await d.locator('.m6-stepper:has(input[name="advantages"]) > *').evaluateAll(els => els.map(e => e.tagName + (e.dataset.m6Step ?? '')));
    check('Reihenfolge − Feld +', order, ['BUTTON-1', 'INPUT', 'BUTTON1']);
    await btn('disadvantages', -1).click();
    check('Nachteile bleiben bei 0', await dis.inputValue(), '0');
    await btn('advantages', 1).click(); await btn('advantages', 1).click(); await btn('advantages', 1).click();
    await btn('advantages', -1).click();
    check('Vorteile nach +,+,+,−', await adv.inputValue(), '2');
    await btn('disadvantages', 1).click();
    check('Nachteile nach +', await dis.inputValue(), '1');
    await h.screenshot('ew-plus-minus-knoepfe', d);
    const before = await h.submitDialog({}, {selector: '.m6-roll-dialog'});
    const msg = await h.newMessage(before);
    // 2 Vorteile, 1 Nachteil → ein Vorteil bleibt (S. 168): höhere Augenzahl 15 + 8 = 23
    check('Ergebnis', [msg.flags.check?.face, msg.flags.check?.total], [15, 23]);
  }
};

export default [steppers, ...cases.map(([id, value, dice, adv, dis, face, total, outcome, source]) => ({
  id: `ew-${id}`, ap: 1, page: source, title: `EW Wert ${value}, W20 ${dice.join('/')}, ${adv} V / ${dis} N`,
  async run({h, check}) {
    const actorId = await actor(h, value);
    const {msg, check: c, left} = await rollSkill(h, actorId, 'magicLore', {dice, advantages: adv, disadvantages: dis});
    check('Anzahl geworfener W20', msg.dice.length, dice.length);
    check('alle vorgegebenen Würfel verbraucht', left, 0);
    check('gewertete Augenzahl', c.face, face);
    check('Ergebnis', c.total, total);
    check('Erfolgsstufe', c.outcome, outcome);
  }
}))];
