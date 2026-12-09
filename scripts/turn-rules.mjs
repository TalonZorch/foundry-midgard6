import {integer} from './rules.mjs';
export class TurnRuleError extends Error {constructor(message){super(message);this.m6Expected=true;}}
export const initiativeValue=c=>integer(c.actor?.type==='npc'?c.actor.system.bonus:c.actor?.system.skills?.agility);
export function initiativeOrder(combatants,{mode='table',first,positions={},tieOrder={},reverse=false}={}) {
  const entries=[...combatants],starter=entries.find(c=>c.id===first);
  if(!starter)throw new TurnRuleError('Bitte die Figur für die erste Aktion auswählen.');
  const ranks=new Map(entries.map((c,i)=>[c.id,i]));
  const tie=(a,b)=>integer(positions[a.id])-integer(positions[b.id])||integer(tieOrder[a.id])-integer(tieOrder[b.id])||ranks.get(a.id)-ranks.get(b.id);
  if(mode==='static') {
    const ordered=entries.sort((a,b)=>initiativeValue(b)-initiativeValue(a)||(a.actor?.type==='character'?0:1)-(b.actor?.type==='character'?0:1)||tie(a,b));
    return {firstRound:[starter.id,...ordered.filter(c=>c!==starter).map(c=>c.id)],laterRounds:ordered.map(c=>c.id)};
  }
  const slots=[...new Set(entries.map(c=>integer(positions[c.id],1)))].sort((a,b)=>reverse?b-a:a-b);
  const start=slots.indexOf(integer(positions[first],1));
  const ring=[...slots.slice(start+1),...slots.slice(0,start)];
  const group=slot=>entries.filter(c=>integer(positions[c.id],1)===slot).sort(tie);
  // The initiating NPC acts alone; its remaining SL group follows after players.
  const home=group(slots[start]).filter(c=>c!==starter);
  const rest=ring.flatMap(group);
  const ordered=starter.actor?.type==='npc'?[starter,...rest,...home]:[starter,...home,...rest];
  return {firstRound:ordered.map(c=>c.id),laterRounds:ordered.map(c=>c.id)};
}
// Runden-Epochen unterscheiden auch zwei Abläufe mit derselben sichtbaren Rundennummer.
export function turnBudget(combat,combatant) {
  const epoch=integer(combat.flags?.midgard6?.roundEpoch),saved=combatant.flags?.midgard6?.economy;
  if(saved?.epoch===epoch&&saved.round===combat.round)return {extraMovement:0,...saved};
  return {epoch,round:combat.round,actionUsed:false,movementUsed:false,extraMovement:0,defending:false,actionReceipt:'',movementReceipt:''};
}
export function spendBudget(budget,kind,receipt) {
  const next={...budget};
  if(kind==='defend'&&budget.defending)return next;
  if(kind==='movement') {
    if(budget.movementUsed&&integer(budget.extraMovement)<=0)throw new TurnRuleError('Die Bewegung ist in dieser Runde bereits verbraucht.');
    if(budget.movementUsed)next.extraMovement=integer(budget.extraMovement)-1;
    else next.movementUsed=true;next.movementReceipt=receipt;
  } else {
    if(budget.actionUsed)throw new TurnRuleError('Die Aktion ist in dieser Runde bereits verbraucht.');
    next.actionUsed=true;next.actionReceipt=receipt;next.defending=kind==='defend';
    if(kind==='run')next.extraMovement=integer(budget.extraMovement)+1;
  }
  return next;
}
