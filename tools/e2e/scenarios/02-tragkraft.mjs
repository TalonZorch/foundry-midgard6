// AP 2 – Tragkraft und Last im Bogen (GRW S. 77, 108).
export default [
  {
    id: 'tragkraft-last-ueberlastet', ap: 2, page: 'S. 77/108', title: 'Athletik +11 → Tragkraft 11; Last 12 → überlastet; Rüstung am Körper zählt nicht',
    async run({h, check}) {
      const id = await h.createActor({name: 'Lastenträger', type: 'character', system: {skills: {athletics: 11}, money: {gold: 150, silver: 50, copper: 0}}});
      await h.createItems(id, [
        {name: 'Seil', type: 'equipment', system: {quantity: 1, weight: 1}},
        {name: 'Fackeln', type: 'equipment', system: {quantity: 5, weight: 1}},
        {name: 'Zelt', type: 'equipment', system: {quantity: 1, weight: 4}},
        {name: 'Kettenrüstung', type: 'armor', system: {equipped: true, protection: 3, weight: 3}}
      ]);
      const c = await h.eval(id => game.actors.get(id).system.carrying, id);
      check('Werte', c, {capacity: 11, load: 12, itemLoad: 10, coinLoad: 2, overloaded: true, maxLoad: false});
      const sheet = await h.openSheet(id);
      await h.openSection(sheet, 'story');
      check('Hinweis im Bogen', (await sheet.locator('.m6-carrying').innerText()).includes('Überlastet'), true);
      await h.screenshot('tragkraft', sheet.locator('.m6-carrying'));
    }
  }
];
