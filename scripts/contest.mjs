// Allgemeiner vergleichender Erfolgswurf (VEW), GRW S. 170–171: zwei Figuren würfeln gegeneinander,
// das höhere Ergebnis setzt sich durch (19 oder weniger: geringer Erfolg, ab 20 Erfolg, ab 30 oder
// gewürfelte 20 kritisch; Augenzahl 1 verliert; Gleichstand = Patt). Die Karte speichert nur die
// Herausforderung; der Gegenwurf ist eine eigene Nachricht. Ausgewertet wird stets aus den wirksamen
// Würfen (Schicksalsmünzen-Neuwurf zählt; Umwandlung ist im VEW gesperrt, S. 174).
import {effectiveCheck} from './fate-state.mjs';
import {rollCheck} from './rolls.mjs';
import {selectedTargets} from './damage.mjs';
import {SKILLS,RESISTANCES} from './config.mjs';
import {escape} from './html.mjs';
import {compareChecks,OUTCOMES} from './rules.mjs';
const {DialogV2}=foundry.applications.api;
const visible=m=>m&&m.visible!==false&&m.isContentVisible;
export const CHECK_CHOICES=Object.freeze({...Object.fromEntries(Object.entries(SKILLS).map(([k,l])=>[`skill:${k}`,l])),...Object.fromEntries(Object.entries(RESISTANCES).map(([k,l])=>[`resistance:${k}`,`Resistenz · ${l}`]))});

/** Wert und Wurfart einer Figur für eine Auswahl wie "skill:stealth". */
export function checkFor(actor,choice) {
  const [group,key]=String(choice??'').split(':');
  const label=CHECK_CHOICES[choice]??'Erfolgswurf';
  if(actor.type==='npc')return {label,value:actor.system.bonus,skill:null,resistance:null};
  if(group==='resistance'&&key in RESISTANCES)return {label,value:actor.system.resistances[key],skill:null,resistance:key};
  if(group==='skill'&&key in SKILLS)return {label,value:actor.system.skills[key],skill:key,resistance:null};
  return null;
}
const options=(selected='',blank='')=>`${blank?`<option value="">${escape(blank)}</option>`:''}${Object.entries(CHECK_CHOICES).map(([k,l])=>`<option value="${k}" ${k===selected?'selected':''}>${escape(l)}</option>`).join('')}`;

export async function startContest(actor) {
  if(!actor?.isOwner)return;
  const targets=selectedTargets();
  const input=await DialogV2.input({window:{title:'Vergleichender Erfolgswurf (VEW)'},rejectClose:false,position:{width:480},
    content:`<p>Beide Seiten würfeln; das höhere Ergebnis setzt sich durch (S. 170). Aktiver Widerstand: Fertigkeit, passiver: Resistenz (S. 171).</p>
    <div class="form-group"><label>Eigener Wurf</label><select name="own">${options('skill:stealth')}</select></div>
    <div class="form-group"><label>Gegenseite</label><select name="target"><option value="">Offen · Besitzer oder SL antwortet</option>${targets.map(t=>`<option value="${escape(t.uuid)}" ${targets.length===1?'selected':''}>${escape(t.name)}</option>`).join('')}</select></div>
    <div class="form-group"><label>Gegenwurf (Vorschlag der SL)</label><select name="suggest">${options('skill:perception','Gegenseite wählt')}</select></div>`,
    ok:{label:'VEW würfeln'}});
  if(!input)return;
  const own=checkFor(actor,input.own);if(!own)return;
  const target=targets.find(t=>t.uuid===input.target)??null;
  const suggest=Object.hasOwn(CHECK_CHOICES,input.suggest)?input.suggest:'';
  return rollCheck(actor,{label:`VEW · ${own.label}`,value:own.value,skill:own.skill,resistance:own.resistance,context:{comparative:true,
    flags:{contest:{targetUuid:target?.uuid??'',targetName:target?.name??'',suggest}},
    afterContent:`<p>Gegenseite: <strong>${escape(target?.name??'offen')}</strong>${suggest?` · Vorschlag: ${escape(CHECK_CHOICES[suggest])}`:''}. Gegenwurf über die Karte.</p>`}});
}

export const responseFor=id=>(game.messages?.contents??[]).filter(m=>m.flags?.midgard6?.contestResponse?.contestId===id).sort((a,b)=>(a.timestamp??0)-(b.timestamp??0))[0]??null;

