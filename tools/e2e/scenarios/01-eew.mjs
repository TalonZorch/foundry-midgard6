// AP 1 – Erweiterter Erfolgswurf über die Oberfläche: Buchbeispiel Aralia (GRW S. 173).
// Heimlichkeit +8, Wahrnehmung +7, Spezialisierung Verborgenes entdecken 1 (+2). Komplexität 4.
// Phase 1: 8 + 8 = 16 → Münze → geringer Erfolg (Fortschritt 1). Phase 2: 2 + 7 + 2 = 11 → Misserfolg (Komplexität 5).
// Phase 3: Augenzahl 20 → kritischer Erfolg (+3). Ergebnis: Fortschritt 4 gegen 5 → teilweises Gelingen.
async function summary(h, cardId) {
  return h.eval(async id => {
    const {extendedSummary} = await import('/systems/midgard6/scripts/extended.mjs');
    const s = extendedSummary(game.messages.get(id));
    return {progress: s.progress, complexity: s.complexity, phases: s.phases.length, finished: s.finished, result: s.result};
  }, cardId);
}
async function phase(h, page, cardId, actorId, skill, dice, rollFields = {}) {
  await h.forceDice(dice);
  await h.clickMessageButton(cardId, 'Phase', {confirm: false});
  await h.submitDialog({actor: actorId, skill});
  const before = await h.submitDialog(rollFields, {selector: '.m6-roll-dialog'});
  return h.newMessage(before);
}
export default [
  {
    id: 'eew-beispiel-aralia', ap: 1, page: 'S. 173 Beispiel', title: 'EEW Aralia: Fortschritt 4 gegen Komplexität 5 → teilweises Gelingen',
    async run({h, check, page}) {
      const id = await h.createActor({name: 'Aralia', type: 'character', system: {skills: {stealth: 8, perception: 7}, coins: 1}});
      const [spec] = await h.createItems(id, [{name: 'Verborgenes entdecken', type: 'specialization', system: {skill: 'perception', level: 1}}]);
      const sheet = await h.openSheet(id);
      await sheet.locator('button[data-op="extended"]').click();
      const before = await h.submitDialog({title: 'Einbruch beim Kaufmann', base: '4'});
      const card = await h.newMessage(before);
      check('Startstand', await summary(h, card.id), {progress: 0, complexity: 4, phases: 0, finished: false, result: 'criticalFailure'});

      const p1 = await phase(h, page, card.id, id, 'stealth', [8]);
      check('Phase 1: Misserfolg 16', [p1.flags.check.total, p1.flags.check.outcome], [16, 'failure']);
      await h.clickMessageButton(p1.id, '1 SchiM: geringer Erfolg');
      check('nach Münze', await summary(h, card.id), {progress: 1, complexity: 4, phases: 1, finished: false, result: 'failure'});

      const p2 = await phase(h, page, card.id, id, 'perception', [2], {specialization: spec});
      check('Phase 2: 2 + 7 + 2 = 11', p2.flags.check.total, 11);
      check('nach Phase 2', await summary(h, card.id), {progress: 1, complexity: 5, phases: 2, finished: false, result: 'failure'});

      await phase(h, page, card.id, id, 'stealth', [20]);
      check('Ausgang', await summary(h, card.id), {progress: 4, complexity: 5, phases: 3, finished: true, result: 'partial'});
      await page.waitForTimeout(500);
      const buttons = await h.messageButtons(card.id);
      check('keine weitere Phase angeboten', buttons.some(b => b.startsWith('Phase')), false);
      await h.eval(() => ui.sidebar?.changeTab?.('chat', 'primary'));
      await page.waitForTimeout(500);
      await h.screenshot('eew-aralia');
    }
  },
  {
    id: 'eew-verhandlung-endet-frueh', ap: 10, page: 'S. 254', title: 'Verhandlung endet, sobald Fortschritt die Komplexität erreicht',
    async run({h, check, page}) {
      const id = await h.createActor({name: 'Händlerin', type: 'character', system: {skills: {persuasion: 11}}});
      const sheet = await h.openSheet(id);
      await sheet.locator('button[data-op="extended"]').click();
      const before = await h.submitDialog({title: 'Zollverhandlung', base: '2', earlyEnd: true});
      const card = await h.newMessage(before);
      await phase(h, page, card.id, id, 'persuasion', [12]);
      check('nach einer Phase abgeschlossen', await summary(h, card.id), {progress: 2, complexity: 2, phases: 1, finished: true, result: 'success'});
    }
  }
];
