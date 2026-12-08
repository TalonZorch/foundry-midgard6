import {normalizeSpellEffects,rememberEffectSource,effectSource,activeGranted,grantedEntries,spellIdentity,forgetEffectSource} from './granted-rules.mjs';
import {damageTargetChoices} from './damage.mjs';
import {escape} from './html.mjs';
const busy=new Set();
async function actorFrom(uuid){const doc=await fromUuid(uuid);return doc?.documentName==='Token'?doc.actor:doc?.documentName==='Actor'?doc:null;}
const visible=m=>m&&m.visible!==false&&m.isContentVisible;
export async function applyGrantedEffects(summary) {
  try{return await applyGrantedEffectsInternal(summary);}catch(error){console.error('M6 | Zauberwirkung anwenden',error);ui.notifications.warn(`Zauberwirkung konnte nicht angewendet werden: ${error.message}`);}
}
async function applyGrantedEffectsInternal(summary) {
  const r=summary.flags?.midgard6?.spellResolution;if(!r?.affects||!visible(summary))return;
  const sourceMessage=game.messages.get(r.spellId),spell=sourceMessage?.flags?.midgard6?.spell;
  if(!visible(sourceMessage)||!spell?.effects?.length)return;
  // Prepared secret effects require a separate disclosure design. Preserve the
  // existing private workflow without writing secret spell/target data to Actors.
  if(sourceMessage.blind||sourceMessage.whisper?.length)return ui.notifications.warn('Verdeckte Zauberwirkungen bitte vorerst manuell anwenden.');
  const caster=rememberEffectSource(await actorFrom(spell.actorUuid));
  if(!caster?.flags?.midgard6?.ongoingSpells?.[summary.id])return ui.notifications.warn('Zuerst die Wirkung nachhalten, dann auf das Ziel anwenden.');
  if(caster.flags.midgard6.ongoingSpells[summary.id].status!=='active')return ui.notifications.warn('Diese Zauberwirkung ist bereits beendet.');
  const originals=r.targetUuid?spell.targets.filter(t=>t.uuid===r.targetUuid):spell.targets;
  const {choices,proposed}=await damageTargetChoices({targets:originals});
  const allowed=originals.length?choices.filter(c=>originals.some(t=>t.uuid===c.uuid)):choices;
  if(!allowed.length)return ui.notifications.warn('Kein verfügbares Ziel. Zieltoken anvisieren oder eine eigene Figur wählen.');
  const input=await foundry.applications.api.DialogV2.input({window:{title:`Zauberwirkung anwenden: ${spell.name}`},rejectClose:false,content:`<label>Ziel<select name="target"><option value="">Bitte wählen</option>${allowed.map(c=>`<option value="${escape(c.uuid)}" ${c.uuid===proposed?'selected':''}>${escape(c.name)}</option>`).join('')}</select></label><p>Gleicher Zauber auf demselben Ziel: keine Verstärkung oder Verlängerung. Gleichartige Wirkungen verschiedener Zauber: nur der stärkste Wert. Zauberspezifische Begrenzungen selbst prüfen.</p>`,ok:{label:'Wirkung auf Ziel übernehmen'}});
  if(!input)return;
  const choice=allowed.find(c=>c.uuid===input.target);if(!choice)return ui.notifications.warn('Bitte ein gültiges Ziel wählen.');
  let target=await actorFrom(choice.uuid);if(!target?.isOwner)return ui.notifications.warn('Die Wirkung übernimmt die SL oder der Besitzer des Ziels.');
  const key=target.uuid;if(busy.has(key))return;busy.add(key);
  try {
    const ongoing=caster.flags.midgard6.ongoingSpells[summary.id];
    if(ongoing.status!=='active')return ui.notifications.warn('Die Wirkung wurde inzwischen beendet.');
    const identity=spellIdentity(spell),existing=grantedEntries(target).find(e=>e.status==='active'&&e.spellKey===identity&&(e.active||!e.verified));
    if(existing)return ui.notifications.warn('Derselbe Zauber wirkt bereits oder seine Quelle ist nicht verfügbar. Keine Verstärkung oder Verlängerung.');
    if(target.flags?.midgard6?.grantedSpells?.[summary.id])return ui.notifications.warn('Diese Wirkung wurde auf dieses Ziel bereits angewendet.');
    const changes=normalizeSpellEffects(ongoing.appliedEffects??spell.effects,{complete:true});
    if(!changes.some(c=>c.value>0))return ui.notifications.warn('Die konfigurierte Wirkung hat keinen positiven Zahlenwert.');
    const targets=ongoing.appliedTargetUuids??[];
    // Source bookkeeping is optional for the target owner. The linked source
    // remains authoritative; a GM also sweeps orphaned target records on updates.
    if(caster.isOwner&&!targets.includes(choice.uuid))await caster.update({[`flags.midgard6.ongoingSpells.${summary.id}.appliedTargetUuids`]:[...targets,choice.uuid],[`flags.midgard6.ongoingSpells.${summary.id}.targets`]:[...(ongoing.targets??[]).filter(t=>t.uuid!==choice.uuid),{uuid:choice.uuid,name:choice.name}]});
    target=await actorFrom(choice.uuid);if(!target?.isOwner||caster.flags.midgard6.ongoingSpells[summary.id].status!=='active')return ui.notifications.warn('Zielrechte oder Wirkungsstatus wurden inzwischen geändert.');
    if(target.flags?.midgard6?.grantedSpells?.[summary.id]||grantedEntries(target).some(e=>e.status==='active'&&e.spellKey===identity&&(e.active||!e.verified)))return ui.notifications.warn('Die Wirkung oder derselbe Zauber wurde inzwischen übernommen.');
    await target.update({[`flags.midgard6.grantedSpells.${summary.id}`]:{name:spell.name,spellKey:identity,sourceActorUuid:caster.uuid,ongoingId:summary.id,summaryId:summary.id,status:'active',changes,appliedAt:Date.now()}});
    ui.notifications.info(`${spell.name} wirkt jetzt auf ${choice.name}.`);return target;
  }finally{busy.delete(key);}
}
/** Remove only this source's grants. Persistent data can be swept by the GM;
 * derived values already stop applying as soon as the source is ended. */
