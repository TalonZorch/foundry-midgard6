import {integer} from './rules.mjs';
export const CATALOGS = Object.freeze({
  weapon:{name:'midgard6-waffenmerkmale',label:'M6 · Waffenmerkmale'},
  armor:{name:'midgard6-ruestungsmerkmale',label:'M6 · Rüstungsmerkmale'}
});
export const propertyKey = uuid => encodeURIComponent(uuid).replaceAll('.', '%2E');
export const snapshot = option => ({uuid:option.uuid,name:option.name,weaponEffect:option.weaponEffect||'',penaltySkill:option.penaltySkill||'',hasValue:!!option.hasValue,value:Math.max(0,integer(option.value,1))});
/** Merge only visible options. Missing/inaccessible source entries remain attached. */
export function selectionFromForm(current,options,selected={},values={}) {
  const visible=new Set(options.map(o=>o.uuid));
  const refs=current.filter(r=>!visible.has(r.uuid)).map(r=>({...r}));
  for(const option of options) {
    if(![true,'true','on',1,'1'].includes(selected[option.key])) continue;
    refs.push(snapshot({...option,value:values[option.key] ?? option.value ?? 1}));
  }
  return [...new Map(refs.map(r=>[r.uuid,r])).values()];
}
/** Old free text is retained in its original fields; only unambiguous names are proposed. */
export function proposeLegacy(item,options) {
  const refs=(item.system.propertyRefs??[]).map(r=>({...r}));
  if(item.system.catalogMigrated) return refs;
  const normalize=s=>String(s??'').trim().toLocaleLowerCase('de');
  const tokens=String(item.system.traits??'').split(/[,;\n]/).map(normalize);
  const penalties=normalize(item.system.penalties);
  for(const option of options) {
    if(refs.some(r=>r.uuid===option.uuid))continue;
    let value=1,matched=tokens.includes(normalize(option.name));
    if(item.type==='armor' && option.penaltySkill) matched=penalties.includes(normalize(option.name));
    if(option.hasValue) {
      const prefix=normalize(option.name)+' ';
      const token=tokens.find(t=>t.startsWith(prefix) && /^\d+$/.test(t.slice(prefix.length)));
      if(token){matched=true;value=integer(token.slice(prefix.length),1);}
    }
    if(matched)refs.push(snapshot({...option,value}));
  }
  return refs;
}
export async function loadPropertyOptions(target) {
  const packs=game.packs?.filter(p=>p.documentName==='Item' && p.visible!==false && p.testUserPermission(game.user,'OBSERVER'))??[];
  const results=await Promise.allSettled(packs.map(async pack=>{
    const index=await pack.getIndex({fields:['type','system.propertyTarget','system.weaponEffect','system.propertyHasValue','system.propertyValueLabel','system.penaltySkill']});
    return [...index.values()].filter(entry=>entry.type==='property' && [target,'both'].includes(entry.system?.propertyTarget)).map(entry=>({
      uuid:pack.getUuid(entry._id),key:propertyKey(pack.getUuid(entry._id)),name:entry.name,
      pack:pack.collection,packLabel:pack.title,weaponEffect:entry.system.weaponEffect||'',hasValue:!!entry.system.propertyHasValue,
      valueLabel:entry.system.propertyValueLabel||'Wert',penaltySkill:entry.system.penaltySkill||''
    }));
  }));
  const options=results.flatMap(r=>r.status==='fulfilled'?r.value:[]).sort((a,b)=>a.name.localeCompare(b.name,'de')||a.uuid.localeCompare(b.uuid));
  return {options,failed:results.filter(r=>r.status==='rejected').length};
}
let initializing;
export async function initializePropertyCatalogs({force=false}={}) {
  if(!game.user.isGM || game.users.activeGM?.id!==game.user.id)return false;
  if(initializing)return initializing;
  initializing=(async()=>{
    const initialized=game.settings.get('midgard6','propertyCatalogsInitialized');
    const version=Number(game.settings.get('midgard6','propertyCatalogSchemaVersion'))||0;
    if(!force && initialized && version>=3)return false;
    if(!force && initialized && version>=1) {
      await upgradePenetrationDefinition();
      await upgradeWeaponEffectDefinitions();
      await game.settings.set('midgard6','propertyCatalogSchemaVersion',3);
      return true;
    }
    const response=await fetch('systems/midgard6/data/property-catalogs.json');
    if(!response.ok)throw new Error('Grundkatalog für Merkmale konnte nicht geladen werden.');
    const seeds=await response.json();
    for(const [target,meta] of Object.entries(CATALOGS)) {
      const id=`world.${meta.name}`;
      let pack=game.packs.get(id);
      if(pack && pack.documentName!=='Item')throw new Error(`Kompendium ${id} hat den falschen Dokumenttyp.`);
      if(!pack) {
        pack=await foundry.documents.collections.CompendiumCollection.createCompendium({...meta,type:'Item',system:'midgard6'});
        await pack.configure({locked:false,ownership:{PLAYER:'OBSERVER',TRUSTED:'OBSERVER',ASSISTANT:'OWNER',GAMEMASTER:'OWNER'}});
      }
      const index=await pack.getIndex();
      const missing=seeds[target].filter(row=>!index.has(row._id));
      if(missing.length) {
        if(pack.locked)throw new Error(`Bitte ${meta.label} entsperren und die Einrichtung erneut starten.`);
        const created=await pack.documentClass.createDocuments(missing,{pack:pack.collection,keepId:true});
        if(!created || created.length!==missing.length)throw new Error(`${meta.label}: Nicht alle Grundeinträge konnten angelegt werden. Die Einrichtung bleibt offen und wird nach der Korrektur erneut versucht.`);
      }
    }
    await upgradePenetrationDefinition();
    await upgradeWeaponEffectDefinitions();
    await game.settings.set('midgard6','propertyCatalogSchemaVersion',3);
    await game.settings.set('midgard6','propertyCatalogsInitialized',true);
    return true;
  })();
  try{return await initializing;}finally{initializing=null;}
}

