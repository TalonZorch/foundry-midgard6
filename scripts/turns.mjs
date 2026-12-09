import {ongoingSpells} from './ongoing-rules.mjs';
import {initiativeOrder,initiativeValue,turnBudget,spendBudget,TurnRuleError} from './turn-rules.mjs';
import {escape} from './html.mjs';
import {integer} from './rules.mjs';
import {conditionState} from './conditions.mjs';
const busy=new Set();
const members=combat=>[...(combat.combatants??[])];
const liveCombat=combat=>game.combats?.get?.(combat.id)??(game.combat?.id===combat.id?game.combat:combat);
const liveMember=(combat,c)=>members(combat).find(member=>member.id===c.id);
const profile=combat=>combat?.flags?.midgard6?.initiative;
const active=combat=>combat?.started&&profile(combat);
const writable=c=>!!c.actor?.isOwner&&(game.user.isGM||c.canUserModify?.(game.user,'update')===true);
const refresh=()=>ui.combat?.render({force:true});
export function combatantFor(actor,targetUuid=null) {
  const combat=game.combat?liveCombat(game.combat):null;if(!active(combat))return null;
  const tokenUuid=targetUuid?.includes('.Token.')?targetUuid:actor.token?.uuid;
  const choices=members(combat).filter(c=>tokenUuid?c.token?.uuid===tokenUuid:c.actor?.uuid===actor.uuid);
  if(choices.length>1)throw new TurnRuleError('Mehrere Kampfteilnehmer für diese Figur. Bitte den Bogen des konkreten Tokens öffnen.');
  return choices[0]?{combat,combatant:choices[0]}:null;
}
function ensureTurn(combat,c,kind) {
  if(!writable(c))throw new TurnRuleError('Keine Schreibrechte für diesen Kampfteilnehmer; bitte die SL verbuchen lassen.');
  if(!active(combat))throw new TurnRuleError('Der M6-Kampf ist nicht mehr aktiv.');
  if(c.defeated||c.isDefeated)throw new TurnRuleError('Diese Figur ist als besiegt markiert.');
  if(conditionState(c.actor).incapacitated)throw new TurnRuleError('Diese Figur ist handlungsunfähig.');
  if(kind!=='defend'&&combat.combatant?.id!==c.id)throw new TurnRuleError('Diese Figur ist noch nicht an der Reihe. Für freie Aktionen die ausdrücklich markierte Ausnahme verwenden.');
}
export async function spendTurn(combat,c,kind) {
  combat=liveCombat(combat);c=liveMember(combat,c);
  if(!c)throw new TurnRuleError('Dieser Kampfteilnehmer ist nicht mehr vorhanden.');
  const key=c.uuid??`${combat.id}:${c.id}`;
  if(busy.has(key))throw new TurnRuleError('Für diese Figur wird gerade eine Aktion verbucht.');
  busy.add(key);
  try {
    ensureTurn(combat,c,kind);
    const before=turnBudget(combat,c),receipt=foundry.utils.randomID();
    const after=spendBudget(before,kind,receipt);
    if(kind==='defend'&&before.defending)return {combat,combatant:c,before,after,changed:false};
    await c.update({'flags.midgard6.economy':after});refresh();
    return {combat,combatant:c,before,after,changed:true};
  }finally{busy.delete(key);}
}
// Nur die eigene Reservierung derselben Runde zurücknehmen. Ein späterer Verbrauch
// oder eine neue Runden-Epoche darf durch einen fehlgeschlagenen Wurf nicht überschrieben werden.
export async function refundTurn(reservation) {
  if(!reservation?.changed)return;
  const {before,after}=reservation,combat=liveCombat(reservation.combat),c=liveMember(combat,reservation.combatant);
  if(!c)return;
  const current=turnBudget(combat,c);
  if(current.epoch!==after.epoch||current.round!==after.round)return;
  const movement=after.movementReceipt!==before.movementReceipt;
  const field=movement?'movementReceipt':'actionReceipt';
  if(current[field]!==after[field])return;
  const restored=movement?{...current,movementUsed:before.movementUsed,extraMovement:before.extraMovement,movementReceipt:before.movementReceipt}:{...current,actionUsed:before.actionUsed,defending:before.defending,actionReceipt:before.actionReceipt};
  await c.update({'flags.midgard6.economy':restored});refresh();
}
// Der Würfeldialog erhält die Buchungsfunktion für den aktuellen Kampf und die aktuelle Runde.
// Erst bei Bestätigung wird die Aktion tatsächlich verbraucht.
export function turnContext(actor,kind,{targetUuid=null,free=false}={}) {
  const tracked=combatantFor(actor,targetUuid);
  if(!tracked||free)return {};
  const {combat,combatant:c}=tracked,epoch=integer(combat.flags?.midgard6?.roundEpoch),round=combat.round;
  return {usesAction:kind==='action',allowFreeAction:kind==='action',content:`<p><strong>Kampftracker:</strong> ${kind==='defend'?'Aktion für Verteidigungshaltung aufgeben; bestehende Haltung gilt bis Rundenende.':'Diese Aktion wird beim Würfeln im Tracker verbraucht.'}</p>`,
    acquire:async()=>{
      const current=liveCombat(combat);
      if(game.combat?.id!==combat.id||current.round!==round||integer(current.flags?.midgard6?.roundEpoch)!==epoch)throw new TurnRuleError('Die Kampfrunde wurde inzwischen geändert. Bitte den Dialog neu öffnen.');
      return spendTurn(combat,c,kind);
    },rollback:refundTurn};
}
export async function configureInitiative(combat) {
  if(!game.user.isGM)return ui.notifications.warn('Die Initiative richtet die SL ein.');
  if(combat.started)return ui.notifications.warn('Die Reihenfolge wird vor Kampfbeginn festgelegt.');
  const list=members(combat);if(!list.length)return ui.notifications.warn('Zuerst Tokens zum Kampf hinzufügen.');
  const previous=profile(combat),characters=list.filter(c=>c.actor?.type==='character');
  const input=await foundry.applications.api.DialogV2.input({window:{title:'M6 – Kampfreihenfolge'},rejectClose:false,
    content:`<p>Vor der ersten Aktion einrichten. Die beginnende Figur handelt in Runde 1 zuerst. Listenreihenfolge: gemeinsame Position für die Nebenfiguren der SL; deren interne Reihenfolge legt die SL hier fest. Verbündete können eine andere Position erhalten.</p>
      <div class="form-group"><label>Initiative</label><select name="mode"><option value="table" ${previous?.mode!=='static'?'selected':''}>Grundregel: Liste / Tischreihenfolge (S. 178)</option><option value="static" ${previous?.mode==='static'?'selected':''}>Optional: statisch nach Beweglichkeit / Bonus (S. 181)</option></select></div>
      <div class="form-group"><label>Erste Aktion</label><select name="first">${list.map(c=>`<option value="${escape(c.id)}" ${previous?.first===c.id?'selected':''}>${escape(c.name)}</option>`).join('')}</select></div>
      <div class="form-group"><label>Richtung der Listenreihenfolge</label><select name="direction"><option value="roll" ${!previous||previous.pendingDirection?'selected':''}>Nach erster Aktion einmal 1W6: gerade aufsteigend, ungerade absteigend</option><option value="forward" ${previous&&!previous.reverse&&!previous.pendingDirection?'selected':''}>Aufsteigend (bereits ermittelt)</option><option value="reverse" ${previous?.reverse&&!previous.pendingDirection?'selected':''}>Absteigend (bereits ermittelt)</option></select></div>
      ${list.map((c,i)=>`<div class="form-group"><label>${escape(c.name)} · Wert ${initiativeValue(c)}</label><input aria-label="Position ${escape(c.name)}" type="number" name="position${i}" value="${integer(previous?.positions?.[c.id],c.actor?.type==='character'?characters.indexOf(c)+1:characters.length+1)}" min="1" step="1"><input aria-label="Interne Reihenfolge ${escape(c.name)}" title="Interne Reihenfolge bei gleicher Position" type="number" name="tie${i}" value="${integer(previous?.tieOrder?.[c.id],i+1)}" min="1" step="1"></div>`).join('')}
      <p>Erste Zahl: Position; zweite Zahl: interne Reihenfolge. Gleiche Position = gemeinsame Gruppe. Bei statischer Initiative sind Positionen nur die frei wählbare Reihenfolge bei gleichem Wert. Spielfiguren haben bei gleichem Wert Vorrang vor Nebenfiguren. Sonderinitiativen und Überraschung bleiben manuell.</p>`,ok:{label:'Reihenfolge festlegen'}});
  if(!input)return false;
  if(combat.started)throw new TurnRuleError('Der Kampf wurde inzwischen gestartet.');
  if(members(combat).map(c=>c.id).join(',')!==list.map(c=>c.id).join(','))throw new TurnRuleError('Die Kampfteilnehmer wurden inzwischen geändert. Bitte die Einrichtung erneut öffnen.');
  if(!['table','static'].includes(input.mode)||!['roll','forward','reverse'].includes(input.direction))throw new TurnRuleError('Ungültige Initiativauswahl.');
  const positions=Object.fromEntries(list.map((c,i)=>[c.id,Math.max(1,integer(input[`position${i}`],i+1))]));
  const tieOrder=Object.fromEntries(list.map((c,i)=>[c.id,Math.max(1,integer(input[`tie${i}`],i+1))]));
  const die=null,reverse=input.direction==='reverse',pendingDirection=input.mode==='table'&&input.direction==='roll';
  const orders=initiativeOrder(list,{mode:input.mode,first:input.first,positions,tieOrder,reverse});
  await combat.update({'flags.midgard6.initiative':{mode:input.mode,first:input.first,positions,tieOrder,reverse,die,pendingDirection,...orders}});
  await combat.updateEmbeddedDocuments('Combatant',list.map(c=>({_id:c.id,initiative:initiativeValue(c)})));
  combat.setupTurns?.();refresh();return true;
}
export async function rollDirection(combat) {
  if(!game.user.isGM)throw new TurnRuleError('Die SL würfelt die Richtung.');
  combat=liveCombat(combat);
  let p=profile(combat);if(!active(combat)||!p?.pendingDirection)return false;
  const key=`direction:${combat.id}`;if(busy.has(key))return false;busy.add(key);
  try {
    const epoch=integer(combat.flags?.midgard6?.roundEpoch),round=combat.round;
    const starter=members(combat).find(c=>c.id===p.first),current=combat.combatant;
    if(!starter||!turnBudget(combat,starter).actionUsed) {
      // Recover existing encounters whose native turn order started another figure.
      const budget=current?turnBudget(combat,current):null;
      if(round!==1||!current||current.id===p.first||!budget.actionUsed||budget.defending)
        throw new TurnRuleError(`Zuerst die erste Aktion${starter?` von ${starter.name}`:''} durchführen oder im Tracker als verbraucht markieren.`);
      if(!await foundry.applications.api.DialogV2.confirm({window:{title:'Beginnende Figur abgleichen'},rejectClose:false,
        content:`<p>Im Tracker hat <strong>${escape(current.name)}</strong> die Aktion bereits verbraucht. Als Beginn gespeichert ist ${escape(starter?.name??'eine andere Figur')}. Soll ${escape(current.name)} als tatsächliche beginnende Figur übernommen werden?</p>`}))return false;
      combat=liveCombat(combat);p=profile(combat);
      if(!p?.pendingDirection||combat.round!==round||integer(combat.flags?.midgard6?.roundEpoch)!==epoch||combat.combatant?.id!==current.id||!turnBudget(combat,combat.combatant).actionUsed)
        throw new TurnRuleError('Der Kampf wurde inzwischen geändert. Bitte den Richtungswurf erneut öffnen.');
      p={...p,first:current.id};
    }
    const roll=await new Roll('1d6').evaluate();
    combat=liveCombat(combat);
    if(!profile(combat)?.pendingDirection||combat.round!==round||integer(combat.flags?.midgard6?.roundEpoch)!==epoch)throw new TurnRuleError('Der Kampf wurde inzwischen geändert.');
    const reverse=roll.total%2===1,orders=initiativeOrder(members(combat),{...p,reverse});
    await combat.update({'flags.midgard6.initiative':{...p,reverse,die:roll.total,pendingDirection:false,...orders}});
    combat.setupTurns?.();
    const firstIndex=combat.turns?.findIndex(c=>c.id===p.first);
    if(firstIndex>=0&&combat.turn!==firstIndex)await combat.update({turn:firstIndex});
    await roll.toMessage({flavor:`M6-Initiative: ${roll.total} · Listenreihenfolge ${reverse?'absteigend':'aufsteigend'}.`});refresh();return true;
  }finally{busy.delete(key);}
}
export function syncTurnMarkers(combat) {
  if(!profile(combat)||combat.isActive===false||globalThis.canvas?.ready===false)return;
  combat._updateTurnMarkers?.();
}
export function createCombatClass(Base) {
  return class M6Combat extends Base {
    _sortCombatants(a,b) {
      const p=profile(this);if(!p)return super._sortCombatants(a,b);
      const order=this.round<=1?p.firstRound:p.laterRounds;
      const rank=id=>{const index=order.indexOf(id);return index<0?order.length:index;};
      return rank(a.id)-rank(b.id)||a.id.localeCompare(b.id);
    }
    async rollInitiative(ids,options={}) {
      if(!game.user.isGM)return ui.notifications.warn('Die Initiative richtet die SL ein.');
      if(!profile(this)){await configureInitiative(this);return this;}
      if(this.started&&profile(this).pendingDirection){await rollDirection(this);return this;}
      const requested=new Set(Array.isArray(ids)?ids:[ids]);
      await this.updateEmbeddedDocuments('Combatant',members(this).filter(c=>requested.has(c.id)).map(c=>({_id:c.id,initiative:initiativeValue(c)})));
      return this;
    }
    async startCombat() {
      if(!game.user.isGM)return;
      const p=profile(this),roster=members(this).map(c=>c.id).sort().join(',');
      if((!p||[...p.firstRound].sort().join(',')!==roster)&&!await configureInitiative(this))return;
      this.setupTurns?.();
      const result=await super.startCombat();
      this.setupTurns?.();
      const index=this.turns.findIndex(c=>c.id===profile(this)?.first);
      if(index>=0&&this.turn!==index)await this.update({turn:index});
      return result;
    }
    async nextTurn() {
      if(profile(this)?.pendingDirection){ui.notifications.warn('Nach der ersten Aktion zuerst die Listenrichtung würfeln.');return this;}
      return super.nextTurn();
    }
    async nextRound() {
      if(profile(this)?.pendingDirection){ui.notifications.warn('Zuerst die erste Aktion und den Richtungswurf abschließen.');return this;}
      return super.nextRound();
    }
    _onUpdate(changed,options,userId) {
      if(changed.round!==undefined||changed.flags?.midgard6?.initiative||changed['flags.midgard6.initiative'])this.setupTurns?.();
      const result=super._onUpdate(changed,options,userId);
      const relevant=changed.turn!==undefined||changed.round!==undefined||changed.flags?.midgard6?.initiative||changed['flags.midgard6.initiative'];
      if(result?.then)return result.then(value=>{if(relevant)syncTurnMarkers(this);return value;});
      if(relevant)syncTurnMarkers(this);
      return result;
    }
    async _preUpdate(changed,options,user) {
      if(await super._preUpdate(changed,options,user)===false)return false;
      if(changed.round!==undefined&&changed.round!==this.round) {
        changed.flags??={};changed.flags.midgard6??={};
        changed.flags.midgard6.roundEpoch=integer(this.flags?.midgard6?.roundEpoch)+1;
      }
    }
  };
}
export function renderTurnTracker(app,html) {
  const root=html?.querySelector?html:html?.[0],combat=app.viewed?liveCombat(app.viewed):null;
  if(!root||!combat)return;
  root.querySelector('.m6-turn-panel')?.remove();
  const doc=root.ownerDocument,panel=doc.createElement('section');panel.className='m6-turn-panel';
  const title=doc.createElement('strong');title.textContent='M6 · Aktionen und Bewegung';panel.append(title);
  const addButton=(parent,label,callback)=>{const b=doc.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',async e=>{e.preventDefault();e.stopPropagation();b.disabled=true;try{await callback();}catch(error){if(!error.m6Expected)console.error('M6 | Tracker',error);ui.notifications.warn(error.message);}finally{b.disabled=false;}});parent.append(b);return b;};
  if(!combat.started&&game.user.isGM)addButton(panel,'Reihenfolge festlegen',()=>configureInitiative(combat));
  if(combat.started&&game.user.isGM&&profile(combat)?.pendingDirection)addButton(panel,'Nach erster Aktion: Richtung würfeln',()=>rollDirection(combat));
  const hint=doc.createElement('p');hint.textContent=profile(combat)?`${profile(combat).mode==='static'?'Statische Initiative':'Listenreihenfolge'} · ${combat.started?'Runde '+combat.round:'bereit zum Start'}`:'Zuerst Reihenfolge festlegen; danach Kampf starten.';if(profile(combat)?.pendingDirection)hint.textContent+=' · Richtung folgt nach erster Aktion';panel.append(hint);
  const visibleToUser=c=>c.visible!==false&&(!c.hidden||game.user.isGM);
  if(active(combat)) {
    const ordered=combat.turns??members(combat),current=combat.combatant;
    const explanation=doc.createElement('p');
    explanation.textContent=profile(combat).pendingDirection?'Der W6 legt nach der ersten Aktion einmalig die Laufrichtung dieser Liste fest.':profile(combat).mode==='table'?`${profile(combat).die?`W6 ${profile(combat).die}: `:''}Liste ${profile(combat).reverse?'absteigend':'aufsteigend'}. ${ordered.length===2&&ordered.every(visibleToUser)?'Bei zwei Teilnehmern bleibt der Wechsel gleich.':''}`:'Statische Reihenfolge nach Beweglichkeit / Bonus.';
    panel.append(explanation);
    const order=doc.createElement('p');order.textContent=`Reihenfolge: ${ordered.filter(visibleToUser).map(c=>c.name).join(' → ')}`;panel.append(order);
    if(current&&visibleToUser(current)){const turn=doc.createElement('strong');turn.textContent=`Am Zug: ${current.name}`;panel.append(turn);}
  }
  if(active(combat))for(const c of combat.turns??members(combat)) {
    if(c.visible===false||c.hidden&&!game.user.isGM)continue;
    const budget=turnBudget(combat,c),row=doc.createElement('div');row.className='m6-turn-row';
    const label=doc.createElement('p');label.textContent=`${c.name}: Aktion ${budget.actionUsed?'verbraucht':'frei'} · Bewegungen frei: ${(budget.movementUsed?0:1)+integer(budget.extraMovement)}${budget.defending?' · Verteidigungshaltung':''}`;row.append(label);
    if(writable(c)) {
      const effects=ongoingSpells(c.actor);
      if(effects.length){const notice=doc.createElement('p');notice.textContent=effects.map(e=>`${e.name}: ${e.remainingRounds===null?'Dauer manuell':`${e.remainingRounds} Runden verbleibend`}${e.concentrating?' · Konzentration':''}`).join(' | ');row.append(notice);}
      const unavailable=combat.combatant?.id!==c.id||c.defeated||c.isDefeated||conditionState(c.actor).incapacitated;
      addButton(row,'Aktion verbrauchen',()=>spendTurn(combat,c,'action')).disabled=unavailable||budget.actionUsed;
      addButton(row,'Bewegung verbrauchen',()=>spendTurn(combat,c,'movement')).disabled=unavailable||(budget.movementUsed&&integer(budget.extraMovement)===0);
      addButton(row,'Rennen: Aktion → Bewegung',()=>spendTurn(combat,c,'run')).disabled=unavailable||budget.actionUsed;
      if(game.user.isGM)addButton(row,'Verbrauch korrigieren',async()=>{
        if(!await foundry.applications.api.DialogV2.confirm({window:{title:'Verbrauch zurücksetzen'},content:`<p>Aktion, Bewegung und Verteidigungshaltung für ${escape(c.name)} in dieser Runde zurücksetzen?</p>`,rejectClose:false}))return;
        await c.update({'flags.midgard6.economy':{...turnBudget(combat,c),actionUsed:false,movementUsed:false,extraMovement:0,defending:false,actionReceipt:'',movementReceipt:''}});refresh();
      });
    }
    panel.append(row);
  }
  root.append(panel);
}
