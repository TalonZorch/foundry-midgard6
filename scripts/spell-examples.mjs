import {loadReferenceOptions} from './references.mjs';
const META={name:'midgard6-beispielzauber',label:'M6 · Beispielzauber'};
export function ironSkinExample(options=[]) {
  const ref=(kind,name)=>{const entry=options.find(o=>o.kind===kind&&o.name===name);return {uuid:entry?.uuid??'',name};};
  const duration=options.find(o=>o.kind==='duration'&&o.unit==='round');
  return {_id:'m6spell000000001',name:'Eisenhaut',type:'spell',system:{
    spellLevel:3,origin:'Elementar',origins:['Elementar'],originsConfigured:true,spellMode:'normal',
    castingTime:'1 Aktion',castingRef:ref('casting','1 Aktion'),spellTarget:'1 Wesen',targetRef:ref('target','1 Wesen'),
    range:'nah (Berührung)',rangeRef:ref('range','nah (Berührung)'),executionRef:ref('execution','Geste'),
    duration:'6 Runden',durationValue:6,durationRounds:6,requiresConcentration:false,
    durationRef:{uuid:duration?.uuid??'',name:'Runde',unit:'round',plural:'Runden'},
    sourceRef:ref('source','Grundregelwerk'),page:'243',apCostModifier:0,spellEffectKey:'eisenhaut',
    spellEffects:[{kind:'protection',target:'',value:4}],
    description:'Technisches Anwendungsbeispiel nach GRW S. 243. Für sechs Runden Schutz 4; Rüstung und Zauberschutz werden verglichen, der höhere Wert zählt. Begrenzung: einmal pro Stunde auf dasselbe Ziel – selbst prüfen. Abgeschwächte oder verstärkte Wirkung mit der SL festlegen. Keine automatische Prüfung von Lernvoraussetzungen oder der Stundenbegrenzung.'
  }};
}
let initializing;
export async function initializeExampleSpells({force=false}={}) {
  if(!game.user.isGM||game.users?.activeGM?.id!==game.user.id)return false;
  if(initializing)return initializing;
  initializing=(async()=>{
    if(!force&&game.settings.get('midgard6','exampleSpellsInitialized'))return false;
    let pack=game.packs.get(`world.${META.name}`);
    if(pack&&pack.documentName!=='Item')throw new Error('Beispielzauber-Kompendium hat den falschen Dokumenttyp.');
    if(!pack){pack=await foundry.documents.collections.CompendiumCollection.createCompendium({...META,type:'Item',system:'midgard6'});await pack.configure({locked:false,ownership:{PLAYER:'OBSERVER',TRUSTED:'OBSERVER',ASSISTANT:'OWNER',GAMEMASTER:'OWNER'}});}
    const index=await pack.getIndex();
    if(!index.has('m6spell000000001')) {
      if(pack.locked)throw new Error('Bitte M6 · Beispielzauber entsperren und erneut einrichten.');
      const {options}=await loadReferenceOptions();
      const created=await pack.documentClass.createDocuments([ironSkinExample(options)],{pack:pack.collection,keepId:true});
      if(created?.length!==1)throw new Error('Beispielzauber konnte nicht vollständig angelegt werden.');
    }
    await game.settings.set('midgard6','exampleSpellsInitialized',true);return true;
  })();
  try{return await initializing;}finally{initializing=null;}
}
