import {OUTCOMES} from './rules.mjs';
import {escape} from './html.mjs';

/** Explicit text remains readable without color and in both Foundry themes. */
export function resultHTML(outcome,label='Ergebnis') {
  const critical=['criticalSuccess','criticalFailure'].includes(outcome);
  const tone=['success','partial','criticalSuccess'].includes(outcome)?'success':['failure','criticalFailure'].includes(outcome)?'failure':'neutral';
  const text=OUTCOMES[outcome]??outcome;
  return `<p class="m6-result m6-result--${tone}${critical?' m6-result--critical':''}"><strong>${escape(label)}: ${escape(critical?text.toLocaleUpperCase('de-DE'):text)}</strong></p>`;
}

export function combatResultHTML(result) {
  return `<div class="m6-combat-result">${resultHTML(result.attackOutcome,'Angriff')}${resultHTML(result.defenseOutcome,'Abwehr')}</div>`;
}
