import {normalizeSpellEffects,rememberEffectSource} from './granted-rules.mjs';
import {ongoingSpells,concentrating,concentrationStamp,durationSuggestion,advanceOngoing,disruptionReasons} from './ongoing-rules.mjs';
import {conditionState} from './conditions.mjs';
import {effectiveCheck,assertFateReady,fateRevision,rememberFateActor} from './fate-state.mjs';
import {escape} from './html.mjs';
import {resultHTML} from './results.mjs';
export {ongoingSpells,concentrating,concentrationStamp} from './ongoing-rules.mjs';
const busy=new Set();
const refresh=()=>ui.chat?.render({force:true});
async function locked(actor,fn){if(!actor?.isOwner)return ui.notifications.warn('Nur Besitzer oder SL dürfen laufende Zauber ändern.');if(busy.has(actor.uuid))return;busy.add(actor.uuid);try{return await fn();}catch(error){if(!error.m6Expected)console.error('Midgard 6 | Laufende Zauber',error);ui.notifications.warn(error.message);}finally{busy.delete(actor.uuid);}}
const checks=actor=>actor.flags?.midgard6?.concentrationChecks??{};
const roundClock=()=>game.combat?.started?{combatId:game.combat.id,lastRound:game.combat.round}:{combatId:'',lastRound:0};
const privateMessage=m=>!!m.blind||!!m.whisper?.length;
async function actorFrom(uuid){const doc=await fromUuid(uuid);return doc?.documentName==='Token'?doc.actor:doc?.documentName==='Actor'?doc:null;}
export function ongoingContext(actor) {
  return {concentrating:concentrating(actor),ongoing:ongoingSpells(actor).map(e=>({...e,roundsLabel:e.remainingRounds===null?'Dauer manuell':`Verbleibende Runden: ${e.remainingRounds}${e.combatId?'':' · nicht an Kampf gebunden'}`})),concentrationChecks:Object.entries(checks(actor)).filter(([,c])=>c.status!=='resolved'&&c.effectIds.some(id=>ongoingSpells(actor).some(e=>e.id===id))).map(([id,c])=>({id,...c,reason:c.reasons.join(', '),rolled:c.status==='rolled'}))};
}

