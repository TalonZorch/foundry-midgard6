import {inventoryLoad} from './inventory.mjs';
/** Pure rule functions. References: GRW pp. 165, 168, 170–174. */
export function integer(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.trunc(n) : fallback;
}
export function specializationBonus(level = 0) {
  const n = integer(level);
  if (n < 0 || n > 3) throw new RangeError('Spezialisierungsstufe muss 0 bis 3 sein.');
  return n === 0 ? 0 : n + 1;
}
export function diceFormula(advantages = 0, disadvantages = 0) {
  const net = integer(advantages) - integer(disadvantages);
  return net > 0 ? '2d20kh1' : net < 0 ? '2d20kl1' : '1d20';
}
/** Kritischer Misserfolg bei Augenzahl ≤ fumbleMax: 1 nach S. 165, 2 mit Makel Verflucht (S. 137). */
export function evaluateCheck(face, bonus = 0, fumbleMax = 1) {
  if (!Number.isInteger(face) || face < 1 || face > 20) throw new RangeError('Ungültiger W20.');
  const limit = Math.min(2, Math.max(1, integer(fumbleMax, 1)));
  const total = face + integer(bonus);
  const outcome = face <= limit ? 'criticalFailure' : face === 20 || total >= 30 ? 'criticalSuccess' : total >= 20 ? 'success' : 'failure';
  return limit > 1 ? {face, bonus: integer(bonus), total, outcome, fumbleMax: limit} : {face, bonus: integer(bonus), total, outcome};
}
/** Kritischer Misserfolg eines gespeicherten Wurfs (auch nach Neuwurf oder Münzumwandlung). */
export const isFumble = check => !!check && Number.isInteger(check.face) && check.face <= (check.fumbleMax ?? 1);
export const OUTCOMES = Object.freeze({criticalFailure:'Kritischer Misserfolg', failure:'Misserfolg', partial:'Geringer Erfolg', success:'Erfolg', criticalSuccess:'Kritischer Erfolg', tie:'Patt'});
export function compareChecks(a, b) {
  // Natural 20 and 1 take priority over numerical totals, including double-20/double-1 ties.
  const rank = r => isFumble(r) ? -Infinity : r.face === 20 ? Infinity : r.total;
  const left = rank(a), right = rank(b);
  if (left === right) return {winner: null, outcome:'tie'};
  const winner = left > right ? 'a' : 'b';
  const r = winner === 'a' ? a : b;
  return {winner, outcome: r.face === 20 || r.total >= 30 ? 'criticalSuccess' : r.total >= 20 ? 'success' : 'partial'};
}
export function clampResource(value, max) {
  return Math.min(Math.max(0, integer(value)), Math.max(0, integer(max)));
}
export function damageResources({lp, ap, damage, heavy = false, armor = 0, ignoreArmor = false}) {
  const amount = Math.max(0, integer(damage));
  const lossLP = heavy ? Math.max(0, amount - (ignoreArmor ? 0 : Math.max(0, integer(armor)))) : (ap === 0 && amount > 0 ? 1 : 0);
  return {lp:Math.max(0, integer(lp) - lossLP), ap:Math.max(0, integer(ap) - amount)};
}
// Erweiterte Erfolgswürfe (EEW), GRW S. 172–173.
export const EXTENDED_COMPLEXITY = Object.freeze({2:'Einfach', 4:'Fordernd', 6:'Hoch', 8:'Sehr hoch'});
export const EXTENDED_MAX_PHASES = 3;
export const EXTENDED_RESULTS = Object.freeze({criticalFailure:'Kritisches Scheitern', failure:'Scheitern', partial:'Teilweises Gelingen', success:'Gelingen', criticalSuccess:'Kritisches Gelingen'});
/** Wirkung eines einzelnen Phasenwurfs: Fortschritt oder höhere Komplexität (S. 173). */
export function extendedStep(outcome) {
  switch (outcome) {
    case 'criticalFailure': return {progress:0, complexity:2};
    case 'failure': return {progress:0, complexity:1};
    case 'partial': return {progress:1, complexity:0};
    case 'success': return {progress:2, complexity:0};
    case 'criticalSuccess': return {progress:3, complexity:0};
    default: throw new RangeError(`Unbekanntes Ergebnis: ${outcome}`);
  }
}
/** Ausgang aus Fortschritt und (erhöhter) Komplexität (S. 173). */
export function extendedResult(progress, complexity) {
  const p = Math.max(0, integer(progress)), c = Math.max(1, integer(complexity));
  if (p === 0) return 'criticalFailure';
  if (p >= 2 * c) return 'criticalSuccess';
  if (p >= c) return 'success';
  if (2 * p > c) return 'partial';
  return 'failure';
}
/** Gesamtstand aus Startkomplexität und den Ergebnissen der bisherigen Phasen. */
export function extendedState(baseComplexity, outcomes = []) {
  let progress = 0, complexity = Math.max(1, integer(baseComplexity));
  for (const outcome of outcomes) {const s = extendedStep(outcome); progress += s.progress; complexity += s.complexity;}
  return {progress, complexity, phases:outcomes.length, open:outcomes.length < EXTENDED_MAX_PHASES, result:extendedResult(progress, complexity)};
}

