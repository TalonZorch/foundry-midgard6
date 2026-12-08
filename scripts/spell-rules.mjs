import {compareChecks,isFumble} from './rules.mjs';
export const SPELL_MODES={normal:'Normaler Zauber · EW',influence:'Einflusszauber · Resistenz',attack:'Angriffszauber · Abwehr'};
export const SPELL_RESISTANCES={will:'Willenskraft',toughness:'Zähigkeit'};
/** GRW pp. 201–204. A failed spell never incurs the weapon miss AP loss. */
export function resolveSpell(check,response=null) {
  if(isFumble(check))return {outcome:'criticalFailure',affects:false};
  if(!response)return {outcome:check.outcome,affects:['partial','success','criticalSuccess'].includes(check.outcome)};
  const c=compareChecks(check,response);
  const outcome=c.winner===null?'tie':c.winner==='a'?c.outcome:'failure';
  return {outcome,affects:c.winner==='a'};
}
export function spellEffectText(outcome) {
  return ({criticalFailure:'Keine Wirkung. Zusätzlich 1W6 leichten Schaden erleiden oder die nächste Aktion verlieren; mit der SL abwickeln.',failure:'Keine Wirkung. Die bezahlten AP bleiben verbraucht.',tie:'Keine Wirkung (Patt). Die bezahlten AP bleiben verbraucht.',partial:'Schwächere Wirkung. Anpassung mit der SL festlegen, etwa leichter statt schwerer Schaden.',success:'Übliche Wirkung gemäß Zauberbeschreibung.',criticalSuccess:'Stärkere Wirkung oder die Hälfte der bezahlten AP zurückerhalten (abgerundet). Auswahl vor der Abwicklung festlegen.'})[outcome]??'';
}

// Kritischer Zaubererfolg (S. 202): stärkere Wirkung oder Hälfte der AP zurück.
// Spirituelle Kraft (S. 207, nur mit gewürfelter 20): stärkere Wirkung + halbe AP oder normale Wirkung + volle AP.
export const CRITICAL_CHOICES=Object.freeze({stronger:'Stärkere Wirkung mit der SL festlegen',refund:'Hälfte der bezahlten AP zurück (einmal pro Zauber)',
  spiritStronger:'Spirituelle Kraft: stärkere Wirkung und Hälfte der AP zurück',spiritFull:'Spirituelle Kraft: normale Wirkung und volle AP zurück'});
export function criticalChoices(origin,face){return origin==='Spirituell'&&face===20?['spiritStronger','spiritFull']:['stronger','refund'];}
export function criticalRefund(choice,apCost){const ap=Math.max(0,Math.trunc(Number(apCost)||0));return choice==='spiritFull'?ap:['refund','spiritStronger'].includes(choice)?Math.floor(ap/2):0;}
export const criticalStronger=choice=>['stronger','spiritStronger'].includes(choice);