export async function trackSpellEffect(summary) {
  const resolution=summary.flags?.midgard6?.spellResolution;
  if(!resolution?.affects||summary.visible===false||!summary.isContentVisible)return;
  const source=game.messages.get(resolution.spellId),spell=source?.flags?.midgard6?.spell;
  if(!spell||source.visible===false||!source.isContentVisible)return;
  const actor=rememberEffectSource(await actorFrom(spell.actorUuid));
  return locked(actor,async()=>{
    if(actor.flags?.midgard6?.ongoingSpells?.[summary.id])return ui.notifications.warn('Diese Wirkung wurde bereits nachgehalten oder beendet.');
    const rounds=spell.durationRounds||durationSuggestion(spell.duration),suggested=!!spell.requiresConcentration||/Konzentration/i.test(spell.duration??'');
    const input=await foundry.applications.api.DialogV2.input({window:{title:`Wirkung nachhalten: ${spell.name}`},rejectClose:false,content:`<p>${escape(spell.duration||'Wirkungsdauer gemäß Beschreibung')}. Bei geringem/kritischem Erfolg Dauer gegebenenfalls anpassen.</p><label>Rundenwechsel bis Ende (0 = manuell)<input name="rounds" type="number" min="0" step="1" value="${rounds}"></label><label><input name="concentration" type="checkbox" ${suggested?'checked':''}> Konzentration erforderlich</label>${(spell.effects??[]).length?`<label>Wirkungsstärke (für alle konfigurierten Zeilen; leer = Vorgabe)<input name="effectValue" type="text" inputmode="numeric"></label><p>${resolution.outcome==='partial'?'Geringer Erfolg: abgeschwächte Wirkung mit der SL festlegen und die Stärke ausdrücklich eintragen.':'Bei kritischer Verstärkung die Stärke/Dauer mit der SL festlegen.'}</p>`:''}<p>Rundendauer zählt ab jetzt bei jedem Rundenwechsel herunter. Außerhalb eines laufenden Kampfes bleibt die Dauer manuell; später über „Dauer ändern“ anbinden. Konfigurierte Effekte anschließend auf das Ziel übernehmen; dazu sind Bearbeitungsrechte am Ziel nötig.</p>`,ok:{label:'Wirkung nachhalten'}});
    if(!input)return;
    if(!/^\d+$/.test(String(input.rounds??'').trim()))return ui.notifications.warn('Bitte ganze Rundenzahl ab 0 angeben.');
    if(actor.flags?.midgard6?.ongoingSpells?.[summary.id])return;
    // Eine leere Stärke übernimmt die Konfiguration. Bei geringem Erfolg legt die SL die Stärke fest.
    const configured=normalizeSpellEffects(spell.effects??[],{complete:true}),overridden=input.effectValue!==undefined&&input.effectValue!=='';
    if(overridden&&!/^\d+$/.test(String(input.effectValue)))return ui.notifications.warn('Wirkungsstärke muss eine ganze Zahl ab 0 sein.');
    if(configured.length&&resolution.outcome==='partial'&&!overridden)return ui.notifications.warn('Bei geringem Erfolg zuerst eine mit der SL vereinbarte Wirkungsstärke angeben.');
    const appliedEffects=configured.map(c=>({...c,value:overridden?Number(input.effectValue):c.value}));
    const hidden=privateMessage(source),count=Number(input.rounds),targets=resolution.targetUuid?spell.targets.filter(t=>t.uuid===resolution.targetUuid):spell.targets;
    const effect={name:hidden?'Verdeckte Zauberwirkung':spell.name,private:hidden,sourceId:source.id,summaryId:summary.id,castId:source.id,targets:hidden?[]:targets.map(t=>({uuid:t.uuid,name:t.name})),status:'active',appliedEffects:hidden?[]:appliedEffects,concentrating:input.concentration===true,remainingRounds:count||null,...roundClock(),createdAt:Date.now()};
    await actor.update({[`flags.midgard6.ongoingSpells.${summary.id}`]:effect});
    if(effect.concentrating&&conditionState(actor).exhausted)await requestConcentrationCheck(actor,'Bei Beginn erschöpft');
    if(appliedEffects.length&&!hidden)ui.notifications.info('Wirkung nachgehalten. Über die Chatkarte auf das Ziel übernehmen (Zielbesitzer oder SL).');
    refresh();return effect;
  });
}
export async function beginConcentration(actor) {
  return locked(actor,async()=>{
    if(conditionState(actor).incapacitated)return ui.notifications.warn('Die Figur ist handlungsunfähig.');
    const input=await foundry.applications.api.DialogV2.input({window:{title:'Konzentration beginnen'},rejectClose:false,content:'<label>Bezeichnung<input name="name" type="text" value="Zauberhandlung"></label><p>Zum Nachhalten während einer längeren Zauberhandlung oder einer manuell gespielten Wirkung. Zauberdauer, AP und Aktionskosten selbst abwickeln. Beenden beendet nur diesen Eintrag; weitere Konzentrationseinträge gegebenenfalls ebenfalls beenden.</p>',ok:{label:'Konzentration beginnen'}});
    if(!input)return;
    const id=foundry.utils.randomID(),effect={name:String(input.name??'').trim()||'Zauberhandlung',status:'active',concentrating:true,remainingRounds:null,targets:[],castId:id,...roundClock(),createdAt:Date.now()};
    await actor.update({[`flags.midgard6.ongoingSpells.${id}`]:effect});if(conditionState(actor).exhausted)await requestConcentrationCheck(actor,'Bei Beginn erschöpft');return effect;
  });
}
export async function endOngoing(actor,id) {
  return locked(actor,async()=>{
    const e=actor.flags?.midgard6?.ongoingSpells?.[id];if(e?.status!=='active')return;
    if(!await foundry.applications.api.DialogV2.confirm({window:{title:'Zauberwirkung beenden'},rejectClose:false,content:`<p>${escape(e.name)} beenden? Zugehörige Konzentration endet ebenfalls. Andere Zielwirkungen desselben Zaubers bleiben separat verwaltet.</p>`}))return;
    if(actor.flags?.midgard6?.ongoingSpells?.[id]?.status!=='active')return;
    await actor.update({[`flags.midgard6.ongoingSpells.${id}.status`]:'ended',[`flags.midgard6.ongoingSpells.${id}.concentrating`]:false,[`flags.midgard6.ongoingSpells.${id}.endReason`]:'Manuell beendet'});await concentrationNotice(actor,'Zauberwirkung beendet',`${e.name}: Wirkung und zugehörige Konzentration manuell beendet.`,'manual');refresh();
  });
}
export async function adjustOngoing(actor,id) {
  return locked(actor,async()=>{
    const e=actor.flags?.midgard6?.ongoingSpells?.[id];if(e?.status!=='active')return;
    const input=await foundry.applications.api.DialogV2.input({window:{title:'Wirkungsdauer ändern'},rejectClose:false,content:`<label>Verbleibende Rundenwechsel (0 = manuell)<input name="rounds" type="number" value="${e.remainingRounds??0}" min="0" step="1"></label><label><input name="concentration" type="checkbox" ${e.concentrating?'checked':''}> Konzentration</label><p>Rundendauer wird ab jetzt an den aktuell laufenden Kampf gebunden. Wird erforderliche Konzentration beendet, endet auch die Wirkung.</p>`,ok:{label:'Übernehmen'}});
    if(!input)return;if(!/^\d+$/.test(String(input.rounds??'').trim()))return ui.notifications.warn('Bitte ganze Rundenzahl ab 0 angeben.');
    if(actor.flags?.midgard6?.ongoingSpells?.[id]?.status!=='active')return;
    if(e.concentrating&&input.concentration!==true)return ui.notifications.warn('Konzentration über „Beenden“ aufheben; dadurch endet die Wirkung.');
    const next={...e,remainingRounds:Number(input.rounds)||null,concentrating:input.concentration===true,...roundClock()};
    await actor.update({[`flags.midgard6.ongoingSpells.${id}.remainingRounds`]:next.remainingRounds,[`flags.midgard6.ongoingSpells.${id}.concentrating`]:next.concentrating,[`flags.midgard6.ongoingSpells.${id}.combatId`]:next.combatId,[`flags.midgard6.ongoingSpells.${id}.lastRound`]:next.lastRound});if(!e.concentrating&&next.concentrating&&conditionState(actor).exhausted)await requestConcentrationCheck(actor,'Bei Beginn erschöpft');return next;
  });
}

