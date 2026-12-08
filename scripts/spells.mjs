import {textToHTML} from './html.mjs';
import {isFumble} from './rules.mjs';
import {applyGrantedEffects} from './granted.mjs';
import {availableOrigins} from './spell-fields.mjs';
import {trackSpellEffect} from './ongoing.mjs';
import {concentrating} from './ongoing-rules.mjs';
import {rollCheck} from './rolls.mjs';
import {selectedTargets,damageTargetChoices,rollWeaponDamage} from './damage.mjs';
import {turnContext,combatantFor} from './turns.mjs';
import {conditionState} from './conditions.mjs';
import {DEFENSE_MODES,defenseModes} from './combat-rules.mjs';
import {SPELL_MODES,SPELL_RESISTANCES,resolveSpell,spellEffectText,CRITICAL_CHOICES,criticalChoices,criticalRefund,criticalStronger} from './spell-rules.mjs';
import {effectiveCheck,fateRevision,assertFateReady,rememberFateActor,fateActor} from './fate-state.mjs';
import {resultHTML} from './results.mjs';
import {escape} from './html.mjs';
const busy=new Set();
const visible=m=>m&&m.visible!==false&&m.isContentVisible;
const refresh=()=>ui.chat?.render({force:true});
const audience=m=>({messageData:{whisper:(m.whisper??[]).map(u=>typeof u==='string'?u:u.id),blind:!!m.blind},rollMode:m.blind?'blindroll':m.whisper?.length?'gmroll':'publicroll'});
async function actorFrom(uuid){const doc=await fromUuid(uuid);return doc?.documentName==='Token'?doc.actor:doc?.documentName==='Actor'?doc:null;}
const replies=(id,uuid)=>game.messages.filter(m=>m.flags?.midgard6?.spellResponse?.spellId===id&&m.flags.midgard6.spellResponse.targetUuid===uuid).sort((a,b)=>(a.timestamp??0)-(b.timestamp??0));
const receipt=(actor,id,key)=>actor.flags?.midgard6?.spellResolutions?.[id]?.[key];
const targetKey=(spell,uuid)=>uuid?String(spell.targets.findIndex(t=>t.uuid===uuid)):'cast';
const sameRound=spell=>!spell.turn||(game.combat?.id===spell.turn.combatId&&game.combat.round===spell.turn.round&&(game.combat.flags?.midgard6?.roundEpoch??0)===spell.turn.epoch);
async function guarded(key,fn){if(busy.has(key))return;busy.add(key);try{return await fn();}catch(error){if(!error.m6Expected)console.error('Midgard 6 | Zauber',error);ui.notifications.warn(error.message);}finally{busy.delete(key);}}