// Nebenfiguren (GRW S. 267, 271–272): Kompetenz 1–10 → Bonus 8+K, halber Bonus abgerundet,
// LP-Maximum normalgroß 10+K, AP-Maximum 5×K. Würfelstufen: voll / halb / 1W3 statt Bonus.
export const NPC_TIERS = Object.freeze({full:'Sehr gut · voller Bonus', half:'Mittelmäßig · halber Bonus', poor:'Miserabel · 1W3 statt Bonus'});
export function npcBaseline(competence) {
  const k = Math.min(10, Math.max(1, integer(competence, 1)));
  return {competence:k, bonus:8 + k, halfBonus:Math.floor((8 + k) / 2), lp:10 + k, ap:5 * k};
}
export function npcRollBonus(bonus, tier = 'full') {
  const b = Math.max(0, integer(bonus));
  if (tier === 'half') return {value:Math.floor(b / 2), extraDie:''};
  if (tier === 'poor') return {value:0, extraDie:'1d3'};
  return {value:b, extraDie:''};
}

// Tragkraft und Last (GRW S. 77, 108): Tragkraft = Athletik, mindestens 10 (+ Modifikator, z. B. Packesel +2).
// Lastberechnung mit Rucksack, getragener Kleidung/Rüstung und winzigen Dingen: inventory.mjs.
// Überlastet: Last > Tragkraft. Höchstlast: Last > doppelte Tragkraft.
export function carryingState({athletics = 0, modifier = 0, items = [], coins = 0} = {}) {
  const capacity = Math.max(0, Math.max(10, integer(athletics)) + integer(modifier));
  const {itemLoad,coinLoad} = inventoryLoad(items,coins);
  const load = itemLoad + coinLoad;
  return {capacity, load, itemLoad, coinLoad, overloaded: load > capacity, maxLoad: load > 2 * capacity};
}
/** Sonderfälle S. 270: Geisterwesen haben keine LP, Untote und Kunstwesen unendlich viele AP. */
export function resourceRules(system) {
  return {noLP:!!system?.noLP, infiniteAP:!!system?.infiniteAP};
}
/** Ressourcen nach einer Änderung: LP bzw. AP bleiben unverändert, wenn sie nach S. 270 nicht existieren bzw. unendlich sind. */
export function limitResources(system, before, after) {
  const r = resourceRules(system);
  return {lp:r.noLP ? before.lp : after.lp, ap:r.infiniteAP ? before.ap : after.ap};
}
/**
 * Kompetenz einer Nebenfigur ändern (S. 271–272): Bonus, LP- und AP-Maximum ziehen nur mit, solange sie noch
 * den Baukastenwerten der bisherigen Kompetenz entsprechen; von Hand angepasste Werte bleiben unangetastet.
 * Volle Ressourcen bleiben voll, sonst wird auf das neue Maximum begrenzt.
 */
export function followCompetence(system, competence) {
  const oldB = npcBaseline(system.competence), newB = npcBaseline(competence), r = resourceRules(system), out = {};
  if (oldB.competence === newB.competence) return out;
  if (integer(system.bonus) === oldB.bonus) out.bonus = newB.bonus;
  const pool = (key, base, skip) => {
    const p = system[key] ?? {};
    if (skip || integer(p.max) !== oldB[base]) return;
    out[key] = {max:newB[base], value:integer(p.value) >= integer(p.max) ? newB[base] : Math.min(integer(p.value), newB[base])};
  };
  pool('lp', 'lp', r.noLP);
  pool('ap', 'ap', r.infiniteAP);
  return out;
}
