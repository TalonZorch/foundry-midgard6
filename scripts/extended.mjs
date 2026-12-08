// Erweiterte Erfolgswürfe (EEW), GRW S. 172–173, 310–311. Verhandlungen enden zusätzlich,
// sobald der Fortschritt die Komplexität erreicht (S. 254) – als Option je Vorhaben.
// Die Karte speichert nur das Vorhaben. Phasen sind eigene EW-Nachrichten mit Verweis auf die Karte;
// Fortschritt und Ausgang werden stets aus den wirksamen Würfen (inkl. Schicksalsmünzen) berechnet.
import {effectiveCheck} from './fate-state.mjs';
import {rollCheck} from './rolls.mjs';
import {SKILLS} from './config.mjs';
import {escape} from './html.mjs';
import {integer,extendedState,EXTENDED_COMPLEXITY,EXTENDED_MAX_PHASES,EXTENDED_RESULTS,OUTCOMES} from './rules.mjs';
const {DialogV2}=foundry.applications.api;
const visible=m=>m&&m.visible!==false&&m.isContentVisible;

export function phaseMessages(cardId) {
  return (game.messages?.contents??[]).filter(m=>m.flags?.midgard6?.extendedPhase?.cardId===cardId).sort((a,b)=>(a.timestamp??0)-(b.timestamp??0));
}
/** Aktueller Stand eines EEW aus Karte und Phasenwürfen. */
export function extendedSummary(card) {
  const data=card.flags?.midgard6?.extended;if(!data)return null;
  const phases=phaseMessages(card.id).slice(0,EXTENDED_MAX_PHASES).map(m=>({message:m,check:effectiveCheck(m)})).filter(p=>p.check);
  const state=extendedState(data.base,phases.map(p=>p.check.outcome));
  const reached=data.earlyEnd&&state.progress>=state.complexity;
  const finished=!!data.closed||phases.length>=EXTENDED_MAX_PHASES||reached;
  return {...state,phases,finished,reached,closed:!!data.closed,title:data.title,base:integer(data.base),earlyEnd:!!data.earlyEnd};
}

export async function startExtended(actor) {
  if(!actor?.isOwner)return;
  const input=await DialogV2.input({window:{title:'Erweiterter Erfolgswurf'},rejectClose:false,position:{width:480},
    content:`<div class="form-group"><label>Vorhaben</label><input name="title" type="text" value="" placeholder="z. B. Einbruch beim Kaufmann"></div>
    <div class="form-group"><label>Komplexität (S. 172)</label><select name="base">${Object.entries(EXTENDED_COMPLEXITY).map(([v,l])=>`<option value="${v}" ${v==='4'?'selected':''}>${escape(l)} (${v})</option>`).join('')}</select></div>
    <div class="form-group"><label>Abweichende Komplexität</label><input name="custom" type="number" min="1" step="1" value="" placeholder="leer = Auswahl oben"></div>
    <label><input type="checkbox" name="earlyEnd"> Endet, sobald der Fortschritt die Komplexität erreicht (Verhandlung, S. 254)</label>
    <p>Bis zu drei Phasen mit je einem EW. Die Fertigkeit legt die SL je Phase fest; andere Figuren können eine Phase übernehmen. Nachteile wirken immer, ein Vorteil nur einmal im ganzen EEW (S. 173) – bitte bei der Eingabe beachten.</p>`,
    ok:{label:'EEW beginnen'}});
  if(!input)return;
  const base=Math.max(1,integer(input.custom)||integer(input.base,4));
  const title=String(input.title??'').trim()||'Vorhaben';
  return ChatMessage.create({speaker:ChatMessage.getSpeaker({actor}),content:`<div class="m6-extended"><strong>Erweiterter Erfolgswurf: ${escape(title)}</strong><p>Komplexität ${base}${EXTENDED_COMPLEXITY[base]?` (${escape(EXTENDED_COMPLEXITY[base])})`:''}${input.earlyEnd?' · endet bei Erreichen der Komplexität':''}.</p></div>`,
    flags:{midgard6:{extended:{actorUuid:actor.uuid,title,base,earlyEnd:input.earlyEnd===true,closed:false}}}});
}

