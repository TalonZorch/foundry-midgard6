// Abläufe zu Legenden und Schicksalsgaben (GRW S. 152–163). Gaben kommen aus einem Item-Kompendium
// (Weltoption; leer = erstes Kompendium mit Schicksalsgaben) und aus Gaben in der Welt.
import {escape,textToHTML} from './html.mjs';
import {integer} from './rules.mjs';
import {DESTINY_CATEGORIES,SWAP_COST,categoryOf,rollOf,pickGift,giftsForLegends,swapCheck,normalizeLegends} from './destiny-rules.mjs';
const {DialogV2}=foundry.applications.api;

export function registerDestinySetting() {
  game.settings.register('midgard6','destinySource',{name:'Schicksalsgaben: Kompendium',
    hint:'ID eines Item-Kompendiums mit Schicksalsgaben (z. B. „modul.paket“). Leer: das erste Kompendium, das Schicksalsgaben enthält. Gaben in der Welt werden zusätzlich verwendet.',
    scope:'world',config:true,type:String,default:''});
}

/** Vorrat aller Gaben: [{uuid,name,category,roll}] */
export async function giftPool() {
  const wanted=String(game.settings.get('midgard6','destinySource')??'').trim();
  const packs=wanted?[game.packs.get(wanted)].filter(Boolean):game.packs.filter(p=>p.documentName==='Item');
  const pool=[];
  for(const pack of packs) {
    const index=await pack.getIndex({fields:['type','folder','system.destinyCategory','system.destinyRoll','system.description']});
    const gifts=index.filter(e=>e.type==='destiny');
    for(const e of gifts) pool.push({uuid:e.uuid,name:e.name,
      category:categoryOf({category:e.system?.destinyCategory,folderName:pack.folders?.get?.(e.folder)?.name,description:e.system?.description}),
      roll:rollOf({roll:e.system?.destinyRoll,description:e.system?.description})});
    if(gifts.length&&!wanted)break;
  }
  for(const item of game.items?.filter(i=>i.type==='destiny')??[]) pool.push({uuid:item.uuid,name:item.name,
    category:categoryOf({category:item.system.destinyCategory,folderName:item.folder?.name,description:item.system.description}),roll:rollOf({roll:item.system.destinyRoll,description:item.system.description})});
  return pool;
}

async function chat(actor,title,html) {
  return ChatMessage.create({speaker:ChatMessage.getSpeaker({actor}),content:`<div class="m6-destiny-card"><strong>${escape(title)}</strong>${html}</div>`});
}

/** Erst alle Quellen und Würfe auflösen, bevor bestehende Gaben oder Münzen
 * verändert werden. Ein fehlendes Kompendium darf keinen Einsatz verbrauchen. */
async function prepareGift(category,pool) {
  if(!Object.hasOwn(DESTINY_CATEGORIES,category))throw new Error('Bitte eine Kategorie wählen.');
  const choices=pool.filter(g=>g.category===category);
  if(!choices.length)throw new Error(`Keine Schicksalsgaben der Kategorie ${DESTINY_CATEGORIES[category]} gefunden (Kompendium unter Systemeinstellungen prüfen).`);
  const roll=await new Roll('1d20').evaluate(),gift=pickGift(choices,roll.total);
  const doc=await fromUuid(gift.uuid);
  if(!doc)throw new Error('Gezogene Gabe ist nicht lesbar.');
  const data=doc.pack?game.items.fromCompendium(doc):doc.toObject();
  delete data._id;
  foundry.utils.mergeObject(data,{system:{destinyCategory:category,destinyRoll:gift.roll||roll.total,destinyUsed:false}});
  return {data,roll,category};
}

/** Foundry hat keine Transaktion über Actor und Items. Neue Gaben deshalb zuerst
 * vollständig anlegen; alte erst nach erfolgreicher Ressourcenbuchung entfernen.
 * Bei Schreibfehlern zurückrollen und einen fehlgeschlagenen Rückbau klar melden. */
