import {diceFormula,evaluateCheck,integer,isFumble} from './rules.mjs';
import {resultHTML} from './results.mjs';
import {escape} from './html.mjs';
import {FateError,rememberFateActor,fateActor,fateRecord,fateRevision,effectiveCheck,effectiveDamage,usableCoins,withFateLock,checkClosed,damageSealed,sealFateDamage} from './fate-state.mjs';
const visible=m=>m&&m.visible!==false&&m.isContentVisible;
const refresh=()=>ui.chat?.render({force:true});
const fateResultHTML=outcome=>resultHTML(outcome).replace('</strong>',' · SchiM genutzt</strong>');
/** Actor flag updates do not rebuild existing V14 chat cards by themselves. */
export async function refreshFateDisplays(actor,changed) {
  const flags=changed.flags?.midgard6,keys=Object.keys(changed);
  if(!flags?.fateRolls&&!flags?.fateAwards&&!keys.some(k=>k.startsWith('flags.midgard6.fateRolls')||k.startsWith('flags.midgard6.fateAwards')))return;
  const messages=game.messages?.filter?.(()=>true)??[];
  const sources=new Set(messages.filter(m=>(m.flags?.midgard6?.check?.actorUuid??m.flags?.midgard6?.damage?.actorUuid)===actor.uuid).map(m=>m.id));
  for(const message of messages){
    const f=message.flags?.midgard6??{};
    if(!sources.has(message.id)&&!sources.has(f.spellResponse?.spellId)&&!sources.has(f.defense?.attackId)&&!f.spell?.targets?.some(t=>t.uuid===actor.uuid)&&!f.attack?.targets?.some(t=>t.uuid===actor.uuid))continue;
    if(!visible(message)||message.logged===false)continue;
    await ui.chat?.updateMessage?.(message,{notify:false});
  }
}
const comparative=m=>!!(m.flags?.midgard6?.contest||m.flags?.midgard6?.contestResponse||m.flags?.midgard6?.manualAttack||m.flags?.midgard6?.manualSpell&&m.flags.midgard6.manualSpell.mode!=='normal'||m.flags?.midgard6?.attack||m.flags?.midgard6?.defense||m.flags?.midgard6?.spellResponse||m.flags?.midgard6?.spell&&m.flags.midgard6.spell.mode!=='normal');
const audience=m=>({whisper:(m.whisper??[]).map(u=>typeof u==='string'?u:u.id),blind:!!m.blind});
async function actorFor(message) {
  const uuid=message.flags?.midgard6?.check?.actorUuid??message.flags?.midgard6?.damage?.actorUuid;
  const doc=await fromUuid(uuid);const actor=doc?.documentName==='Token'?doc.actor:doc;
  if(!actor?.isOwner||actor.type!=='character')throw new FateError('Schicksalsmünzen kann nur die SL oder der Besitzer dieser Spielfigur verbuchen.');
  return rememberFateActor(actor);
}
// Fluch der Verderbnis (S. 207): kritischer Misserfolg beim Wirken eines verdorbenen Zaubers.
export const corruptSpell=message=>{const f=message.flags?.midgard6??{};return (f.spell??f.manualSpell)?.origin==='Verdorben';};
// Das beim Wurf gespeicherte Budget und der aktuelle Bestand begrenzen die angebotenen Aktionen.
export function fateChoices(message,actor=fateActor(message)) {
  if(message.blind||(message.whisper??[]).length)return [];
  const check=effectiveCheck(message),damage=effectiveDamage(message),record=fateRecord(message),budget=check?.fate??damage?.fate;
  if(!actor||actor.type!=='character'||!budget)return [];
  if(record?.status==='pending')return ['resume'];
  const modes=[];
  if(isFumble(check)&&!actor.flags?.midgard6?.fateAwards?.[message.id]?.['r'+fateRevision(message)])modes.push(corruptSpell(message)?'curse':'award');
  const current=integer(actor.flags?.midgard6?.fateActionSerial)===budget.serial;
  if(!current||usableCoins(actor,budget)<1||check&&checkClosed(message)||damage&&damageSealed(message))return modes;
  if(!isFumble(check))modes.push('reroll');
  if(check?.outcome==='failure'&&!comparative(message))modes.push('convert');
  return modes;
}
// Ausgabe und Ergebnis liegen bereits als ausstehende Buchung am Actor. Die Vorgangs-ID
// erlaubt das Wiederaufnehmen einer fehlgeschlagenen Chatmeldung ohne erneuten Münzabzug.
async function publish(message,actor,record) {
  const existing=game.messages?.find?.(m=>m.flags?.midgard6?.fateAudit?.operation===record.operation);
  let audit=existing;
  const data={...audience(message),speaker:message.speaker,flavor:`<div class="m6-fate-audit"><strong>Schicksalsmünze: ${record.mode==='convert'?'Misserfolg abgewendet':'Wurf wiederholt'}</strong><p>1 Schicksalsmünze ausgegeben. ${record.check?`Gültig: W20 ${record.check.face} + ${record.check.bonus} = ${record.check.total}.`: `Gültiger Schaden: ${record.damage.amount}.`}</p>${record.check?(comparative(message)?'<p>Die Trefferentscheidung ergibt sich aus dem Vergleich mit dem Gegenwurf.</p>':resultHTML(record.check.outcome)):''}<p>Die ursprüngliche Karte verwendet dieses Ergebnis. Keine erneuten AP- oder Aktionskosten.</p></div>`,flags:{midgard6:{fateAudit:{sourceId:message.id,actorUuid:actor.uuid,operation:record.operation}}}};
  if(!audit) {
    const prepared=record.roll?await Roll.fromData(record.roll).toMessage(data,{create:false}):data;
    audit=await ChatMessage.create({...prepared,...audience(message)});
  }
  if(!audit?.id)throw new FateError('Die Buchung ist gespeichert, aber die Chatmeldung fehlt. Über „Buchung abschließen“ erneut versuchen; es wird keine weitere Münze abgezogen.');
  await actor.update({[`flags.midgard6.fateRolls.${message.id}`]:{...record,status:'ready',auditId:audit.id}});await refreshFateDisplays(actor,{flags:{midgard6:{fateRolls:true}}});refresh();return record;
}
export async function useFate(message,mode) {
  if(!visible(message)||!message.id)return;
  try {
    let actor=await actorFor(message);
    return await withFateLock(actor,async()=>{
      const allowed=fateChoices(message,actor);if(!allowed.includes(mode))throw new FateError('Diese Schicksalsmünzen-Option ist für den aktuellen Wurf nicht mehr verfügbar.');
      if(mode==='resume')return publish(message,actor,fateRecord(message));
      const revision=fateRevision(message),serial=integer(actor.flags?.midgard6?.fateActionSerial);
      const text=mode==='curse'?'Fluch der Verderbnis: 1 Schicksalsmünze verlieren (statt zu erhalten)? Ohne Münzen sinkt der Startwert je Sitzung um 1 bis zum nächsten Grad.':mode==='award'?'1 Schicksalsmünze für diesen kritischen Misserfolg gutschreiben? Sie ist frühestens für die nächste Aktion verfügbar.':mode==='convert'?'1 Schicksalsmünze ausgeben und diesen Misserfolg in einen geringen Erfolg umwandeln? Die Folgen bestimmt die SL.':'1 Schicksalsmünze ausgeben und den gesamten Wurf mit denselben Vor-/Nachteilen wiederholen? Das neue Ergebnis zählt auch dann, wenn es schlechter ist.';
      if(!await foundry.applications.api.DialogV2.confirm({window:{title:'Schicksalsmünze'},content:`<p>${text}</p>`,rejectClose:false}))return;
      actor=await actorFor(message);
      if(fateRevision(message)!==revision||integer(actor.flags?.midgard6?.fateActionSerial)!==serial||!fateChoices(message,actor).includes(mode))throw new FateError('Der Wurf oder Münzstand wurde inzwischen geändert. Bitte neu öffnen.');
      if(mode==='curse') {
        const coins=Math.max(0,integer(actor.system.coins));
        await actor.update({...(coins>0?{'system.coins':coins-1,'flags.midgard6.fateSpent':integer(actor.flags?.midgard6?.fateSpent)+1}:{'system.coinStart':Math.max(0,integer(actor.system.coinStart,3)-1)}),[`flags.midgard6.fateAwards.${message.id}.r${revision}`]:'curse'},{m6CoinAutomation:true});refresh();return;
      }
      if(mode==='award') {
        await actor.update({'system.coins':Math.max(0,integer(actor.system.coins))+1,[`flags.midgard6.fateAwards.${message.id}.r${revision}`]:true},{m6CoinAutomation:true});refresh();return;
      }
      const check=effectiveCheck(message),damage=effectiveDamage(message);let roll=null,newCheck=null,newDamage=null;
      if(mode==='convert')newCheck={...check,outcome:'partial',fateConverted:true};
      else {
        const formula=check?`${diceFormula(check.advantages,check.disadvantages)} + ${check.bonus}`:damage.formula;
        if(!formula||!Roll.validate(formula))throw new FateError('Keine gültige gespeicherte Würfelformel vorhanden.');
        roll=await new Roll(formula,damage?.rollInputData??{}).evaluate();
        if(check){const face=roll.dice[0]?.results.find(r=>r.active&&!r.discarded)?.result;if(!face)throw new FateError('Kein gültiger W20 im Wiederholungswurf.');newCheck={...check,...evaluateCheck(face,check.bonus,check.fumbleMax??1),fateConverted:false};}
        else newDamage={...damage,amount:Math.max(0,integer(roll.total))};
      }
      actor=await actorFor(message);
      if(!fateChoices(message,actor).includes(mode)||fateRevision(message)!==revision)throw new FateError('Der Wurf wurde inzwischen abgeschlossen oder geändert. Keine Münze ausgegeben.');
      const previous=fateRecord(message),operation=foundry.utils.randomID();
      const record={revision:revision+1,status:'pending',mode,operation,check:newCheck,damage:newDamage,roll:roll?.toJSON()??null,auditId:'',history:[...(previous?.history??[]),{revision,mode:previous?.mode??'original',check:check??null,damage:damage??null,auditId:previous?.auditId??''}],time:Date.now()};
      await actor.update({'system.coins':Math.max(0,integer(actor.system.coins)-1),'flags.midgard6.fateSpent':integer(actor.flags?.midgard6?.fateSpent)+1,[`flags.midgard6.fateRolls.${message.id}`]:record},{m6CoinAutomation:true});
      return publish(message,actor,record);
    });
  }catch(error){if(!error.m6Expected)console.error('M6 | Schicksalsmünze',error);ui.notifications.warn(error.message);}
}
export function renderFateActions(message,html) {
  if(!visible(message)||message.blind||(message.whisper??[]).length||html.querySelector('.m6-fate-actions'))return;
  const check=effectiveCheck(message),damage=effectiveDamage(message);if(!(check?.fate||damage?.fate))return;
  const actor=fateActor(message),record=fateRecord(message),doc=html.ownerDocument,panel=doc.createElement('div');panel.className='m6-fate-actions';
  const note=doc.createElement('p');
  note.textContent=record?record.status==='pending'?'Schicksalsmünze bereits verbucht. Chatbuchung noch abschließen.':check?`Gültiger Wurf nach Schicksalsmünze: W20 ${check.face} + ${check.bonus} = ${check.total}. Ursprünglicher Wurf bleibt im Protokoll.`:`Gültiger Schaden nach Schicksalsmünze: ${damage.amount}. Ursprünglicher Wurf bleibt im Protokoll.`:'Schicksalsmünzen: vor Abwicklung der Folgen einsetzen.';panel.append(note);
  if(record?.status==='ready'&&check&&!comparative(message)){const result=doc.createElement('div');result.innerHTML=fateResultHTML(check.outcome);panel.append(result);}
  const button=(label,action)=>{const b=doc.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',async event=>{event.preventDefault();event.stopPropagation();b.disabled=true;try{await action();}finally{b.disabled=false;}});panel.append(b);};
  if(record?.status==='ready'&&check&&!comparative(message)) {const original=html.querySelector('.m6-roll .m6-result')??html.querySelector('.m6-result');if(original)original.outerHTML=fateResultHTML(check.outcome);}
  if(actor?.flags?.midgard6?.fateAwards?.[message.id]?.['r'+fateRevision(message)]==='curse') {const cursed=doc.createElement('p');cursed.textContent='Fluch der Verderbnis verbucht: 1 Schicksalsmünze verloren (oder Startwert je Sitzung gesenkt).';panel.append(cursed);}
  else if(actor?.flags?.midgard6?.fateAwards?.[message.id]?.['r'+fateRevision(message)]) {const credited=doc.createElement('p');credited.textContent='+1 Schicksalsmünze für diesen kritischen Misserfolg gutgeschrieben. Frühestens für die nächste Aktion verfügbar.';panel.append(credited);}
  if(actor?.isOwner) {
    const budget=check?.fate??damage?.fate,balance=doc.createElement('p');balance.textContent=`Für diesen Wurf verfügbare SchiM: ${usableCoins(actor,budget)} · Vorrat: ${Math.max(0,integer(actor.system.coins))}`;panel.append(balance);
    if(budget.serial!==integer(actor.flags?.midgard6?.fateActionSerial)){const closed=doc.createElement('p');closed.textContent='Eine spätere Aktion wurde bereits begonnen; dieser Wurf kann nicht mehr geändert werden.';panel.append(closed);}
    const labels={curse:'−1 SchiM: Fluch der Verderbnis',reroll:'1 SchiM: ganzen Wurf wiederholen',convert:'1 SchiM: geringer Erfolg',award:'+1 SchiM: kritischer Misserfolg',resume:'Buchung abschließen (bereits bezahlt)'};
    for(const mode of fateChoices(message,actor))button(labels[mode],()=>useFate(message,mode));
    if(damage&&!damageSealed(message))button('Schaden freigeben (danach kein Neuwurf)',async()=>{try{if(await foundry.applications.api.DialogV2.confirm({window:{title:'Schaden freigeben'},content:'<p>Schaden zur Anwendung freigeben und die Möglichkeit eines Neuwurfs schließen?</p>',rejectClose:false})){await sealFateDamage(message);refresh();}}catch(error){ui.notifications.warn(error.message);}});
  }
  if(damage&&damageSealed(message)){const seal=doc.createElement('p');seal.textContent='Schaden freigegeben; Neuwurf gesperrt.';panel.append(seal);}
  (html.querySelector('.message-content')??html).append(panel);
}
