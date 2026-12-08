// AP 0 – Grundprüfung: System lädt, Bögen öffnen ohne Fehler.
import {readFileSync} from 'node:fs';
const MANIFEST = JSON.parse(readFileSync(new URL('../../../system.json', import.meta.url), 'utf8'));
const ITEM_TYPES = Object.keys(MANIFEST.documentTypes.Item);

export default [
  {
    id: 'smoke-version', ap: 0, title: 'System und Foundry-Version',
    async run({h, check}) {
      const env = await h.eval(() => ({system: game.system.id, version: game.system.version, verified: game.system.compatibility.verified, core: game.version}));
      check('System-ID', env.system, 'midgard6');
      check('Systemversion', env.version, MANIFEST.version);
      // Befund B-001: Manifest nennt 14.369, installiert ist 14.368. Hier nur festgehalten, kein Fehlschlag.
      check('Foundry-Version notiert', typeof env.core, 'string');
    }
  },
  {
    id: 'smoke-character-sheet', ap: 0, title: 'Spielfigurenbogen: alle drei Bereiche',
    async run({h, check}) {
      const id = await h.createActor({name: 'Smoke Spielfigur', type: 'character'});
      const sheet = await h.openSheet(id);
      check('23 Fertigkeitsbuttons', await sheet.locator('button[data-op="check"][data-group="skills"]').count(), 23);
      check('3 Resistenzbuttons', await sheet.locator('button[data-op="check"][data-group="resistances"]').count(), 3);
      const title = await sheet.locator('.window-title').innerText();
      check('Fenstertitel ohne rohen Sprachschlüssel', /TYPES\./.test(title), false);
      await h.screenshot('smoke-character-values', sheet);
      for (const section of ['items', 'story', 'values']) {
        await sheet.locator(`button[data-action="navigate"][data-section="${section}"]`).click();
        await sheet.locator(`button[data-section="${section}"].active`).waitFor();
        check(`Bereich ${section} aktiv`, await sheet.locator(`button[data-section="${section}"]`).getAttribute('aria-pressed'), 'true');
        if (section !== 'values') await h.screenshot(`smoke-character-${section}`, sheet);
      }
    }
  },
  {
    id: 'smoke-npc-sheet', ap: 0, title: 'Nebenfigurenbogen',
    async run({h, check}) {
      const id = await h.createActor({name: 'Smoke Nebenfigur', type: 'npc'});
      const sheet = await h.openSheet(id);
      check('Bonusfeld vorhanden', await sheet.locator('input[name="system.bonus"]').count(), 1);
      await h.screenshot('smoke-npc', sheet);
    }
  },
  {
    id: 'smoke-item-sheets', ap: 0, title: 'Gegenstandsbögen aller Typen',
    async run({h, check}) {
      // Besonderheiten nur an Nebenfiguren, Spezialisierung/Gunst/Makel/Gabe nur an Spielfiguren (S. 267)
      const pc = await h.createActor({name: 'Smoke Besitz', type: 'character'});
      const npc = await h.createActor({name: 'Smoke Besitz NSC', type: 'npc'});
      const owner = type => type === 'feature' ? npc : pc;
      const ids = [];
      for (const type of ITEM_TYPES) ids.push(...await h.createItems(owner(type), [{name: `Smoke ${type}`, type}]));
      check('Gegenstände angelegt', ids.length, ITEM_TYPES.length);
      for (const [i, type] of ITEM_TYPES.entries()) {
        const id = owner(type);
        const appId = await h.eval(async ([a, it]) => {
          const item = game.actors.get(a).items.get(it);
          await item.sheet.render({force: true});
          return item.sheet.id;
        }, [id, ids[i]]);
        const visible = await h.eval(appId => !!document.getElementById(appId)?.offsetParent, appId);
        check(`Bogen ${type} sichtbar`, visible, true);
        await h.eval(appId => foundry.applications.instances.get(appId)?.close({animate: false}), appId);
      }
    }
  }
];
