// Abläufe zum Regelmodul „Schwere Verletzungen“ (S. 195/197): Weltoption, Bogenkontext,
// Heilkunst-Wurf mit nachträglicher Auswertung (Schicksalsmünzen zählen), Tag ohne Behandlung,
// magische Heilung, Ende der einschränkenden Sturzverletzung beim ersten LP-Gewinn.
import {effectiveCheck,assertFateReady} from './fate-state.mjs';
import {rollCheck} from './rolls.mjs';
import {escape} from './html.mjs';
import {integer} from './rules.mjs';
import {INJURY_SETTING,INJURY_SUCCESS,HEALING_FORMULA,INJURY_STATUS,FALL_STATUS,INJURY_ICON,FALL_ICON,injuriesEnabled,injuryDay,injuryItems,injuryEffectLabel,injuryChanges} from './injury-rules.mjs';
const {DialogV2}=foundry.applications.api;

export function registerInjurySetting() {
  game.settings.register('midgard6', INJURY_SETTING, {
    name:'Regelmodul: Schwere Verletzungen (S. 195)',
    hint:'Schwere Verletzungen als temporäre Makel mit automatischen Nachteilen und Heilungsverlauf, dazu die einschränkende Verletzung aus Stürzen (S. 197). Ausgeschaltet bleiben vorhandene Einträge gespeichert, wirken aber nicht.',
    scope:'world', config:true, type:Boolean, default:false,
    onChange:() => {
      updateStatusVisibility();
      // Unterdrückung der Verletzungseffekte neu auswerten (ohne Neuladen).
      for (const actor of game.actors) if (actor.type === 'character') actor.reset();
      for (const app of foundry.applications.instances.values()) if (app.rendered && (app.options?.classes?.includes('m6-sheet') || app.document?.documentName === 'Actor')) app.render();
      canvas?.tokens?.placeables?.forEach(t => t.renderFlags?.set({refreshEffects:true}));
    }
  });
}

/** Status-Effekte: Sturzverletzung (am Token-HUD umschaltbar) und Markierung „schwer verletzt“ (nur über Makel). */
export function registerInjuryStatuses() {
  CONFIG.statusEffects.push(
    {id:FALL_STATUS, name:'Einschränkende Verletzung (Sturz)', img:FALL_ICON, hud:false, flags:{midgard6:{injury:true}},
      description:'Nachteil auf alle körperlichen Fertigkeiten, bis mindestens 1 LP geheilt wurde (GRW S. 197).',
      system:{changes:[{key:'system.rollMods.disadvantage.physical', type:'add', value:1, phase:'initial'}]}},
    {id:INJURY_STATUS, name:'Schwer verletzt', img:INJURY_ICON, hud:false, flags:{midgard6:{injury:true}}});
}
export function updateStatusVisibility() {
  const fall = CONFIG.statusEffects[FALL_STATUS];
  if (fall) fall.hud = injuriesEnabled() ? {actorTypes:['character']} : false;
}

/** Verletzungseffekte gelten nur bei eingeschaltetem Regelmodul. */
export function createEffectClass(Base) {
  return class M6ActiveEffect extends Base {
    get isSuppressed() {
      if (this.flags?.midgard6?.injury && !injuriesEnabled()) return true;
      return super.isSuppressed;
    }
  };
}

/** Den übertragenen Effekt eines Verletzungs-Makels an Name und Einschränkungen anpassen. */
export async function syncInjuryEffect(item) {
  if (item?.type !== 'flaw' || !item.isOwner) return;
  const existing = item.effects.filter(e => e.flags?.midgard6?.injury);
  if (!item.system.injury) {
    if (existing.length) await item.deleteEmbeddedDocuments('ActiveEffect', existing.map(e => e.id));
    return;
  }
  const data = {name:item.name, img:INJURY_ICON, transfer:true, statuses:[INJURY_STATUS], disabled:false,
    flags:{midgard6:{injury:true}}, description:'Schwere Verletzung (GRW S. 195). Einschränkungen im Makel bearbeiten.',
    system:{changes:injuryChanges(item.system.injuryEffects)}};
  const [first, ...rest] = existing;
  if (rest.length) await item.deleteEmbeddedDocuments('ActiveEffect', rest.map(e => e.id));
  if (!first) return item.createEmbeddedDocuments('ActiveEffect', [data]);
  const same = first.name === data.name && JSON.stringify(first.system.changes.map(c => [c.key, c.type, c.value])) === JSON.stringify(data.system.changes.map(c => [c.key, c.type, c.value]));
  if (!same) await first.update({name:data.name, 'system.changes':data.system.changes});
}