export async function commitGiftReplacement(actor,prepared,old=[],update={}) {
  const snapshots=old.map(i=>i.toObject()),before={};
  for(const key of Object.keys(update))before[key]=foundry.utils.getProperty(actor,key)??null;
  let created=[],updated=false;
  try {
    if(prepared.length)created=(await actor.createEmbeddedDocuments('Item',prepared.map(p=>p.data)))??[];
    if(created.length!==prepared.length)throw new Error('Neue Schicksalsgaben konnten nicht vollständig angelegt werden.');
    if(Object.keys(update).length){updated=true;await actor.update(update,{m6CoinAutomation:true});}
    if(old.length)await actor.deleteEmbeddedDocuments('Item',old.map(i=>i.id));
    return created;
  } catch(error) {
    try {
      const missing=snapshots.filter(data=>!actor.items.get(data._id));
      if(missing.length)await actor.createEmbeddedDocuments('Item',missing,{keepId:true});
      if(updated) {
        // Flags, die zuvor nicht existierten, entfernen statt null als Sitzung 0 zu lesen.
        const rollback={};
        for(const [key,value] of Object.entries(before)) {
          if(value===null&&key.startsWith('flags.')){const parts=key.split('.');parts[parts.length-1]='-='+parts.at(-1);rollback[parts.join('.')]=null;}
          else rollback[key]=value;
        }
        await actor.update(rollback,{m6CoinAutomation:true});
      }
      const ids=created.filter(i=>actor.items.get(i.id)).map(i=>i.id);
      if(ids.length)await actor.deleteEmbeddedDocuments('Item',ids);
    } catch(rollbackError) {
      console.error('M6 | Schicksalsgaben wiederherstellen',rollbackError);
      throw new Error(`Schicksalsgaben nicht vollständig wiederhergestellt. Gaben und Münzen mit der SL prüfen. Ursache: ${error.message}`);
    }
    throw error;
  }
}
async function announceGifts(actor,prepared,created,reason) {
  // Ein Chatfehler nach erfolgreicher Buchung darf keinen zweiten Tausch auslösen.
  for(let i=0;i<prepared.length;i++)try {
    const {roll,category}=prepared[i];
    await roll.toMessage({speaker:ChatMessage.getSpeaker({actor}),flavor:`<div class="m6-destiny-card"><strong>Schicksalsgabe · ${escape(DESTINY_CATEGORIES[category])}</strong><p>${escape(reason)} · W20 ${roll.total} → <strong>${escape(created[i].name)}</strong></p></div>`});
  } catch(error){console.error('M6 | Gaben-Chat',error);ui.notifications.warn('Schicksalsgabe gespeichert; Chatnachricht konnte nicht erstellt werden.');}
}
export async function drawGift(actor,category,reason='') {
  try {
    const prepared=[await prepareGift(category,await giftPool())];
    const created=await commitGiftReplacement(actor,prepared);
    await announceGifts(actor,prepared,created,reason);
    return created[0];
  } catch(error){ui.notifications.warn(error.message);}
}

/** Einsetzen (S. 153): einmal, gilt in der Regel nicht als Aktion; Beschreibung in den Chat. */
export async function useGift(actor,item) {
  if(item.system.destinyUsed)return ui.notifications.warn('Diese Schicksalsgabe wurde bereits eingesetzt.');
  if(!await DialogV2.confirm({window:{title:'Schicksalsgabe einsetzen'},content:`<p><strong>${escape(item.name)}</strong> jetzt einsetzen? Sie ist danach verbraucht. Nur eine Gabe auf einmal; der Einsatz gilt in der Regel nicht als Aktion (S. 153).</p>`,rejectClose:false}))return;
  await item.update({'system.destinyUsed':true});
  const description=await foundry.applications.ux.TextEditor.implementation.enrichHTML(textToHTML(item.system.description),{secrets:false,rollData:actor.getRollData?.()??{},relativeTo:actor});
  return chat(actor,`Schicksalsgabe eingesetzt: ${item.name}`,`<p>${escape(DESTINY_CATEGORIES[item.system.destinyCategory]??'')}</p>${description}<p class="m6-hint">Beschreibt, wie sich die Gabe in der Szene zeigt (S. 153).</p>`);
}

/** Tausch (S. 153): einmal pro Sitzung, 3 SchiM, ungenutzte Gabe gegen eine neue derselben Kategorie. */
export async function swapGift(actor,item) {
  if(item.system.destinyUsed)return ui.notifications.warn('Nur ungenutzte Gaben können getauscht werden.');
  const session=integer(actor.flags?.midgard6?.sessionSerial);
  const check=swapCheck({coins:actor.system.coins,lastSwapSession:actor.flags?.midgard6?.destinySwap??null,session});
  if(!check.ok)return ui.notifications.warn(check.reason);
  const category=item.system.destinyCategory||categoryOf({description:item.system.description});
  if(!category)return ui.notifications.warn('Kategorie der Gabe unbekannt – im Gegenstand eintragen.');
  if(!await DialogV2.confirm({window:{title:'Schicksalsgabe tauschen'},content:`<p><strong>${escape(item.name)}</strong> für ${SWAP_COST} Schicksalsmünzen gegen eine neue Gabe (${escape(DESTINY_CATEGORIES[category])}) tauschen? Einmal pro Sitzung (S. 153).</p>`,rejectClose:false}))return;
  try {
    const prepared=[await prepareGift(category,await giftPool())];
    // Der Dialog und das Laden der Quellen können dauern: Einsatz erneut prüfen.
    const latest=swapCheck({coins:actor.system.coins,lastSwapSession:actor.flags?.midgard6?.destinySwap??null,session:integer(actor.flags?.midgard6?.sessionSerial)});
    if(!latest.ok)throw new Error(latest.reason);
    if(integer(actor.flags?.midgard6?.sessionSerial)!==session||!actor.items.get(item.id)||item.system.destinyUsed)throw new Error('Gabe oder Sitzung inzwischen geändert. Bitte erneut öffnen.');
    const created=await commitGiftReplacement(actor,prepared,[item],{'system.coins':integer(actor.system.coins)-SWAP_COST,'flags.midgard6.fateSpent':integer(actor.flags?.midgard6?.fateSpent)+SWAP_COST,'flags.midgard6.destinySwap':session});
    await announceGifts(actor,prepared,created,`Getauscht gegen ${item.name} (${SWAP_COST} SchiM)`);
    return created[0];
  } catch(error){ui.notifications.warn(error.message);}

}

