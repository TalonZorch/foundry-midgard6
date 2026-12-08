import {concentrating} from './ongoing-rules.mjs';
import {integer,resourceRules} from './rules.mjs';

// Physical use can depend on the declared action. These are dialog defaults,
// not an additional skill classification imposed by the rules.
export const PHYSICAL_DEFAULTS=Object.freeze(['melee','ranged','athletics','agility','dexterity','stealth','perception']);
const selected=(mode,automatic)=>mode==='on'||(mode!=='off'&&automatic);
export function conditionState(actor) {
  const s=actor.system,c=s.conditions??{};
  const threshold=Math.max(1,integer(c.woundThreshold,4));
  // S. 270: ohne LP (Geisterwesen) weder verwundet noch tödlich verwundet, bei AP 0 gebannt; unendliche AP: nie erschöpft.
  const r=resourceRules(s);
  const exhaustedByAP=!r.infiniteAP&&s.ap.value===0,woundedByLP=!r.noLP&&s.lp.value<=threshold,dying=!r.noLP&&s.lp.value===0;
  return {exhaustedByAP,woundedByLP,dying,threshold,banished:r.noLP&&!r.infiniteAP&&s.ap.value===0,
    exhausted:selected(c.exhaustion,exhaustedByAP),wounded:selected(c.wounds,woundedByLP),
    incapacitated:dying&&!c.allowIncapacitated};
}
export function conditionEffects(actor,{skill=null,resistance=null,physical=PHYSICAL_DEFAULTS.includes(skill)}={}) {
  const state=conditionState(actor),sources=[];
  if(state.exhausted)sources.push('Erschöpft');
  if(state.wounded&&(physical||['reflex','toughness'].includes(resistance)))sources.push('Verwundet');
  if(resistance==='reflex'&&concentrating(actor))sources.push('Konzentration');
  return {state,sources,disadvantages:sources.length,physical};
}