export async function rollPhase(card) {
  const summary=extendedSummary(card);
  if(!summary||summary.finished)return ui.notifications.warn('Dieser erweiterte Erfolgswurf ist bereits abgeschlossen.');
  const actors=game.actors.filter(a=>a.isOwner&&['character','npc'].includes(a.type));
  if(!actors.length)return ui.notifications.warn('Keine eigene Figur für diese Phase verfügbar.');
  const initiator=card.flags.midgard6.extended.actorUuid;
  const phase=summary.phases.length+1;
  const input=await DialogV2.input({window:{title:`EEW · Phase ${phase}`},rejectClose:false,
    content:`<div class="form-group"><label>Figur (Zusammenarbeit möglich)</label><select name="actor">${actors.map(a=>`<option value="${a.id}" ${a.uuid===initiator?'selected':''}>${escape(a.name)}</option>`).join('')}</select></div>
    <div class="form-group"><label>Fertigkeit (von der SL benannt)</label><select name="skill">${Object.entries(SKILLS).map(([k,l])=>`<option value="${k}">${escape(l)}</option>`).join('')}</select></div>`,
    ok:{label:'Phase würfeln'}});
  if(!input)return;
  const actor=game.actors.get(input.actor),skill=Object.hasOwn(SKILLS,input.skill)?input.skill:null;
  if(!actor?.isOwner||!skill)return;
  const value=actor.type==='npc'?actor.system.bonus:actor.system.skills[skill];
  return rollCheck(actor,{label:`EEW ${summary.title} · Phase ${phase} · ${SKILLS[skill]}`,value,skill:actor.type==='npc'?null:skill,context:{
    flags:{extendedPhase:{cardId:card.id,phase}},
    content:`<p>Phase ${phase} von ${EXTENDED_MAX_PHASES}. Stand: Fortschritt ${summary.progress} / Komplexität ${summary.complexity}.</p>`,
    validate:async()=>{const now=extendedSummary(game.messages.get(card.id));if(!now||now.finished||now.phases.length!==phase-1){ui.notifications.warn('Der EEW wurde inzwischen fortgeführt oder abgeschlossen.');return false;}return true;}}});
}

export async function closeExtended(card) {
  if(!card.isOwner)return ui.notifications.warn('Nur die SL oder wer den EEW begonnen hat, kann ihn beenden.');
  if(!await DialogV2.confirm({window:{title:'EEW beenden'},content:'<p>Den erweiterten Erfolgswurf jetzt abbrechen und mit dem bisherigen Fortschritt auswerten (S. 172)?</p>',rejectClose:false}))return;
  await card.update({'flags.midgard6.extended.closed':true});
}

export function renderExtendedActions(message,html) {
  if(!visible(message)||!message.flags?.midgard6?.extended||html.querySelector('.m6-extended-state'))return;
  const s=extendedSummary(message),doc=html.ownerDocument,panel=doc.createElement('div');panel.className='m6-extended-state';
  const rows=s.phases.map((p,i)=>`<li>Phase ${i+1}: ${escape(p.message.speaker?.alias??'')} · W20 ${p.check.face} + ${p.check.bonus} = ${p.check.total} · ${escape(OUTCOMES[p.check.outcome]??p.check.outcome)}${p.check.fateConverted?' (Schicksalsmünze)':''}</li>`).join('');
  panel.innerHTML=`<ol class="m6-extended-phases">${rows}</ol><p><strong>Fortschritt ${s.progress}</strong> · Komplexität ${s.complexity}${s.complexity!==s.base?` (Basis ${s.base})`:''} · Phasen ${s.phases.length}/${EXTENDED_MAX_PHASES}</p>`
    +(s.finished?`<p class="m6-extended-result"><strong>Ausgang: ${escape(EXTENDED_RESULTS[s.result])}</strong>${s.reached&&!s.closed&&s.phases.length<EXTENDED_MAX_PHASES?' (Komplexität erreicht)':s.closed?' (abgebrochen)':''}</p>`
      :`<p>Zwischenstand bei Abbruch: ${escape(EXTENDED_RESULTS[s.result])}.</p>`);
  if(!s.finished) {
    const button=(label,fn)=>{const b=doc.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',async e=>{e.preventDefault();b.disabled=true;try{await fn();}catch(error){console.error('M6 | EEW',error);ui.notifications.warn(error.message);}finally{b.disabled=false;}});panel.append(b);};
    button(`Phase ${s.phases.length+1} würfeln`,()=>rollPhase(message));
    if(message.isOwner)button('EEW abbrechen und auswerten',()=>closeExtended(message));
  }
  (html.querySelector('.message-content')??html).append(panel);
}

/** Offene und abgeschlossene EEW-Karten im Chatprotokoll neu darstellen (Foundry 14: updateMessage, kein Voll-Render). */
export async function refreshExtendedCards(cardId=null) {
  for(const card of game.messages?.contents??[]) {
    if(!card.flags?.midgard6?.extended||(cardId&&card.id!==cardId)||!visible(card))continue;
    await ui.chat?.updateMessage?.(card,{notify:false});
  }
}
