import {magicalProtection} from './granted-rules.mjs';
import {integer} from './rules.mjs';
export const ARMOR_SKILLS=Object.freeze(['agility','stealth','perception','spellcasting']);
export function equippedArmor(actor) {
  return actor.items.filter(item=>item.type==='armor' && item.system.equipped && item.system.quantity!==0);
}
/** NPC manual protection is retained as a fallback, never overwritten by gear. */
export function armorProtection(actor) {
  const armor=equippedArmor(actor);
  const worn=armor.reduce((sum,item)=>sum+Math.max(0,integer(item.system.protection)),0);
  const modifier=actor.type==='npc'?integer(actor.system.armorModifier):0;
  const manual=Math.max(0,integer(actor.system.armor));
  const fromEquipment=armor.length>0;
  const mundane=actor.type==='npc'&&!fromEquipment?manual:Math.max(0,worn+modifier),magic=magicalProtection(actor);
  return {fromEquipment,worn,modifier,manual,mundane,magic:magic.value,magicSources:magic.sources,sources:armor.map(item=>item.name),total:Math.max(mundane,magic.value)};
}
export function spellAPCost(actor,spell) {
  const level=Math.max(0,Math.min(3,integer(spell.system.spellLevel))),standard=level?3*level:1;
  const modifier=integer(spell.system.apCostModifier);
  // Legacy API callers without the new field retain their explicit old cost.
  // Foundry documents receive modifier=0 from the schema and use level costs.
  const base=spell.system.apCostModifier===undefined?Math.max(1,integer(spell.system.apCost,standard)):standard;
  const sources=equippedArmor(actor).filter(item=>integer(item.system.armorSpellAP)>0).map(item=>({name:item.name,ap:Math.max(0,integer(item.system.armorSpellAP))}));
  const armor=sources.reduce((sum,item)=>sum+item.ap,0);
  return {base,standard,modifier,armor,total:Math.max(1,base+modifier+armor),sources};
}
/** Read linked definitions live; old snapshots without metadata need readable sources. */
export async function armorEffects(actor) {
  const bySkill=Object.fromEntries(ARMOR_SKILLS.map(key=>[key,[]]));
  const unresolved=[],fallback=[];
  const armor=equippedArmor(actor);
  const uuids=[...new Set(armor.flatMap(item=>(item.system.propertyRefs??[]).map(ref=>ref.uuid)))];
  const results=await Promise.allSettled(uuids.map(uuid=>fromUuid(uuid)));
  const documents=new Map(uuids.map((uuid,i)=>[uuid,results[i].status==='fulfilled'?results[i].value:null]));
  for(const item of armor) {
    for(const ref of item.system.propertyRefs??[]) {
      const doc=documents.get(ref.uuid);
      let skill='';
      if(doc && doc.testUserPermission(game.user,'OBSERVER')) {
        if(doc.type==='property' && ['armor','both'].includes(doc.system.propertyTarget))skill=doc.system.penaltySkill;
      } else if(ARMOR_SKILLS.includes(ref.penaltySkill)) {
        skill=ref.penaltySkill;fallback.push(`${item.name}: ${ref.name}`);
      } else {
        unresolved.push(`${item.name}: ${ref.name}`);
      }
      if(ARMOR_SKILLS.includes(skill) && !bySkill[skill].includes(item.name))bySkill[skill].push(item.name);
    }
  }
  // Affected armor skills each receive one armor disadvantage, even if marked
  // more than once. Additional disadvantages remain separate dialog input.
  return {bySkill,unresolved,fallback};
}
