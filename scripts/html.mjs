export const escape = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/** Bereits HTML? (mindestens ein Element-Tag) */
export const looksLikeHTML = value => /<[a-z][a-z0-9-]*[\s>/]/i.test(String(value ?? ''));
/** Klartext aus älteren Versionen in HTML-Absätze umwandeln: Leerzeilen trennen Absätze, einfache Umbrüche werden <br>. */
export function textToHTML(value) {
  const text = String(value ?? '').replace(/\r\n?/g, '\n').trim();
  if (!text || looksLikeHTML(text)) return value ?? '';
  return text.split(/\n{2,}/).map(p => `<p>${escape(p).replace(/\n/g, '<br>')}</p>`).join('');
}

/** Zahlenfeld mit „−“ links und „+“ rechts (z. B. zusätzliche Vor-/Nachteile im Würfeldialog). */
export function stepperField(name, label, value = 0, min = 0) {
  const n = escape(name), l = escape(label);
  return `<div class="form-group"><label for="m6-step-${n}">${l}</label><div class="m6-stepper">`
    + `<button type="button" data-m6-step="-1" aria-label="${l} verringern" title="Verringern">−</button>`
    + `<input id="m6-step-${n}" type="number" name="${n}" value="${Number(value) || 0}" min="${min}" step="1">`
    + `<button type="button" data-m6-step="1" aria-label="${l} erhöhen" title="Erhöhen">+</button></div></div>`;
}

/** Klick auf „−“/„+“ eines Stepper-Felds: Wert ändern, Untergrenze beachten, change auslösen. */
export function onStepperClick(event) {
  const button = event.target?.closest?.('.m6-stepper [data-m6-step]');
  if (!button) return;
  event.preventDefault();
  const input = button.parentElement.querySelector('input[type="number"]');
  if (!input || input.disabled || input.readOnly) return;
  const min = input.min === '' ? -Infinity : Number(input.min);
  const max = input.max === '' ? Infinity : Number(input.max);
  const current = Number.parseInt(input.value, 10);
  input.value = String(Math.min(max, Math.max(min, (Number.isFinite(current) ? current : 0) + Number(button.dataset.m6Step))));
  input.dispatchEvent(new Event('input', {bubbles: true}));
  input.dispatchEvent(new Event('change', {bubbles: true}));
}
