import {integer} from './rules.mjs';
import {armorProtection} from './armor.mjs';
export function effectiveProtection(protection,penetration) {
  return Math.max(0,Math.max(0,integer(protection))-Math.max(0,integer(penetration)));
}
export function targetProtection(actor) {
  return armorProtection(actor).total;
}
/** Alle automatischen Waffenwirkungen (GRW S. 320–321) aus den verknüpften Merkmalsdefinitionen.
 *  Durchdringend: stärkster Wert. Schaden +X: Summe. Schwer: Nachteil auf Angriff/Abwehr. Nie aus Namen abgeleitet. */
export async function weaponEffects(weapon) {
  const refs=weapon.system.propertyRefs??[];
  const resolved=await Promise.allSettled(refs.map(ref=>fromUuid(ref.uuid)));
  const out={penetration:{value:0,sources:[]},damage:{value:0,sources:[]},heavy:{sources:[]},unresolved:[],fallback:[]};
  for(let i=0;i<refs.length;i++) {
    const ref=refs[i],doc=resolved[i].status==='fulfilled'?resolved[i].value:null;
    let effect='';
    if(doc && doc.testUserPermission(game.user,'OBSERVER')) {
      if(doc.type==='property' && ['weapon','both'].includes(doc.system.propertyTarget))effect=doc.system.weaponEffect;
    } else if(ref.weaponEffect) {effect=ref.weaponEffect;out.fallback.push(ref.name);}
    else {out.unresolved.push(ref.name);continue;}
    const name=doc?.name??ref.name,value=Math.max(0,integer(ref.value));
    if(effect==='penetration')out.penetration.sources.push({uuid:ref.uuid,name,value});
    if(effect==='damage')out.damage.sources.push({uuid:ref.uuid,name,value});
    if(effect==='heavy')out.heavy.sources.push({uuid:ref.uuid,name});
  }
  out.penetration.value=Math.max(0,...out.penetration.sources.map(s=>s.value));
  out.damage.value=out.damage.sources.reduce((sum,s)=>sum+s.value,0);
  return out;
}
/** The strongest instance of Durchdringend is used, never inferred from names. */
export async function weaponPenetration(weapon) {
  const refs=weapon.system.propertyRefs??[];
  const resolved=await Promise.allSettled(refs.map(ref=>fromUuid(ref.uuid)));
  const sources=[],unresolved=[],fallback=[];
  for(let i=0;i<refs.length;i++) {
    const ref=refs[i],doc=resolved[i].status==='fulfilled'?resolved[i].value:null;
    let effect='';
    if(doc && doc.testUserPermission(game.user,'OBSERVER')) {
      if(doc.type==='property' && ['weapon','both'].includes(doc.system.propertyTarget))effect=doc.system.weaponEffect;
    } else if(ref.weaponEffect==='penetration') {
      effect=ref.weaponEffect;fallback.push(ref.name);
    } else {unresolved.push(ref.name);}
    if(effect==='penetration')sources.push({uuid:ref.uuid,name:doc?.name??ref.name,value:Math.max(0,integer(ref.value))});
  }
  return {value:Math.max(0,...sources.map(source=>source.value)),sources,unresolved,fallback};
}
