/** Extensible catalogs: entry names are labels; catalogKind supplies their meaning. */
export const SPELL_ORIGINS=Object.freeze(['Chaotisch','Elementar','Harmonisch','Palganisch','Spirituell','Verdorben']);
export const REFERENCE_CATALOGS=Object.freeze({
  source:{name:'midgard6-quellen',label:'M6 · Verfügbare Quellen'},
  execution:{name:'midgard6-zauberausfuehrungen',label:'M6 · Zauberausführungen'},
  target:{name:'midgard6-zauberziele',label:'M6 · Zauberziele'},
  range:{name:'midgard6-reichweiten',label:'M6 · Reichweiten'},
  duration:{name:'midgard6-wirkungsdauern',label:'M6 · Wirkungsdauern'},
  casting:{name:'midgard6-zauberdauern',label:'M6 · Zauberdauern'}
});
export const REFERENCE_SEEDS=Object.freeze({
  source:[{_id:'m6source00000001',name:'Grundregelwerk',type:'catalog',system:{catalogKind:'source'}}],
  execution:['Gedanke','Geste','Wort'].map((name,i)=>({_id:`m6cast${String(i+1).padStart(10,'0')}`,name,type:'catalog',system:{catalogKind:'execution'}}))
});
export function originOptions(value='') {
  const normalized=String(value).trim().toLocaleLowerCase('de');
  const recognized=SPELL_ORIGINS.find(o=>o.toLocaleLowerCase('de')===normalized);
  return {options:SPELL_ORIGINS.map(name=>({name,selected:name===recognized})),legacy:value&&!recognized?value:'',empty:!value};
}
export async function loadReferenceOptions() {
  const packs=game.packs?.filter(p=>p.documentName==='Item'&&p.visible!==false&&p.testUserPermission(game.user,'OBSERVER'))??[];
  const results=await Promise.allSettled(packs.map(async pack=>{
    const index=await pack.getIndex({fields:['type','system.catalogKind','system.catalogUnit','system.catalogPlural']});
    return [...index.values()].filter(row=>row.type==='catalog'&&Object.hasOwn(REFERENCE_CATALOGS,row.system?.catalogKind)).map(row=>({uuid:pack.getUuid(row._id),name:row.name,kind:row.system.catalogKind,unit:row.system.catalogUnit||'manual',plural:row.system.catalogPlural||'',packLabel:pack.title}));
  }));
  return {options:results.flatMap(r=>r.status==='fulfilled'?r.value:[]).sort((a,b)=>a.name.localeCompare(b.name,'de')||a.uuid.localeCompare(b.uuid)),failed:results.filter(r=>r.status==='rejected').length};
}
export function referenceChoices(options,kind,current={}) {
  const choices=options.filter(o=>o.kind===kind).map(o=>({...o,selected:o.uuid===current.uuid}));
  // Never discard a reference merely because a compendium is unavailable.
  if(current.uuid&&!choices.some(o=>o.uuid===current.uuid))choices.push({...current,uuid:current.uuid,name:current.name||'Bisheriger Eintrag',kind,packLabel:'Quelle derzeit nicht verfügbar',selected:true,missing:true});
  return choices;
}
export function referenceFromForm(current={},options,value) {
  if(value===undefined)return {...current};
  if(value==='')return {uuid:'',name:''};
  const selected=options.find(o=>o.uuid===value);
  if(!selected)throw new Error('Der gewählte Katalogeintrag ist nicht mehr verfügbar. Bitte die Liste aktualisieren.');
  return {uuid:selected.uuid,name:selected.name,...selected.kind==='duration'?{unit:selected.unit||'manual',plural:selected.plural||''}:{}};
}
let initializing;
export async function initializeReferenceCatalogs({force=false}={}) {
  if(!game.user?.isGM||game.users?.activeGM?.id!==game.user.id)return false;
  if(initializing)return initializing;
  initializing=(async()=>{
    const initialized=game.settings.get('midgard6','referenceCatalogsInitialized');
    const version=Number(game.settings.get('midgard6','referenceCatalogSchemaVersion'))||0;
    if(!force&&initialized&&version>=3)return false;
    const response=await fetch('systems/midgard6/data/spell-catalogs.json');
    if(!response.ok)throw new Error('Zauberkataloge konnten nicht geladen werden.');
    const seeds={...REFERENCE_SEEDS,...await response.json()};
    for(const [kind,meta] of Object.entries(REFERENCE_CATALOGS)) {
      if(initialized&&!force&&(version>=2?kind!=='casting':['source','execution'].includes(kind)))continue;
      const id=`world.${meta.name}`;
      let pack=game.packs.get(id);
      if(pack&&pack.documentName!=='Item')throw new Error(`Kompendium ${meta.label} hat den falschen Dokumenttyp.`);
      if(!pack){pack=await foundry.documents.collections.CompendiumCollection.createCompendium({...meta,type:'Item',system:'midgard6'});await pack.configure({locked:false,ownership:{PLAYER:'OBSERVER',TRUSTED:'OBSERVER',ASSISTANT:'OWNER',GAMEMASTER:'OWNER'}});}
      const index=await pack.getIndex(),missing=seeds[kind].filter(row=>!index.has(row._id));
      if(missing.length){if(pack.locked)throw new Error(`Bitte ${meta.label} entsperren und die Einrichtung erneut starten.`);const created=await pack.documentClass.createDocuments(structuredClone(missing),{pack:pack.collection,keepId:true});if(created?.length!==missing.length)throw new Error(`${meta.label}: Katalogeinrichtung unvollständig. Bitte erneut starten.`);}
    }
    await game.settings.set('midgard6','referenceCatalogSchemaVersion',3);await game.settings.set('midgard6','referenceCatalogsInitialized',true);return true;
  })();
  try{return await initializing;}finally{initializing=null;}
}
