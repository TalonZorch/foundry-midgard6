import {integer} from './rules.mjs';
export const ongoingSpells=actor=>Object.entries(actor?.flags?.midgard6?.ongoingSpells??{}).filter(([,e])=>e.status==='active').map(([id,e])=>({id,...e}));
export const concentrating=actor=>ongoingSpells(actor).some(e=>e.concentrating);
export const concentrationStamp=actor=>ongoingSpells(actor).filter(e=>e.concentrating).map(e=>e.id).sort().join('|');
/** Only unambiguous round text is suggested. Minutes, variable text and zones stay manual. */
export function durationSuggestion(text='') {
  const match=String(text).trim().match(/^(\d+)\s+Runden?(?:\s*\(Konzentration\))?$/i);
  return match?Math.max(0,integer(match[1])):0;
}
/** Remaining rounds advance at round boundaries, independent of initiative mode.
 * A backward navigation never restores elapsed time or revives ended effects. */
export function advanceOngoing(effect,combatId,round) {
  if(effect.status!=='active'||!effect.combatId||effect.combatId!==combatId||effect.remainingRounds===null||round<=0)return null;
  const elapsed=Math.max(0,integer(round)-integer(effect.lastRound));
  if(!elapsed)return null;
  const remainingRounds=Math.max(0,integer(effect.remainingRounds)-elapsed);
  return {...effect,lastRound:integer(round),remainingRounds,...remainingRounds===0?{status:'ended',concentrating:false,endReason:'Wirkungsdauer abgelaufen'}:{}};
}
export function disruptionReasons(before,after) {
  const reasons=[];
  if(after.lp<before.lp)reasons.push('LP verloren');
  if(!before.exhausted&&after.exhausted)reasons.push('Erschöpft geworden');
  return reasons;
}
