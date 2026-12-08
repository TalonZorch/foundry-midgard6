export const SYSTEM_ID = 'midgard6';
export const SKILLS = Object.freeze({leadership:'Anführen', ranged:'Fernkampf', melee:'Nahkampf', athletics:'Athletik', agility:'Beweglichkeit', dexterity:'Fingerfertigkeit', stealth:'Heimlichkeit', perception:'Wahrnehmung', performance:'Darbietung', intimidation:'Einschüchterung', empathy:'Empathie', streetwise:'Gassenwissen', manipulation:'Manipulation', persuasion:'Überzeugen', education:'Bildung', craft:'Handwerk', healing:'Heilkunst', culture:'Kulturwissen', animals:'Tierführung', survival:'Überlebenskunst', thaumaturgy:'Thaumaturgie', spellcasting:'Zaubern', magicLore:'Zauberwissen'});
export const RESISTANCES = Object.freeze({reflex:'Reflexe', will:'Willenskraft', toughness:'Zähigkeit'});
export const ITEM_TYPES = Object.freeze({weapon:'Waffe', armor:'Rüstung', equipment:'Ausrüstung', spell:'Zauber', specialization:'Spezialisierung', boon:'Gunst', flaw:'Makel', destiny:'Schicksalsgabe', property:'Merkmal', catalog:'Katalogeintrag', feature:'Besonderheit'});

// Same five blocks and internal order as the printed character sheet.
// Headings are descriptive UI labels; they do not add new rule categories.
export const SKILL_GROUPS = Object.freeze([
  {id:'combat',label:'Kampf',skills:['leadership','ranged','melee']},
  {id:'physical',label:'Körper & Sinne',skills:['athletics','agility','dexterity','stealth','perception']},
  {id:'social',label:'Soziales',skills:['performance','intimidation','empathy','streetwise','manipulation','persuasion']},
  {id:'knowledge',label:'Wissen & Praxis',skills:['education','craft','healing','culture','animals','survival']},
  {id:'magic',label:'Magie',skills:['thaumaturgy','spellcasting','magicLore']}
]);

// Eigene Strich-Icons (keine Verlagsgrafiken). Feste Zeichenketten, sicher für {{{ }}} im Template.
const svg=(body,fill='none')=>`<svg viewBox="0 0 24 24" fill="${fill}" stroke="${fill==='none'?'currentColor':'none'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
export const ICONS = Object.freeze({
  reflex:svg('<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>'),
  will:svg('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  toughness:svg('<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/>'),
  lp:svg('<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z"/>','currentColor'),
  ap:svg('<path d="M12 3v8M12 11c-2 0-7 1-7 7 0 2 1 3 3 3s4-2 4-6M12 11c2 0 7 1 7 7 0 2-1 3-3 3s-4-2-4-6"/>'),
  armor:svg('<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="M12 7v10"/>'),
  portrait:svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
  sun:svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>'),
  moon:svg('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>'),
  auto:svg('<circle cx="12" cy="12" r="8"/><path d="M12 4v16" /><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>')
});