export async function toggleFallInjury(actor, active) {
  if (!injuriesEnabled() || actor?.type !== 'character') return;
  return actor.toggleStatusEffect(FALL_STATUS, {active});
}

/** Kontext für Spielfigurenbogen. */
export function injuryContext(actor) {
  const enabled = injuriesEnabled() && actor.type === 'character';
  if (!enabled) return {injuriesEnabled:false, injuries:[], injuryCount:0};
  const injuries = injuryItems(actor).sort((a, b) => a.name.localeCompare(b.name, 'de')).map(i => {
    const days = integer(i.system.healDays), remaining = integer(i.system.healRemaining);
    return {id:i.id, name:i.name, note:i.system.injuryNote ?? '',
      effects:(i.system.injuryEffects ?? []).map(injuryEffectLabel), days, remaining, started:days > 0,
      done:days > 0 ? Array.from({length:days}, (_, n) => ({healed:n < days - remaining})) : [],
      pending:!!(i.system.healPendingId && game.messages.get(i.system.healPendingId))};
  });
  const fallInjury = actor.effects.some(e => e.statuses?.has?.(FALL_STATUS));
  return {injuriesEnabled:true, injuries, fallInjury, injuryCount:injuries.length + (fallInjury ? 1 : 0)};
}

async function chat(actor, title, text) {
  return ChatMessage.create({speaker:ChatMessage.getSpeaker({actor}), content:`<div class="m6-injury-card"><strong>${escape(title)}</strong><p>${text}</p></div>`});
}

export async function createInjury(actor) {
  const [item] = await actor.createEmbeddedDocuments('Item', [{name:'Neue schwere Verletzung', type:'flaw', system:{injury:true}}]);
  return item?.sheet.render({force:true});
}

/** Neuer Behandlungstag: Heilkunst-Wurf einer eigenen Figur (Zusammenarbeit möglich). */
export async function startHealing(actor, item) {
  if (!injuriesEnabled() || !item?.system?.injury) return;
  if (item.system.healPendingId && game.messages.get(item.system.healPendingId)) return ui.notifications.warn('Der letzte Heilkunst-Wurf ist noch nicht ausgewertet.');
  const healers = game.actors.filter(a => a.isOwner && a.type === 'character');
  const input = await DialogV2.input({window:{title:`Behandlung: ${item.name}`}, rejectClose:false,
    content:`<p>Täglich ein EW: Heilkunst (Verletzungen) mit sachkundiger Behandlung (S. 195). Spezialisierung im Würfeldialog wählen.</p><div class="form-group"><label>Behandelnde Figur</label><select name="healer">${healers.map(h => `<option value="${h.id}" ${h.id === actor.id ? 'selected' : ''}>${escape(h.name)}</option>`).join('')}</select></div>`,
    ok:{label:'Heilkunst würfeln'}});
  if (!input) return;
  const healer = game.actors.get(input.healer);
  if (!healer?.isOwner) return;
  return rollCheck(healer, {label:`Heilkunst (Verletzungen) · ${item.name}`, skill:'healing', value:healer.system.skills.healing, context:{
    flags:{injuryHeal:{actorUuid:actor.uuid, itemId:item.id}},
    afterContent:'<p>Auswertung im Bogen des Verletzten unter „Verletzungen & Heilung“ – vorher ggf. Schicksalsmünze einsetzen.</p>',
    onMessage:async message => {if (message?.id) await item.update({'system.healPendingId':message.id});}}});
}

