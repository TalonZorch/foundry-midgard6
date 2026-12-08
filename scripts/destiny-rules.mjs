// Legenden und Schicksalsgaben (GRW S. 152–163, 300–303). Reine Regeln ohne Foundry-Abläufe.
// - bis zu 5 Legenden, je einer von 5 Kategorien (S. 152)
// - bei neuem Grad: so viele Gaben wie Legenden, je zufällig (1W20) aus der Kategorie der Legende;
//   ungenutzte Gaben verfallen (S. 153)
// - eine Gabe ist einmal einsetzbar; einmal pro Sitzung für 3 SchiM gegen eine neue tauschbar (S. 153)
import {integer} from './rules.mjs';

export const DESTINY_CATEGORIES = Object.freeze({combat:'Kampf', body:'Körper', mind:'Geist', expression:'Ausdruck', magic:'Magie'});
export const MAX_LEGENDS = 5;
export const SWAP_COST = 3;
// Ordnernamen wie im Grundregelwerk (Überschriften S. 154–162), als Rückfall für Gaben ohne Kategoriefeld.
const FOLDER_CATEGORIES = Object.freeze({'gaben des kampfes':'combat', 'gaben des körpers':'body', 'gaben des geistes':'mind', 'gaben des ausdrucks':'expression', 'gaben der magie':'magic'});

export function categoryOf({category = '', folderName = '', description = ''} = {}) {
  if (Object.hasOwn(DESTINY_CATEGORIES, category)) return category;
  const fromFolder = FOLDER_CATEGORIES[String(folderName).trim().toLocaleLowerCase('de')];
  if (fromFolder) return fromFolder;
  const meta = String(description).match(/Gaben (des Kampfes|des Körpers|des Geistes|des Ausdrucks|der Magie)/i);
  return meta ? FOLDER_CATEGORIES[`gaben ${meta[1].toLocaleLowerCase('de')}`] ?? '' : '';
}
export function rollOf({roll = 0, description = ''} = {}) {
  const n = integer(roll);
  if (n >= 1 && n <= 20) return n;
  const meta = String(description).match(/W20:\s*(\d{1,2})/);
  return meta ? integer(meta[1]) : 0;
}

/** Gabe zum W20-Ergebnis wählen; ohne passende Nummer deterministisch reihum aus dem Vorrat. */
export function pickGift(pool = [], roll) {
  if (!pool.length) return null;
  const r = integer(roll);
  return pool.find(g => g.roll === r) ?? pool[(Math.max(1, r) - 1) % pool.length];
}

/** Gaben, die bei neuem Grad gezogen werden: eine je Legende mit gesetzter Kategorie. */
export function giftsForLegends(legends = []) {
  return legends.slice(0, MAX_LEGENDS).map(l => l?.category).filter(c => Object.hasOwn(DESTINY_CATEGORIES, c));
}

/** Tausch zulässig? 3 SchiM vorhanden und in dieser Sitzung noch nicht getauscht. */
export function swapCheck({coins = 0, lastSwapSession = null, session = 0} = {}) {
  if (integer(coins) < SWAP_COST) return {ok:false, reason:`Für den Tausch sind ${SWAP_COST} Schicksalsmünzen nötig.`};
  if (lastSwapSession !== null && lastSwapSession !== undefined && integer(lastSwapSession) === integer(session)) return {ok:false, reason:'In dieser Sitzung wurde bereits eine Schicksalsgabe getauscht.'};
  return {ok:true, reason:''};
}

/** Legenden aus Formulardaten auf genau 5 Plätze normalisieren. */
export function normalizeLegends(rows = []) {
  const list = Object.values(rows ?? {}).slice(0, MAX_LEGENDS).map(r => ({
    title:String(r?.title ?? '').trim(), category:Object.hasOwn(DESTINY_CATEGORIES, r?.category) ? r.category : ''}));
  while (list.length < MAX_LEGENDS) list.push({title:'', category:''});
  return list;
}