/** Neuer Grad (S. 153, 175, 207): ungenutzte Gaben verfallen, je Legende eine neue Gabe, SchiM-Startwert wieder 3. */
export async function newGrade(actor) {
  const legends=normalizeLegends(actor.system.legendList);
  const categories=giftsForLegends(legends);
  const old=actor.items.filter(i=>i.type==='destiny');
  const input=await DialogV2.input({window:{title:'Neuer Grad erreicht'},rejectClose:false,
    content:`<p>Bisherige Schicksalsgaben (${old.length}) verfallen. Neu gezogen werden ${categories.length} Gabe(n): ${categories.map(c=>escape(DESTINY_CATEGORIES[c])).join(', ')||'keine – erst Legenden mit Kategorie eintragen (ab Grad 4)'}.</p>
    <label><input type="checkbox" name="raise" checked> Grad von ${integer(actor.system.grade)} auf ${integer(actor.system.grade)+1} erhöhen</label>
    <label><input type="checkbox" name="coins" checked> Startwert der Schicksalsmünzen wieder auf 3 (S. 175, 207)</label>`,ok:{label:'Übernehmen'}});
  if(!input)return;
  try {
    const pool=categories.length?await giftPool():[];
    const prepared=[];
    for(const category of categories)prepared.push(await prepareGift(category,pool));
    const update={};
    if(input.raise===true)update['system.grade']=integer(actor.system.grade)+1;
    if(input.coins===true)update['system.coinStart']=3;
    const current=actor.items.filter(i=>i.type==='destiny');
    if(current.length!==old.length||old.some(i=>!actor.items.get(i.id)))throw new Error('Schicksalsgaben inzwischen geändert. Gradwechsel erneut öffnen.');
    const created=await commitGiftReplacement(actor,prepared,old,update);
    await announceGifts(actor,prepared,created,'Neuer Grad');
    try {return await chat(actor,'Neuer Grad erreicht',`<p>${old.length} Gabe(n) verfallen, ${categories.length} neu gezogen.${input.raise===true?` Grad ${integer(actor.system.grade)}.`:''}</p>`);}
    catch(error){console.error('M6 | Gradwechsel-Chat',error);ui.notifications.warn('Gradwechsel gespeichert; Chatnachricht konnte nicht erstellt werden.');}
  } catch(error){ui.notifications.warn(error.message);}

}

/** Bogenkontext für den Bereich „Legenden“. */
export function destinyContext(actor) {
  const legends=normalizeLegends(actor.system.legendList).map((l,index)=>({...l,index,roman:['I','II','III','IV','V'][index],
    options:Object.entries(DESTINY_CATEGORIES).map(([key,label])=>({key,label,selected:key===l.category}))}));
  const gifts=actor.items.filter(i=>i.type==='destiny').sort((a,b)=>Number(a.system.destinyUsed)-Number(b.system.destinyUsed)||a.name.localeCompare(b.name,'de'))
    .map(i=>({id:i.id,name:i.name,used:!!i.system.destinyUsed,roll:i.system.destinyRoll,categoryLabel:DESTINY_CATEGORIES[i.system.destinyCategory]??'ohne Kategorie'}));
  const swapUsed=actor.flags?.midgard6?.destinySwap!==undefined&&integer(actor.flags.midgard6.destinySwap)===integer(actor.flags?.midgard6?.sessionSerial);
  return {legends,destinyGifts:gifts,swapUsed,destinyCategories:Object.entries(DESTINY_CATEGORIES).map(([key,label])=>({key,label}))};
}