/** Add only the new automation key to the known standard definition. */
export async function upgradePenetrationDefinition() {
  const pack=game.packs.get(`world.${CATALOGS.weapon.name}`);
  if(!pack)return;
  const doc=await pack.getDocument('m6weapon00000002');
  if(!doc || doc.system.weaponEffect || !doc.system.propertyHasValue || !['weapon','both'].includes(doc.system.propertyTarget))return;
  const wasLocked=pack.locked;
  try {
    if(wasLocked)await pack.configure({locked:false});
    await doc.update({'system.weaponEffect':'penetration'});
  }finally{if(wasLocked)await pack.configure({locked:true});}
}

/** Schema 3 (GRW S. 321): Scharf, Präzise, Verheerend +1 Schaden; Schwer Nachteil auf Angriff/Abwehr.
 *  Nur unveränderte Grundeinträge (noch ohne Wirkung) werden ergänzt. */
export const WEAPON_EFFECT_UPGRADES=Object.freeze({
  m6weapon00000011:{'system.weaponEffect':'heavy'},
  m6weapon00000016:{'system.weaponEffect':'damage','system.propertyHasValue':true,'system.propertyValueLabel':'Schaden'},
  m6weapon00000018:{'system.weaponEffect':'damage','system.propertyHasValue':true,'system.propertyValueLabel':'Schaden'},
  m6weapon00000019:{'system.weaponEffect':'damage','system.propertyHasValue':true,'system.propertyValueLabel':'Schaden'}
});
export async function upgradeWeaponEffectDefinitions() {
  const pack=game.packs.get(`world.${CATALOGS.weapon.name}`);
  if(!pack)return;
  const updates=[];
  for(const [id,change] of Object.entries(WEAPON_EFFECT_UPGRADES)) {
    const doc=await pack.getDocument(id);
    if(doc && !doc.system.weaponEffect && ['weapon','both'].includes(doc.system.propertyTarget))updates.push({_id:id,...change});
  }
  if(!updates.length)return;
  const wasLocked=pack.locked;
  try {
    if(wasLocked)await pack.configure({locked:false});
    await pack.documentClass.updateDocuments(updates,{pack:pack.collection});
  }finally{if(wasLocked)await pack.configure({locked:true});}
}
