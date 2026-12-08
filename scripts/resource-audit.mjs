import {escape} from './html.mjs';
/** Unmarked LP/AP updates are direct edits (sheet, token HUD, or macro).
 * System costs, damage and recovery opt out through an update option. */
export function beforeResourceEdit(actor,changed,options) {
  if(options.m6ResourceAutomation||!game.combat?.started)return;
  const values={};
  for(const key of ['lp','ap'])if(Object.hasOwn(changed,`system.${key}.value`)||Object.hasOwn(changed.system?.[key]??{},'value'))values[key]=actor.system[key]?.value;
  if(Object.keys(values).length)options.m6ResourceAudit={combatId:game.combat.id,values};
}
export async function afterResourceEdit(actor,_changed,options,userId) {
  const before=options.m6ResourceAudit;
  if(!before||options.m6ResourceAutomation||userId!==game.user.id||!actor.isOwner)return;
  const changes=Object.entries(before.values).filter(([key,value])=>Number.isFinite(value)&&Number.isFinite(actor.system[key]?.value)&&value!==actor.system[key].value).map(([key,value])=>({key,before:value,after:actor.system[key].value}));
  if(!changes.length)return;
  // Non-player figures' resource totals stay with their owners and the GM.
  const whisper=actor.hasPlayerOwner?[]:(game.users?.filter?.(u=>u.isGM||actor.testUserPermission?.(u,'OWNER'))??[game.user]).map(u=>u.id);
  try{return await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor}),whisper,content:`<div class="m6-resource-audit">${changes.map(c=>`<p>Manuelle Änderung: <strong>${c.key.toUpperCase()} von ${c.before} auf ${c.after}</strong> bei ${escape(actor.name)}.</p>`).join('')}</div>`,flags:{midgard6:{resourceAudit:{actorUuid:actor.uuid,combatId:before.combatId,userId,changes}}}});}
  catch(error){console.error('M6 | Ressourcenprotokoll',error);ui.notifications.warn('LP/AP geändert, aber die Chatmeldung konnte nicht erstellt werden.');}
}

// Den alten Bestand in den Updateoptionen zwischenspeichern, bevor Foundry den Actor aktualisiert.
// Der Sitzungsreset bekommt auch bei unverändertem Bestand einen Beleg.
export function beforeCoinEdit(actor, changed, options) {
  if (actor.type !== 'character' || options.m6CoinAutomation) return;
  const hasCoins = Object.hasOwn(changed, 'system.coins') || Object.hasOwn(changed.system ?? {}, 'coins');
  if (hasCoins || options.m6CoinReset) options.m6CoinsBefore = actor.system.coins;
}

// Nur der Client, der das Update ausgelöst hat, veröffentlicht die Meldung.
export async function afterCoinEdit(actor, options, userId) {
  const before = options.m6CoinsBefore;
  const after = actor.system.coins;
  if (!Number.isFinite(before) || !Number.isFinite(after) || userId !== game.user.id || !actor.isOwner) return;
  if (before === after && !options.m6CoinReset) return;
  const reason = options.m6CoinReset ? 'Sitzungsbeginn' : 'Manuelle Änderung';
  try {
    return await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({actor}),
      content: `<p>${reason} bei ${escape(actor.name)} · <strong>SchiM ${before} → ${after}</strong></p>`,
      flags: {midgard6: {coinAudit: {actorUuid: actor.uuid, userId, before, after, reset: !!options.m6CoinReset}}}
    });
  } catch (error) {
    console.error('M6 | SchiM-Protokoll', error);
    ui.notifications.warn('SchiM verbucht, aber die Chatmeldung konnte nicht erstellt werden.');
  }
}