/** Ausgewerteter Wurf: Dauer ggf. auswürfeln, Restdauer anpassen, bei 0 verheilt. */
export async function finishHealing(actor, item) {
  const message = game.messages.get(item?.system?.healPendingId ?? '');
  if (!message) {await item?.update({'system.healPendingId':''}); return ui.notifications.warn('Der Heilkunst-Wurf ist nicht mehr im Chat vorhanden.');}
  assertFateReady(message);
  const check = effectiveCheck(message);
  let roll = null;
  if (INJURY_SUCCESS.includes(check.outcome) && integer(item.system.healDays) === 0) roll = await new Roll(HEALING_FORMULA).evaluate();
  const next = injuryDay({days:item.system.healDays, remaining:item.system.healRemaining}, check.outcome, roll?.total ?? null);
  const success = INJURY_SUCCESS.includes(check.outcome);
  const text = `${success ? 'Behandlung gelungen.' : 'Behandlung misslungen – die Genesung verlängert sich um 1 Tag.'}${next.rolled ? ` Genesungsdauer 2W6+4 = ${next.days} Tage.` : ''} ${next.healed ? 'Die Verletzung ist verheilt.' : next.days ? `Noch ${next.remaining} von ${next.days} Tagen.` : 'Die Genesungsdauer wird erst nach dem ersten gelungenen Wurf bestimmt.'}`;
  if (roll) await roll.toMessage({speaker:ChatMessage.getSpeaker({actor}), flavor:`<div class="m6-injury-card"><strong>Genesungsdauer: ${escape(item.name)}</strong><p>2W6+4 Tage (S. 195)</p></div>`});
  if (next.healed) {await item.delete(); return chat(actor, `Verheilt: ${item.name}`, 'Die schwere Verletzung ist ausgeheilt und wurde entfernt.');}
  await item.update({'system.healDays':next.days, 'system.healRemaining':next.remaining, 'system.healPendingId':''});
  return chat(actor, `Behandlung: ${item.name}`, escape(text));
}

export async function missedDay(actor, item) {
  if (!await DialogV2.confirm({window:{title:'Tag ohne Behandlung'}, content:`<p>${escape(item.name)}: Tag ohne (gelungene) Behandlung verbuchen? Die Genesung verlängert sich um 1 Tag (S. 195).</p>`, rejectClose:false})) return;
  const next = injuryDay({days:item.system.healDays, remaining:item.system.healRemaining}, 'failure');
  await item.update({'system.healDays':next.days, 'system.healRemaining':next.remaining});
  return chat(actor, `Ohne Behandlung: ${item.name}`, next.days ? `Genesung um 1 Tag verlängert – noch ${next.remaining} von ${next.days} Tagen.` : 'Genesungsdauer noch nicht bestimmt; es ändert sich nichts.');
}

export async function magicHealing(actor, item) {
  if (!await DialogV2.confirm({window:{title:'Magisch geheilt'}, content:`<p>${escape(item.name)} durch Zauber, Zauberwerk oder andere magische Mittel sofort heilen und entfernen (S. 195)?</p>`, rejectClose:false})) return;
  await item.delete();
  return chat(actor, `Magisch geheilt: ${item.name}`, 'Die schwere Verletzung wurde sofort geheilt und entfernt.');
}

/** S. 197: Die einschränkende Verletzung endet, sobald mindestens 1 LP geheilt wurde. */
export function rememberLP(actor, changed, options) {
  if (actor.type === 'character' && foundry.utils.getProperty(changed, 'system.lp.value') !== undefined) options.m6PreviousLP = integer(actor.system.lp.value);
}
export async function endFallInjuryOnHealing(actor, changed, options, userId) {
  if (userId !== game.user.id || options.m6PreviousLP === undefined || !injuriesEnabled()) return;
  if (integer(actor.system.lp.value) <= options.m6PreviousLP) return;
  if (!actor.effects.some(e => e.statuses?.has?.(FALL_STATUS))) return;
  await actor.toggleStatusEffect(FALL_STATUS, {active:false});
  return chat(actor, 'Einschränkende Verletzung geheilt', 'Mindestens 1 LP zurückgewonnen – der Nachteil auf körperliche Fertigkeiten endet (S. 197).');
}
