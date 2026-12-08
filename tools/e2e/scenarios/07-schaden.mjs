// AP 7 – Schaden, Zustände und Durchatmen über die Oberfläche.
// Erwartungen aus dem Buch:
//   S. 196: Beispiel Einsturz, 1W6 schwerer Schaden = 4. Nov-atu (8 LP, 11 AP, Schutz 0) → 4 LP / 7 AP (verwundet);
//           Panosz (12 LP, 12 AP, Schutz 3) → 11 LP / 8 AP. AP verlieren immer den vollen Schaden.
//   S. 196/197: Leichter Schaden bei bereits 0 AP → 1 LP Verlust, Rüstung schützt nicht. Keine negativen Werte.
//   S. 76: Durchatmen: 1 Zug, 1W6 AP bis zum Maximum, anfangs dreimal pro Tag.
//   S. 76/197: 0 AP = erschöpft (Nachteil auf alle anderen Würfe), ≤ 4 LP = verwundet (Nachteil körperlich, Reflexe, Zähigkeit).

async function applyDamage(h, actorId, {amount, kind, armor}) {
  const sheet = await h.openSheet(actorId);
  await sheet.locator('button[data-op="applyDamage"]').click();
  await h.submitDialog({amount, kind, armor});
  await h.eval(() => new Promise(r => setTimeout(r, 300)));
  const a = await h.actorData(actorId);
  return {lp: a.system.lp.value, ap: a.system.ap.value};
}
const figure = (h, name, lp, ap, extra = {}) => h.createActor({name, type: 'character', system: {lp: {value: lp, max: lp}, ap: {value: ap, max: ap}, ...extra}});

export default [
  {
    id: 'schaden-beispiel-nov-atu', ap: 7, page: 'S. 196 Beispiel', title: 'Schwerer Schaden 4 ohne Rüstung (8 LP / 11 AP)',
    async run({h, check}) {
      const id = await figure(h, 'Nov-atu', 8, 11);
      check('LP/AP nach Treffer', await applyDamage(h, id, {amount: 4, kind: 'heavy', armor: 0}), {lp: 4, ap: 7});
      // verwundet: Nachteil auf körperliche Fertigkeit → zwei W20, niedrigere zählt
      await h.forceDice([15, 6]);
      const sheet = await h.openSheet(id);
      await sheet.locator('button[data-op="check"][data-key="athletics"]').click();
      const before = await h.submitDialog({}, {selector: '.m6-roll-dialog'});
      const msg = await h.newMessage(before);
      check('verwundet: Athletik mit Nachteil (niedrigere Augenzahl)', msg.flags.check.face, 6);
      check('Quelle Verwundet', msg.flags.check.conditionSources, ['Verwundet']);
    }
  },
  {
    id: 'schaden-beispiel-panosz', ap: 7, page: 'S. 196 Beispiel', title: 'Schwerer Schaden 4 mit Schutz 3 (12 LP / 12 AP)',
    async run({h, check}) {
      const id = await figure(h, 'Panosz', 12, 12);
      check('LP/AP nach Treffer', await applyDamage(h, id, {amount: 4, kind: 'heavy', armor: 3}), {lp: 11, ap: 8});
    }
  },
  {
    id: 'schaden-leicht-bei-0-ap', ap: 7, page: 'S. 196/197', title: 'Leichter Schaden bei 0 AP kostet 1 LP, Rüstung zählt nicht',
    async run({h, check}) {
      const id = await figure(h, 'Erschöpft', 8, 4);
      check('leichter Schaden 6 bei 4 AP', await applyDamage(h, id, {amount: 6, kind: 'light', armor: 3}), {lp: 8, ap: 0});
      check('leichter Schaden 3 bei 0 AP', await applyDamage(h, id, {amount: 3, kind: 'light', armor: 3}), {lp: 7, ap: 0});
    }
  },
  {
    id: 'schaden-keine-negativen-werte', ap: 7, page: 'S. 197', title: 'Überzähliger Schaden wird ignoriert',
    async run({h, check}) {
      const id = await figure(h, 'Überlauf', 3, 2);
      check('schwerer Schaden 9', await applyDamage(h, id, {amount: 9, kind: 'heavy', armor: 0}), {lp: 0, ap: 0});
    }
  },
  {
    id: 'erschoepft-nachteil-resistenz', ap: 7, page: 'S. 76/197', title: 'Erschöpft: Nachteil auf Resistenzwurf',
    async run({h, check}) {
      const id = await figure(h, 'Ohne AP', 8, 4);
      await h.eval(async a => game.actors.get(a).update({'system.ap.value': 0}), id);
      await h.forceDice([17, 3]);
      const sheet = await h.openSheet(id);
      await sheet.locator('button[data-op="check"][data-group="resistances"][data-key="will"]').click();
      const before = await h.submitDialog({}, {selector: '.m6-roll-dialog'});
      const msg = await h.newMessage(before);
      check('niedrigere Augenzahl zählt', msg.flags.check.face, 3);
      check('Quelle Erschöpft', msg.flags.check.conditionSources, ['Erschöpft']);
    }
  },
  {
    id: 'durchatmen', ap: 7, page: 'S. 76/199', title: 'Durchatmen: 1W6 AP bis zum Maximum, Anwendungen zählen herunter',
    async run({h, check}) {
      const id = await figure(h, 'Atem', 8, 10);
      await h.eval(async a => game.actors.get(a).update({'system.ap.value': 2}), id);
      const sheet = await h.openSheet(id);
      await h.forceDice([[5, 6]]);
      let before = await h.messageCount();
      await sheet.locator('button[data-op="breath"]').click();
      await h.newMessage(before);
      let a = await h.actorData(id);
      check('AP 2 + 5', a.system.ap.value, 7);
      check('Durchatmen übrig', a.system.breath.value, 2);
      await h.forceDice([[6, 6]]);
      before = await h.messageCount();
      await sheet.locator('button[data-op="breath"]').click();
      await h.newMessage(before);
      a = await h.actorData(id);
      check('AP begrenzt auf Maximum 10', a.system.ap.value, 10);
      check('Durchatmen übrig nach zweitem Mal', a.system.breath.value, 1);
    }
  }
];
