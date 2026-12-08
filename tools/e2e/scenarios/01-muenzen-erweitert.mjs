// AP 1/5/8 – Weitere Münzregeln: Startwert je Sitzung (S. 174–175), Makel-Münze (S. 174), Fluch der Verderbnis (S. 207).
const coins = async (h, id) => (await h.actorData(id)).system;
export default [
  {
    id: 'muenzen-startwert-sitzung', ap: 1, page: 'S. 174–175', title: 'Sitzungsbeginn setzt auf den Startwert (Preis der Gabe: 2)',
    async run({h, check, page}) {
      const id = await h.createActor({name: 'Gabe', type: 'character', system: {coins: 5, coinStart: 2}});
      const sheet = await h.openSheet(id);
      await sheet.locator('button[data-op="session"]').click();
      await page.locator('.application.dialog button[data-action="yes"]').last().click();
      await page.waitForTimeout(500);
      check('Münzen', (await coins(h, id)).coins, 2);
    }
  },
  {
    id: 'makel-muenze-einmal-pro-sitzung', ap: 5, page: 'S. 174', title: 'Makel bringt 1 SchiM, je Makel einmal pro Sitzung',
    async run({h, check, page}) {
      const id = await h.createActor({name: 'Makelhaft', type: 'character', system: {coins: 3}});
      const [fid] = await h.createItems(id, [{name: 'Neugierig', type: 'flaw'}]);
      const sheet = await h.openSheet(id);
      const btn = sheet.locator(`button[data-op="flawCoin"][data-id="${fid}"]`);
      await btn.click();
      await page.locator('.application.dialog button[data-action="yes"]').last().click();
      await page.waitForTimeout(500);
      check('Münzen 3 → 4', (await coins(h, id)).coins, 4);
      check('Knopf danach gesperrt', await btn.isDisabled(), true);
      await sheet.locator('button[data-op="session"]').click();
      await page.locator('.application.dialog button[data-action="yes"]').last().click();
      await page.waitForTimeout(500);
      check('nach Sitzungsbeginn wieder frei', await sheet.locator(`button[data-op="flawCoin"][data-id="${fid}"]`).isDisabled(), false);
    }
  },
  ...[[3, {coins: 2, coinStart: 3}], [0, {coins: 0, coinStart: 2}]].map(([start, expected]) => ({
    id: `fluch-der-verderbnis-${start}-muenzen`, ap: 8, page: 'S. 207', title: `Verdorbener Zauber, Augenzahl 1, ${start} SchiM → −1 SchiM bzw. Startwert −1`,
    async run({h, check}) {
      const id = await h.createActor({name: `Verdorben ${start}`, type: 'character', system: {coins: start, skills: {spellcasting: 10}, ap: {value: 12, max: 12}}});
      const [sid] = await h.createItems(id, [{name: 'Fäulnis', type: 'spell', system: {spellLevel: 1, spellMode: 'normal', origins: ['Verdorben'], originsConfigured: true}}]);
      await h.forceDice([1]);
      const sheet = await h.openSheet(id);
      await h.openSection(sheet, 'items');
      await sheet.locator(`button[data-op="itemRoll"][data-id="${sid}"]`).first().click();
      const before = await h.submitDialog({}, {selector: '.m6-roll-dialog'});
      const msg = await h.newMessage(before);
      const buttons = await h.messageButtons(msg.id);
      check('Fluch statt Gutschrift angeboten', buttons.filter(b => b.includes('SchiM')), ['−1 SchiM: Fluch der Verderbnis']);
      await h.clickMessageButton(msg.id, '−1 SchiM: Fluch der Verderbnis');
      const s = await coins(h, id);
      check('Münzen / Startwert', {coins: s.coins, coinStart: s.coinStart}, expected);
    }
  }))
];
