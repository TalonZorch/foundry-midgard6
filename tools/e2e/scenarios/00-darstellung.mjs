// Darstellung: Umschalter Hell / Nacht / Auto und Screenshots aller Bogenarten in beiden Modi.
async function setTheme(h, sheet, page, theme) {
  await sheet.locator(`.m6-theme-toggle button[data-theme="${theme}"]`).click();
  await page.waitForFunction(t => game.settings.get('midgard6', 'sheetTheme') === t, theme);
  await page.waitForTimeout(400);
}
async function figure(h) {
  const id = await h.createActor({name: 'Neve Kaldûr', type: 'character', system: {
    skills: {ranged: 11, melee: 8, athletics: 9, agility: 10, stealth: 9, perception: 11},
    resistances: {reflex: 8, will: 7, toughness: 9}, lp: {value: 11, max: 13}, ap: {value: 6, max: 10}, grade: 3, coins: 3,
    biography: {species: 'Halbling', culture: 'Tiufarím', archetype: 'Waldläuferin'}}});
  await h.createItems(id, [
    {name: 'Bögen', type: 'specialization', system: {skill: 'ranged', level: 2}},
    {name: 'Langbogen', type: 'weapon', system: {skill: 'ranged', damage: '1d6+1', equipped: true}},
    {name: 'Lederrüstung', type: 'armor', system: {protection: 2, equipped: true}},
    {name: 'Nachtsicht', type: 'boon'}, {name: 'Neugierig', type: 'flaw'}]);
  return id;
}
export default [
  {
    id: 'darstellung-umschalter', ap: 'D', title: 'Umschalter setzt Einstellung und body-Klasse; Auto folgt Foundry',
    async run({h, check, page}) {
      const id = await figure(h);
      const sheet = await h.openSheet(id);
      check('Standard hell', await h.eval(() => game.settings.get('midgard6', 'sheetTheme')), 'light');
      await setTheme(h, sheet, page, 'night');
      check('Nacht: body.m6-night', await h.eval(() => document.body.classList.contains('m6-night')), true);
      check('Nacht: Knopf aktiv', await sheet.locator('.m6-theme-toggle button[data-theme="night"]').getAttribute('aria-pressed'), 'true');
      const ink = await h.eval(() => getComputedStyle(document.querySelector('.m6-sheet .window-content')).color);
      check('Nacht: helle Schrift auf dunklem Grund', ink, 'rgb(236, 228, 216)');
      await setTheme(h, sheet, page, 'auto');
      check('Auto: body.m6-auto', await h.eval(() => document.body.classList.contains('m6-auto') && !document.body.classList.contains('m6-night')), true);
      await setTheme(h, sheet, page, 'light');
      check('zurück auf hell', await h.eval(() => document.body.classList.contains('m6-night') || document.body.classList.contains('m6-auto')), false);
    }
  },
  ...['light', 'night'].map(theme => ({
    id: `darstellung-screens-${theme}`, ap: 'D', title: `Screenshots ${theme === 'light' ? 'hell' : 'Nacht'}: Spielfigur, Nebenfigur, Gegenstand, Chat`,
    async run({h, check, page}) {
      await h.eval(t => game.settings.set('midgard6', 'sheetTheme', t), theme);
      const id = await figure(h);
      let sheet = await h.openSheet(id);
      await page.waitForTimeout(600);
      await h.screenshot(`design-${theme}-spielfigur`, sheet);
      await h.openSection(sheet, 'items');
      await h.screenshot(`design-${theme}-spielfigur-besitz`, sheet);
      await h.closeWindows();
      const npc = await h.createActor({name: 'Grubenwolf', type: 'npc', system: {competence: 3, bonus: 11, lp: {value: 14, max: 14}, ap: {value: 9, max: 15}, armor: 1}});
      await h.createItems(npc, [{name: 'Biss', type: 'weapon', system: {skill: 'melee', damage: '1d6+1', equipped: true}}]);
      sheet = await h.openSheet(npc);
      await page.waitForTimeout(600);
      await h.screenshot(`design-${theme}-nebenfigur`, sheet);
      check('Kompetenz-Rauten', await sheet.locator('.m6-pip.filled').count(), 3);
      await h.closeWindows();
      const itemId = await h.eval(async a => game.actors.get(a).items.getName('Langbogen').id, id);
      const app = await h.eval(async ([a, i]) => {const it = game.actors.get(a).items.get(i); await it.sheet.render({force: true}); return it.sheet.id;}, [id, itemId]);
      await page.waitForTimeout(600);
      await h.screenshot(`design-${theme}-gegenstand`, page.locator(`#${app}`));
      await h.closeWindows();
      await h.forceDice([9]);
      sheet = await h.openSheet(id);
      await h.openSection(sheet, 'values');
      await sheet.locator('button[data-op="check"][data-key="perception"]').click();
      const before = await h.submitDialog({}, {selector: '.m6-roll-dialog'});
      await h.newMessage(before);
      await h.closeWindows();
      await h.eval(() => ui.sidebar?.expand?.());
      await h.eval(() => ui.sidebar?.changeTab?.('chat', 'primary'));
      await page.waitForTimeout(800);
      await h.screenshot(`design-${theme}-chat`, page.locator('#sidebar'));
      await h.eval(() => game.settings.set('midgard6', 'sheetTheme', 'light'));
    }
  }))
];
