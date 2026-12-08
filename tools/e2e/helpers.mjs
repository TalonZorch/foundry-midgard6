// Node-seitige Hilfen für Szenarien: echte Klicks und Eingaben über Playwright,
// Daten über window.__m6e2e (tools/e2e/client.js).
import path from 'node:path';

export function helpers(page, {screens}) {
  const call = (name, ...args) => page.evaluate(([n, a]) => window.__m6e2e[n](...a), [name, args]);
  const h = {
    eval: (fn, arg) => page.evaluate(fn, arg),
    forceDice: list => call('forceDice', list),
    diceLeft: () => call('diceLeft'),
    resetDice: () => call('resetDice'),
    createActor: data => call('createActor', data),
    createItems: (actorId, items) => call('createItems', actorId, items),
    actorData: id => call('actorData', id),
    lastMessage: () => call('lastMessage'),
    messageCount: () => call('messageCount'),
    closeWindows: () => call('closeWindows'),

    /** Bogen öffnen und das Fensterelement zurückgeben. */
    async openSheet(actorId) {
      const id = await call('openSheet', actorId);
      const sheet = page.locator(`#${id}`);
      await sheet.waitFor({state: 'visible'});
      return sheet;
    },
    /** Bogenbereich wechseln und warten, bis er aktiv ist (Klick kann in ein Neuzeichnen fallen). */
    async openSection(sheet, section) {
      for (let i = 0; i < 3; i++) {
        await sheet.locator(`button[data-action="navigate"][data-section="${section}"]`).click();
        if (await sheet.locator(`button[data-section="${section}"].active`).waitFor({timeout: 3000}).then(() => true, () => false)) return;
      }
      throw new Error(`Bogenbereich ${section} ließ sich nicht öffnen`);
    },
    /** Würfeldialog (DialogV2 .m6-roll-dialog oder anderer Titel) abwarten. */
    async dialog(selector = '.application.dialog') {
      const d = page.locator(selector).last();
      await d.waitFor({state: 'visible'});
      return d;
    },
    /** Felder im offenen Dialog setzen ({name: wert}) und Button `action` klicken. */
    async submitDialog(fields = {}, {action = 'ok', selector} = {}) {
      const d = await h.dialog(selector);
      for (const [name, value] of Object.entries(fields)) {
        const input = d.locator(`[name="${name}"]`);
        const kind = await input.evaluate(el => el.type || el.tagName.toLowerCase());
        if (kind === 'checkbox') await input.setChecked(!!value);
        else if (kind === 'select-one' || kind === 'select') await input.selectOption(String(value));
        else await input.fill(String(value));
      }
      const before = await h.messageCount();
      // Genau diesen Dialog verfolgen: Danach kann sofort ein weiterer Dialog aufgehen.
      const dialogId = await d.getAttribute('id');
      await d.locator(`button[data-action="${action}"]`).click();
      await page.locator(`#${dialogId}`).waitFor({state: 'detached'});
      return before;
    },
    /** Warten, bis nach `before` eine neue Chatnachricht existiert, und sie zurückgeben. */
    async newMessage(before, timeout = 10000) {
      await page.waitForFunction(n => game.messages.size > n, before, {timeout});
      return h.lastMessage();
    },
    /** Beschriftungen der Knöpfe einer Chatkarte (im gerenderten Chatprotokoll). */
    async messageButtons(messageId) {
      await page.waitForFunction(id => !!document.querySelector(`#chat .message[data-message-id="${id}"], .chat-log .message[data-message-id="${id}"]`), messageId);
      // Die Karte steht doppelt im DOM (Seitenleiste #chat und Benachrichtigung): die Seitenleiste ist maßgeblich.
      return page.evaluate(id => [...((document.querySelector(`#chat .message[data-message-id="${id}"]`) ?? document.querySelector(`.message[data-message-id="${id}"]`))?.querySelectorAll('button') ?? [])].map(b => b.textContent.trim()).filter(Boolean), messageId);
    },
    /** Knopf auf einer Chatkarte anklicken (echter Klick-Handler), dann kurz warten. */
    async clickMessageButton(messageId, text, {confirm = true} = {}) {
      const found = await page.evaluate(([id, t]) => {
        const b = [...((document.querySelector(`#chat .message[data-message-id="${id}"]`) ?? document.querySelector(`.message[data-message-id="${id}"]`))?.querySelectorAll('button') ?? [])].find(x => x.textContent.trim().startsWith(t));
        if (!b) return false; b.click(); return true;
      }, [messageId, text]);
      if (!found) throw new Error(`Knopf „${text}“ auf Chatkarte ${messageId} nicht gefunden`);
      // Bestätigungsdialog (DialogV2.confirm) mit „Ja“ beantworten, falls er erscheint.
      const yes = page.locator('.application.dialog button[data-action="yes"]').last();
      if (confirm && await yes.waitFor({state: 'visible', timeout: 2000}).then(() => true, () => false)) await yes.click();
      await page.waitForTimeout(800);
    },
    /** Aktueller wirksamer Wurf einer Nachricht (nach Münzeinsatz). */
    effectiveCheck: messageId => page.evaluate(async id => {
      const {effectiveCheck} = await import('/systems/midgard6/scripts/fate-state.mjs');
      const c = effectiveCheck(game.messages.get(id));
      return c ? {face: c.face, total: c.total, outcome: c.outcome} : null;
    }, messageId),
    async screenshot(name, locator) {
      const file = path.join(screens, `${name.replace(/[^\w.-]+/g, '_')}.png`);
      if (locator) await locator.screenshot({path: file}); else await page.screenshot({path: file});
      return file;
    }
  };
  return h;
}