export async function startSpell(actor,item) {
  if(!actor.isOwner)return;
  const mode=item.system.spellMode??'normal',resistance=item.system.spellResistance??'will';
  if(!(mode in SPELL_MODES)||!(resistance in SPELL_RESISTANCES))return ui.notifications.warn('Wirkungsweise und Resistenz im Zauberbogen prüfen.');
  const origins=availableOrigins(item.system);let castingOrigin=origins[0]??item.system.origin??'';
  if(origins.length>1){const input=await foundry.applications.api.DialogV2.input({window:{title:'Ursprung der gelernten Variante'},rejectClose:false,content:`<p>Zauber der Grade 1–3 werden pro Ursprung separat gelernt. Nur eine tatsächlich beherrschte Variante wählen; kleine Zauber und Zaubersalze benötigen keine Ursprungsspezialisierung.</p><select name="origin">${origins.map(name=>`<option value="${name}">${name}</option>`).join('')}</select>`,ok:{label:'Variante wählen'}});if(!input)return;if(!origins.includes(input.origin))return ui.notifications.warn('Bitte einen verfügbaren, tatsächlich gelernten Ursprung wählen.');castingOrigin=input.origin;}
  let targets=selectedTargets(),manual=false;
  if(mode!=='normal') {
    const {choices}=await damageTargetChoices({targets});
    const input=await foundry.applications.api.DialogV2.input({window:{title:`Ziele: ${item.name}`},rejectClose:false,content:`<label>Zielabwicklung<select name="automation"><option value="targets" ${targets.length?'selected':''}>Gewählte Ziele · mit Automation</option><option value="none" ${!targets.length?'selected':''}>Keiner · nur würfeln, ohne Zielautomation</option></select></label><p>Bei „Keiner“ werden Gegenwurf und Wirkung manuell abgewickelt. AP und reguläre Aktion werden weiterhin verbraucht.</p><p>Ein gemeinsamer Zauberwurf, ein Gegenwurf pro gewähltem Ziel. Erlaubte Ziele und Reichweite gemäß Zauberbeschreibung prüfen.</p>${choices.map((t,i)=>`<label><input type="checkbox" name="target${i}" ${targets.some(s=>s.uuid===t.uuid)?'checked':''}> ${escape(t.name)}</label>`).join('')}`,ok:{label:'Zauber vorbereiten'}});
    if(!input)return;
    manual=input.automation==='none';
    targets=manual?[]:choices.filter((t,i)=>input[`target${i}`]===true).map(({uuid,name})=>({uuid,name}));
    if(!manual&&!targets.length)return ui.notifications.warn('Bitte mindestens ein Ziel wählen.');
  }
  const tracked=combatantFor(actor),turnUse=turnContext(actor,'action');
  const spell={actorUuid:actor.uuid,name:item.name,itemUuid:item.uuid??'',mode,resistance,targets,origin:castingOrigin,effects:structuredClone(item.system.spellEffects??[]),effectKey:item.system.spellEffectKey??'',execution:structuredClone(item.system.executionRef??{}),source:structuredClone(item.system.sourceRef??{}),page:item.system.page??'',description:item.system.description??'',damage:item.system.spellDamage??'',castingTime:item.system.castingTime??'',range:item.system.range??'',duration:item.system.duration??'',durationRounds:item.system.durationRounds??0,requiresConcentration:!!item.system.requiresConcentration,targetDescription:item.system.spellTarget??'',turn:tracked?{combatId:tracked.combat.id,round:tracked.combat.round,epoch:tracked.combat.flags?.midgard6?.roundEpoch??0}:null};
  const castSkill=item.system.spellSkill==='thaumaturgy'?'thaumaturgy':'spellcasting';
  return rollCheck(actor,{label:`${item.name} · ${castSkill==='thaumaturgy'?'Thaumaturgie':'Zaubern'}${spell.origin?` (${spell.origin})`:''}`,skill:castSkill,value:actor.type==='npc'?actor.system.bonus:actor.system.skills[castSkill],spell:item,context:{...turnUse,flags:manual?{manualSpell:spell}:{spell},afterContent:manual?'<p>Keiner · nur würfeln: keine Zielautomation. Gegenwurf und Wirkung manuell abwickeln.</p>':'',comparative:mode!=='normal',content:`${turnUse.content??''}<p><strong>${escape(SPELL_MODES[mode])}</strong>${spell.execution.name?` · Ausführung: ${escape(spell.execution.name)}`:''}${mode==='influence'?` · ${escape(SPELL_RESISTANCES[resistance])}`:''}</p>${spell.source?.name?`<p>Quelle: ${escape(spell.source?.name)}${spell.page?` · Seite ${escape(spell.page)}`:''}.</p>`:''}${spell.targetDescription?`<p>Ziel laut Zauber: ${escape(spell.targetDescription)}.</p>`:''}${manual?'<p><strong>Keiner · nur würfeln.</strong> Gegenwurf und Wirkung manuell abwickeln; keine Zielautomation.</p>':''}<p>${targets.length?`Ziele: ${targets.map(t=>escape(t.name)).join(', ')}.`:'Ziel gemäß Beschreibung.'} Spezialisierung passend zum Ursprung wählen.</p>${spell.castingTime?`<p>Zauberdauer: ${escape(spell.castingTime)}. Jetzt nur würfeln, wenn die Zauberdauer abgeschlossen ist; Zeit und Konzentration selbst nachhalten.</p>`:''}`,validate:async()=>{
    for(const t of targets)if(!await actorFrom(t.uuid)){ui.notifications.warn('Ein Zauberziel ist nicht mehr verfügbar. Bitte neu vorbereiten.');return false;}
    return true;
  }}});
}

