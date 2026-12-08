import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {loadPropertyOptions,selectionFromForm,proposeLegacy,propertyKey,initializePropertyCatalogs,CATALOGS} from '../scripts/properties.mjs';
const option=(uuid,name,extra={})=>({uuid,key:propertyKey(uuid),name,...extra});
test('Auswahl und Zahlenwerte speichern; unsichtbare Quellen bleiben erhalten',()=>{
 const a=option('Compendium.world.weapons.Item.a','Lang');
 const b=option('Compendium.world.weapons.Item.b','Durchdringend',{hasValue:true});
 const missing={uuid:'Compendium.world.hidden.Item.c',name:'Eigene Eigenschaft',value:3,hasValue:true};
 const refs=selectionFromForm([{...a},{...missing}],[a,b],{[a.key]:false,[b.key]:true},{[b.key]:2});
 assert.deepEqual(refs,[missing,{uuid:b.uuid,name:'Durchdringend',weaponEffect:'',penaltySkill:'',value:2,hasValue:true}]);
 assert.ok(!a.key.includes('.'));
});
test('Neues Merkmal funktioniert ohne Änderung von Code oder Auswahl-Schema',()=>{
 const custom=option('Compendium.world.homebrew.Item.new','Eigenes Merkmal');
 const refs=selectionFromForm([], [custom],{[custom.key]:'on'});
 assert.equal(refs[0].name,'Eigenes Merkmal');assert.equal(refs[0].uuid,custom.uuid);
});
test('Alte Waffenmerkmale einschließlich Durchdringend X werden vorausgewählt',()=>{
 const options=[option('a','Lang'),option('b','Durchdringend',{hasValue:true})];
 const item={type:'weapon',system:{traits:'Lang, Durchdringend 2, unbekannter Freitext',propertyRefs:[],catalogMigrated:false}};
 const refs=proposeLegacy(item,options);assert.equal(refs.length,2);assert.equal(refs[1].value,2);
 assert.equal(item.system.traits,'Lang, Durchdringend 2, unbekannter Freitext');
});
test('Alte Rüstungsnachteile werden erkannt; spätere Abwahl wird nicht rückgängig gemacht',()=>{
 const options=[option('a','Beweglichkeit',{penaltySkill:'agility'}),option('b','Zaubern',{penaltySkill:'spellcasting'})];
 const item={type:'armor',system:{penalties:'Beweglichkeit, Zaubern',propertyRefs:[],catalogMigrated:false}};
 assert.equal(proposeLegacy(item,options).length,2);
 item.system.catalogMigrated=true;assert.deepEqual(proposeLegacy(item,options),[]);
});
function makePack(id,rows,extra={}) {
 const index=new Map(rows.map(row=>[row._id,row]));
 const pack={collection:id,title:id,documentName:'Item',visible:true,locked:false,
  testUserPermission:()=>true,getUuid:itemId=>`Compendium.${id}.Item.${itemId}`,
  async getIndex(){return index;},async getDocument(id){const row=index.get(id);if(!row)return null;return {...row,async update(changes){for(const [path,value] of Object.entries(changes)){const key=path.replace('system.','');row.system[key]=value;}}};},async configure(data){Object.assign(this,data);},
  documentClass:{async createDocuments(rows,context){assert.equal(context.pack,id);for(const row of rows) {assert.ok(!index.has(row._id));index.set(row._id,structuredClone(row));}return rows;}},...extra};
 return pack;
}
function makePacks(packs=[]) {
 const map=new Map(packs.map(p=>[p.collection,p]));map.filter=predicate=>[...map.values()].filter(predicate);return map;
}
test('Kompendium-Abfrage filtert Waffen/Rüstung, nimmt eigene und gemeinsame Merkmale auf',async()=>{
 const rows=[{_id:'a',type:'property',name:'Rüstung',system:{propertyTarget:'armor'}},
 {_id:'b',type:'property',name:'Waffe',system:{propertyTarget:'weapon'}},
 {_id:'c',type:'property',name:'Gemeinsam',system:{propertyTarget:'both'}},
 {_id:'d',type:'weapon',name:'Kein Merkmal',system:{propertyTarget:'weapon'}}];
 const pack=makePack('world.test',rows),hidden=makePack('world.hidden',rows,{testUserPermission:()=>false});
 globalThis.game={user:{},packs:makePacks([pack,hidden])};
 const weapon=await loadPropertyOptions('weapon');assert.deepEqual(weapon.options.map(o=>o.name),['Gemeinsam','Waffe']);
 assert.equal((await loadPropertyOptions('armor')).options.length,2);
});
test('Eine defekte Quelle verhindert die Auswahl aus anderen Quellen nicht',async()=>{
 const bad=makePack('world.broken',[],{getIndex:async()=>{throw Error('Test');}});
 const good=makePack('world.good',[{_id:'x',name:'Lang',type:'property',system:{propertyTarget:'weapon'}}]);
 globalThis.game={user:{},packs:makePacks([bad,good])};
 const result=await loadPropertyOptions('weapon');assert.equal(result.failed,1);assert.equal(result.options.length,1);
});
function bootstrapEnvironment() {
 const seeds=JSON.parse(fs.readFileSync(new URL('../data/property-catalogs.json',import.meta.url),'utf8'));
 let initialized=false,creates=0,schemaVersion=0;
 const packs=makePacks();globalThis.game={user:{id:'gm',isGM:true},users:{activeGM:{id:'gm'}},packs,
  settings:{get:(ns,key)=>key==='propertyCatalogSchemaVersion'?schemaVersion:initialized,set:async(ns,key,value)=>{if(key==='propertyCatalogSchemaVersion')schemaVersion=value;else initialized=value;}}};
 globalThis.fetch=async()=>({ok:true,json:async()=>structuredClone(seeds)});
 globalThis.foundry={documents:{collections:{CompendiumCollection:{async createCompendium(meta){creates++;const pack=makePack(`world.${meta.name}`,[]);packs.set(pack.collection,pack);return pack;}}}}};
 return {packs,seeds,get creates(){return creates;},get initialized(){return initialized;}};
}
test('Ersteinrichtung erstellt zwei Kataloge mit 20 Waffen- und vier Rüstungsmerkmalen',async()=>{
 const env=bootstrapEnvironment();await initializePropertyCatalogs();assert.equal(env.creates,2);assert.ok(env.initialized);
 const weapons=await env.packs.get('world.'+CATALOGS.weapon.name).getIndex();assert.equal(weapons.size,20);
 const armor=await env.packs.get('world.'+CATALOGS.armor.name).getIndex();assert.equal(armor.size,4);
 assert.ok([...weapons.values(),...armor.values()].every(d=>/^[a-zA-Z0-9]{16}$/.test(d._id)));
});
test('Neustart überschreibt weder Beschreibungen noch bewusst entfernte Merkmale',async()=>{
 const env=bootstrapEnvironment();await initializePropertyCatalogs();
 const pack=env.packs.get('world.'+CATALOGS.weapon.name),index=await pack.getIndex();
 const first=[...index.values()][0];first.name='Eigener Name';index.delete([...index.keys()][1]);
 await initializePropertyCatalogs();assert.equal(env.creates,2);assert.equal(index.size,19);assert.equal(first.name,'Eigener Name');
 await initializePropertyCatalogs({force:true});assert.equal(index.size,20);assert.equal(first.name,'Eigener Name');
});
test('Nur der aktive GM kann die Kompendien initialisieren',async()=>{
 const env=bootstrapEnvironment();game.user.isGM=false;assert.equal(await initializePropertyCatalogs(),false);assert.equal(env.creates,0);
 game.user.isGM=true;game.users.activeGM.id='other';assert.equal(await initializePropertyCatalogs(),false);assert.equal(env.creates,0);
});
test('Nach abgebrochener Einrichtung werden vorhandene Einträge nicht dupliziert',async()=>{
 const env=bootstrapEnvironment();const create=foundry.documents.collections.CompendiumCollection.createCompendium;
 foundry.documents.collections.CompendiumCollection.createCompendium=async meta=>{
  if(meta.name===CATALOGS.armor.name)throw Error('Testfehler');return create(meta);
 };
 await assert.rejects(initializePropertyCatalogs());assert.equal(env.initialized,false);
 foundry.documents.collections.CompendiumCollection.createCompendium=create;
 await initializePropertyCatalogs();assert.equal(env.packs.size,2);assert.equal((await env.packs.get('world.'+CATALOGS.weapon.name).getIndex()).size,20);
});

