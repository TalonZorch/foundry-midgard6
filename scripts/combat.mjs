import {weaponSpecialization} from './inventory.mjs';
import {concentrating} from './ongoing-rules.mjs';
import {effectiveCheck,fateRevision,assertFateReady,rememberFateActor} from './fate-state.mjs';
import {turnContext,combatantFor} from './turns.mjs';
import {conditionState} from './conditions.mjs';
import {rollCheck} from './rolls.mjs';
import {rollWeaponDamage,selectedTargets,damageTargetChoices} from './damage.mjs';
import {weaponEffects} from './weapons.mjs';
// Waffenmerkmal Schwer (S. 321): Nachteil auf Angriffe mit dieser Waffe, mit Athletik (Kraftakt) ignorierbar.
const heavyDisadvantage=traits=>traits.heavy.sources.length?[{label:`Schwer (${traits.heavy.sources.map(s=>s.name).join(', ')})`,waiveLabel:'Athletik (Kraftakt): Merkmal Schwer ignorieren'}]:[];
import {DEFENSE_MODES,defenseModes,resolveCombat,combatSummary} from './combat-rules.mjs';
import {SKILLS} from './config.mjs';
import {escape} from './html.mjs';
import {integer} from './rules.mjs';
import {combatResultHTML} from './results.mjs';
const busy=new Set();
const actorFrom=async uuid=>{const doc=await fromUuid(uuid);return doc?.documentName==='Token'?doc.actor:doc?.documentName==='Actor'?doc:null;};
const replyFor=id=>game.messages.filter(message=>message.flags?.midgard6?.defense?.attackId===id).sort((a,b)=>(a.timestamp??0)-(b.timestamp??0))[0];
const receiptFor=(actor,id)=>actor.flags?.midgard6?.combatResolutions?.[id];
const visible=message=>message && message.visible!==false && message.isContentVisible;
function audience(message){const whisper=(message.whisper??[]).map(user=>typeof user==='string'?user:user.id);return {messageData:{whisper,blind:!!message.blind},rollMode:message.blind?'blindroll':whisper.length?'gmroll':'publicroll'};}
export async function startWeaponAttack(actor,weapon) {
  if(!actor.isOwner)return;
  const skill=weapon.system.skill;
  if(!['melee','ranged'].includes(skill))return ui.notifications.warn('Für Waffenangriffe bitte Nahkampf oder Fernkampf als Fertigkeit wählen.');
  const {choices,proposed}=await damageTargetChoices({targets:selectedTargets()});
  const input=await foundry.applications.api.DialogV2.input({window:{title:`Angriff: ${weapon.name}`},rejectClose:false,
    content:`<p>Ein Angriff gegen ein Ziel. Abwehr würfelt anschließend dessen Besitzer oder die SL. „Keiner“ führt nur den Angriffswurf aus; Abwehr und Schaden werden manuell abgewickelt. Die reguläre Aktion wird weiterhin verbraucht.</p><select name="target"><option value="">Ziel wählen</option><option value="none" ${selectedTargets().length?'':'selected'}>Keiner · nur würfeln, ohne Zielautomation</option>${choices.map(choice=>`<option value="${escape(choice.uuid)}" ${choice.uuid===proposed?'selected':''}>${escape(choice.name)}</option>`).join('')}</select>`,ok:{label:'Angriff vorbereiten'}});
  if(!input)return;
  const extraDisadvantages=heavyDisadvantage(await weaponEffects(weapon));
  if(input.target==='none') {
    const turnUse=turnContext(actor,'action');
    return rollCheck(actor,{label:`Angriff · ${weapon.name}`,skill,value:actor.type==='npc'?actor.system.bonus:actor.system.skills[skill],context:{...turnUse,specializationId:weaponSpecialization(actor,weapon),extraDisadvantages,flags:{manualAttack:true},afterContent:'<p>Keiner · nur würfeln. Keine Ziel- oder Schadensautomation; Gegenwurf und Treffer manuell klären.</p>',comparative:true,content:`${turnUse.content??''}<p><strong>Keiner · nur würfeln.</strong> Gegenwurf und Trefferentscheidung manuell klären. Keine Ziel- oder Schadensautomation.</p>`}});
  }
  const target=choices.find(choice=>choice.uuid===input.target);
  if(!target)return ui.notifications.warn('Bitte ein eindeutiges Ziel wählen.');
  const tracked=combatantFor(actor);
  const turnUse=turnContext(actor,'action');
  const attack={turn:tracked?{combatId:tracked.combat.id,round:tracked.combat.round,epoch:tracked.combat.flags?.midgard6?.roundEpoch??0}:null,actorUuid:actor.uuid,actorName:actor.name,target:{uuid:target.uuid,name:target.name},skill,
    weapon:{uuid:weapon.uuid??'',name:weapon.name,system:{damage:weapon.system.damage,skill,propertyRefs:structuredClone(weapon.system.propertyRefs??[])}}};
  return rollCheck(actor,{label:`Angriff · ${weapon.name}`,skill,value:actor.type==='npc'?actor.system.bonus:actor.system.skills[skill],context:{...turnUse,specializationId:weaponSpecialization(actor,weapon),extraDisadvantages,flags:{attack},content:`${turnUse.content??''}<p>Ziel: <strong>${escape(target.name)}</strong> · ${escape(SKILLS[skill])}. Dieses Ergebnis wird mit der Abwehr verglichen.</p>`,afterContent:'<p>Abwehr über die Aktion unter dieser Angriffskarte ausführen. Das einzelne EW-Ergebnis ist noch keine Trefferentscheidung.</p>',validate:async()=>{
    if(await actorFrom(target.uuid))return true;ui.notifications.warn('Angriffsziel nicht mehr verfügbar.');return false;
  }}});
}
export async function defendAttack(message) {
  if(!visible(message) || !message.flags?.midgard6?.attack)return;
  const key=`defense:${message.id}`;if(busy.has(key))return;busy.add(key);
  try {
    const attack=message.flags.midgard6.attack;
    const sameRound=()=>!attack.turn||(game.combat?.id===attack.turn.combatId&&game.combat.round===attack.turn.round&&(game.combat.flags?.midgard6?.roundEpoch??0)===attack.turn.epoch);
    if(!sameRound())return ui.notifications.warn('Dieser Angriff stammt aus einer anderen Kampfrunde. Die verspätete Abwehr bitte manuell klären.');
    let defender=await actorFrom(attack.target.uuid);
    if(!defender?.isOwner)return ui.notifications.warn('Abwehr kann nur die SL oder der Besitzer des Ziels würfeln.');
    if(replyFor(message.id) || defender.flags?.midgard6?.combatDefenses?.[message.id])return ui.notifications.warn('Zu diesem Angriff liegt bereits eine Abwehr vor.');
    const input=await foundry.applications.api.DialogV2.input({window:{title:`Abwehr: ${attack.target.name}`},rejectClose:false,
      content:`<p>Angriff mit ${escape(attack.weapon.name)} gegen ${escape(attack.target.name)}.</p>
      <div class="form-group"><label>Abwehrart</label><select name="mode">${defenseModes(attack.skill).filter(([id])=>!concentrating(defender)||id==='passive').map(([id,mode])=>`<option value="${id}">${escape(mode.label)}</option>`).join('')}</select></div>
      <div class="form-group"><label>Kosten bei aktiver Abwehr</label><select name="payment"><option value="ap">2 AP bezahlen</option><option value="action">Auf die noch unverbrauchte Aktion verzichten</option></select></div>
      <p>Passive Abwehr kostet keine AP. Bei Verzicht auf die Aktion bleibt diese für die Runde verbraucht; bei einem eingerichteten M6-Kampf wird die Verteidigungshaltung im Tracker gespeichert. Passende Ausrüstung, Schilde und sonstige Umstände bitte selbst prüfen.</p>`,ok:{label:'Abwehr vorbereiten'}});
    if(!input)return;
    const mode=DEFENSE_MODES[input.mode];
    if(!mode || !defenseModes(attack.skill).some(([id])=>id===input.mode))return ui.notifications.warn('Diese Abwehrart passt nicht zum Angriff.');
    if(concentrating(defender)&&input.mode!=='passive')return ui.notifications.warn('Während der Konzentration ist nur passive Abwehr möglich.');
    const active=input.mode!=='passive';
    if(active && !['ap','action'].includes(input.payment))return ui.notifications.warn('Bitte Kosten der aktiven Abwehr wählen.');
    defender=await actorFrom(attack.target.uuid);
    if(!defender?.isOwner)return;
    if(input.mode==='shield' && conditionState(defender).exhausted)return ui.notifications.warn('Erschöpfte Figuren können keinen Schild verwenden.');
    if(active && input.payment==='ap' && !defender.system.infiniteAP && defender.system.ap.value<2)return ui.notifications.warn('Aktive Abwehr benötigt 2 AP. Alternativ auf eine noch unverbrauchte Aktion verzichten.');
    const skill=mode.skill;
    const value=defender.type==='npc'?defender.system.bonus:skill?defender.system.skills[skill]:defender.system.resistances.reflex;
    const turnUse=active&&input.payment==='action'?turnContext(defender,'defend',{targetUuid:attack.target.uuid}):{};
    const defense={attackId:message.id,defenderUuid:attack.target.uuid,mode:input.mode,payment:active?input.payment:'none'};
    return await rollCheck(defender,{label:mode.label,skill,resistance:input.mode==='passive'?'reflex':null,value,activePayment:active&&input.payment==='ap',context:{...turnUse,...audience(message),flags:{defense},content:`${turnUse.content??''}<p>Abwehr gegen ${escape(attack.weapon.name)} · ${active?(input.payment==='ap'?'2 AP':'Verzicht auf die eigene Aktion'):'passiv, keine AP-Kosten'}.</p>`,validate:async()=>{
      if(!sameRound()){ui.notifications.warn('Die Kampfrunde wurde inzwischen geändert. Bitte die Abwehr neu klären.');return false;}
      const current=await actorFrom(attack.target.uuid);
      if(!current?.isOwner || current.uuid!==defender.uuid){ui.notifications.warn('Abwehrziel nicht mehr verfügbar oder keine Rechte.');return false;}
      if(replyFor(message.id) || current.flags?.midgard6?.combatDefenses?.[message.id]){ui.notifications.warn('Inzwischen liegt bereits eine Abwehr vor.');return false;}
      if(concentrating(current)&&input.mode!=='passive'){ui.notifications.warn('Während der Konzentration ist nur passive Abwehr möglich.');return false;}
      if(input.mode==='shield' && conditionState(current).exhausted){ui.notifications.warn('Erschöpfte Figuren können keinen Schild verwenden.');return false;}
      return true;
    },onMessage:async response=>{
      if(response?.id)await defender.update({[`flags.midgard6.combatDefenses.${message.id}`]:{responseId:response.id,mode:input.mode,payment:defense.payment}});
    }}});
  }catch(error){if(error.m6Expected)return ui.notifications.warn(error.message);console.error('Midgard 6 | Abwehr',error);ui.notifications.error(`Abwehr fehlgeschlagen: ${error.message}`);}
  finally{busy.delete(key);}
}
export function linkedCombat(response) {
  const defense=response.flags?.midgard6?.defense;
  if(!defense)return null;
  const attackMessage=game.messages.get(defense.attackId);
  const attack=attackMessage?.flags?.midgard6?.attack;
  if(!attack || !visible(attackMessage) || defense.defenderUuid!==attack.target.uuid)return null;
  const attackRoll=effectiveCheck(attackMessage),defenseRoll=effectiveCheck(response);
  if(!attackRoll || !defenseRoll)return null;
  return {attackMessage,attack,defense,result:resolveCombat(attackRoll,defenseRoll)};
}
export async function finishCombat(response) {
  if(!visible(response))return;
  const linked=linkedCombat(response);if(!linked)return;
  const {attackMessage,attack,result}=linked;
  const fateVersion=()=>`${fateRevision(attackMessage)}:${fateRevision(response)}`;
  const expectedFateVersion=fateVersion();
  const key=`finish:${attackMessage.id}`;if(busy.has(key))return;busy.add(key);
  try {
    const attacker=await actorFrom(attack.actorUuid);
    if(!attacker?.isOwner)return ui.notifications.warn('Das Ergebnis abschließen kann nur die SL oder der Besitzer der angreifenden Figur.');
    rememberFateActor(attacker);assertFateReady(attackMessage);assertFateReady(response);
    const first=replyFor(attackMessage.id);
    if(first?.id!==response.id)return ui.notifications.warn('Eine andere Abwehr wurde diesem Angriff bereits zuerst zugeordnet.');
    if(receiptFor(attacker,attackMessage.id))return ui.notifications.warn('Dieser Angriff wurde bereits abgeschlossen.');
    if(!result.hit) {
      const before=attacker.system.ap.value,after=attacker.system.infiniteAP?before:Math.max(0,before-result.apLoss);
      await attacker.update({'system.ap.value':after,[`flags.midgard6.fateCombatClosed.${attackMessage.id}`]:{version:expectedFateVersion,time:Date.now()},[`flags.midgard6.combatResolutions.${attackMessage.id}`]:{state:'miss',responseId:response.id,apLoss:before-after,time:Date.now()}},{m6ResourceAutomation:true});
      return ui.notifications.info(`${combatSummary(result)}. ${before-after} AP verloren; kein Schaden und kein LP-Verlust.`);
    }
    const existing=game.messages.find(message=>message.flags?.midgard6?.damage?.attackId===attackMessage.id);
    if(existing){await attacker.update({[`flags.midgard6.combatResolutions.${attackMessage.id}`]:{state:'damagePrepared',damageMessageId:existing.id,responseId:response.id}});return ui.notifications.warn('Der Schadenswurf liegt bereits im Chat vor.');}
    const note=result.criticalNote?`<p>${escape(result.criticalNote)} Dieser Ablauf fügt keinen frei wählbaren Bonuseffekt automatisch hinzu.</p>`:'';
    if(!await foundry.applications.api.DialogV2.confirm({window:{title:'Schaden aus Angriff vorbereiten'},rejectClose:false,content:`${combatResultHTML(result)}<p>${result.allowedKinds.length===1?'Nur leichter Schaden.':'Schwerer oder leichter Schaden wählbar.'}${result.damageBonus?' +2 Schaden durch kritischen Abwehr-Misserfolg.':''}</p>${note}<p>Jetzt den Waffenschaden würfeln? Kritische Bonuseffekte, die die Schadensformel verändern, bitte vorab separat abwickeln.</p>`}))return;
    if(receiptFor(attacker,attackMessage.id) || game.messages.find(message=>message.flags?.midgard6?.damage?.attackId===attackMessage.id))return ui.notifications.warn('Dieser Angriff wurde inzwischen abgeschlossen.');
    assertFateReady(attackMessage);assertFateReady(response);
    if(fateVersion()!==expectedFateVersion)return ui.notifications.warn('Angriff oder Abwehr wurde inzwischen mit einer Schicksalsmünze geändert. Bitte das Ergebnis erneut öffnen.');
    await attacker.update({[`flags.midgard6.fateCombatClosed.${attackMessage.id}`]:{version:expectedFateVersion,time:Date.now()}});
    const damageMessage=await rollWeaponDamage(attacker,attack.weapon,{...audience(attackMessage),targets:[attack.target],attackId:attackMessage.id,damageBonus:result.damageBonus,allowedKinds:result.allowedKinds,defaultKind:result.defaultKind});
    if(damageMessage?.id)await attacker.update({[`flags.midgard6.combatResolutions.${attackMessage.id}`]:{state:'damagePrepared',damageMessageId:damageMessage.id,responseId:response.id,time:Date.now()}});
    return damageMessage;
  }catch(error){if(error.m6Expected)return ui.notifications.warn(error.message);console.error('Midgard 6 | Schlagabtausch',error);ui.notifications.error(`Schlagabtausch fehlgeschlagen: ${error.message}`);}
  finally{busy.delete(key);}
}
export function renderCombatActions(message,html) {
  if(!visible(message) || html.querySelector('.m6-combat-actions'))return;
  const attack=message.flags?.midgard6?.attack,linked=linkedCombat(message);
  if(!attack && !linked)return;
  const container=html.ownerDocument.createElement('div');container.className='m6-combat-actions';
  if(linked) {
    const results=html.ownerDocument.createElement('div');results.innerHTML=combatResultHTML(linked.result);container.append(results);
    if(linked.result.criticalNote){const note=html.ownerDocument.createElement('p');note.textContent=linked.result.criticalNote;container.append(note);}
  } else {
    const text=html.ownerDocument.createElement('p');text.textContent=`Angriff gegen ${attack.target.name}: Abwehr steht aus.`;container.append(text);
  }
  const button=html.ownerDocument.createElement('button');button.type='button';button.textContent=linked?(linked.result.hit?'Schaden vorbereiten':`${linked.result.apLoss} AP-Verlust verbuchen`):'Abwehr würfeln';
  button.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();if(linked)finishCombat(message);else defendAttack(message);});container.append(button);
  (html.querySelector('.message-content')??html).append(container);
}