export async function respondSpell(message,targetUuid) {
  if(!visible(message))return;
  return guarded(`response:${message.id}:${targetUuid}`,async()=>{
    const spell=message.flags?.midgard6?.spell,target=spell?.targets.find(t=>t.uuid===targetUuid);
    if(!target||spell.mode==='normal')return;
    if(!sameRound(spell))return ui.notifications.warn('Der Zauber stammt aus einer anderen Kampfrunde. Gegenwurf bitte manuell klären.');
    const caster=await actorFrom(spell.actorUuid),key=targetKey(spell,targetUuid);
    if(receipt(caster,message.id,key)||receipt(caster,message.id,'cast')||isFumble(effectiveCheck(message)))return ui.notifications.warn('Der Zauber ist für dieses Ziel bereits abgeschlossen oder kritisch fehlgeschlagen.');
    let actor=await actorFrom(targetUuid);
    if(!actor?.isOwner)return ui.notifications.warn('Den Gegenwurf würfelt die SL oder der Besitzer des Ziels.');
    if(replies(message.id,targetUuid).length||actor.flags?.midgard6?.spellResponses?.[message.id]?.[key])return ui.notifications.warn('Für dieses Ziel liegt bereits ein Gegenwurf vor.');
    let skill=null,resistance=spell.resistance,label=SPELL_RESISTANCES[resistance],activePayment=false,turnUse={},mode='resistance',payment='none';
    if(spell.mode==='attack') {
      const input=await foundry.applications.api.DialogV2.input({window:{title:`Abwehr: ${spell.name}`},rejectClose:false,content:`<p>Nur Abwehrarten wählen, die die Zauberbeschreibung und die Situation erlauben. Konzentration beschränkt die Auswahl auf passive Abwehr. Weitere Einschränkungen selbst berücksichtigen.</p><label>Abwehrart<select name="mode">${defenseModes('ranged').filter(([id])=>!concentrating(actor)||id==='passive').map(([id,m])=>`<option value="${id}">${escape(m.label)}</option>`).join('')}</select></label><label>Aktive Abwehr<select name="payment"><option value="ap">2 AP bezahlen</option><option value="action">Auf die unverbrauchte Aktion verzichten</option></select></label><p>Passive Abwehr ist kostenlos. Schild und Ausweichen sind aktive Abwehr.</p>`,ok:{label:'Abwehr vorbereiten'}});
      if(!input)return;
      if(!defenseModes('ranged').some(([id])=>id===input.mode))return ui.notifications.warn('Bitte eine gültige Abwehrart wählen.');
      if(concentrating(actor)&&input.mode!=='passive')return ui.notifications.warn('Während der Konzentration ist nur passive Abwehr möglich.');
      mode=input.mode;payment=mode==='passive'?'none':input.payment;
      if(payment!=='none'&&!['ap','action'].includes(payment))return;
      if(mode==='shield'&&conditionState(actor).exhausted)return ui.notifications.warn('Erschöpfte Figuren können keinen Schild verwenden.');
      skill=DEFENSE_MODES[mode].skill;resistance=mode==='passive'?'reflex':null;label=DEFENSE_MODES[mode].label;
      activePayment=payment==='ap';if(payment==='action')turnUse=turnContext(actor,'defend',{targetUuid});
    }
    const response={spellId:message.id,targetUuid,mode,payment};
    return rollCheck(actor,{label:`${spell.name} · ${label}`,skill,resistance,value:actor.type==='npc'?actor.system.bonus:skill?actor.system.skills[skill]:actor.system.resistances[resistance],activePayment,context:{...turnUse,...audience(message),comparative:true,flags:{spellResponse:response},content:`${turnUse.content??''}<p>Gegenwurf gegen ${escape(spell.name)}. Die Zauberwirkung ergibt sich aus dem Vergleich.</p>`,validate:async()=>{
      const current=await actorFrom(targetUuid),source=await actorFrom(spell.actorUuid);
      if(!sameRound(spell)||!current?.isOwner||replies(message.id,targetUuid).length||current.flags?.midgard6?.spellResponses?.[message.id]?.[key]||receipt(source,message.id,key)||receipt(source,message.id,'cast')||isFumble(effectiveCheck(message))){ui.notifications.warn('Zauber oder Ziel wurde inzwischen geändert. Bitte den Gegenwurf neu öffnen.');return false;}
      if(spell.mode==='attack'&&concentrating(current)&&mode!=='passive'){ui.notifications.warn('Während der Konzentration ist nur passive Abwehr möglich.');return false;}
      if(mode==='shield'&&conditionState(current).exhausted){ui.notifications.warn('Erschöpfte Figuren können keinen Schild verwenden.');return false;}
      return true;
    },onMessage:async m=>{if(m?.id)await actor.update({[`flags.midgard6.spellResponses.${message.id}.${key}`]:m.id});}}});
  });
}

