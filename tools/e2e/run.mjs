// Oberflächentests im echten Foundry (headless). Siehe docs/REGELABGLEICH.md, AP O.
// Ablauf: Abbruch, falls Foundry läuft → Welt sichern → Foundry headless auf :30001 →
// Playwright meldet sich als Gamemaster an → Szenarien aus tools/e2e/scenarios/ → Aufräumen →
// Bericht in build/e2e/<stamp>.{json,md} + Screenshots → Foundry beenden.
// Aufruf: npm run e2e [-- --ap=0,1] [--only=<id-Teil>] [--headed]
import {spawn, execSync} from 'node:child_process';
import {readFile, readdir, mkdir, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';
import {helpers} from './helpers.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const DATA_PATH = process.env.M6_DATA_PATH ?? path.resolve(ROOT, '..', '..', '..');
const APP = process.env.M6_FOUNDRY_APP ?? '/home/ghostrifle/Daten/foundry/FoundryVTT-Linux-14.368/resources/app';
const WORLD = process.env.M6_WORLD ?? 'midgard-6';
const PORT = Number(process.env.M6_PORT ?? 30001);
const URL = `http://localhost:${PORT}`;
const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19);
const OUT = path.join(ROOT, 'build', 'e2e');
const arg = name => process.argv.find(a => a.startsWith(`--${name}=`))?.split('=')[1];
const apFilter = arg('ap')?.split(',').map(s => s.trim().toUpperCase());
const only = arg('only');
const headed = process.argv.includes('--headed');

function running() {
  const out = [];
  try { out.push(...execSync('pgrep -ax foundryvtt', {encoding: 'utf8'}).split('\n').filter(Boolean)); } catch { /* keiner */ }
  try { out.push(...execSync(`ss -ltnpH "( sport = :30000 or sport = :${PORT} )"`, {encoding: 'utf8'}).split('\n').filter(Boolean)); } catch { /* keiner */ }
  return out;
}
async function chromePath() {
  const base = path.join(process.env.HOME, '.cache', 'ms-playwright');
  const dirs = (await readdir(base)).filter(d => /^chromium-\d+$/.test(d)).sort().reverse();
  for (const d of dirs) for (const sub of ['chrome-linux64/chrome', 'chrome-linux/chrome']) {
    try { await readFile(path.join(base, d, sub)); return path.join(base, d, sub); } catch { /* nächster */ }
  }
  throw new Error('Kein Chromium in ~/.cache/ms-playwright gefunden');
}
async function loadScenarios() {
  const dir = path.join(ROOT, 'tools', 'e2e', 'scenarios');
  const files = (await readdir(dir)).filter(f => f.endsWith('.mjs')).sort();
  const all = [];
  for (const f of files) for (const s of (await import(pathToFileURL(path.join(dir, f)))).default) all.push({...s, file: f});
  return all.filter(s => (!apFilter || apFilter.includes(String(s.ap).toUpperCase())) && (!only || s.id.includes(only)));
}