/** Persist a disturbance before asking for a roll. Separate injuries remain separate checks. */
async function concentrationNotice(actor,title,text,kind,eventId='') {
  try {
    const users=game.users?.filter?.(u=>u.isGM||actor.testUserPermission?.(u,'OWNER'))??[];
    const whisper=users.length?users.map(u=>u.id):[game.user.id];
    return await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor}),whisper,content:`<div class="m6-concentration-notice"><strong>${escape(title)}</strong><p>${escape(text)}</p></div>`,flags:{midgard6:{concentrationNotice:{actorUuid:actor.uuid,kind,eventId}}}});
  }catch(error){console.error('M6 | Konzentrationsmeldung',error);ui.notifications.warn('Konzentration wurde gespeichert, aber die Chatmeldung konnte nicht erstellt werden. Details im Figurenbogen prüfen.');}
}
export async function endConcentrationForAction(actor,ids) {
  const changes={},ended=[];
  for(const id of ids){const e=actor.flags?.midgard6?.ongoingSpells?.[id];if(e?.status==='active'&&e.concentrating){changes[`flags.midgard6.ongoingSpells.${id}.status`]='ended';changes[`flags.midgard6.ongoingSpells.${id}.concentrating`]=false;changes[`flags.midgard6.ongoingSpells.${id}.endReason`]='Andere Aktion mit Wurf';ended.push(e.private?'Verdeckte Zauberwirkung':e.name);}}
  if(!ended.length)return;
  await actor.update(changes);
  await concentrationNotice(actor,'Konzentration beendet',`Andere Aktion mit Wurf durchgeführt; betroffene Wirkungen enden unabhängig vom Wurfergebnis: ${ended.join(', ')}.`,'action');
}
export async function requestConcentrationCheck(actor,reason='Zu Fall gebracht / andere Störung') {
  if(!actor?.isOwner)return;
  const effectIds=ongoingSpells(actor).filter(e=>e.concentrating).map(e=>e.id);if(!effectIds.length)return;
  const id=foundry.utils.randomID(),entry={effectIds,reasons:Array.isArray(reason)?reason:[reason],status:'pending',messageId:'',time:Date.now()};
  await actor.update({[`flags.midgard6.concentrationChecks.${id}`]:entry});
  await concentrationNotice(actor,'Konzentration gestört',`${entry.reasons.join(', ')}. Im Figurenbogen ist eine Willenskraftprobe offen. Schicksalsmünzen vor der Auswertung einsetzen.`,'disturbance',id);
  ui.notifications.warn(`${actor.name}: Konzentration gestört. Willenskraftprobe im Figurenbogen ausführen.`);return id;
}
export async function rollConcentration(actor,id) {
  return locked(actor,async()=>{
    const entry=checks(actor)[id];if(!entry||entry.status!=='pending')return ui.notifications.warn('Die Konzentrationsprobe wurde bereits gewürfelt oder erledigt.');
    if(!entry.effectIds.some(effectId=>ongoingSpells(actor).some(e=>e.id===effectId)))return ui.notifications.warn('Die betroffenen Wirkungen sind bereits beendet.');
    const {rollCheck}=await import('./rolls.mjs');
    return rollCheck(actor,{label:'Konzentration aufrechterhalten · Willenskraft',resistance:'will',value:actor.type==='npc'?actor.system.bonus:actor.system.resistances.will,context:{flags:{concentration:{actorUuid:actor.uuid,eventId:id}},content:`<p>Störung: ${entry.reasons.map(escape).join(', ')}. Keine zusätzliche Aktion oder AP-Zahlung. Besondere Ersatzproben (z. B. Darbietung) weiterhin manuell abwickeln.</p>`,validate:async()=>checks(actor)[id]?.status==='pending',onMessage:async message=>{if(message?.id)await actor.update({[`flags.midgard6.concentrationChecks.${id}.status`]:'rolled',[`flags.midgard6.concentrationChecks.${id}.messageId`]:message.id});}}});
  });
}
export async function finishConcentration(message) {
  const flag=message.flags?.midgard6?.concentration;
  if(!flag||message.visible===false||!message.isContentVisible)return;
  const actor=await actorFrom(flag.actorUuid);
  return locked(actor,async()=>{
    rememberFateActor(actor);assertFateReady(message);
    const entry=checks(actor)[flag.eventId];if(!entry||entry.status!=='rolled'||entry.messageId!==message.id)return ui.notifications.warn('Diese Konzentrationsprobe ist bereits erledigt oder nicht mehr gültig.');
    const result=effectiveCheck(message),version=fateRevision(message),stamp=concentrationStamp(actor);// GRW S. 202: Nur ein Misserfolg bricht ab. Ein geringer Erfolg hält die Konzentration (ggf. mit Haken nach S. 73).
    const keep=!['failure','criticalFailure'].includes(result.outcome);
    if(!await foundry.applications.api.DialogV2.confirm({window:{title:'Konzentration auswerten'},rejectClose:false,content:`${resultHTML(result.outcome)}<p>${keep?'Konzentration bleibt bestehen.':'Die bei dieser Störung konzentrierten Wirkungen enden.'} Ergebnis jetzt festschreiben? Danach kein Schicksals-Neuwurf für diese Probe.</p>`}))return;
    assertFateReady(message);if(fateRevision(message)!==version||concentrationStamp(actor)!==stamp||checks(actor)[flag.eventId]?.status!=='rolled')return ui.notifications.warn('Wurf oder Konzentration wurde inzwischen geändert. Bitte erneut öffnen.');
    // Probe und betroffene Effekte gemeinsam abschließen. Die Störung speichert die IDs
    // der damals aktiven Wirkungen, damit später begonnene Wirkungen bestehen bleiben.
    const changes={[`flags.midgard6.concentrationChecks.${flag.eventId}.status`]:'resolved',[`flags.midgard6.concentrationChecks.${flag.eventId}.kept`]:keep};
    if(!keep)for(const id of entry.effectIds){const e=actor.flags?.midgard6?.ongoingSpells?.[id];if(e?.status==='active'&&e.concentrating){changes[`flags.midgard6.ongoingSpells.${id}.status`]='ended';changes[`flags.midgard6.ongoingSpells.${id}.concentrating`]=false;changes[`flags.midgard6.ongoingSpells.${id}.endReason`]='Konzentration verloren';}}
    await actor.update(changes);await concentrationNotice(actor,'Konzentrationsprobe ausgewertet',keep?'Konzentration bleibt bestehen; bei geringem Erfolg gelten die vereinbarten Einschränkungen.':'Konzentration verloren: Die bei dieser Störung betroffenen Wirkungen sind beendet.','result',flag.eventId);refresh();return keep;
  });
}
export function renderConcentrationActions(message,html) {
  if(!message.flags?.midgard6?.concentration||message.visible===false||!message.isContentVisible||html.querySelector('.m6-concentration-actions'))return;
  const panel=html.ownerDocument.createElement('div');panel.className='m6-concentration-actions';const button=html.ownerDocument.createElement('button');button.type='button';button.textContent='Konzentration auswerten';button.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();finishConcentration(message);});panel.append(button);(html.querySelector('.message-content')??html).append(panel);
}

