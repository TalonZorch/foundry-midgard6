import {compareChecks,isFumble,OUTCOMES} from './rules.mjs';
export const DEFENSE_MODES=Object.freeze({passive:{label:'Passive Abwehr · Reflexe',skill:null},dodge:{label:'Ausweichen · Beweglichkeit',skill:'agility'},unarmed:{label:'Unbewaffnete Abwehr · Nahkampf',skill:'melee'},weapon:{label:'Abwehr mit Nahkampfwaffe · Nahkampf',skill:'melee'},shield:{label:'Abwehr mit Schild · Nahkampf',skill:'melee'}});
export function defenseModes(attackSkill){return Object.entries(DEFENSE_MODES).filter(([key])=>attackSkill!=='ranged'||!['unarmed','weapon'].includes(key));}
/** GRW pp. 170–171, 188–189: outcomes are comparative, not two isolated EWs. */
export function resolveCombat(attack,defense) {
  const comparison=compareChecks(attack,defense);
  if(comparison.winner===null)return {attackOutcome:'tie',defenseOutcome:'tie',hit:false,apLoss:2,damageBonus:0,allowedKinds:[],defaultKind:'',criticalNote:''};
  if(comparison.winner==='b') {
    const criticalFailure=isFumble(attack);
    return {attackOutcome:criticalFailure?'criticalFailure':'failure',defenseOutcome:comparison.outcome,hit:false,apLoss:criticalFailure?4:2,damageBonus:0,allowedKinds:[],defaultKind:'',criticalNote:comparison.outcome==='criticalSuccess'?'Kritische Abwehr: Bonuseffekt mit der SL festlegen.':''};
  }
  const partial=comparison.outcome==='partial',critical=comparison.outcome==='criticalSuccess';
  return {attackOutcome:comparison.outcome,defenseOutcome:isFumble(defense)?'criticalFailure':'failure',hit:true,apLoss:0,damageBonus:isFumble(defense)?2:0,allowedKinds:partial?['light']:['heavy','light'],defaultKind:partial?'light':'heavy',criticalNote:critical?'Kritischer Angriff: Bonuseffekt vor dem Schadenswurf mit der SL festlegen.':''};
}
export function combatSummary(result){return `Angriff: ${OUTCOMES[result.attackOutcome]} · Abwehr: ${OUTCOMES[result.defenseOutcome]}`;}
