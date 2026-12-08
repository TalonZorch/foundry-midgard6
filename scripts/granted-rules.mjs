import {integer} from './rules.mjs';
import {SKILLS,RESISTANCES} from './config.mjs';
const sources=new Map(),deletedSources=new Set();
export const EFFECT_KINDS={protection:'Rüstungsschutz (höherer Wert)',advantage:'Vorteil',disadvantage:'Nachteil'};
export const EFFECT_TARGETS=Object.fromEntries([...Object.entries(SKILLS).map(([key,label])=>[`skill:${key}`,label]),...Object.entries(RESISTANCES).map(([key,label])=>[`resistance:${key}`,`Resistenz · ${label}`])]);
export function normalizeSpellEffects(rows=[],{complete=false}={}) {
  return Object.values(rows).map(row=>{
    if(!Object.hasOwn(EFFECT_KINDS,row.kind))throw new Error('Unbekannte Zauberwirkung.');
    if(row.kind!=='protection'&&(complete||row.target)&&!Object.hasOwn(EFFECT_TARGETS,row.target))throw new Error('Bitte eine Fertigkeit oder Resistenz für die Zauberwirkung wählen.');
    if(!Number.isSafeInteger(Number(row.value))||Number(row.value)<0)throw new Error('Wirkungsstärke muss eine ganze Zahl ab 0 sein.');
    return {kind:row.kind,target:row.target??'',value:integer(row.value)};
  });
}
export function rememberEffectSource(actor){if(actor?.uuid){sources.set(actor.uuid,actor);deletedSources.delete(actor.uuid);}return actor;}
export function forgetEffectSource(uuid){sources.delete(uuid);deletedSources.add(uuid);}
export function effectSource(uuid) {
  if(deletedSources.has(uuid))return null;
  try{const doc=globalThis.foundry?.utils?.fromUuidSync?.(uuid,{strict:false})??globalThis.fromUuidSync?.(uuid,{strict:false});if(doc)return doc.documentName==='Token'?doc.actor:doc;}catch{/* Source can be unavailable. */}
  return sources.get(uuid)??null;
}
// Ein Eintrag am Ziel verweist auf die Laufzeit beim Zaubernden. Er zählt nur, solange
// beide Einträge aktiv sind. So fällt der Bonus auch vor dem Aufräumen der Ziel-Flags weg.
export function grantedEntries(actor) {
  return Object.entries(actor?.flags?.midgard6?.grantedSpells??{}).map(([id,e])=>{
    const source=effectSource(e.sourceActorUuid),ongoing=source?.flags?.midgard6?.ongoingSpells?.[e.ongoingId];
    return {id,...e,verified:!!source,active:e.status==='active'&&ongoing?.status==='active',remainingRounds:ongoing?.remainingRounds??null};
  });
}
export const activeGranted=actor=>grantedEntries(actor).filter(e=>e.active);
export const grantedStamp=actor=>JSON.stringify(activeGranted(actor).map(e=>({id:e.id,changes:e.changes})));
export function magicalProtection(actor) {
  const effects=activeGranted(actor).flatMap(e=>(e.changes??[]).filter(c=>c.kind==='protection').map(c=>({name:e.name,value:Math.max(0,integer(c.value))})));
  return {value:Math.max(0,...effects.map(e=>e.value)),sources:effects};
}
/** GRW p.204: equal effects of distinct spells use their strongest instance.
 * Opposite effects still cancel through the ordinary advantage/disadvantage net. */
export function grantedRollEffects(actor,{skill=null,resistance=null}={}) {
  const target=resistance?`resistance:${resistance}`:skill?`skill:${skill}`:'';
  const rows=activeGranted(actor).flatMap(e=>(e.changes??[]).filter(c=>c.target===target&&['advantage','disadvantage'].includes(c.kind)).map(c=>({...c,name:e.name})));
  return {advantages:Math.max(0,...rows.filter(c=>c.kind==='advantage').map(c=>integer(c.value))),disadvantages:Math.max(0,...rows.filter(c=>c.kind==='disadvantage').map(c=>integer(c.value))),sources:rows};
}
export function spellIdentity(spell){return String(spell.effectKey||spell.name||'').trim().toLocaleLowerCase('de').replace(/\s+/g,' ');}
export function grantedContext(actor) {
  return {grantedSpells:grantedEntries(actor).filter(e=>e.status==='active').map(e=>({...e,missingSource:!e.verified,effectLabel:(e.changes??[]).map(c=>`${EFFECT_KINDS[c.kind]??c.kind}${c.target?` · ${EFFECT_TARGETS[c.target]??c.target}`:''}: ${c.value}`).join('; ')}))};
}