// Only the client that applied the resource change queues this event. The hook's
// own flag update carries no LP/AP change and therefore cannot recurse.
export function beforeConcentrationUpdate(actor,changed,options) {
  if(!concentrating(actor))return;
  options.m6ConcentrationBefore={lp:actor.system.lp.value,exhausted:conditionState(actor).exhausted};
}
export async function afterConcentrationUpdate(actor,changed,options,userId) {
  if(options.m6ActionEndsConcentration)return;
  if(userId!==game.user.id||!actor.isOwner||!options.m6ConcentrationBefore||!concentrating(actor))return;
  const reasons=disruptionReasons(options.m6ConcentrationBefore,{lp:actor.system.lp.value,exhausted:conditionState(actor).exhausted});
  if(reasons.length)await requestConcentrationCheck(actor,reasons);
}
const clockQueues=new Map();
export async function advanceSpellDurations(combat) {
  // Serialize clock updates independently of open user dialogs. A dialog may stay
  // open across several rounds; it must not hold up an expiring spell.
  if(!game.user.isGM||game.users?.activeGM?.id!==game.user.id)return;
  const previous=clockQueues.get(combat.id)??Promise.resolve();
  const next=previous.catch(()=>{}).then(async()=>{
    const actors=new Map();for(const c of combat.combatants??[])if(c.actor)actors.set(c.actor.uuid,c.actor);
    for(const actor of game.actors?.filter?.(()=>true)??[])actors.set(actor.uuid,actor);
    for(const actor of actors.values()) {
      if(!actor.isOwner)continue;
      const changes={},ended=[];
      for(const e of ongoingSpells(actor)) {
        const result=advanceOngoing(e,combat.id,combat.round);if(!result)continue;
        changes[`flags.midgard6.ongoingSpells.${e.id}.lastRound`]=result.lastRound;
        changes[`flags.midgard6.ongoingSpells.${e.id}.remainingRounds`]=result.remainingRounds;
        if(result.status==='ended'){changes[`flags.midgard6.ongoingSpells.${e.id}.status`]='ended';changes[`flags.midgard6.ongoingSpells.${e.id}.concentrating`]=false;changes[`flags.midgard6.ongoingSpells.${e.id}.endReason`]=result.endReason;ended.push(e.name);}
      }
      if(Object.keys(changes).length)await actor.update(changes);
      for(const name of ended)ui.notifications.info(`${actor.name}: ${name} · Wirkungsdauer abgelaufen.`);
      if(ended.length)await concentrationNotice(actor,'Wirkungsdauer abgelaufen',`${ended.join(', ')}: Wirkung und zugehörige Konzentration beendet.`,'duration');
    }
  });
  clockQueues.set(combat.id,next);
  try{return await next;}finally{if(clockQueues.get(combat.id)===next)clockQueues.delete(combat.id);}
}

/** Foundry may deliver nested or dotted flag changes. Explicitly refresh open
 * V2 sheets as well as the tracker; the timer already runs on the document. */
export function refreshOngoingDisplays(actor,changed) {
  const relevant=changed.flags?.midgard6?.ongoingSpells||changed.flags?.midgard6?.concentrationChecks||Object.keys(changed).some(k=>k.startsWith('flags.midgard6.ongoingSpells')||k.startsWith('flags.midgard6.concentrationChecks'));
  if(!relevant)return;
  ui.combat?.render({force:true});
  const apps=new Set(actor.apps instanceof Map?[...actor.apps.values()]:Object.values(actor.apps??{}));
  if(actor.sheet)apps.add(actor.sheet);
  for(const app of apps)if(app.rendered)app.render({force:true});
}