async function targetActor(uuid){const doc=uuid?await fromUuid(uuid):null;return doc?.documentName==='Token'?doc.actor:doc?.documentName==='Actor'?doc:null;}

export async function respondContest(card) {
  const data=card.flags?.midgard6?.contest;if(!data)return;
  if(responseFor(card.id))return ui.notifications.warn('Zu diesem VEW liegt bereits ein Gegenwurf vor.');
  const fixed=await targetActor(data.targetUuid);
  const actors=fixed?[fixed]:game.actors.filter(a=>a.isOwner&&['character','npc'].includes(a.type));
  if(!actors.length||(fixed&&!fixed.isOwner))return ui.notifications.warn('Den Gegenwurf würfelt der Besitzer der Gegenseite oder die SL.');
  const input=await DialogV2.input({window:{title:'VEW · Gegenwurf'},rejectClose:false,
    content:`<div class="form-group"><label>Figur</label><select name="actor">${actors.map(a=>`<option value="${a.uuid}">${escape(a.name)}</option>`).join('')}</select></div>
    <div class="form-group"><label>Gegenwurf</label><select name="check">${options(data.suggest||'skill:perception')}</select></div>`,ok:{label:'Gegenwurf würfeln'}});
  if(!input)return;
  const actor=actors.find(a=>a.uuid===input.actor);const own=actor&&checkFor(actor,input.check);if(!own)return;
  return rollCheck(actor,{label:`VEW-Gegenwurf · ${own.label}`,value:own.value,skill:own.skill,resistance:own.resistance,context:{comparative:true,
    flags:{contestResponse:{contestId:card.id}},
    validate:async()=>{if(responseFor(card.id)){ui.notifications.warn('Inzwischen liegt bereits ein Gegenwurf vor.');return false;}return true;}}});
}

/** Ergebnis aus Sicht der Karte: Sieger, Stufe (S. 170) oder Patt. */
export function contestResult(card) {
  const response=responseFor(card.id);
  const a=effectiveCheck(card),b=response?effectiveCheck(response):null;
  if(!a||!b)return null;
  const r=compareChecks(a,b);
  return {...r,a,b,response,winnerName:r.winner==='a'?card.speaker?.alias:r.winner==='b'?response.speaker?.alias:null};
}

export function renderContestActions(message,html) {
  if(!visible(message)||!message.flags?.midgard6?.contest||html.querySelector('.m6-contest-state'))return;
  const doc=html.ownerDocument,panel=doc.createElement('div');panel.className='m6-contest-state';
  const result=contestResult(message);
  if(result) {
    const line=(name,c)=>`<li>${escape(name??'')}: W20 ${c.face} + ${c.bonus} = <strong>${c.total}</strong></li>`;
    const tone=result.outcome==='tie'?'neutral':'success';
    panel.innerHTML=`<ul class="m6-contest-rolls">${line(message.speaker?.alias,result.a)}${line(result.response.speaker?.alias,result.b)}</ul>`
      +`<p class="m6-result m6-result--${tone}${['criticalSuccess'].includes(result.outcome)?' m6-result--critical':''}"><strong>${result.outcome==='tie'?'Patt · niemand setzt sich durch (VEW kann nach SL-Entscheid wiederholt werden)':`${escape(result.winnerName??'')} setzt sich durch · ${escape(OUTCOMES[result.outcome])}`}</strong></p>`;
  } else {
    const data=message.flags.midgard6.contest;
    const p=doc.createElement('p');p.textContent=`Wartet auf den Gegenwurf${data.targetName?` von ${data.targetName}`:''}.`;panel.append(p);
    const b=doc.createElement('button');b.type='button';b.textContent='Gegenwurf würfeln';
    b.addEventListener('click',async e=>{e.preventDefault();b.disabled=true;try{await respondContest(message);}catch(error){console.error('M6 | VEW',error);ui.notifications.warn(error.message);}finally{b.disabled=false;}});
    panel.append(b);
  }
  (html.querySelector('.message-content')??html).append(panel);
}

/** VEW-Karten neu darstellen (neuer Gegenwurf, Schicksalsmünzen-Neuwurf). */
export async function refreshContestCards(contestId=null) {
  for(const card of game.messages?.contents??[]) {
    if(!card.flags?.midgard6?.contest||(contestId&&card.id!==contestId)||!visible(card))continue;
    await ui.chat?.updateMessage?.(card,{notify:false});
  }
}