// Verknüpft den Zauber mit dem Gegenwurf des konkreten Ziels und wertet die gültigen SchiM-Ergebnisse aus.
export function linkedSpell(message,targetUuid='') {
  const spell=message.flags?.midgard6?.spell,check=effectiveCheck(message);
  if(!spell||!check)return null;
  const target=spell.targets.find(t=>t.uuid===targetUuid);
  if(targetUuid&&!target)return null;
  if(spell.mode!=='normal'&&!isFumble(check)&&!target)return null;
  const response=target&&spell.mode!=='normal'&&!isFumble(check)?replies(message.id,target.uuid)[0]:null;
  if(target&&spell.mode!=='normal'&&!isFumble(check)&&(!response||!visible(response)||!effectiveCheck(response)))return null;
  return {spell,check,target,response,result:resolveSpell(check,response?effectiveCheck(response):null)};
}

export async function finishSpell(message,targetUuid='') {
  if(!visible(message))return;
  return guarded(`finish:${message.id}`,async()=>{
    const linked=linkedSpell(message,targetUuid);if(!linked)return;
    const {spell,check,target,response,result}=linked;
    const actor=await actorFrom(spell.actorUuid);
    if(!actor?.isOwner)return ui.notifications.warn('Die Zauberwirkung bestätigt die SL oder der Besitzer der zaubernden Figur.');
    rememberFateActor(actor);assertFateReady(message);if(response)assertFateReady(response);
    // Critical failure is one failed cast, never a separate mishap for each target.
    const key=isFumble(check)||spell.mode==='normal'?'cast':targetKey(spell,targetUuid);
    let stored=receipt(actor,message.id,key);
    if(stored?.summaryId&&game.messages.get(stored.summaryId))return ui.notifications.warn('Diese Zauberwirkung wurde bereits bestätigt.');
    const stamp=()=>`${fateRevision(message)}:${response?fateRevision(response):0}`;
    const version=stamp();
    if(!stored) {
      let criticalChoice=actor.flags?.midgard6?.spellCriticalChoices?.[message.id]??'';
      if(result.outcome==='criticalSuccess'&&!criticalChoice) {
        const allowed=criticalChoices(spell.origin,check.face);
        const input=await foundry.applications.api.DialogV2.input({window:{title:'Kritischer Zaubererfolg'},rejectClose:false,content:`<label>Wirkung<select name="choice">${allowed.map(k=>`<option value="${k}">${escape(CRITICAL_CHOICES[k])}</option>`).join('')}</select></label>`,ok:{label:'Wirkung wählen'}});
        if(!input)return;if(!allowed.includes(input.choice))return;criticalChoice=input.choice;
      }
      if(!await foundry.applications.api.DialogV2.confirm({window:{title:`Zauberwirkung: ${spell.name}`},rejectClose:false,content:`${resultHTML(result.outcome,'Zauberwirkung')}${target?`<p>Ziel: ${escape(target.name)}</p>`:''}<p>${escape(spellEffectText(result.outcome))}</p>${result.outcome==='criticalSuccess'?`<p>Auswahl: ${escape(CRITICAL_CHOICES[criticalChoice]??'stärkere Wirkung')}.</p>`:''}<p>Ergebnis festschreiben? Danach können Zauberwurf und dieser Gegenwurf nicht mehr mit Schicksalsmünzen geändert werden. Sonderwirkungen gemäß Beschreibung selbst umsetzen.</p>`}))return;
      assertFateReady(message);if(response)assertFateReady(response);
      if(stamp()!==version||receipt(actor,message.id,key))return ui.notifications.warn('Das Ergebnis wurde inzwischen geändert oder bestätigt. Bitte erneut öffnen.');
      const priorChoice=actor.flags?.midgard6?.spellCriticalChoices?.[message.id];
      if(result.outcome==='criticalSuccess'&&priorChoice&&priorChoice!==criticalChoice)return ui.notifications.warn('Für diesen Zauber wurde inzwischen eine andere kritische Wirkung gewählt.');
      // Die kritische Wahl gilt pro Zaubervorgang. Nur die erste bestätigte Wahl kann AP erstatten,
      // auch wenn derselbe Zauber bei mehreren Zielen separat ausgewertet wird.
      const refund=result.outcome==='criticalSuccess'&&!priorChoice?Math.min(criticalRefund(criticalChoice,check.apCost),Math.max(0,actor.system.ap.max-actor.system.ap.value)):0;
      stored={responseId:response?.id??'',version,criticalChoice,refund,summaryId:'',time:Date.now()};
      const updates={[`flags.midgard6.spellResolutions.${message.id}.${key}`]:stored};
      if(result.outcome==='criticalSuccess'&&!priorChoice)updates[`flags.midgard6.spellCriticalChoices.${message.id}`]=criticalChoice;
      if(refund)updates['system.ap.value']=actor.system.ap.value+refund;
      await actor.update(updates,{m6ResourceAutomation:true});
    }
    // A lost chat publication can be retried without refunding AP twice.
    let summary=game.messages.find(m=>m.flags?.midgard6?.spellResolution?.spellId===message.id&&m.flags.midgard6.spellResolution.key===key);
    // Beschreibung ist HTML (HTMLField); ältere Klartext-Schnappschüsse werden zu Absätzen. Öffentlich: keine Geheimnisse.
    const descriptionHTML=!summary&&spell.description?`<div class="m6-spell-description">${await foundry.applications.ux.TextEditor.implementation.enrichHTML(textToHTML(spell.description),{secrets:false,rollData:actor.getRollData?.()??{},relativeTo:actor})}</div>`:'';
    if(!summary)summary=await ChatMessage.create({...audience(message).messageData,speaker:ChatMessage.getSpeaker({actor}),content:`<div class="m6-spell-result"><strong>${escape(spell.name)}</strong>${target?`<p>Ziel: ${escape(target.name)}</p>`:''}${resultHTML(result.outcome,'Zauberwirkung')}<p>${escape(spellEffectText(result.outcome))}</p>${result.outcome==='criticalSuccess'?`<p>${criticalStronger(stored.criticalChoice)?'Stärkere Wirkung gewählt; Einzelheiten mit der SL festlegen. ':''}${stored.refund?`${stored.refund} AP zurückerhalten (bis Maximum; einmal pro Zauber).`:''}</p>`:''}${spell.source?.name?`<p>Quelle: ${escape(spell.source?.name)}${spell.page?` · Seite ${escape(spell.page)}`:''}.</p>`:''}${spell.targetDescription?`<p>Ziel laut Zauber: ${escape(spell.targetDescription)}</p>`:''}${spell.duration?`<p>Wirkungsdauer: ${escape(spell.duration)}</p>`:''}${spell.execution?.name?`<p>Ausführung: ${escape(spell.execution.name)}</p>`:''}${descriptionHTML}<p>Zauberspezifische Effekte und Konzentration selbst nachhalten.</p></div>`,flags:{midgard6:{spellResolution:{spellId:message.id,key,targetUuid:target?.uuid??'',outcome:result.outcome,affects:result.affects}}}});
    if(!summary?.id)throw new Error('Zauberwirkung festgeschrieben, Chatmeldung fehlt. „Wirkung bestätigen“ erneut versuchen; keine weiteren Kosten oder Erstattungen.');
    await actor.update({[`flags.midgard6.spellResolutions.${message.id}.${key}.summaryId`]:summary.id});refresh();return summary;
  });
}