async function main() {
  const busy = running();
  if (busy.length) { console.error('Foundry läuft bereits – bitte beenden und erneut starten:\n' + busy.join('\n')); process.exit(2); }
  const scenarios = await loadScenarios();
  if (!scenarios.length) { console.error('Keine Szenarien gewählt.'); process.exit(2); }
  await mkdir(path.join(OUT, 'screens'), {recursive: true});
  await mkdir(path.join(ROOT, 'build', 'backup'), {recursive: true});
  const backup = path.join(ROOT, 'build', 'backup', `${WORLD}-${stamp}.tar.gz`);
  execSync(`tar czf "${backup}" -C "${DATA_PATH}/Data/worlds" ${WORLD}`);
  console.log('Sicherung:', backup);

  const server = spawn('node', ['main.mjs', `--dataPath=${DATA_PATH}`, `--port=${PORT}`, `--world=${WORLD}`, '--noupdate'], {cwd: APP, stdio: ['ignore', 'pipe', 'pipe']});
  let log = '';
  server.stdout.on('data', d => { log += d; });
  server.stderr.on('data', d => { log += d; });
  const stop = () => new Promise(res => { if (server.exitCode !== null) return res(); server.once('exit', res); server.kill('SIGINT'); setTimeout(() => server.kill('SIGKILL'), 15000); });

  const results = [];
  const consoleErrors = [];
  let browser, env = {};
  try {
    for (let i = 0; i < 120 && !log.includes('Server started'); i++) await new Promise(r => setTimeout(r, 500));
    if (!log.includes('Server started')) throw new Error('Foundry startet nicht:\n' + log.slice(-2000));
    browser = await chromium.launch({headless: !headed, executablePath: await chromePath(), args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
    const page = await browser.newPage({viewport: {width: 1600, height: 1000}});
    page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); });
    page.on('pageerror', e => consoleErrors.push(String(e.stack ?? e)));
    page.setDefaultTimeout(30000);
    await page.goto(`${URL}/join`);
    await page.waitForSelector('#join-game-form');
    if (await page.$('select[name="userid"]')) {
      const value = await page.$eval('select[name="userid"]', s => [...s.options].find(o => /gamemaster/i.test(o.textContent))?.value);
      await page.selectOption('select[name="userid"]', value);
    } else await page.fill('#join-username', 'Gamemaster');
    await page.click('#join-game-form button[name="join"]');
    try { await page.waitForFunction(() => window.game?.ready === true, null, {timeout: 120000}); }
    catch { await page.reload(); await page.waitForFunction(() => window.game?.ready === true, null, {timeout: 180000}); }
    // Oberfläche auf Deutsch wie beim Nutzer (Headless-Chromium startet sonst mit Englisch).
    if (await page.evaluate(() => game.i18n.lang) !== 'de') {
      await page.evaluate(() => game.settings.set('core', 'language', 'de'));
      await page.reload();
      await page.waitForFunction(() => window.game?.ready === true, null, {timeout: 180000});
    }
    // Hinweis „keine Hardwarebeschleunigung“ des Headless-Browsers verdeckt Screenshots.
    await page.addStyleTag({content: '#notifications .notification.warning{display:none!important}'});
    await page.waitForTimeout(2000);
    await page.evaluate(() => Promise.all([game.midgard6?.catalogsReady, game.midgard6?.referenceCatalogsReady].filter(Boolean)));
    env = await page.evaluate(() => ({core: game.version, system: game.system.version, world: game.world.id, user: game.user.name, lang: game.i18n.lang,
      modules: game.modules.filter(m => m.active).map(m => m.id)}));
    console.log('Umgebung:', JSON.stringify(env));
    await page.addScriptTag({content: await readFile(path.join(ROOT, 'tools', 'e2e', 'client.js'), 'utf8')});
    consoleErrors.length = 0; // nur Fehler aus den Szenarien zählen

    const h = helpers(page, {screens: path.join(OUT, 'screens'), ROOT});
    for (const s of scenarios) {
      const r = {id: s.id, ap: s.ap, title: s.title, page: s.page ?? '', checks: [], errors: [], consoleErrors: []};
      const consoleBefore = consoleErrors.length;
      const t = Date.now();
      try {
        await s.run({page, h, check: (label, actual, expected) => {
          const ok = JSON.stringify(actual) === JSON.stringify(expected);
          r.checks.push({label, ok, actual, expected});
          if (!ok) r.errors.push(`${label}: ist ${JSON.stringify(actual)}, erwartet ${JSON.stringify(expected)}`);
        }});
      } catch (e) {
        r.errors.push(String(e.stack ?? e).split('\n').slice(0, 4).join(' | '));
        await h.screenshot(`FEHLER-${s.id}`).catch(() => {});
      } finally {
        await h.resetDice().catch(() => {});
        await h.closeWindows().catch(() => {});
      }
      r.consoleErrors = consoleErrors.slice(consoleBefore);
      r.seconds = Math.round((Date.now() - t) / 100) / 10;
      results.push(r);
      const bad = r.errors.length + r.consoleErrors.length;
      console.log(`${bad ? '✗' : '✓'} [AP ${s.ap}] ${s.id} – ${s.title} (${r.checks.filter(c => c.ok).length}/${r.checks.length} Prüfungen, ${r.seconds}s)`);
      for (const e of [...r.errors, ...r.consoleErrors.map(c => `[console] ${c}`)].slice(0, 10)) console.log(`    ${e.slice(0, 300)}`);
    }
    const cleaned = await page.evaluate(() => window.__m6e2e.cleanup());
    console.log('Aufgeräumt:', JSON.stringify(cleaned));
  } catch (e) {
    results.push({id: 'setup', ap: '-', title: 'Start/Anmeldung', checks: [], errors: [String(e.stack ?? e)], consoleErrors: []});
    console.error(e);
  } finally {
    await browser?.close().catch(() => {});
    await stop();
  }

  const failed = results.filter(r => r.errors.length || r.consoleErrors.length);
  const report = {stamp, backup, env, results};
  await writeFile(path.join(OUT, `${stamp}.json`), JSON.stringify(report, null, 2));
  const md = [`# Oberflächentest ${stamp}`, '', `Sicherung: \`${backup}\``, '', `Umgebung: Foundry ${env.core}, System ${env.system}, Welt ${env.world}`, '',
    `**${results.length - failed.length}/${results.length} Szenarien ohne Fehler**`, '',
    '| AP | Szenario | GRW | Prüfungen | Ergebnis |', '| --- | --- | --- | --- | --- |',
    ...results.map(r => `| ${r.ap} | ${r.id} – ${r.title} | ${r.page ?? ''} | ${r.checks.filter(c => c.ok).length}/${r.checks.length} | ${r.errors.length || r.consoleErrors.length ? '✗' : '✓'} |`), '',
    ...failed.flatMap(r => [`## ✗ ${r.id}`, '', ...r.errors.map(e => `- ${e}`), ...r.consoleErrors.map(e => `- [console] ${e.slice(0, 400)}`), ''])];
  await writeFile(path.join(OUT, `${stamp}.md`), md.join('\n'));
  await writeFile(path.join(OUT, 'foundry.log'), log);
  console.log(`\n${results.length - failed.length}/${results.length} Szenarien ohne Fehler – Bericht: build/e2e/${stamp}.md`);
  process.exit(failed.length ? 1 : 0);
}
main();
