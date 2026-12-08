// AP 6 – Legenden und Schicksalsgaben über die Oberfläche (GRW S. 152–153). Braucht ein Kompendium mit Gaben
// (z. B. das private Modul); ohne Kompendium wird der Ziehen-Teil übersprungen.
const yes = page => page.locator('.application.dialog button[data-action="yes"]').last().click();
const gifts = (h, id) => h.eval(a => game.actors.get(a).items.filter(i => i.type === 'destiny').map(i => ({name: i.name, cat: i.system.destinyCategory, roll: i.system.destinyRoll, used: i.system.destinyUsed})).sort((x, y) => x.cat.localeCompare(y.cat)), id);

export default [{
  id: 'schicksalsgaben-ablauf', ap: 6, page: 'S. 152–153', title: 'Legenden, neuer Grad (1W20 je Legende), Einsetzen, Tausch für 3 SchiM',
  async run({h, check, page}) {
    const id = await h.createActor({name: 'Legende', type: 'character', system: {grade: 4, coins: 5, coinStart: 2,
      legendList: [{title: 'Gelirkas Koboldwehr', category: 'combat'}, {title: 'Feuerprobe', category: 'magic'}]}});
    const sheet = await h.openSheet(id);
    await h.openSection(sheet, 'legends');
    check('fünf Legendenplätze', await sheet.locator('.m6-legend').count(), 5);
    await sheet.locator('input[name="system.legendList.2.title"]').fill('Das letzte Duell');
    await sheet.locator('select[name="system.legendList.2.category"]').selectOption('mind');
    await page.waitForFunction(a => game.actors.get(a).system.legendList[2]?.category === 'mind', id, {timeout: 5000});
    check('Legende gespeichert', await h.eval(a => game.actors.get(a).system.legendList[2], id), {title: 'Das letzte Duell', category: 'mind'});

    const expected = await h.eval(async () => {
      const pack = game.packs.find(p => p.documentName === 'Item' && p.index.some?.(e => e.type === 'destiny')) ?? game.packs.get('binos-midgard6.m6-schicksalsgaben');
      if (!pack) return null;
      const idx = await pack.getIndex({fields: ['type', 'system.destinyCategory', 'system.destinyRoll']});
      const find = (c, r) => idx.find(e => e.type === 'destiny' && e.system?.destinyCategory === c && e.system?.destinyRoll === r)?.name;
      return [{cat: 'combat', name: find('combat', 1)}, {cat: 'magic', name: find('magic', 20)}, {cat: 'mind', name: find('mind', 7)}];
    });
    if (!expected?.every(e => e.name)) { check('Kompendium mit Gaben fehlt – Ziehen übersprungen', true, true); return; }

    // Neuer Grad: Reihenfolge der Würfe = Reihenfolge der Legenden (Kampf, Magie, Geist)
    await h.forceDice([1, 20, 7]);
    let s = await h.openSheet(id);
    await s.locator('button[data-op="destinyNewGrade"]').click();
    await h.submitDialog({});
    await page.waitForFunction(a => game.actors.get(a).items.filter(i => i.type === 'destiny').length === 3, id, {timeout: 8000});
    const drawn = await gifts(h, id);
    check('je Legende die Gabe zur W20-Nummer', drawn.map(g => [g.cat, g.name]).sort(), expected.map(e => [e.cat, e.name]).sort());
    check('Grad 5, SchiM-Startwert 3', await h.eval(a => [game.actors.get(a).system.grade, game.actors.get(a).system.coinStart], id), [5, 3]);

    // Einsetzen
    s = await h.openSheet(id);
    await s.locator('.m6-gift button[data-op="destinyUse"]').first().click();
    await yes(page); await page.waitForTimeout(500);
    check('eine Gabe eingesetzt', (await gifts(h, id)).filter(g => g.used).length, 1);

    // Tausch: 3 SchiM, gleiche Kategorie, danach in dieser Sitzung gesperrt
    await h.forceDice([2]);
    s = await h.openSheet(id);
    const before = (await gifts(h, id)).filter(g => !g.used);
    const swapButton = s.locator('.m6-gift:not(.used) button[data-op="destinySwap"]').first();
    const swapId = await swapButton.getAttribute('data-id');
    await swapButton.click();
    await yes(page);
    // Tausch läuft in Schritten (Münzen, alte Gabe löschen, neue ziehen): auf das Ende warten, nicht nur auf die Münzen.
    await page.waitForFunction(([a, old]) => {
      const actor = game.actors.get(a), gifts = actor.items.filter(i => i.type === 'destiny');
      return actor.system.coins === 2 && gifts.length === 3 && !gifts.some(i => i.id === old);
    }, [id, swapId], {timeout: 8000});
    const after = await gifts(h, id);
    check('weiter 3 Gaben, eine neu mit Nummer 2', [after.length, after.some(g => g.roll === 2 && !before.some(b => b.name === g.name))], [3, true]);
    s = await h.openSheet(id);
    check('Tausch in dieser Sitzung gesperrt', await s.locator('.m6-gift:not(.used) button[data-op="destinySwap"]').first().isDisabled(), true);
    await h.screenshot('schicksalsgaben', s);
  }
}];
