import {grantedRollEffects,grantedStamp} from './granted-rules.mjs';
import {concentrationStamp,ongoingSpells} from './ongoing-rules.mjs';
import {fateSnapshot,beginFateAction} from './fate-state.mjs';
import {turnContext} from './turns.mjs';
import {conditionEffects,conditionState} from './conditions.mjs';
import {diceFormula, evaluateCheck, specializationBonus, integer, NPC_TIERS, npcRollBonus, resourceRules} from './rules.mjs';
import {armorEffects,spellAPCost} from './armor.mjs';
import {SKILLS} from './config.mjs';
import {escape,stepperField} from './html.mjs';
export {escape} from './html.mjs';
import {rollWeaponDamage} from './damage.mjs';
import {rollModSources} from './effect-mods.mjs';
import {resultHTML} from './results.mjs';
export async function rollCheck(actor, {label, value, skill = null, resistance = null, spell = null, context = {}, activePayment = false}) {
  if (!actor.isOwner) return ui.notifications.warn('Du darfst diese Figur nicht würfeln.');
  const coinsAtStart=fateSnapshot(actor);
  const endsConcentration=!!(spell||context.flags?.attack||context.flags?.manualAttack||context.usesAction);
  let actionConcentration=[];
  const conditions=conditionEffects(actor,{skill,resistance});
  if(conditions.state.incapacitated)return ui.notifications.warn('Bei 0 LP ist die Figur handlungsunfähig. Eine Regelausnahme kann im Figurenbogen erlaubt werden.');
  const conditionStamp=JSON.stringify(conditions.state);
  const focusStamp=concentrationStamp(actor);
  const magic=grantedRollEffects(actor,{skill,resistance}),magicStamp=grantedStamp(actor);
  const magicNotice=magic.sources.length?`<p>Zauberwirkungen: ${magic.advantages} Vorteil(e), ${magic.disadvantages} Nachteil(e). Quellen: ${magic.sources.map(s=>escape(s.name)).join(', ')}. Gleichartige Wirkungen: nur der stärkste Wert.</p>`:'';
  const effects=skill?await armorEffects(actor):{bySkill:{},unresolved:[],fallback:[]};
  const armorSources=effects.bySkill[skill]??[];
  const automaticDisadvantages=armorSources.length?1:0;
  // S. 270: Wesen mit unendlich vielen AP bezahlen keine AP (Zauber, aktive Abwehr).
  const freeAP=resourceRules(actor.system).infiniteAP&&!!(spell||activePayment);
  const cost=freeAP?null:spell?spellAPCost(actor,spell):activePayment?{base:2,armor:0,total:2,sources:[],label:'Aktive Abwehr'}:null;
  if(cost && conditions.state.exhausted)return ui.notifications.warn('Erschöpft: Zauber und Aktionen mit AP-Kosten sind nicht möglich.');
  if(cost && (actor.system.ap.value===0 || actor.system.ap.value<cost.total))return ui.notifications.warn(`Nicht genügend AP: ${cost.base} Basis${cost.modifier?` ${cost.modifier>0?'+':''}${cost.modifier} Modifikator`:''} + ${cost.armor} Rüstung = ${cost.total} AP erforderlich.`);
  const armorNotice=automaticDisadvantages?`<p><strong>Rüstung: 1 Nachteil</strong> durch ${armorSources.map(escape).join(', ')}.</p><label><input type="checkbox" name="ignoreArmorPenalty"> Rüstungsnachteil für diesen Wurf aussetzen (Regelausnahme)</label>`:'<p>Kein Rüstungsnachteil für diesen Wurf.</p>';
  // Weitere automatische Nachteile aus dem aufrufenden Ablauf (z. B. Waffenmerkmal Schwer, S. 321).
  // Dazu Vor- und Nachteile aus Active Effects (system.rollMods, siehe effect-mods.mjs), je Quelle aussetzbar.
  const effectMods=rollModSources(actor,{skill,resistance,physical:conditions.physical});
  const waiveEffect=label=>`${label}: für diesen Wurf aussetzen (SL-Entscheid)`;
  const extraSources=[...(context.extraDisadvantages??[]).filter(e=>e?.label).map(e=>({count:1,...e})),...effectMods.disadvantage.map(e=>({label:e.label,count:e.count,waiveLabel:waiveEffect(e.label)}))];
  const effectAdvantages=effectMods.advantage.map(e=>({label:e.label,count:e.count,waiveLabel:waiveEffect(e.label)}));
  const extraNotice=extraSources.map((e,i)=>`<p><strong>${e.count} Nachteil${e.count===1?'':'e'}: ${escape(e.label)}</strong></p>${e.waiveLabel?`<label><input type="checkbox" name="waiveExtra${i}"> ${escape(e.waiveLabel)}</label>`:''}`).join('')
    +effectAdvantages.map((e,i)=>`<p><strong>${e.count} Vorteil${e.count===1?'':'e'}: ${escape(e.label)}</strong></p><label><input type="checkbox" name="waiveAdv${i}"> ${escape(e.waiveLabel)}</label>`).join('');
  const unresolvedNotice=effects.unresolved.length?`<p>Merkmalsquellen nicht verfügbar: ${effects.unresolved.map(escape).join('; ')}. Wirkungen bitte prüfen und nötige Nachteile zusätzlich eintragen.</p>`:'';
  const fallbackNotice=effects.fallback.length?`<p>Nicht lesbare Quellen: gespeicherte Zuordnung verwendet (${effects.fallback.map(escape).join('; ')}).</p>`:'';
  const costNotice=freeAP?'<p><strong>Unendliche AP (S. 270): keine AP-Kosten.</strong></p>':activePayment?'<p><strong>Aktive Abwehr: 2 AP.</strong> Die AP werden beim Abwehrwurf bezahlt.</p>':cost?`<p><strong>AP-Kosten: ${cost.base} Basis${cost.modifier?` ${cost.modifier>0?'+':''}${cost.modifier} Modifikator`:''} + ${cost.armor} Rüstung = ${cost.total} AP (mindestens 1).</strong> Beim Würfeln werden die AP abgezogen.${cost.sources.length?` Rüstung: ${cost.sources.map(s=>`${escape(s.name)} (+${s.ap} AP)`).join(', ')}.`:''}</p>`:'';
  const physicalNotice=conditions.state.wounded&&!resistance?`<label><input type="checkbox" name="physicalCheck" ${conditions.physical?'checked':''}> Körperliche Probe: Verwundung berücksichtigen</label><p>Die Vorauswahl ist ein Vorschlag für die Fertigkeit. Nach dem beschriebenen Einsatz entscheiden.</p>`:'';
  const conditionNotice=`<div class="m6-condition-notice"><p><strong>Zustandsnachteile${conditions.state.wounded&&!resistance?' (Vorauswahl)':''}: ${conditions.disadvantages}</strong>${conditions.sources.length?` · ${conditions.sources.map(escape).join(', ')}`:' · keine für diesen Wurf'}. ${conditions.state.wounded&&!resistance?'Die endgültige Zahl folgt der Auswahl „Körperliche Probe“.':''}</p>${physicalNotice}</div>`;
  const specs = skill && actor.type === 'character' ? actor.items.filter(i=>i.type === 'specialization' && i.system.skill === skill) : [];
  const input = await foundry.applications.api.DialogV2.input({
    classes:['m6-roll-dialog'],position:{width:560},window:{title:`EW: ${label}`,resizable:true}, rejectClose:false,
    content:`<div class="m6-roll-form">${context.content??''}<p>Basiswert: <strong>+${integer(value)}</strong></p>
      ${actor.type==='npc'?`<div class="form-group"><label>Kompetenzbereich (S. 271)</label><select name="npcTier">${Object.entries(NPC_TIERS).map(([k,l])=>`<option value="${k}" ${k===context.npcTier?'selected':''}>${escape(l)}</option>`).join('')}</select></div>`:''}
      <div class="form-group"><label>Spezialisierung</label><select name="specialization"><option value="">Keine</option>${specs.map(i=>`<option value="${escape(i.id)}" ${i.id===context.specializationId?'selected':''}>${escape(i.name)} (+${specializationBonus(i.system.level)})</option>`).join('')}</select></div>
      ${stepperField('advantages','Zusätzliche Vorteile')}
      ${stepperField('disadvantages','Zusätzliche Nachteile')}
      ${context.allowFreeAction?'<label><input type="checkbox" name="freeAction"> Freie Aktion / Regelausnahme: keine reguläre Aktion verbrauchen</label>':''}${armorNotice}${extraNotice}${conditionNotice}${magicNotice}${costNotice}${unresolvedNotice}${fallbackNotice}<p>Weitere Umstände als zusätzliche Vor- oder Nachteile eintragen. Automatische Rüstungs- und Zustandsnachteile nicht nochmals eintragen.</p></div>`,
    ok:{label:spell?(cost?`Zaubern · ${cost.total} AP`:'Zaubern'):activePayment?(cost?'Abwehren · 2 AP':'Abwehren'):'Würfeln'}
  });
  if (!input) return;
  // Nach der Benutzereingabe prüfen, ob die Grundlagen des offenen Dialogs noch gelten.
  if(context.validate && !await context.validate())return;
  if(grantedStamp(actor)!==magicStamp)return ui.notifications.warn('Zauberwirkungen wurden inzwischen geändert. Bitte den Würfeldialog neu öffnen.');
  if(resistance==='reflex'&&concentrationStamp(actor)!==focusStamp)return ui.notifications.warn('Konzentration wurde inzwischen geändert. Bitte den Würfeldialog neu öffnen.');
  if(JSON.stringify(conditionState(actor))!==conditionStamp)return ui.notifications.warn('Zustände wurden inzwischen geändert. Bitte den Würfeldialog neu öffnen.');
  if(endsConcentration)actionConcentration=ongoingSpells(actor).filter(e=>e.concentrating).map(e=>e.id);
  const appliedConditions=conditionEffects(actor,{skill,resistance,physical:conditions.state.wounded&&!resistance?(input.physicalCheck===undefined?conditions.physical:input.physicalCheck===true):conditions.physical});
  const spec = specs.find(i=>i.id === input.specialization);
  const npcTier=actor.type==='npc'&&Object.hasOwn(NPC_TIERS,input.npcTier)?input.npcTier:'full';
  const npcBonus=actor.type==='npc'?npcRollBonus(value,npcTier):{value:integer(value),extraDie:''};
  let bonus = npcBonus.value + specializationBonus(spec?.system.level ?? 0);
  const armorDisadvantages=input.ignoreArmorPenalty===true?0:automaticDisadvantages;
  const manualDisadvantages=Math.max(0,integer(input.disadvantages));
    const keptExtra=extraSources.filter((e,i)=>input[`waiveExtra${i}`]!==true),appliedExtra=keptExtra.map(e=>e.label);
  const keptAdv=effectAdvantages.filter((e,i)=>input[`waiveAdv${i}`]!==true),appliedAdv=keptAdv.map(e=>e.label);
  const disadvantages=manualDisadvantages+armorDisadvantages+keptExtra.reduce((n,e)=>n+e.count,0)+appliedConditions.disadvantages+magic.disadvantages;
  const advantages=Math.max(0,integer(input.advantages))+magic.advantages+keptAdv.reduce((n,e)=>n+e.count,0);
  const formula = npcBonus.extraDie?`${diceFormula(advantages,disadvantages)} + ${npcBonus.extraDie}`:`${diceFormula(advantages,disadvantages)} + ${bonus}`;
  let apBefore;
  if(cost) {
    if(spell && spellAPCost(actor,spell).total!==cost.total)return ui.notifications.warn('Rüstung oder Zauberkosten wurden inzwischen geändert. Bitte den Zauberdialog neu öffnen.');
    apBefore=actor.system.ap.value;
    if(apBefore===0 || apBefore<cost.total)return ui.notifications.warn('AP reichen inzwischen nicht mehr aus. Kein Zauberwurf ausgeführt.');
  }
  // Aktion und AP werden nach Bestätigung reserviert. Ein Fehler im folgenden Würfelablauf
  // gibt die Aktion frei und stellt die AP wieder her, sofern sie noch den belasteten Wert haben.
  let roll,result,reservation,fate=null,apPaid=false;
  try {
    if(!(context.allowFreeAction&&input.freeAction===true))reservation=await context.acquire?.();
    if(cost){await actor.update({'system.ap.value':apBefore-cost.total},{m6ResourceAutomation:true,m6ActionEndsConcentration:actionConcentration.length>0});apPaid=true;}
    roll=await new Roll(formula).evaluate();
    const active=roll.dice[0]?.results.find(r=>r.active && !r.discarded);
    if(!active)throw new Error('Kein aktiver W20 gefunden.');
    if(npcBonus.extraDie)bonus=integer(roll.dice[1]?.total);
    result=evaluateCheck(active.result,bonus,actor.type==='character'?actor.system.conditions?.fumbleMax??1:1);
    fate=await beginFateAction(actor,coinsAtStart);
  }
  catch(error) {
    try{if(apPaid && actor.system.ap.value===apBefore-cost.total)await actor.update({'system.ap.value':apBefore},{m6ResourceAutomation:true});}
    finally{if(reservation)await context.rollback?.(reservation);}
    throw error;
  }
  // Erst nach ausgeführtem Wurf endet die bisherige Konzentration, unabhängig vom Ergebnis.
  if(actionConcentration.length)await (await import('./ongoing.mjs')).endConcentrationForAction(actor,actionConcentration);
  const specText = spec ? ` · ${escape(spec.name)}` : '';
  const corrupt=(context.flags?.spell??context.flags?.manualSpell)?.origin==='Verdorben';
  const coinNotice = result.outcome === 'criticalFailure' && actor.type === 'character' ? (corrupt?'<p>Fluch der Verderbnis (S. 207): 1 Schicksalsmünze verlieren statt zu erhalten – über die Chataktion verbuchen.</p>':'<p>Schicksalsmünze erhalten: über die Chataktion einmalig gutschreiben.</p>') : '';
  const outcomeText=(context.flags?.attack||context.flags?.defense||context.comparative)?`W20 ${result.face} + ${result.bonus} = ${result.total} · Auswertung im Vergleich mit dem Gegenwurf.`:null;
  const armorChat=automaticDisadvantages?`<p>Rüstung: ${armorDisadvantages?`1 Nachteil (${armorSources.map(escape).join(', ')})`:'für diesen Wurf ausgesetzt'}.</p>`:'';
  const extraChat=(extraSources.length?`<p>${appliedExtra.length?`Weitere Nachteile: ${appliedExtra.map(escape).join(', ')}.`:'Weitere automatische Nachteile für diesen Wurf ausgesetzt.'}</p>`:'')+(effectAdvantages.length?`<p>${appliedAdv.length?`Vorteile aus Effekten: ${appliedAdv.map(escape).join(', ')}.`:'Vorteile aus Effekten für diesen Wurf ausgesetzt.'}</p>`:'');
  const conditionChat=appliedConditions.sources.length?`<p>Zustände: ${appliedConditions.disadvantages} ${appliedConditions.disadvantages===1?'Nachteil':'Nachteile'} (${appliedConditions.sources.map(escape).join(', ')}).</p>`:'';
  const costChat=freeAP?'<p>Keine AP-Kosten (unendliche AP, S. 270).</p>':activePayment?'<p>Bezahlt: 2 AP für aktive Abwehr.</p>':cost?`<p>Bezahlt: ${cost.base} Basis${cost.modifier?` ${cost.modifier>0?'+':''}${cost.modifier} Modifikator`:''} + ${cost.armor} Rüstung = ${cost.total} AP (mindestens 1).</p>`:'';
  const message=await roll.toMessage({...context.messageData,speaker:ChatMessage.getSpeaker({actor}), flavor:`<div class="m6-roll"><strong>EW: ${escape(label)}${specText}</strong>${outcomeText?`<p>${outcomeText}</p>`:resultHTML(result.outcome)}${armorChat}${extraChat}${conditionChat}${magicNotice}${costChat}${coinNotice}${context.afterContent??''}</div>`, flags:{midgard6:{...(context.flags??{}),check:{...result,fate, actorUuid:actor.uuid, skill,resistance,conditionDisadvantages:appliedConditions.disadvantages,conditionSources:appliedConditions.sources,physicalCheck:appliedConditions.physical,conditionState:conditions.state,advantages,disadvantages,armorDisadvantages,armorSources,extraDisadvantages:appliedExtra,effectAdvantages:appliedAdv,npcTier:actor.type==='npc'?npcTier:null,magicAdvantages:magic.advantages,magicDisadvantages:magic.disadvantages,magicSources:magic.sources,apCost:cost?.total??0}}}}, {rollMode:context.rollMode??game.settings.get('core','rollMode')});
  const output={...result,messageId:message?.id??null};
  if(context.onMessage)await context.onMessage(message,output);
  return output;
}
export async function rollItem(actor,item,kind) {
  if (!actor.isOwner) return;
  if (kind === 'damage') return rollWeaponDamage(actor,item);
  if (item.type === 'spell') return (await import('./spells.mjs')).startSpell(actor,item);
  const skill = item.system.skill;
  return rollCheck(actor,{label:`${item.name} · ${SKILLS[skill]}`,skill,value:actor.type === 'npc' ? actor.system.bonus : actor.system.skills[skill]});
}
