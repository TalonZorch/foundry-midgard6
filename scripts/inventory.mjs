// Verwaltungsangaben bleiben unabhängig von den Item-Typen: Kleidung und Andenken
// sind Ausrüstung und behalten damit Beschreibung, Quelle und Mengenverwaltung.
export const EQUIPMENT_CATEGORIES={general:'Ausrüstung',clothing:'Kleidung',keepsake:'Andenken'};
const count=value=>Math.max(0,Math.trunc(Number(value)||0));
export function physicalItem(item) {return ['weapon','armor','equipment'].includes(item?.type);}

/** Explizite Projektion statt Objekt-Spread eines Foundry-Datenmodells: Die
 * Berechnung und die Bogenanzeige müssen dieselben gespeicherten Werte sehen. */
export function inventoryEntries(items) {
  return Array.from(items??[]).filter(physicalItem).map(({type,system:s})=>({
    quantity:s.quantity,weight:s.weight,tiny:s.tiny,inBackpack:s.inBackpack,
    backpack:s.backpack,equipped:s.equipped,wornArmor:type==='armor'&&s.equipped,
    wornClothing:type==='equipment'&&s.equipmentCategory==='clothing'&&s.equipped
  }));
}

/** GRW S. 77/108: winzige Dinge und Münzen gemeinsam zählen; Rucksackinhalt
 * bis Gewicht 2 je vorhandenem Rucksack entlasten. Überfüllung bleibt Last.
 * Kein Namensraten: Ein Rucksack wird ausdrücklich im Item gekennzeichnet. */
export function inventoryLoad(items=[],coins=0) {
  let ordinary=0,packed=0,tiny=0,packedTiny=0,backpackCapacity=0;
  for(const item of items) {
    const n=count(item.quantity??1);
    if(item.backpack)backpackCapacity+=2*n;
    if(item.wornArmor||item.wornClothing)continue;
    // Ein Rucksack kann nicht in sich selbst verstaut werden; angelegte Dinge
    // gelten als bereit, auch wenn aus Altdaten noch ein Rucksack-Häkchen besteht.
    const inside=!!item.inBackpack&&!item.backpack&&!item.equipped;
    if(item.tiny) {if(inside)packedTiny+=n;else tiny+=n;}
    else if(inside)packed+=n*count(item.weight);
    else ordinary+=n*count(item.weight);
  }
  // Erst ganze Gewichte aus dem Rucksack entlasten, dann winzige Dinge.
  const packedExcess=Math.max(0,packed-backpackCapacity);
  const tinyRoom=Math.max(0,backpackCapacity-packed)*100;
  tiny+=Math.max(0,packedTiny-tinyRoom);
  const itemLoad=ordinary+packedExcess+Math.floor(tiny/100);
  const coinLoad=Math.floor((tiny+count(coins))/100)-Math.floor(tiny/100);
  return {itemLoad,coinLoad,backpackCapacity,packedLoad:packed+packedTiny/100,
    backpackOverflow:packed+packedTiny/100>backpackCapacity};
}

/** Verknüpfungen sind lokale Item-IDs. Bei Kopien auf andere Figuren fehlt die
 * Spezialisierung möglicherweise; dann bewusst ohne Bonus vorauswählen. */
export function weaponSpecialization(actor,weapon) {
  const spec=actor.items?.get?.(weapon.system.specializationId);
  return actor.type==='character'&&spec?.type==='specialization'&&spec.system.skill===weapon.system.skill?spec.id:'';
}
