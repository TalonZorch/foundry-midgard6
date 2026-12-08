// AP 1 – Allgemeiner VEW über die Oberfläche (GRW S. 170–171), Buchbeispiele Pawina und Aart.
async function contest(h, page, {pc, own, npcUuid, respCheck, dice}) {
  await h.forceDice(dice);
  const sheet = await h.openSheet(pc);
  await h.openSection(sheet, 'values');
  await sheet.locator('button[data-op="contest"]').click();
  await h.submitDialog({own, target: '', suggest: respCheck});
  let before = await h.submitDialog({}, {selector: '.m6-roll-dialog'});
  const card = await h.newMessage(before);
  await h.clickMessageButton(card.id, 'Gegenwurf würfeln', {confirm: false});
  await h.submitDialog({actor: npcUuid, check: respCheck});
  before = await h.submitDialog({}, {selector: '.m6-roll-dialog'});
  await h.newMessage(before);
  await page.waitForTimeout(600);
  const text = await page.evaluate(id => document.querySelector(`#chat .message[data-message-id="${id}"] .m6-contest-state`)?.innerText ?? '', card.id);
  return {card, text};
}
export default [
  {
    id: 'vew-beispiel-pawina', ap: 1, page: 'S. 170 Beispiel', title: 'VEW Überzeugen +10 gegen +10: 13 gegen 8 → Pawina setzt sich durch (Erfolg)',
    async run({h, check, page}) {
      const pc = await h.createActor({name: 'Pawina', type: 'character', system: {skills: {persuasion: 10}}});
      const npc = await h.createActor({name: 'Wanderprediger', type: 'npc', system: {bonus: 10}});
      const npcUuid = await h.eval(id => game.actors.get(id).uuid, npc);
      const {text} = await contest(h, page, {pc, own: 'skill:persuasion', npcUuid, respCheck: 'skill:persuasion', dice: [13, 8]});
      check('Ergebnis', /\[E2E\] Pawina setzt sich durch · Erfolg/.test(text), true);
      check('Summen 23 und 18', /= 23/.test(text) && /= 18/.test(text), true);
    }
  },
  {
    id: 'vew-beispiel-aart', ap: 1, page: 'S. 171 Beispiel', title: 'VEW Manipulation +5 (Augenzahl 20) gegen Bonus +12 (18 → 30): Aart gewinnt kritisch',
    async run({h, check, page}) {
      const pc = await h.createActor({name: 'Aart', type: 'character', system: {skills: {manipulation: 5}}});
      const npc = await h.createActor({name: 'Bandenanführer', type: 'npc', system: {competence: 4, bonus: 12}});
      const npcUuid = await h.eval(id => game.actors.get(id).uuid, npc);
      const {text} = await contest(h, page, {pc, own: 'skill:manipulation', npcUuid, respCheck: 'skill:empathy', dice: [20, 18]});
      check('Ergebnis', /\[E2E\] Aart setzt sich durch · Kritischer Erfolg/i.test(text), true);
    }
  },
  {
    id: 'vew-doppelte-eins', ap: 1, page: 'S. 171', title: 'VEW beide Augenzahl 1: Patt, Münzgutschrift, keine Umwandlung',
    async run({h, check, page}) {
      const pc = await h.createActor({name: 'Pechvogel', type: 'character', system: {skills: {stealth: 9}, coins: 3}});
      const npc = await h.createActor({name: 'Wache', type: 'npc', system: {bonus: 10}});
      const npcUuid = await h.eval(id => game.actors.get(id).uuid, npc);
      const {card, text} = await contest(h, page, {pc, own: 'skill:stealth', npcUuid, respCheck: 'skill:perception', dice: [1, 1]});
      check('Patt', /Patt/.test(text), true);
      const buttons = await h.messageButtons(card.id);
      check('nur Gutschrift, kein Umwandeln', [buttons.includes('+1 SchiM: kritischer Misserfolg'), buttons.some(b => b.includes('geringer Erfolg'))], [true, false]);
    }
  }
];
