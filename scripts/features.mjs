// Besonderheiten von Nebenfiguren (GRW S. 268, 270): Titel + Text als eigener Gegenstandstyp.
import {escape} from './html.mjs';

/** Gegenstandstypen, die nur Nebenfiguren tragen dürfen. */
export const NPC_ONLY_ITEM_TYPES = Object.freeze(['feature']);
/** S. 267: Nebenfiguren haben keine Fertigkeiten (also keine Spezialisierungen), keine Gunst, keine Makel und keine Schicksalsmünzen (also keine Schicksalsgaben). */
export const CHARACTER_ONLY_ITEM_TYPES = Object.freeze(['specialization', 'boon', 'flaw', 'destiny']);

/** Darf ein Akteur dieses Typs einen Gegenstand dieses Typs besitzen? */
export function actorAcceptsItem(actorType, itemType) {
  if (NPC_ONLY_ITEM_TYPES.includes(itemType)) return actorType === 'npc';
  if (CHARACTER_ONLY_ITEM_TYPES.includes(itemType)) return actorType !== 'npc';
  return true;
}

/** Chatkarte einer Besonderheit. Name wird maskiert; die Beschreibung ist Foundry-HTML des Besitzers. */
export function featureChatContent(actorName, name, description) {
  return `<div class="m6-feature-card"><span class="m6-eyebrow">Besonderheit · ${escape(actorName)}</span><h3>${escape(name)}</h3>${description ? `<div class="m6-enriched">${description}</div>` : ''}</div>`;
}

/** Hook „preCreateItem“: Typen, die zur Figurenart nicht passen, nicht anlegen oder ablegen. */
export function blockNpcOnlyItems(item) {
  const actor = item.parent;
  if (!actor || actorAcceptsItem(actor.type, item.type)) return;
  ui.notifications?.warn(NPC_ONLY_ITEM_TYPES.includes(item.type)
    ? 'Besonderheiten gibt es nur für Nebenfiguren.'
    : 'Nebenfiguren haben keine Spezialisierungen, Gunst, Makel oder Schicksalsgaben (S. 267). Dafür gibt es Besonderheiten.');
  return false;
}

/** Besonderheit in den Chat stellen; beachtet den gewählten Würfelmodus (z. B. nur SL). */
export async function postFeature(actor, item) {
  const data = {speaker: ChatMessage.getSpeaker({actor}), content: featureChatContent(actor.name, item.name, item.system.description)};
  ChatMessage.applyRollMode(data, game.settings.get('core', 'rollMode'));
  return ChatMessage.create(data);
}
