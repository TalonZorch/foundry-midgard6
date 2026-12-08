// AP 11 – Nebenfiguren: Kompetenz und Würfelstufen (GRW S. 267, 271–272).
async function npcRoll(h, id, tier, dice) {
  await h.forceDice(dice);
  const sheet = await h.openSheet(id);
  await sheet.locator('button[data-op="check"]').first().click();
  const before = await h.submitDialog({npcTier: tier}, {selector: '.m6-roll-dialog'});
  return h.newMessage(before);
}
export default [
  {
    id: 'npc-neue-standardwerte', ap: 11, page: 'S. 272', title: 'Neue Nebenfigur hat Werte von Kompetenz 1 (+9, LP 11, AP 5)',
    async run({h, check}) {
      const id = await h.createActor({name: 'Standard', type: 'npc'});
      const a = await h.actorData(id);
      check('Werte', [a.system.competence, a.system.bonus, a.system.lp.max, a.system.ap.max], [1, 9, 11, 5]);
    }
  },
  {
    id: 'npc-baukasten-uebernehmen', ap: 11, page: 'S. 271–272', title: 'Kompetenz 5 → Bonus +13, LP 15, AP 25 per Knopf',
    async run({h, check, page}) {
      const id = await h.createActor({name: 'Magierin', type: 'npc', system: {competence: 5}});
      const sheet = await h.openSheet(id);
      await sheet.locator('.m6-npc-details summary').first().click();
      await sheet.locator('button[data-op="npcBaseline"]').click();
      await page.locator('.application.dialog button[data-action="yes"]').last().click();
      await page.waitForTimeout(500);
      const a = await h.actorData(id);
      check('Werte', [a.system.bonus, a.system.lp.max, a.system.lp.value, a.system.ap.max, a.system.ap.value], [13, 15, 15, 25, 25]);
    }
  },
  {
    id: 'npc-neroa-voll', ap: 11, page: 'S. 271', title: 'Neroa voller Bonus: 10 + 11 = 21',
    async run({h, check}) {
      const id = await h.createActor({name: 'Neroa', type: 'npc', system: {competence: 3, bonus: 11}});
      const m = await npcRoll(h, id, 'full', [10]);
      check('Ergebnis', [m.flags.check.total, m.flags.check.outcome], [21, 'success']);
    }
  },
  {
    id: 'npc-neroa-halb', ap: 11, page: 'S. 271', title: 'Neroa halber Bonus: 10 + 5 = 15',
    async run({h, check}) {
      const id = await h.createActor({name: 'Neroa halb', type: 'npc', system: {competence: 3, bonus: 11}});
      const m = await npcRoll(h, id, 'half', [10]);
      check('Ergebnis', [m.flags.check.bonus, m.flags.check.total, m.flags.check.outcome], [5, 15, 'failure']);
    }
  },
  {
    id: 'npc-neroa-1w3', ap: 11, page: 'S. 271', title: 'Neroa miserabel: 1W20 + 1W3 = 10 + 2',
    async run({h, check}) {
      const id = await h.createActor({name: 'Neroa 1W3', type: 'npc', system: {competence: 3, bonus: 11}});
      const m = await npcRoll(h, id, 'poor', [10, [2, 3]]);
      check('Formel', m.formula.replace(/\s/g, ''), '1d20+1d3');
      check('Ergebnis', [m.flags.check.bonus, m.flags.check.total], [2, 12]);
    }
  },
  {
    id: 'npc-besonderheiten', ap: 11, page: 'S. 268, 270', title: 'Besonderheiten und Moral unter Spielwerte (Sichelmähre)',
    async run({h, check, page}) {
      const id = await h.createActor({name: 'Sichelmähre', type: 'npc', system: {competence: 5, bonus: 13}});
      await h.createItems(id, [
        {name: 'Empfindlichkeit', type: 'feature', system: {description: '<p>+[[/r 1d3]] Schaden durch Himmelseisen.</p>'}},
        {name: 'Schnell', type: 'feature', system: {description: '<p>Hat eine zweite Bewegung pro Runde.</p>'}},
        {name: 'Sichelhorn', type: 'weapon', system: {damage: '1d6+1'}}
      ]);
      const sheet = await h.openSheet(id);
      const box = sheet.locator('.m6-features');
      check('Box sichtbar', await box.isVisible(), true);
      check('Titel in Reihenfolge', await box.locator('.m6-feature .m6-item-name').allTextContents(), ['Empfindlichkeit', 'Schnell']);
      check('Text angezeigt', (await box.locator('.m6-feature-text').nth(1).textContent()).trim(), 'Hat eine zweite Bewegung pro Runde.');
      check('Würfelformel angereichert', await box.locator('.m6-feature-text a.inline-roll').count(), 1);
      await box.locator('input[name="system.morale"]').fill('Kämpft nur, wenn sie angegriffen wird.');
      await box.locator('input[name="system.morale"]').press('Tab');
      await page.waitForTimeout(500);
      check('Moral gespeichert', (await h.actorData(id)).system.morale, 'Kämpft nur, wenn sie angegriffen wird.');
      await h.screenshot('npc-besonderheiten', sheet);
      const before = await h.messageCount();
      await box.locator('button[data-op="postFeature"]').nth(1).click();
      const m = await h.newMessage(before);
      check('Chatkarte', /m6-feature-card/.test(m.content) && /Schnell/.test(m.content), true);
      await box.locator('button[data-op="create"][data-type="feature"]').click();
      await page.waitForTimeout(800);
      check('Neue Besonderheit angelegt', (await h.actorData(id)).items.filter(i => i.type === 'feature').length, 3);
    }
  },
  {
    id: 'npc-besonderheit-nicht-fuer-spielfigur', ap: 11, page: 'S. 268', title: 'Spielfigur nimmt keine Besonderheit an und zeigt keine Gruppe',
    async run({h, check}) {
      const id = await h.createActor({name: 'Heldin', type: 'character'});
      const created = await h.createItems(id, [{name: 'Schnell', type: 'feature'}]);
      check('nicht angelegt', [created.length, (await h.actorData(id)).items.length], [0, 0]);
      const sheet = await h.openSheet(id);
      await h.openSection(sheet, 'items');
      check('keine Gruppe Besonderheit', await sheet.locator('button[data-op="create"][data-type="feature"]').count(), 0);
    }
  },
  {
    id: 'npc-kompetenz-zieht-mit', ap: 11, page: 'S. 272', title: 'Kompetenz 1 → 5 im Bogen: Bonus +13, LP 15, AP 25 ohne Knopf',
    async run({h, check, page}) {
      const id = await h.createActor({name: 'Mitziehen', type: 'npc'});
      const sheet = await h.openSheet(id);
      const field = sheet.locator('input[name="system.competence"]');
      await field.fill('5'); await field.press('Tab');
      await page.waitForTimeout(800);
      const a = await h.actorData(id);
      check('Werte', [a.system.bonus, a.system.lp.max, a.system.lp.value, a.system.ap.max, a.system.ap.value], [13, 15, 15, 25, 25]);
      check('Kopfzeile ohne Bonus', (await sheet.locator('.m6-subtitle').textContent()).trim(), 'Nebenfigur · Kompetenz 5');
    }
  },
  {
    id: 'npc-angepasst-bleibt', ap: 11, page: 'S. 272', title: 'Angepasste LP/AP (12/28) bleiben bei Kompetenzwechsel erhalten',
    async run({h, check, page}) {
      const id = await h.createActor({name: 'Magierin Variante', type: 'npc', system: {competence: 5, bonus: 13, lp: {value: 12, max: 12}, ap: {value: 28, max: 28}}});
      const sheet = await h.openSheet(id);
      const field = sheet.locator('input[name="system.competence"]');
      await field.fill('6'); await field.press('Tab');
      await page.waitForTimeout(800);
      const a = await h.actorData(id);
      check('Werte', [a.system.bonus, a.system.lp.max, a.system.ap.max], [14, 12, 28]);
    }
  },
  {
    id: 'npc-unendliche-ap', ap: 11, page: 'S. 270', title: 'Untote: unendliche AP – Schaden senkt nur LP, Anzeige ∞',
    async run({h, check, page}) {
      const id = await h.createActor({name: 'Untoter', type: 'npc', system: {competence: 5, bonus: 13, lp: {value: 15, max: 15}, ap: {value: 25, max: 25}, infiniteAP: true}});
      const sheet = await h.openSheet(id);
      check('Anzeige AP', (await sheet.locator('.m6-resource--ap .m6-armor-value').textContent()).trim(), '∞');
      await sheet.locator('button[data-op="applyDamage"]').click();
      await h.submitDialog({amount: 6, kind: 'heavy', armor: 2});
      await page.waitForTimeout(500);
      const a = await h.actorData(id);
      check('LP/AP', [a.system.lp.value, a.system.ap.value], [11, 25]);
    }
  },
  {
    id: 'npc-geist-gebannt', ap: 11, page: 'S. 270', title: 'Geisterwesen: keine LP – Schaden nur auf AP, bei 0 AP gebannt',
    async run({h, check, page}) {
      const id = await h.createActor({name: 'Geist', type: 'npc', system: {competence: 3, bonus: 11, lp: {value: 1, max: 1}, ap: {value: 4, max: 30}, noLP: true}});
      const sheet = await h.openSheet(id);
      check('Anzeige LP', (await sheet.locator('.m6-resource--lp .m6-armor-value').textContent()).trim(), '—');
      check('nicht verwundet', await sheet.locator('.m6-status .m6-badge').count(), 0);
      await sheet.locator('button[data-op="applyDamage"]').click();
      await h.submitDialog({amount: 6, kind: 'heavy', armor: 0});
      await page.waitForTimeout(800);
      const a = await h.actorData(id);
      check('LP/AP', [a.system.lp.value, a.system.ap.value], [1, 0]);
      check('Gebannt', (await sheet.locator('.m6-status').textContent()).includes('Gebannt'), true);
    }
  },
  {
    id: 'npc-keine-gunst', ap: 11, page: 'S. 267', title: 'Nebenfigur: keine Gunst/Makel/Spezialisierung/Gabe, Laufende Zauber nur mit Zaubern',
    async run({h, check}) {
      const id = await h.createActor({name: 'Ohne Gunst', type: 'npc'});
      const created = await h.createItems(id, [{name: 'Glück', type: 'boon'}, {name: 'Pech', type: 'flaw'}, {name: 'Klingen', type: 'specialization'}, {name: 'Gabe', type: 'destiny'}]);
      check('nichts angelegt', created.length, 0);
      const sheet = await h.openSheet(id);
      check('ohne Laufende Zauber', await sheet.locator('button[data-op="beginConcentration"]').count(), 0);
      await h.openSection(sheet, 'items');
      const types = await sheet.locator('button[data-op="create"]').evaluateAll(b => b.map(x => x.dataset.type));
      check('Gruppen', types, ['weapon', 'armor', 'equipment', 'spell', 'feature']);
      await h.createItems(id, [{name: 'Angst', type: 'spell'}]);
      await h.openSection(sheet, 'values');
      check('mit Zauber: Laufende Zauber', await sheet.locator('button[data-op="beginConcentration"]').count(), 1);
      await h.screenshot('npc-bogen-gestrafft', sheet);
    }
  }
];
