// Würfelmodifikatoren aus Active Effects. Effekte erhöhen per Änderung „add“ Zähler unter
//   system.rollMods.(advantage|disadvantage).skill.<Fertigkeit> | .resistance.<Resistenz> | .physical | .all
// Der Würfeldialog nennt jede beitragende Quelle mit Namen und erlaubt, sie für einen Wurf auszusetzen.
import {SKILLS,RESISTANCES} from './config.mjs';
import {integer} from './rules.mjs';

export function emptyRollMods() {
  const side = () => ({skill:Object.fromEntries(Object.keys(SKILLS).map(k => [k, 0])), resistance:Object.fromEntries(Object.keys(RESISTANCES).map(k => [k, 0])), physical:0, all:0});
  return {advantage:side(), disadvantage:side()};
}

/** Beitragende Effekte für einen Wurf: [{label, count}] je Seite. */
export function rollModSources(actor, {skill = null, resistance = null, physical = false} = {}) {
  const out = {advantage:[], disadvantage:[]};
  if (!actor?.allApplicableEffects) return out;
  for (const side of ['advantage', 'disadvantage']) {
    const keys = new Set([`system.rollMods.${side}.all`]);
    if (skill) keys.add(`system.rollMods.${side}.skill.${skill}`);
    if (resistance) keys.add(`system.rollMods.${side}.resistance.${resistance}`);
    if (skill && physical) keys.add(`system.rollMods.${side}.physical`);
    for (const effect of actor.allApplicableEffects()) {
      if (!effect.active) continue;
      const count = (effect.system?.changes ?? []).filter(c => keys.has(c.key) && c.type === 'add').reduce((n, c) => n + Math.max(0, integer(c.value)), 0);
      if (count > 0) out[side].push({label:effect.name, count});
    }
  }
  return out;
}