export async function syncGrantedForSource(source,{deleted=false}={}) {
  if(deleted)forgetEffectSource(source.uuid);else rememberEffectSource(source);
  const actors=new Map();for(const a of game.actors?.filter?.(()=>true)??[])actors.set(a.uuid,a);
  for(const c of game.combat?.combatants??[])if(c.actor)actors.set(c.actor.uuid,c.actor);
  for(const e of Object.values(source.flags?.midgard6?.ongoingSpells??{}))for(const uuid of e.appliedTargetUuids??[]){try{const a=await actorFrom(uuid);if(a)actors.set(a.uuid,a);}catch{/* target removed */}}
  for(const actor of actors.values()) {
    const changes={};let relevant=false;
    for(const [id,e] of Object.entries(actor.flags?.midgard6?.grantedSpells??{})) {
      if(e.sourceActorUuid!==source.uuid||e.status!=='active')continue;relevant=true;
      if(deleted||source.flags?.midgard6?.ongoingSpells?.[e.ongoingId]?.status!=='active')changes[`flags.midgard6.grantedSpells.${id}.status`]='ended';
    }
    if(Object.keys(changes).length&&actor.isOwner)await actor.update(changes);
    if(relevant)refreshGrantedDisplays(actor);
  }
}
export function refreshGrantedDisplays(actor) {
  const apps=new Set(actor.apps instanceof Map?actor.apps.values():Object.values(actor.apps??{}));if(actor.sheet)apps.add(actor.sheet);
  for(const app of apps)if(app.rendered)app.render({force:true});ui.chat?.render({force:true});
}
export async function removeGrantedEffect(actor,id) {
  if(!actor.isOwner)return;
  const grant=actor.flags?.midgard6?.grantedSpells?.[id];if(grant?.status!=='active')return;
  if(!await foundry.applications.api.DialogV2.confirm({window:{title:'Zauberwirkung aufheben'},rejectClose:false,content:`<p>${escape(grant.name)} auf dieser Figur aufheben? Andere Wirkungen werden nicht verändert. Diese Wirkung kann aus derselben Chatkarte nicht erneut übernommen werden.</p>`}))return;
  await actor.update({[`flags.midgard6.grantedSpells.${id}.status`]:'ended'});refreshGrantedDisplays(actor);
}
