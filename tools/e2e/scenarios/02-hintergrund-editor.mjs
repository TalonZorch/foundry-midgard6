// Hintergrund-Bereich: ProseMirror-Editoren (Foundry 14 <prose-mirror>) statt Textfeldern.
// Prüft echte Bedienung: Anzeige (angereichert), Bearbeiten-Knopf, Schreibfläche nicht von der Toolbar verdeckt,
// Tippen, Speichern über die Toolbar → Wert im Dokument.
export default [
  {
    id: 'hintergrund-prosemirror', ap: 2, title: 'Hintergrund: ProseMirror anzeigen, bearbeiten, speichern',
    async run({h, check, page}) {
      const other = await h.createActor({name: 'Verweisziel', type: 'character'});
      const otherUuid = await h.eval(id => game.actors.get(id).uuid, other);
      const id = await h.createActor({name: 'Hintergrund', type: 'character', system: {biography: {
        history: 'Zeile 1\nZeile 2\n\nZweiter Absatz', legends: `<p>Siehe @UUID[${otherUuid}]{Verweis}</p>`}}});
      check('Klartext wurde zu Absätzen', await h.eval(a => game.actors.get(a).system.biography.history, id), '<p>Zeile 1<br>Zeile 2</p><p>Zweiter Absatz</p>');
      const sheet = await h.openSheet(id);
      await h.openSection(sheet, 'story');
      check('neun Editoren, keine Textfelder', [await sheet.locator('prose-mirror').count(), await sheet.locator('textarea').count()], [9, 0]);
      const history = sheet.locator('prose-mirror[name="system.biography.history"]');
      check('Anzeige: zwei Absätze', await history.locator('.editor-content p').count(), 2);
      check('Anzeige: Verweis angereichert', await sheet.locator('prose-mirror[name="system.biography.legends"] a.content-link').count(), 1);
      check('kein display:block überschrieben', await history.evaluate(el => getComputedStyle(el).display), 'flex');

      // Bearbeiten: Knopf erscheint beim Überfahren
      await history.hover();
      await history.locator('button.toggle').click();
      await history.locator('.editor-content[contenteditable="true"]').waitFor();
      check('Toolbar vorhanden', await history.locator('menu').count() > 0, true);
      const hit = await history.evaluate(el => {
        const r = el.querySelector('.editor-content').getBoundingClientRect();
        const t = document.elementFromPoint(r.left + r.width / 2, r.top + Math.min(r.height / 2, 20));
        return !!t?.closest('.editor-content');
      });
      check('Schreibfläche nicht von Toolbar verdeckt', hit, true);
      await h.eval(() => game.settings.set('midgard6', 'sheetTheme', 'night'));
      await page.waitForTimeout(300);
      await h.screenshot('hintergrund-editor-aktiv-nacht', history);
      await h.eval(() => game.settings.set('midgard6', 'sheetTheme', 'light'));
      await history.locator('.editor-content').click();
      await page.keyboard.press('Control+End');
      await page.keyboard.type(' Neu geschrieben');
      await history.locator('menu button[data-action="save"]').click();
      await page.waitForFunction(a => game.actors.get(a).system.biography.history.includes('Neu geschrieben'), id, {timeout: 5000});
      const saved = await h.eval(a => game.actors.get(a).system.biography.history, id);
      check('gespeichert als HTML', saved.startsWith('<p>Zeile 1<br>Zeile 2</p>') && saved.includes('Zweiter Absatz Neu geschrieben</p>'), true);
      const after = await h.openSheet(id);
      check('nach Speichern wieder Anzeige', await after.locator('prose-mirror[name="system.biography.history"].inactive').count(), 1);
      await h.screenshot('hintergrund-editor', after);

      const npc = await h.createActor({name: 'Notizen', type: 'npc', system: {notes: 'Fliehen bei Feuer\nLeitwolf zuerst'}});
      const ns = await h.openSheet(npc);
      await h.openSection(ns, 'story');
      check('Nebenfigur: Notizen als Editor', await ns.locator('prose-mirror[name="system.notes"] .editor-content').innerHTML(), '<p>Fliehen bei Feuer<br>Leitwolf zuerst</p>');
    }
  },
  {
    id: 'gegenstand-prosemirror', ap: 13, title: 'Gegenstandsbeschreibung: ProseMirror bearbeiten; Modul-Zauber zeigt HTML',
    async run({h, check, page}) {
      const id = await h.createActor({name: 'Besitzer', type: 'character'});
      await h.createItems(id, [{name: 'Langschwert', type: 'weapon', system: {description: 'Familienerbstück\nmit Kerbe'}}]);
      const appId = await h.eval(async a => {const it = game.actors.get(a).items.getName('Langschwert'); await it.sheet.render({force: true}); return it.sheet.id;}, id);
      const sheet = page.locator(`#${appId}`);
      const pm = sheet.locator('prose-mirror[name="system.description"]');
      await pm.waitFor();
      check('Klartext als Absatz', await pm.locator('.editor-content').innerHTML(), '<p>Familienerbstück<br>mit Kerbe</p>');
      check('keine Textfelder', await sheet.locator('textarea').count(), 0);
      await pm.hover();
      await pm.locator('button.toggle').click();
      await pm.locator('.editor-content[contenteditable="true"]').waitFor();
      await pm.locator('.editor-content').click();
      await page.keyboard.press('Control+End');
      await page.keyboard.type(' am Griff');
      await pm.locator('menu button[data-action="save"]').click();
      await page.waitForFunction(a => game.actors.get(a).items.getName('Langschwert').system.description.includes('am Griff'), id, {timeout: 5000});
      check('gespeichert', await h.eval(a => game.actors.get(a).items.getName('Langschwert').system.description, id), '<p>Familienerbstück<br>mit Kerbe am Griff</p>');
      await h.closeWindows();

      const pack = await h.eval(() => !!game.packs.get('binos-midgard6.m6-zauber'));
      if (!pack) { check('Modul-Kompendium nicht aktiv – übersprungen', true, true); return; }
      const shown = await h.eval(async () => {
        const docs = await game.packs.get('binos-midgard6.m6-zauber').getDocuments();
        const spell = docs.find(d => d.system.description?.includes('<p'));
        await spell.sheet.render({force: true});
        await new Promise(r => setTimeout(r, 500));
        const el = spell.sheet.element.querySelector('prose-mirror .editor-content, .m6-enriched');
        const result = {paragraphs: el?.querySelectorAll('p').length ?? 0, rawTags: (el?.textContent ?? '').includes('<p')};
        await spell.sheet.close();
        return result;
      });
      check('Modul-Zauber: formatiert, keine rohen Tags', [shown.paragraphs > 0, shown.rawTags], [true, false]);
    }
  }
];