export async function prepareSpellDamage(summary) {
  if(!visible(summary))return;
  const resolution=summary.flags?.midgard6?.spellResolution;
  if(!resolution?.affects)return;
  return guarded(`damage:${resolution.spellId}:${resolution.key}`,async()=>{
    const message=game.messages.get(resolution.spellId);if(!visible(message))return;
    const spell=message.flags.midgard6.spell,actor=await actorFrom(spell.actorUuid);
    if(!actor?.isOwner)return ui.notifications.warn('Zauberschaden würfelt die SL oder der Besitzer der zaubernden Figur.');
    if(!receipt(actor,message.id,resolution.key))return;
    const existing=()=>game.messages.find(m=>m.flags?.midgard6?.damage?.spellResolutionId===summary.id);
    if(existing())return ui.notifications.warn('Für diese Zauberwirkung liegt bereits ein Schadenswurf vor.');
    const input=await foundry.applications.api.DialogV2.input({window:{title:`Zauberschaden: ${spell.name}`},rejectClose:false,content:`<p>Nur für Zauber, die Schaden verursachen. Formel und Schadensart gemäß Beschreibung und Wirkungsstärke festlegen. Bei geringem Erfolg wird leichter Schaden vorgeschlagen; andere Abschwächungen mit der SL vereinbaren. Kritische Verstärkung gegebenenfalls in die Formel aufnehmen.</p><label>Formel<input name="formula" type="text" value="${escape(spell.damage)}" placeholder="z. B. 1d6+2"></label><label>Schadensart<select name="kind"><option value="light" ${resolution.outcome==='partial'?'selected':''}>Leicht</option><option value="heavy" ${resolution.outcome!=='partial'?'selected':''}>Schwer</option></select></label>`,ok:{label:'Schaden würfeln'}});
    if(!input)return;
    if(!input.formula?.trim()||!Roll.validate(input.formula)||!['light','heavy'].includes(input.kind))return ui.notifications.warn('Bitte gültige Schadensformel und Schadensart wählen.');
    if(existing())return ui.notifications.warn('Der Schadenswurf liegt inzwischen vor.');
    const target=spell.targets.find(t=>t.uuid===resolution.targetUuid);
    return rollWeaponDamage(actor,{name:spell.name,uuid:spell.itemUuid,system:{damage:input.formula,propertyRefs:[]}},{...audience(message),targets:target?[target]:spell.targets,attackId:message.id,spellResolutionId:summary.id,allowedKinds:[input.kind],defaultKind:input.kind});
  });
}

