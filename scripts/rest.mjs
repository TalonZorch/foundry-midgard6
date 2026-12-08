import {clampResource} from './rules.mjs';
import {escape} from './html.mjs';

const restLabels = {
  night: '8 Stunden erholsamer Schlaf',
  interrupted: 'Unterbrochene Nachtruhe mit mindestens 4 Stunden Schlaf',
  day: '24 Stunden ganztägige Rast'
};

const readResources = ({system}) => ({
  lp: system.lp.value, lpMax: system.lp.max,
  ap: system.ap.value, apMax: system.ap.max,
  breath: system.breath.value, breathMax: system.breath.max
});

// GRW S. 199: Tagesrast heilt per W3 und füllt AP. Durchatmen wird
// bei Tagesrast nur aufgefüllt, wenn auch mindestens vier Stunden Schlaf bestätigt sind.
export function restRecovery(before, kind, sleptFourHours, dayHealing = 0) {
  const healing = kind === 'night' ? 1 : kind === 'day' ? dayHealing : 0;
  return {
    lp: clampResource(before.lp + healing, before.lpMax),
    ap: kind === 'interrupted'
      ? clampResource(before.ap + Math.floor(before.apMax / 2), before.apMax)
      : before.apMax,
    breath: kind === 'day' && !sleptFourHours ? before.breath : before.breathMax
  };
}

// Verbuchung einer bereits abgeschlossenen Rast. Spielzeit und Tagesgrenzen prüft die SL.
export async function takeRest(actor) {
  if (!actor.isOwner || actor.type !== 'character') return;
  const {DialogV2} = foundry.applications.api;
  const input = await DialogV2.input({
    window: {title: 'Abgeschlossene Rast verbuchen'},
    rejectClose: false,
    content: `<label>Art der Rast<select name="kind">
      ${Object.entries(restLabels).map(([kind, label]) => `<option value="${kind}">${label}</option>`).join('')}
      </select></label>
      <p>Erholsamer Schlaf: +1 LP, volle AP und Durchatmen auffüllen. Unterbrochene Nachtruhe: halbes AP-Maximum zurück und Durchatmen auffüllen. Ganztägige Rast: +1W3 LP und volle AP.</p>
      <label><input type="checkbox" name="sleptFourHours"> Bei ganztägiger Rast auch mindestens 4 Stunden geschlafen</label>
      <p>Vor dem Verbuchen mit der SL klären, wie viel Spielzeit vergangen ist und ob die Erholung heute bereits verbucht wurde (GRW S. 199).</p>`,
    ok: {label: 'Rast verbuchen'}
  });
  if (!input || !Object.hasOwn(restLabels, input.kind)) return;
  const before = readResources(actor);
  if (before.lp <= 0) return ui.notifications.warn('Die Figur muss vor der Rast stabilisiert werden.');
  const roll = input.kind === 'day' && before.lp < before.lpMax ? await new Roll('1d3').evaluate() : null;
  // Der Heilungswurf kann warten. Bei zwischenzeitlichen Änderungen keine veralteten Werte schreiben.
  if (Object.entries(readResources(actor)).some(([key, value]) => value !== before[key])) {
    return ui.notifications.warn('Die Ressourcen wurden inzwischen geändert. Bitte die Rast erneut öffnen.');
  }
  const after = restRecovery(before, input.kind, input.sleptFourHours === true, roll?.total ?? 0);
  const updates = {};
  for (const key of ['lp', 'ap', 'breath']) {
    if (before[key] !== after[key]) updates[`system.${key}.value`] = after[key];
  }
  // Rast hat einen eigenen Chatbeleg. Die Updateoption unterdrückt das Protokoll für manuelle LP/AP-Änderungen.
  if (Object.keys(updates).length) await actor.update(updates, {m6ResourceAutomation: true});
  const summary = `<strong>${escape(actor.name)} · ${restLabels[input.kind]}</strong>
    <p>LP ${before.lp} → ${after.lp} · AP ${before.ap} → ${after.ap} · Durchatmen ${before.breath} → ${after.breath}</p>`;
  try {
    const speaker = ChatMessage.getSpeaker({actor});
    if (roll) await roll.toMessage({speaker, flavor: summary});
    else await ChatMessage.create({speaker, content: summary});
  } catch (error) {
    console.error('M6 | Rastprotokoll', error);
    ui.notifications.warn('Rast verbucht, aber die Chatmeldung konnte nicht erstellt werden.');
  }
}
