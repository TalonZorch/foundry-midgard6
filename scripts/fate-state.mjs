import {integer} from './rules.mjs';
const knownActors=new Map();
export class FateError extends Error {constructor(message){super(message);this.m6Expected=true;}}
export function rememberFateActor(actor){if(actor?.uuid)knownActors.set(actor.uuid,actor);return actor;}
export function fateActor(message) {
  const uuid=message.flags?.midgard6?.check?.actorUuid??message.flags?.midgard6?.damage?.actorUuid;
  if(!uuid)return null;
  try {
    const doc=globalThis.foundry?.utils?.fromUuidSync?.(uuid,{strict:false})??globalThis.fromUuidSync?.(uuid,{strict:false});
    if(doc)return rememberFateActor(doc.documentName==='Token'?doc.actor:doc);
  }catch{/* An unavailable source remains unavailable. */}
  return knownActors.get(uuid)??null;
}
export const fateRecord=message=>fateActor(message)?.flags?.midgard6?.fateRolls?.[message.id]??null;
export const fateRevision=message=>integer(fateRecord(message)?.revision);
export function effectiveCheck(message){const r=fateRecord(message);return r?.status==='ready'&&r.check?r.check:message.flags?.midgard6?.check;}
export function effectiveDamage(message){const r=fateRecord(message);return r?.status==='ready'&&r.damage?r.damage:message.flags?.midgard6?.damage;}
export function assertFateReady(message){if(fateRecord(message)?.status==='pending')throw new FateError('Eine Schicksalsmünzen-Buchung ist noch offen. Zuerst an der ursprünglichen Chatkarte abschließen.');}
export function fateSnapshot(actor){return {balance:Math.max(0,integer(actor.system.coins)),spent:integer(actor.flags?.midgard6?.fateSpent)};}
export async function beginFateAction(actor,snapshot=fateSnapshot(actor)) {
  if(actor.type!=='character')return null;
  rememberFateActor(actor);const serial=integer(actor.flags?.midgard6?.fateActionSerial)+1;
  await actor.update({'flags.midgard6.fateActionSerial':serial});return {...snapshot,serial};
}
export function usableCoins(actor,budget) {
  if(!budget||integer(actor.flags?.midgard6?.fateActionSerial)!==budget.serial)return 0;
  return Math.max(0,Math.min(integer(actor.system.coins),budget.balance-Math.max(0,integer(actor.flags?.midgard6?.fateSpent)-budget.spent)));
}
const locks=new Set();
export async function withFateLock(actor,callback) {
  if(locks.has(actor.uuid))throw new FateError('Für diese Figur wird gerade eine Schicksalsmünzen-Buchung verarbeitet.');
  locks.add(actor.uuid);try{return await callback();}finally{locks.delete(actor.uuid);}
}
export function checkClosed(message) {
  const f=message.flags?.midgard6;
  if(f?.concentration){const actor=fateActor(message),entry=actor?.flags?.midgard6?.concentrationChecks?.[f.concentration.eventId];return !!entry&&(entry.status==='resolved'||entry.effectIds.every(id=>{const e=actor.flags?.midgard6?.ongoingSpells?.[id];return e?.status!=='active'||!e.concentrating;}));}
  const spellMessage=f?.spell?message:f?.spellResponse?globalThis.game?.messages?.get(f.spellResponse.spellId):null;
  if(spellMessage) {
    const records=fateActor(spellMessage)?.flags?.midgard6?.spellResolutions?.[spellMessage.id]??{};
    if(f?.spell)return Object.keys(records).length>0;
    const index=spellMessage.flags.midgard6.spell.targets.findIndex(t=>t.uuid===f.spellResponse.targetUuid);
    return !!(records.cast||records[String(index)]);
  }
  const attackMessage=f?.attack?message:f?.defense?globalThis.game?.messages?.get(f.defense.attackId):null;
  if(!attackMessage)return false;
  const actor=fateActor(attackMessage),id=attackMessage.id;
  return !!(actor?.flags?.midgard6?.combatResolutions?.[id]||actor?.flags?.midgard6?.fateCombatClosed?.[id]||globalThis.game?.messages?.find?.(m=>m.flags?.midgard6?.damage?.attackId===id));
}
export const damageSealed=message=>!!fateActor(message)?.flags?.midgard6?.fateDamageSeals?.[message.id];
export async function sealFateDamage(message) {
  if(!message.flags?.midgard6?.damage?.fate||message.blind||(message.whisper??[]).length)return;
  const actor=fateActor(message);if(damageSealed(message))return;
  if(!actor?.isOwner)throw new FateError('Der Schadenswurf muss zuerst von der angreifenden Person oder der SL freigegeben werden.');
  return withFateLock(actor,async()=>{assertFateReady(message);if(damageSealed(message))return;await actor.update({[`flags.midgard6.fateDamageSeals.${message.id}`]:{revision:fateRevision(message),time:Date.now()}});});
}
