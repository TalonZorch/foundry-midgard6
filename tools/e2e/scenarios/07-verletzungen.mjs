// AP 7 – Regelmodul „Schwere Verletzungen“ (GRW S. 195, 197) über Active Effects.
const yes = page => page.locator('.application.dialog button[data-action="yes"]').last().click();
async function roll(h, id, skill, dice, fields = {}) {
  await h.forceDice(dice);
  const sheet = await h.openSheet(id);
  await h.openSection(sheet, 'values');
  await sheet.locator(`button[data-op="check"][data-group="skills"][data-key="${skill}"]`).click();
  const before = await h.submitDialog(fields, {selector: '.m6-roll-dialog'});
  return (await h.newMessage(before)).flags.check;
}
const setModule = (h, on) => h.eval(v => game.settings.set('midgard6', 'injuriesModule', v), on);

export default [{
  id: 'verletzungen-ablauf', ap: 7, page: 'S. 195/197', title: 'Schwere Verletzung: Effekt, Nachteil, Heilung, Sturz, Abschalten',
  async run({h, check, page}) {
    await setModule(h, true);
    const id = await h.createActor({name: 'Verletzte', type: 'character', system: {skills: {melee: 8, healing: 10, athletics: 7}, lp: {value: 8, max: 13}}});
    await h.createItems(id, [{name: 'Gebrochener Arm', type: 'flaw', system: {injury: true, injuryEffects: ['skill:melee'], injuryNote: 'keine zweihändigen Waffen'}}]);
    await page.waitForFunction(a => game.actors.get(a).items.getName('Gebrochener Arm')?.effects.size === 1, id);
    const state = await h.eval(a => {const act = game.actors.get(a); return {statuses: [...act.statuses], mods: act.system.rollMods.disadvantage.skill.melee};}, id);
    check('Token-Status und Zähler aus dem Active Effect', state, {statuses: ['m6-injury'], mods: 1});
    const sheet = await h.openSheet(id);
    check('Siegel am Porträt', await sheet.locator('.m6-injury-seal').innerText(), '1');
    check('Karte unter Zuständen', await sheet.locator('.m6-management-col .m6-conditions + .m6-injuries').count(), 1);
    await h.screenshot('verletzungen-karte', sheet.locator('.m6-injuries'));

    let c = await roll(h, id, 'melee', [15, 4]);
    check('Nahkampf mit Nachteil', [c.face, c.extraDisadvantages], [4, ['Gebrochener Arm']]);
    c = await roll(h, id, 'melee', [15], {waiveExtra0: true});
    check('Nachteil ausgesetzt', [c.face, c.extraDisadvantages], [15, []]);

    // Heilkunst-Tag: Wurf, dann Auswertung mit 2W6+4 = 4+3+4 = 11
    const item = () => h.eval(a => {const i = game.actors.get(a).items.getName('Gebrochener Arm'); return i ? {days: i.system.healDays, remaining: i.system.healRemaining} : null;}, id);
    let s = await h.openSheet(id);
    await s.locator('.m6-injury button[data-op="injuryHeal"]').click();
    await h.submitDialog({});
    await h.forceDice([12]);
    const before = await h.submitDialog({}, {selector: '.m6-roll-dialog'});
    await h.newMessage(before);
    await page.waitForTimeout(400);
    s = await h.openSheet(id);
    check('Knopf wechselt auf Auswerten', (await s.locator('.m6-injury button[data-op="injuryHeal"]').innerText()).includes('auswerten'), true);
    await h.forceDice([[4, 6], [3, 6]]);
    await s.locator('.m6-injury button[data-op="injuryHeal"]').click();
    await page.waitForTimeout(800);
    check('Genesung 11 Tage, noch 10', await item(), {days: 11, remaining: 10});
    s = await h.openSheet(id);
    await s.locator('.m6-injury button[data-op="injuryMissed"]').click();
    await yes(page); await page.waitForTimeout(500);
    check('Tag ohne Behandlung: 12 Tage, noch 10', await item(), {days: 12, remaining: 10});
    s = await h.openSheet(id);
    await s.locator('.m6-injury button[data-op="injuryMagic"]').click();
    await yes(page); await page.waitForTimeout(600);
    check('magisch geheilt und entfernt', await item(), null);
    check('Effekt und Status weg', await h.eval(a => [...game.actors.get(a).statuses], id), []);

    // Sturzverletzung (S. 197)
    s = await h.openSheet(id);
    await s.locator('.m6-fall button[data-op="fallInjury"]').click();
    await page.waitForFunction(a => game.actors.get(a).statuses.has('m6-fall-injury'), id);
    c = await roll(h, id, 'athletics', [15, 4]);
    check('Athletik mit Sturz-Nachteil', [c.face, c.extraDisadvantages], [4, ['Einschränkende Verletzung (Sturz)']]);
    await h.eval(a => game.actors.get(a).update({'system.lp.value': 9}), id);
    await page.waitForFunction(a => !game.actors.get(a).statuses.has('m6-fall-injury'), id, {timeout: 5000});
    check('endet beim ersten LP-Gewinn', true, true);

    // Abschalten: vorhandene Verletzung bleibt gespeichert, wirkt aber nicht
    await h.createItems(id, [{name: 'Geprellte Rippen', type: 'flaw', system: {injury: true, injuryEffects: ['skill:melee']}}]);
    await page.waitForFunction(a => game.actors.get(a).items.getName('Geprellte Rippen')?.effects.size === 1, id);
    await setModule(h, false);
    await page.waitForTimeout(500);
    c = await roll(h, id, 'melee', [15, 4]);
    check('Modul aus: kein Nachteil', [c.face, c.extraDisadvantages], [15, []]);
    s = await h.openSheet(id);
    check('Modul aus: keine Karte', await s.locator('.m6-injuries').count(), 0);
  }
}];
