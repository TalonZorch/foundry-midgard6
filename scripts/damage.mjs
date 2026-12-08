import {fateSnapshot,beginFateAction,effectiveDamage,fateRevision,assertFateReady,damageSealed,sealFateDamage} from './fate-state.mjs';
import {integer,damageResources,limitResources} from './rules.mjs';
import {escape} from './html.mjs';
import {weaponPenetration,weaponEffects,targetProtection,effectiveProtection} from './weapons.mjs';
const inFlight=new Set();
const getDamage=effectiveDamage;
const applications=actor=>actor.flags?.midgard6?.damageApplications??{};
export function selectedTargets() {
  return [...(game.user?.targets??[])].filter(token=>token.actor && token.document?.uuid).map(token=>({uuid:token.document.uuid,name:token.name}));
}
export async function rollWeaponDamage(actor,weapon,options={}) {
  if(!actor.isOwner)return;
  if(!Roll.validate(weapon.system.damage))return ui.notifications.warn('Ungültige Schadensformel. Foundry verwendet d, z. B. 1d6+2.');
  const penetration=await weaponPenetration(weapon);
  const targets=options.targets??selectedTargets(); // Capture at roll time, not when the card is later clicked.
  const extra=Math.max(0,integer(options.damageBonus));
  const traits=await weaponEffects(weapon),traitBonus=traits.damage.value;
  const formula=extra+traitBonus?`(${weapon.system.damage}) + ${extra+traitBonus}`:weapon.system.damage;
  const coinsAtStart=fateSnapshot(actor),rollInputData=structuredClone(actor.getRollData());
  const roll=await new Roll(formula,rollInputData).evaluate();
  const parentBudget=options.attackId?game.messages?.get?.(options.attackId)?.flags?.midgard6?.check?.fate:null;
  const fate=parentBudget??await beginFateAction(actor,coinsAtStart);
  const damage={fate,formula:roll.formula??formula,rollInputData,amount:Math.max(0,integer(roll.total)),actorUuid:actor.uuid,weaponUuid:weapon.uuid??'',weaponName:weapon.name,
    attackId:options.attackId??'',spellResolutionId:options.spellResolutionId??'',allowedKinds:options.allowedKinds??['heavy','light'],defaultKind:options.defaultKind??'',damageBonus:extra,traitDamage:traitBonus,traitDamageSources:traits.damage.sources,penetration:penetration.value,penetrationSources:penetration.sources,unresolved:penetration.unresolved,fallback:penetration.fallback,targets};
  const effect=(penetration.value?`<p>Durchdringend ${penetration.value}: reduziert bei schwerem Schaden den wirksamen Rüstungsschutz.</p>`:'')+(traitBonus?`<p>Waffenmerkmal: +${traitBonus} Schaden (${traits.damage.sources.map(s=>escape(s.name)).join(', ')}).</p>`:'');
  const targetText=targets.length?`<p>Anvisiert: ${targets.map(t=>escape(t.name)).join(', ')}.</p>`:'<p>Ziel wird bei der Schadensanwendung gewählt.</p>';
  const unresolved=penetration.unresolved.length?`<p>Merkmalsquellen nicht lesbar: ${penetration.unresolved.map(escape).join(', ')}. Wirkungen bei der Anwendung prüfen.</p>`:'';
  const fallback=penetration.fallback.length?`<p>Gespeicherte Wirkung verwendet: ${penetration.fallback.map(escape).join(', ')}.</p>`:'';
  return roll.toMessage({...options.messageData,speaker:ChatMessage.getSpeaker({actor}),flavor:`<div class="m6-damage-card"><strong>Schaden: ${escape(weapon.name)}</strong>${effect}${targetText}${unresolved}${fallback}${options.attackId?`<p>Aus ${options.spellResolutionId?'Zauberwirkung':'Angriff'} abgeleitet. ${extra?`+${extra} Schaden durch kritischen Abwehr-Misserfolg.`:''}</p>`:'<p>Treffer und Schadensart bestimmt die SL.</p>'}</div>`,flags:{midgard6:{damage}}},{rollMode:options.rollMode??game.settings.get('core','rollMode')});
}
async function resolveTarget(uuid) {
  const doc=await fromUuid(uuid);
  if(doc?.documentName==='Token')return doc.actor??null;
  if(doc?.documentName==='Actor')return doc;
  return null;
}
export async function damageTargetChoices(damage) {
  const original=damage.targets??[],current=selectedTargets();
  const choices=new Map();
  for(const target of [...original,...current]) {
    if(choices.has(target.uuid))continue;
    try{const actor=await resolveTarget(target.uuid);if(actor)choices.set(target.uuid,{...target,actor});}catch{/* unavailable token: never fall back to its base actor */}
  }
  const tokenActorUuids=new Set([...choices.values()].map(choice=>choice.actor.uuid));
  for(const actor of game.actors?.filter(actor=>actor.isOwner)??[]) {
    if(!choices.has(actor.uuid) && !tokenActorUuids.has(actor.uuid))choices.set(actor.uuid,{uuid:actor.uuid,name:actor.name,actor});
  }
  const proposed=original.length===1?original[0].uuid:original.length===0&&current.length===1?current[0].uuid:'';
  return {choices:[...choices.values()],proposed:choices.has(proposed)?proposed:''};
}
export function damagePreview(actor,damage,kind,protection,penetration) {
  const armor=kind==='heavy'?effectiveProtection(protection,penetration):0;
  const before={lp:actor.system.lp.value,ap:actor.system.ap.value};
  const after=limitResources(actor.system,before,damageResources({...before,damage,heavy:kind==='heavy',armor}));
  return {before,after,armor};
}
export async function applyDamageFromMessage(message) {
  const damage=getDamage(message);
  if(!damage || !message.id || !message.isContentVisible)return;
  if(inFlight.has(message.id))return;
  inFlight.add(message.id);
  try {
    assertFateReady(message);
    const revision=fateRevision(message);
    const {choices,proposed}=await damageTargetChoices(damage);
    if(!choices.length)return ui.notifications.warn('Kein verfügbares Ziel. Token anvisieren oder eine eigene Figur anlegen.');
    const allowedKinds=(damage.allowedKinds??['heavy','light']).filter(kind=>['heavy','light'].includes(kind));
    const input=await foundry.applications.api.DialogV2.input({window:{title:`Schaden anwenden: ${damage.weaponName}`},rejectClose:false,
      content:`<p>Waffe: <strong>${escape(damage.weaponName)}</strong> · Gewürfelter Schaden: <strong>${integer(damage.amount)}</strong></p>
      <div class="form-group"><label>Ziel</label><select name="target"><option value="">Bitte wählen</option>${choices.map(c=>`<option value="${escape(c.uuid)}" ${c.uuid===proposed?'selected':''}>${escape(c.name)}${c.actor.isOwner?'':' (Anwendung durch SL oder Besitzer)'}</option>`).join('')}</select></div>
      <div class="form-group"><label>Schadensart</label><select name="kind"><option value="">Bitte wählen</option>${allowedKinds.map(kind=>`<option value="${kind}" ${kind===damage.defaultKind?'selected':''}>${kind==='heavy'?'Schwer':'Leicht'}</option>`).join('')}</select></div>
      <div class="form-group"><label>Rüstungsschutz korrigieren (optional)</label><input name="protection" type="text" inputmode="numeric" pattern="[0-9]*" placeholder="Automatisch vom Ziel"></div>
      <div class="form-group"><label>Durchdringend</label><input name="penetration" type="number" min="0" step="1" value="${Math.max(0,integer(damage.penetration))}"></div>
      <p>Rüstungsschutz wird von angelegter Rüstung ermittelt; bei Nebenfiguren einschließlich Modifikator. Ohne getragene Rüstung gilt bei Nebenfiguren der manuell eingetragene Schutz. Durchdringend verändert nur den LP-Schutz gegen schweren Schaden. Die nächste Ansicht zeigt das Ergebnis vor der Anwendung.</p>${damage.unresolved?.length?'<p>Nicht verfügbare Merkmalsquellen: Durchdringend bei Bedarf manuell korrigieren.</p>':''}`,ok:{label:'Ergebnis prüfen'}});
    if(!input)return;
    const choice=choices.find(c=>c.uuid===input.target);
    if(!choice || !allowedKinds.includes(input.kind))return ui.notifications.warn('Bitte ein eindeutiges Ziel und die Schadensart wählen.');
    let target=await resolveTarget(choice.uuid);
    if(!target?.isOwner)return ui.notifications.warn('Schaden am gewählten Ziel kann nur die SL oder dessen Besitzer anwenden.');
    if(applications(target)[message.id])return ui.notifications.warn('Dieser Schadenswurf wurde auf dieses Ziel bereits angewendet.');
    const overridden=input.protection!=='' && input.protection!==null && input.protection!==undefined;
    if(overridden && !/^\d+$/.test(String(input.protection).trim()))return ui.notifications.warn('Rüstungsschutz muss eine ganze Zahl ab 0 sein.');
    const protection=overridden?Math.max(0,integer(input.protection)):targetProtection(target);
    const penetration=Math.max(0,integer(input.penetration,integer(damage.penetration)));
    const preview=damagePreview(target,damage.amount,input.kind,protection,penetration);
    const calculation=input.kind==='heavy'?`<p>Rüstung ${protection} − Durchdringend ${penetration} = <strong>${preview.armor} wirksamer Schutz</strong>.</p>`:'<p>Leichter Schaden: Rüstung und Durchdringend verändern den Schaden nicht. Bei bereits 0 AP geht stattdessen 1 LP verloren.</p>';
    const confirmed=await foundry.applications.api.DialogV2.confirm({window:{title:'Schadensanwendung bestätigen'},rejectClose:false,
      content:`<p><strong>${escape(choice.name)}</strong> · ${escape(damage.weaponName)} · ${integer(damage.amount)} ${input.kind==='heavy'?'schwerer':'leichter'} Schaden.</p>${calculation}<p>LP: ${preview.before.lp} → <strong>${preview.after.lp}</strong><br>AP: ${preview.before.ap} → <strong>${preview.after.ap}</strong></p>`,yes:{label:'Schaden anwenden'}});
    if(!confirmed)return;
    // Die Vorschau kann lange offen sein. Vor der Buchung Ziel, Besitzrechte und Werte erneut prüfen.
    target=await resolveTarget(choice.uuid);
    if(!target?.isOwner)return ui.notifications.warn('Ziel nicht mehr verfügbar oder keine Bearbeitungsrechte.');
    if(applications(target)[message.id])return ui.notifications.warn('Dieser Schadenswurf wurde auf dieses Ziel bereits angewendet.');
    if(target.system.lp.value!==preview.before.lp || target.system.ap.value!==preview.before.ap || (!overridden && targetProtection(target)!==protection))return ui.notifications.warn('Zielwerte wurden inzwischen geändert. Bitte die Schadensanwendung erneut öffnen.');
    assertFateReady(message);
    if(fateRevision(message)!==revision)return ui.notifications.warn('Der Schadenswurf wurde inzwischen mit einer Schicksalsmünze geändert. Bitte die Vorschau erneut öffnen.');
    await sealFateDamage(message);
    // Schaden und Beleg in demselben Ziel-Update speichern. Der Beleg sperrt die erneute
    // Anwendung derselben Chatkarte auf dieses Ziel. Die lokale Sperre ist clientbezogen.
    const receipt={weaponName:damage.weaponName,weaponUuid:damage.weaponUuid??'',sourceActorUuid:damage.actorUuid??'',targetUuid:choice.uuid,amount:integer(damage.amount),kind:input.kind,protection,penetration,effectiveProtection:preview.armor,before:preview.before,after:preview.after,userId:game.user.id,time:Date.now()};
    await target.update({'system.lp.value':preview.after.lp,'system.ap.value':preview.after.ap,[`flags.midgard6.damageApplications.${message.id}`]:receipt},{m6ResourceAutomation:true});
    ui.notifications.info(`Schaden auf ${choice.name} angewendet: −${preview.before.lp-preview.after.lp} LP, −${preview.before.ap-preview.after.ap} AP.`);
    return receipt;
  }catch(error){if(error.m6Expected)return ui.notifications.warn(error.message);console.error('Midgard 6 | Schadensanwendung',error);ui.notifications.error(`Schadensanwendung fehlgeschlagen: ${error.message}`);}
  finally{inFlight.delete(message.id);}
}
export function renderDamageActions(message,html) {
  if(!getDamage(message) || !message.isContentVisible || html.querySelector('.m6-damage-actions'))return;
  const container=html.ownerDocument.createElement('div');container.className='m6-damage-actions';
  const button=html.ownerDocument.createElement('button');button.type='button';button.textContent='Schaden anwenden';
  button.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();applyDamageFromMessage(message);});
  container.append(button);(html.querySelector('.message-content')??html).append(container);
}
