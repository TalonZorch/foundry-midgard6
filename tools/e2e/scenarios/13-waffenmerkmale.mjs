// AP 13 – Waffenmerkmale mit Wirkung (GRW S. 320–321).
// Scharf/Präzise/Verheerend: +1 Schaden. Schwer: Nachteil auf alle Angriffe (mit Athletik (Kraftakt) ignorierbar).
const WEAPON_PACK = 'world.midgard6-waffenmerkmale';

async function propertyRef(h, id) {
  return h.eval(async ([pack, id]) => {
    const doc = await game.packs.get(pack)?.getDocument(id);
    return doc ? {uuid: doc.uuid, name: doc.name, weaponEffect: doc.system.weaponEffect, hasValue: doc.system.propertyHasValue, value: 1} : null;
  }, [WEAPON_PACK, id]);
}
async function weaponActor(h, name, weapon) {
  const id = await h.createActor({name, type: 'character', system: {skills: {melee: 8}}});
  const [wid] = await h.createItems(id, [{name: weapon.name, type: 'weapon', system: {skill: 'melee', damage: weapon.damage, equipped: true, propertyRefs: weapon.refs}}]);
  return {id, wid};
}

export default [
  {
    id: 'merkmal-katalog-schema-3', ap: 13, page: 'S. 321', title: 'Katalog-Aktualisierung: Scharf/Präzise/Verheerend/Schwer haben Wirkung',
    async run({h, check}) {
      const version = await h.eval(() => game.settings.get('midgard6', 'propertyCatalogSchemaVersion'));
      check('Schema-Version', version, 3);
      for (const [id, name, effect] of [['m6weapon00000018', 'Scharf', 'damage'], ['m6weapon00000016', 'Präzise', 'damage'], ['m6weapon00000019', 'Verheerend', 'damage'], ['m6weapon00000011', 'Schwer', 'heavy'], ['m6weapon00000002', 'Durchdringend', 'penetration']]) {
        const ref = await propertyRef(h, id);
        check(`${name}: Wirkung`, ref?.weaponEffect, effect);
      }
    }
  },
  {
    id: 'merkmal-scharf-schaden', ap: 13, page: 'S. 321', title: 'Langschwert 1W6+2 mit Scharf: W6 = 4 → 7 Schaden',
    async run({h, check}) {
      const scharf = await propertyRef(h, 'm6weapon00000018');
      const {id, wid} = await weaponActor(h, 'Scharf', {name: 'Langschwert', damage: '1d6+2', refs: [scharf]});
      await h.forceDice([[4, 6]]);
      const sheet = await h.openSheet(id);
      const before = await h.messageCount();
      await sheet.locator(`button[data-op="damage"][data-id="${wid}"]`).first().click();
      const msg = await h.newMessage(before);
      check('Formel enthält +1', msg.formula.replace(/\s/g, ''), '(1d6+2)+1');
      check('Schaden', msg.flags.damage.amount, 7);
    }
  },
  {
    id: 'merkmal-schwer-angriff', ap: 13, page: 'S. 321', title: 'Bihänder (Schwer): Angriff mit Nachteil, niedrigere Augenzahl zählt',
    async run({h, check}) {
      const schwer = await propertyRef(h, 'm6weapon00000011');
      const {id, wid} = await weaponActor(h, 'Schwer', {name: 'Bihänder', damage: '2d6', refs: [schwer]});
      await h.forceDice([14, 5]);
      const sheet = await h.openSheet(id);
      await sheet.locator(`button[data-op="itemRoll"][data-id="${wid}"]`).first().click();
      await h.submitDialog({target: 'none'});
      const before = await h.submitDialog({}, {selector: '.m6-roll-dialog'});
      const msg = await h.newMessage(before);
      check('zwei W20 geworfen', msg.dice.length, 2);
      check('niedrigere Augenzahl', msg.flags.check.face, 5);
      check('Quelle', msg.flags.check.extraDisadvantages, ['Schwer (Schwer)']);
    }
  },
  {
    id: 'merkmal-schwer-kraftakt', ap: 13, page: 'S. 321', title: 'Schwer mit Athletik (Kraftakt) ignoriert: ein W20',
    async run({h, check}) {
      const schwer = await propertyRef(h, 'm6weapon00000011');
      const {id, wid} = await weaponActor(h, 'Kraftakt', {name: 'Bihänder', damage: '2d6', refs: [schwer]});
      await h.forceDice([14]);
      const sheet = await h.openSheet(id);
      await sheet.locator(`button[data-op="itemRoll"][data-id="${wid}"]`).first().click();
      await h.submitDialog({target: 'none'});
      const before = await h.submitDialog({waiveExtra0: true}, {selector: '.m6-roll-dialog'});
      const msg = await h.newMessage(before);
      check('ein W20', msg.dice.length, 1);
      check('Augenzahl', msg.flags.check.face, 14);
    }
  }
];