export function renderSpellActions(message,html) {
  if(!visible(message)||html.querySelector('.m6-spell-actions'))return;
  const f=message.flags?.midgard6??{},doc=html.ownerDocument,panel=doc.createElement('div');panel.className='m6-spell-actions';
  const line=text=>{const p=doc.createElement('p');p.textContent=text;panel.append(p);};
  const button=(label,action)=>{const b=doc.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',async event=>{event.preventDefault();event.stopPropagation();b.disabled=true;try{await action();}finally{b.disabled=false;}});panel.append(b);};
  const renderTarget=(source,uuid)=>{const linked=linkedSpell(source,uuid);if(!linked){line('Gegenwurf steht aus.');return;}
    const result=doc.createElement('div');result.innerHTML=resultHTML(linked.result.outcome,'Zauberwirkung');panel.append(result);
    const key=isFumble(linked.check)||linked.spell.mode==='normal'?'cast':targetKey(linked.spell,uuid);
    const stored=receipt(fateActor(source),source.id,key);
    if(stored?.summaryId&&game.messages.get(stored.summaryId))line('Wirkung bestätigt. Weitere Schritte stehen auf der Wirkungskarte.');
    else button(stored?'Wirkungsmeldung erneut erstellen':'Wirkung bestätigen',()=>finishSpell(source,uuid));};
  if(f.spell) {
    if(f.spell.mode==='normal'||isFumble(effectiveCheck(message)))renderTarget(message,'');
    else for(const t of f.spell.targets){line(t.name);if(replies(message.id,t.uuid).length)renderTarget(message,t.uuid);else button(f.spell.mode==='influence'?`${t.name}: Resistenz würfeln`:`${t.name}: Abwehr würfeln`,()=>respondSpell(message,t.uuid));}
  } else if(f.spellResponse) {
    const source=game.messages.get(f.spellResponse.spellId);if(!visible(source))return;renderTarget(source,f.spellResponse.targetUuid);
  } else if(f.spellResolution) {
    if(f.spellResolution.affects){button('Wirkung nachhalten',()=>trackSpellEffect(message));const source=game.messages.get(f.spellResolution.spellId);if(source?.flags?.midgard6?.spell?.effects?.length)button('Zauberwirkung auf Ziel übernehmen',()=>applyGrantedEffects(message));button('Zauberschaden vorbereiten (falls zutreffend)',()=>prepareSpellDamage(message));}else return;
  } else return;
  (html.querySelector('.message-content')??html).append(panel);
}
