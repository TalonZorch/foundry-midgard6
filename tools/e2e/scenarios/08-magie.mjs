// AP 8 – Zaubern über die Oberfläche (GRW S. 202–203, 205).
// Kosten: Stufe 0 = 1 AP, Stufe 1/2/3 = 3/6/9 AP; Kettenrüstung +1 AP und Nachteil auf Zaubern (S. 203).
// Zaubersalz: EW Thaumaturgie, kein Nachteil durch Metallrüstung (S. 205).
async function setup(h, name, spell) {
  const id = await h.createActor({name, type: 'character', system: {skills: {spellcasting: 5, thaumaturgy: 12}, ap: {value: 12, max: 12}}});
  const zaubern = await h.eval(async () => {
    const doc = await game.packs.get('world.midgard6-ruestungsmerkmale')?.getDocument('m6armor000000003');
    return doc ? {uuid: doc.uuid, name: doc.name, penaltySkill: doc.system.penaltySkill, value: 1} : null;
  });
  await h.createItems(id, [
    {name: 'Kettenrüstung', type: 'armor', system: {equipped: true, protection: 3, armorSpellAP: 1, propertyRefs: [zaubern]}},
    {name: spell.name, type: 'spell', system: {spellLevel: spell.level, spellMode: 'normal', spellSkill: spell.skill, origins: ['Chaotisch'], originsConfigured: true}}
  ]);
  // Rückgabereihenfolge von createEmbeddedDocuments ist nicht garantiert: Zauber über den Namen suchen.
  const sid = await h.eval(([a, n]) => game.actors.get(a).items.getName(n)?.id, [id, spell.name]);
  return {id, sid};
}
async function cast(h, id, sid, dice) {
  await h.forceDice(dice);
  const sheet = await h.openSheet(id);
  await h.openSection(sheet, 'items');
  await sheet.locator(`button[data-op="itemRoll"][data-id="${sid}"]`).first().click();
  const before = await h.submitDialog({}, {selector: '.m6-roll-dialog'});
  const msg = await h.newMessage(before);
  return {msg, ap: (await h.actorData(id)).system.ap.value};
}
export default [
  {
    id: 'zauber-stufe1-kettenruestung', ap: 8, page: 'S. 202–203', title: 'Stufe 1 in Kettenrüstung: 3 + 1 AP, Nachteil auf Zaubern',
    async run({h, check}) {
      const {id, sid} = await setup(h, 'Zaubernde', {name: 'Testzauber', level: 1, skill: 'spellcasting'});
      const {msg, ap} = await cast(h, id, sid, [16, 4]);
      check('AP 12 − 4', ap, 8);
      check('zwei W20, niedrigere zählt', [msg.dice.length, msg.flags.check.face], [2, 4]);
      check('Rüstungsnachteil', msg.flags.check.armorDisadvantages, 1);
      check('Wert Zaubern', msg.flags.check.bonus, 5);
    }
  },
  {
    id: 'zaubersalz-thaumaturgie', ap: 8, page: 'S. 205', title: 'Zaubersalz in Kettenrüstung: Thaumaturgie, kein Nachteil',
    async run({h, check}) {
      const {id, sid} = await setup(h, 'Salzwerfer', {name: 'Testsalz', level: 0, skill: 'thaumaturgy'});
      const {msg} = await cast(h, id, sid, [9]);
      check('ein W20', msg.dice.length, 1);
      check('Wert Thaumaturgie', msg.flags.check.bonus, 12);
      check('kein Rüstungsnachteil', msg.flags.check.armorDisadvantages, 0);
      check('Ergebnis 9 + 12', [msg.flags.check.total, msg.flags.check.outcome], [21, 'success']);
    }
  }
];
