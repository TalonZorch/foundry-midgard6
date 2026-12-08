import test from 'node:test';
import assert from 'node:assert/strict';
const set=(doc,path,value)=>{const keys=path.split('.');let obj=doc;for(const k of keys.slice(0,-1))obj=obj[k]??={};const last=keys.at(-1);if(last.startsWith('-='))delete obj[last.slice(2)];else obj[last]=value;};
globalThis.foundry={applications:{api:{DialogV2:{confirm:async()=>true,input:async()=>({raise:true,coins:true})}}},utils:{
  getProperty:(doc,path)=>path.split('.').reduce((obj,k)=>obj?.[k],doc),
  mergeObject:(doc,data)=>{doc.system={...doc.system,...data.system};return doc;}
}};
let notices=[],pool=[],unreadable=false,chatFails=false;
globalThis.ui={notifications:{warn:m=>notices.push(m)}};
globalThis.game={settings:{get:()=>''},packs:{filter:()=>[]},items:{filter:()=>pool,fromCompendium:doc=>doc.toObject()}};
globalThis.fromUuid=async()=>unreadable?null:{toObject:()=>({name:'Neue Gabe',type:'destiny',system:{destinyCategory:'combat'}})};
globalThis.Roll=class {constructor(){this.total=1;}async evaluate(){return this;}async toMessage(){if(chatFails)throw Error('Chat offline');}};
globalThis.ChatMessage={getSpeaker:()=>({}),create:async()=>{if(chatFails)throw Error('Chat offline');}};
const {swapGift,newGrade,commitGiftReplacement}=await import('../scripts/destiny.mjs');
function fixture(){
 notices=[];pool=[];unreadable=false;chatFails=false;
 const items=new Map();items.filter=fn=>[...items.values()].filter(fn);
 const a={system:{coins:5,grade:4,coinStart:2,legendList:[{title:'Held',category:'combat'}]},flags:{midgard6:{sessionSerial:1}},items,updates:[],
 async createEmbeddedDocuments(_type,rows){return rows.map(data=>{const i=makeItem({...data,_id:data._id??`new${items.size}`});items.set(i.id,i);return i;});},
 async deleteEmbeddedDocuments(_type,ids){for(const id of ids)items.delete(id);},
 async update(data){a.updates.push(data);for(const [k,v]of Object.entries(data))set(a,k,v);}};
 function makeItem(data){return {id:data._id,name:data.name,type:data.type,system:data.system,toObject:()=>structuredClone(data)};}
 const old=makeItem({_id:'old',name:'Alte Gabe',type:'destiny',system:{destinyCategory:'combat',destinyUsed:false}});items.set(old.id,old);
 return {a,old};
}
function addPool(){pool=[{uuid:'Item.source',name:'Quelle',type:'destiny',system:{destinyCategory:'combat',destinyRoll:1}}];}
test('Tausch ohne Ersatzquelle behält Gabe, Münzen und Sitzungsrecht',async()=>{
 const {a,old}=fixture();await swapGift(a,old);
 assert.equal(a.system.coins,5);assert.equal(a.items.get('old'),old);assert.equal(a.flags.midgard6.destinySwap,undefined);assert.equal(a.updates.length,0);assert.match(notices[0],/Keine Schicksalsgaben/);
});
test('Nicht lesbare gezogene Gabe verhindert jede Buchung',async()=>{
 const {a,old}=fixture();addPool();unreadable=true;await swapGift(a,old);
 assert.equal(a.items.size,1);assert.equal(a.system.coins,5);assert.match(notices[0],/nicht lesbar/);
});
test('Fehlende Kategorie beim Gradwechsel bewahrt alle alten Gaben und Grad',async()=>{
 const {a}=fixture();await newGrade(a);
 assert.equal(a.system.grade,4);assert.equal(a.system.coinStart,2);assert.equal(a.items.size,1);assert.equal(a.updates.length,0);
});
test('Erfolgreicher Tausch erstellt Ersatz und bucht genau 3 Münzen',async()=>{
 const {a,old}=fixture();addPool();await swapGift(a,old);
 assert.equal(a.system.coins,2);assert.equal(a.flags.midgard6.destinySwap,1);assert.equal(a.items.has('old'),false);assert.equal(a.items.size,1);
});
test('Schreibfehler bei Erstellung bewahrt vorherigen Zustand',async()=>{
 const {a,old}=fixture();addPool();a.createEmbeddedDocuments=async()=>{throw Error('Schreiben fehlgeschlagen');};await swapGift(a,old);
 assert.equal(a.system.coins,5);assert.equal(a.items.get('old'),old);assert.equal(a.updates.length,0);
});
test('Fehler bei Ressourcenbuchung räumt neue Gaben auf und setzt Werte zurück',async()=>{
 const {a,old}=fixture();let calls=0;const update=a.update;a.update=async data=>{if(++calls===1)throw Error('Actor offline');return update(data);};
 await assert.rejects(commitGiftReplacement(a,[{data:{name:'Neu',type:'destiny',system:{}}}],[old],{'system.coins':2,'flags.midgard6.destinySwap':1}),/Actor offline/);
 assert.equal(a.system.coins,5);assert.equal(a.flags.midgard6.destinySwap,undefined);assert.equal(a.items.size,1);assert.ok(a.items.has('old'));
});
test('Teilweise fehlgeschlagenes Entfernen stellt alte IDs wieder her',async()=>{
 const {a,old}=fixture();const remove=a.deleteEmbeddedDocuments;let calls=0;a.deleteEmbeddedDocuments=async(type,ids)=>{await remove(type,ids);if(++calls===1)throw Error('Löschen unterbrochen');};
 await assert.rejects(commitGiftReplacement(a,[{data:{name:'Neu',type:'destiny',system:{}}}],[old],{'system.coins':2}),/Löschen unterbrochen/);
 assert.equal(a.system.coins,5);assert.equal(a.items.size,1);assert.equal(a.items.get('old').name,'Alte Gabe');
});
test('Gradwechsel prüft alle Ersatzgaben vor Änderungen',async()=>{
 const {a}=fixture();addPool();a.system.legendList.push({title:'Magier',category:'magic'});await newGrade(a);
 assert.equal(a.system.grade,4);assert.equal(a.items.size,1);assert.ok(a.items.has('old'));assert.match(notices[0],/Magie/);
});
