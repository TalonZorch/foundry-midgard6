// AP 1 – Schicksalsmünzen über die Chatkarte (GRW S. 165, 167, 174, 137).
// Buch: Misserfolg → 1 SchiM → geringer Erfolg (nicht bei kritischem Misserfolg, nicht im VEW).
//       Wurf wiederholen: ganzer Wurf neu, zweites Ergebnis zählt (nicht bei kritischem Misserfolg).
//       Kritischer Misserfolg (Augenzahl 1) → +1 SchiM. Makel Verflucht: schon die 2 ist kritischer Misserfolg (S. 137).

async function roll(h, actorId, skill, dice) {
  await h.forceDice(dice);
  const sheet = await h.openSheet(actorId);
  await sheet.locator(`button[data-op="check"][data-group="skills"][data-key="${skill}"]`).click();
  const before = await h.submitDialog({}, {selector: '.m6-roll-dialog'});
  return h.newMessage(before);
}
const hero = (h, name, extra = {}) => h.createActor({name, type: 'character', system: {skills: {magicLore: 8, stealth: 18}, coins: 3, ...extra}});
const coins = async (h, id) => (await h.actorData(id)).system.coins;

export default [
  {
    id: 'muenze-misserfolg-umwandeln', ap: 1, page: 'S. 165/174', title: 'Misserfolg 17 → 1 SchiM → geringer Erfolg',
    async run({h, check}) {
      const id = await hero(h, 'Münze Umwandeln');
      const msg = await roll(h, id, 'magicLore', [9]);
      const buttons = await h.messageButtons(msg.id);
      check('Umwandeln angeboten', buttons.some(b => b.startsWith('1 SchiM: geringer Erfolg')), true);
      check('Wiederholen angeboten', buttons.some(b => b.startsWith('1 SchiM: ganzen Wurf wiederholen')), true);
      await h.clickMessageButton(msg.id, '1 SchiM: geringer Erfolg');
      check('wirksames Ergebnis', (await h.effectiveCheck(msg.id))?.outcome, 'partial');
      check('Münzen 3 → 2', await coins(h, id), 2);
    }
  },
  {
    id: 'muenze-wurf-wiederholen', ap: 1, page: 'S. 174', title: 'Wurf wiederholen: zweites Ergebnis zählt',
    async run({h, check}) {
      const id = await hero(h, 'Münze Wiederholen');
      const msg = await roll(h, id, 'magicLore', [9]);
      await h.forceDice([15]);
      await h.clickMessageButton(msg.id, '1 SchiM: ganzen Wurf wiederholen');
      check('neuer Wurf', await h.effectiveCheck(msg.id), {face: 15, total: 23, outcome: 'success'});
      check('Münzen 3 → 2', await coins(h, id), 2);
    }
  },
  {
    id: 'muenze-kritischer-misserfolg', ap: 1, page: 'S. 167/174', title: 'Augenzahl 1: nur Gutschrift, kein Umwandeln oder Wiederholen',
    async run({h, check}) {
      const id = await hero(h, 'Münze Patzer');
      const msg = await roll(h, id, 'magicLore', [1]);
      const buttons = await h.messageButtons(msg.id);
      check('nur Gutschrift angeboten', buttons.filter(b => b.includes('SchiM')), ['+1 SchiM: kritischer Misserfolg']);
      await h.clickMessageButton(msg.id, '+1 SchiM: kritischer Misserfolg');
      check('Münzen 3 → 4 (über 3 hinaus erlaubt)', await coins(h, id), 4);
    }
  },
  {
    id: 'verflucht-augenzahl-2', ap: 1, page: 'S. 137', title: 'Makel Verflucht: 2 + 18 = 20 ist kritischer Misserfolg',
    async run({h, check}) {
      const id = await hero(h, 'Verflucht', {conditions: {fumbleMax: 2}});
      const msg = await roll(h, id, 'stealth', [2]);
      check('Ergebnis', {face: msg.flags.check.face, total: msg.flags.check.total, outcome: msg.flags.check.outcome}, {face: 2, total: 20, outcome: 'criticalFailure'});
      const buttons = await h.messageButtons(msg.id);
      check('nur Gutschrift angeboten', buttons.filter(b => b.includes('SchiM')), ['+1 SchiM: kritischer Misserfolg']);
    }
  },
  {
    id: 'nicht-verflucht-augenzahl-2', ap: 1, page: 'S. 165', title: 'Ohne Makel: 2 + 18 = 20 ist Erfolg',
    async run({h, check}) {
      const id = await hero(h, 'Nicht verflucht');
      const msg = await roll(h, id, 'stealth', [2]);
      check('Ergebnis', msg.flags.check.outcome, 'success');
    }
  }
];