test('Leere Rückgabe der Dokumentanlage zählt nicht als erfolgreiche Einrichtung',async()=>{
 const env=bootstrapEnvironment();const create=foundry.documents.collections.CompendiumCollection.createCompendium;
 foundry.documents.collections.CompendiumCollection.createCompendium=async meta=>{const pack=await create(meta);pack.documentClass.createDocuments=async()=>[];return pack;};
 await assert.rejects(initializePropertyCatalogs(),/Nicht alle Grundeinträge/);assert.equal(env.initialized,false);
});
test('Einrichtung aus 0.2.0 wird einmal nachgeprüft und fehlende Einträge ergänzt',async()=>{
 const env=bootstrapEnvironment();await initializePropertyCatalogs();
 const index=await env.packs.get('world.'+CATALOGS.weapon.name).getIndex();
 const first=[...index.values()][0];first.name='Eigene Änderung';index.delete([...index.keys()][1]);
 await game.settings.set('midgard6','propertyCatalogSchemaVersion',0);
 await initializePropertyCatalogs();assert.equal(index.size,20);assert.equal(first.name,'Eigene Änderung');
});

test('Upgrade von 0.3.0 ergänzt nur den Automatikschlüssel und erhält entfernte Einträge',async()=>{
 const env=bootstrapEnvironment();await initializePropertyCatalogs();
 const pack=env.packs.get('world.'+CATALOGS.weapon.name),index=await pack.getIndex();
 const piercing=index.get('m6weapon00000002');delete piercing.system.weaponEffect;piercing.name='Umbenannt';piercing.system.description='Eigener Text';
 index.delete('m6weapon00000000');pack.locked=true;await game.settings.set('midgard6','propertyCatalogSchemaVersion',1);
 await initializePropertyCatalogs();assert.equal(piercing.system.weaponEffect,'penetration');assert.equal(piercing.name,'Umbenannt');assert.equal(piercing.system.description,'Eigener Text');
 assert.equal(pack.locked,true);assert.equal(index.size,19);
});
