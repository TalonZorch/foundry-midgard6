import {SPELL_ORIGINS} from './references.mjs';
import {integer} from './rules.mjs';
export const CATALOG_LABELS={source:'Quelle',execution:'Zauberausführung',target:'Zauberziel',range:'Reichweite',duration:'Wirkungsdauer-Einheit',casting:'Zauberdauer'};
export const DURATION_UNITS={manual:'Besondere / manuelle Dauer',instant:'Sofort',round:'Runden',turn:'Züge',minute:'Minuten',hour:'Stunden',day:'Tage',week:'Wochen',month:'Monate',year:'Jahre',night:'Nächte'};
const norm=s=>String(s??'').trim().toLocaleLowerCase('de');
export function availableOrigins(system) {
  if(system.originsConfigured)return (system.origins??[]).filter(o=>SPELL_ORIGINS.includes(o));
  const old=SPELL_ORIGINS.find(o=>norm(o)===norm(system.origin));
  return (system.origins??[]).length?system.origins.filter(o=>SPELL_ORIGINS.includes(o)):old?[old]:[];
}
export function spellOriginLabel(system){return availableOrigins(system).join(', ')||system.origin||'';}
export function textReferenceChoices(options,kind,current,text='') {
  const rows=options.filter(o=>o.kind===kind).map(o=>({...o,selected:current?.uuid?o.uuid===current.uuid:norm(o.name)===norm(text)}));
  if(current?.uuid&&!rows.some(o=>o.uuid===current.uuid))rows.push({...current,kind,selected:true,missing:true});
  else if(!current?.uuid&&text&&!rows.some(o=>o.selected))rows.push({uuid:'legacy',name:text,selected:true,legacy:true});
  return rows;
}
export function durationFields(system,options) {
  let value=system.durationValue??0,current=system.durationRef??{},text=String(system.duration??'').replace(/\s*\(Konzentration\)\s*/i,'').trim();
  const numeric=text.match(/^(\d+)\s+(.+)$/);
  if(!current.uuid){const unit=numeric?.[2]??text;const row=options.find(o=>o.kind==='duration'&&[o.name,o.plural].some(name=>name&&norm(name)===norm(unit)));if(row){current={...row};if(numeric)value=integer(numeric[1]);}}
  return {value,options:textReferenceChoices(options,'duration',current,current.uuid?'':text),concentration:!!system.requiresConcentration||/Konzentration/i.test(system.duration??'')};
}
export function formatDuration(value,ref) {
  if(!ref?.name)return '';
  if(!ref.unit||['manual','instant'].includes(ref.unit))return ref.name;
  const amount=Math.max(0,integer(value));return `${amount} ${amount===1?ref.name:ref.plural||ref.name}`;
}
