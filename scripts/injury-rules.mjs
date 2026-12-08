// Regelmodul „Schwere Verletzungen“ (GRW S. 195) und einschränkende Verletzung aus Stürzen (S. 197).
// Reine Regeln ohne Foundry-Abläufe; das Modul ist per Weltoption abschaltbar.
import {integer} from './rules.mjs';
import {EFFECT_TARGETS} from './granted-rules.mjs';

export const INJURY_SETTING = 'injuriesModule';
export function injuriesEnabled() {
  try {return globalThis.game?.settings?.get?.('midgard6', INJURY_SETTING) === true;} catch {return false;}
}
/** Ein EW „gelingt“ bei Erfolg, kritischem Erfolg und geringem Erfolg (auch per Schicksalsmünze). */
export const INJURY_SUCCESS = Object.freeze(['partial', 'success', 'criticalSuccess']);
export const HEALING_FORMULA = '2d6+4';

/**
 * Ein Behandlungstag (S. 195). Die Genesungsdauer wird beim ersten gelungenen EW: Heilkunst ausgewürfelt
 * (durationRoll = Ergebnis von 2W6+4); dieser Tag zählt bereits. Danach verkürzt jeder gelungene EW die
 * Restdauer um 1. Ein misslungener oder ausbleibender EW verlängert die Genesungsdauer um 1 Tag – da der
 * Tag zugleich vergeht, bleibt die Restdauer gleich.
 */
export function injuryDay({days = 0, remaining = 0} = {}, outcome, durationRoll = null) {
  const total = Math.max(0, integer(days)), rest = Math.max(0, integer(remaining));
  const success = INJURY_SUCCESS.includes(outcome);
  if (success && total === 0) {
    const rolled = integer(durationRoll);
    if (rolled < 6 || rolled > 16) throw new RangeError('Genesungsdauer 2W6+4 muss zwischen 6 und 16 liegen.');
    return {days:rolled, remaining:rolled - 1, healed:rolled - 1 <= 0, rolled:true};
  }
  if (success) return {days:total, remaining:Math.max(0, rest - 1), healed:rest - 1 <= 0, rolled:false};
  if (total === 0) return {days:0, remaining:0, healed:false, rolled:false};
  return {days:total + 1, remaining:rest, healed:false, rolled:false};
}

export const injuryItems = actor => Array.from(actor?.items ?? []).filter(i => i.type === 'flaw' && i.system?.injury);

/** Active-Effect-Änderungen für die gewählten Einschränkungen (je 1 Nachteil, Art „add“). */
export function injuryChanges(targets = []) {
  return normalizeInjuryEffects(targets).map(target => {
    const [group, key] = target.split(':');
    return {key:`system.rollMods.disadvantage.${group}.${key}`, type:'add', value:1, phase:'initial'};
  });
}
export const INJURY_STATUS = 'm6-injury';
export const FALL_STATUS = 'm6-fall-injury';
export const INJURY_ICON = 'systems/midgard6/assets/icons/injury.svg';
export const FALL_ICON = 'systems/midgard6/assets/icons/fall-injury.svg';

export function normalizeInjuryEffects(rows = []) {
  return [...new Set(Object.values(rows ?? {}).map(v => String(v ?? '')).filter(v => Object.hasOwn(EFFECT_TARGETS, v)))];
}
export const injuryEffectLabel = key => EFFECT_TARGETS[key] ?? key;
