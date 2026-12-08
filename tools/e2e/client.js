// Läuft im Foundry-Client (von tools/e2e/run.mjs eingefügt). Nur Hilfen ohne Regelwissen:
// Testdokumente anlegen und aufräumen, Würfel vorgeben, Chatkarten auslesen.
(() => {
  const PREFIX = '[E2E]';
  const created = {Actor: new Set(), Item: new Set(), ChatMessage: new Set(), Combat: new Set()};
  for (const type of Object.keys(created)) Hooks.on(`create${type}`, doc => { if (!doc.parent) created[type].add(doc.id); });
  const original = CONFIG.Dice.randomUniform;
  const queue = [];
  const used = [];

  window.__m6e2e = {
    PREFIX,
    // Augenzahlen vorgeben. Foundry 14: Augenzahl = ceil((1 - u) * Seiten), also u = 1 - (Augenzahl - 0.5) / Seiten.
    forceDice(list) {
      queue.length = 0; used.length = 0;
      for (const entry of list) {
        const [face, faces = 20] = Array.isArray(entry) ? entry : [entry, 20];
        queue.push(1 - (face - 0.5) / faces);
      }
      CONFIG.Dice.randomUniform = () => {
        if (!queue.length) throw new Error('E2E: keine vorgegebene Augenzahl mehr übrig');
        const u = queue.shift(); used.push(u); return u;
      };
    },
    diceLeft: () => queue.length,
    resetDice() { queue.length = 0; CONFIG.Dice.randomUniform = original; },

    async createActor(data) {
      const actor = await Actor.create({...data, name: `${PREFIX} ${data.name ?? 'Figur'}`});
      return actor.id;
    },
    async createItems(actorId, items) {
      const actor = game.actors.get(actorId);
      return (await actor.createEmbeddedDocuments('Item', items)).map(i => i.id);
    },
    actorData: id => game.actors.get(id)?.toObject(),
    async openSheet(id) {
      const actor = game.actors.get(id);
      await actor.sheet.render({force: true, position: {left: 80, top: 40}});
      return actor.sheet.id;
    },
    lastMessage() {
      const m = game.messages.contents.at(-1);
      if (!m) return null;
      return {id: m.id, flavor: m.flavor, content: m.content, flags: m.flags?.midgard6 ?? {},
        dice: m.rolls.flatMap(r => r.dice.flatMap(d => d.results.map(x => ({result: x.result, active: x.active !== false && !x.discarded})))),
        formula: m.rolls[0]?.formula ?? null, total: m.rolls[0]?.total ?? null};
    },
    messageCount: () => game.messages.size,
    closeWindows: () => Promise.all([...foundry.applications.instances.values()].filter(a => a.rendered && !a.options?.classes?.includes('sidebar')
      && (a instanceof foundry.applications.api.DialogV2 || a.document)).map(a => a.close({animate: false}))),

    async cleanup() {
      const out = {};
      for (const [type, ids] of Object.entries(created)) {
        const collection = game.collections.get(type);
        const doomed = [...ids].filter(id => collection?.has(id));
        // Sicherheitsnetz: auch übrig gebliebene Testfiguren aus abgebrochenen Läufen
        if (type === 'Actor') for (const a of game.actors) if (a.name?.startsWith(PREFIX) && !doomed.includes(a.id)) doomed.push(a.id);
        if (doomed.length) await getDocumentClass(type).deleteDocuments(doomed);
        out[type] = doomed.length;
      }
      return out;
    }
  };
})();
