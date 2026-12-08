import {blockNpcOnlyItems} from './features.mjs';
import {onStepperClick} from './html.mjs';
import {initializeExampleSpells} from './spell-examples.mjs';
import {syncGrantedForSource,refreshGrantedDisplays} from './granted.mjs';
import {beforeConcentrationUpdate,afterConcentrationUpdate,advanceSpellDurations,renderConcentrationActions,refreshOngoingDisplays} from './ongoing.mjs';
import {initializeReferenceCatalogs} from './references.mjs';
import {renderSpellActions} from './spells.mjs';
import {renderFateActions,refreshFateDisplays} from './fate.mjs';
import {beforeResourceEdit,afterResourceEdit,beforeCoinEdit,afterCoinEdit} from './resource-audit.mjs';
import {createCombatClass,renderTurnTracker,syncTurnMarkers} from './turns.mjs';
import {CharacterData,NPCData,ItemData} from './models.mjs';
import {M6ActorSheet,M6ItemSheet} from './sheets.mjs';
import {ITEM_TYPES} from './config.mjs';
import {initializePropertyCatalogs} from './properties.mjs';
import {renderDamageActions,applyDamageFromMessage} from './damage.mjs';
import {renderCombatActions} from './combat.mjs';
import {renderExtendedActions,startExtended,refreshExtendedCards} from './extended.mjs';
import {renderContestActions,refreshContestCards} from './contest.mjs';
import {registerDestinySetting} from './destiny.mjs';
import * as rules from './rules.mjs';
import {registerThemeSetting,applyTheme} from './theme.mjs';
import {registerInjurySetting,registerInjuryStatuses,updateStatusVisibility,createEffectClass,syncInjuryEffect,rememberLP,endFallInjuryOnHealing} from './injuries.mjs';
Hooks.once('init',()=>{
  CONFIG.Combat.documentClass=createCombatClass(CONFIG.Combat.documentClass);
  CONFIG.ActiveEffect.documentClass=createEffectClass(CONFIG.ActiveEffect.documentClass);
  registerInjuryStatuses();
  CONFIG.time.roundTime=10;
  CONFIG.time.turnTime=0;
  CONFIG.Actor.dataModels.character=CharacterData;
  CONFIG.Actor.dataModels.npc=NPCData;
  for(const type of Object.keys(ITEM_TYPES)) CONFIG.Item.dataModels[type]=ItemData;
  CONFIG.Actor.trackableAttributes={character:{bar:['lp','ap'],value:['coins']},npc:{bar:['lp','ap'],value:['bonus']}};
  const sheets=foundry.applications.apps.DocumentSheetConfig;
  sheets.registerSheet(Actor,'midgard6',M6ActorSheet,{types:['character','npc'],makeDefault:true,label:'Midgard 6'});
  sheets.registerSheet(Item,'midgard6',M6ItemSheet,{types:Object.keys(ITEM_TYPES),makeDefault:true,label:'Midgard 6'});
  registerThemeSetting();
  registerInjurySetting();
  registerDestinySetting();
  game.settings.register('midgard6','propertyCatalogsInitialized',{scope:'world',config:false,type:Boolean,default:false});
  game.settings.register('midgard6','propertyCatalogSchemaVersion',{scope:'world',config:false,type:Number,default:0});
  game.settings.register('midgard6','referenceCatalogSchemaVersion',{scope:'world',config:false,type:Number,default:0});
  game.settings.register('midgard6','referenceCatalogsInitialized',{scope:'world',config:false,type:Boolean,default:false});
  game.settings.register('midgard6','exampleSpellsInitialized',{scope:'world',config:false,type:Boolean,default:false});
  game.midgard6={rules,startExtended,initializeExampleSpells,initializeReferenceCatalogs,initializePropertyCatalogs,applyDamageFromMessage};
});

Hooks.once('setup',()=>{applyTheme();updateStatusVisibility();});
// „−“/„+“ neben Zahlenfeldern in Dialogen (ein Listener für alle, Dialoge entstehen dynamisch).
document.addEventListener('click',onStepperClick);
// Schwere Verletzungen (S. 195/197): Effekt am Makel pflegen, Sturzverletzung endet bei LP-Gewinn.
const syncInjury=(item,userId)=>{if(userId===game.user.id&&item.type==='flaw'&&item.parent)syncInjuryEffect(item).catch(error=>console.error('M6 | Verletzung',error));};
Hooks.on('preCreateItem',blockNpcOnlyItems);
Hooks.on('createItem',(item,_options,userId)=>syncInjury(item,userId));
Hooks.on('updateItem',(item,_changed,_options,userId)=>syncInjury(item,userId));
Hooks.on('preUpdateActor',rememberLP);
Hooks.on('updateActor',(actor,changed,options,userId)=>{endFallInjuryOnHealing(actor,changed,options,userId).catch(error=>console.error('M6 | Sturzverletzung',error));});
Hooks.once('ready',()=>{
  game.midgard6.catalogsReady=initializePropertyCatalogs().catch(error=>{
    console.error('Midgard 6 | Merkmalskompendien',error);
    ui.notifications.warn('M6: Merkmalskompendien konnten nicht eingerichtet werden. Im Waffen- oder Rüstungsbogen lässt sich die Einrichtung erneut starten.');
  });
  game.midgard6.referenceCatalogsReady=game.midgard6.catalogsReady.then(()=>initializeReferenceCatalogs()).catch(error=>{console.error('Midgard 6 | Quellen und Ausführungen',error);ui.notifications.warn('M6: Zauberkataloge nicht vollständig eingerichtet. Im Gegenstandsbogen erneut einrichten.');});
  game.midgard6.exampleSpellsReady=game.midgard6.referenceCatalogsReady.then(()=>initializeExampleSpells()).catch(error=>{console.error('M6 | Beispielzauber',error);ui.notifications.warn(error.message);});
});

Hooks.on('renderChatMessageHTML',renderDamageActions);

Hooks.on('renderChatMessageHTML',renderCombatActions);

Hooks.on('renderCombatTracker',renderTurnTracker);

Hooks.on('canvasReady',()=>syncTurnMarkers(game.combat));

Hooks.on('renderChatMessageHTML',renderFateActions);
Hooks.on('updateActor',(_actor,changed)=>{const f=changed.flags?.midgard6;if(f?.fateRolls||f?.fateAwards||f?.fateDamageSeals||f?.fateCombatClosed||f?.spellResolutions||f?.spellCriticalChoices||f?.ongoingSpells||f?.concentrationChecks)ui.chat?.render({force:true});});

Hooks.on('renderChatMessageHTML',renderSpellActions);
Hooks.on('createChatMessage',message=>{if(message.flags?.midgard6?.spellResponse||message.flags?.midgard6?.spellResolution)ui.chat?.render({force:true});});

Hooks.on('preUpdateActor',beforeConcentrationUpdate);
Hooks.on('updateActor',(actor,changed,options,userId)=>{refreshOngoingDisplays(actor,changed);afterConcentrationUpdate(actor,changed,options,userId).catch(error=>console.error('M6 | Konzentration',error));});
Hooks.on('updateCombat',combat=>{advanceSpellDurations(combat).catch(error=>console.error('M6 | Wirkungsdauer',error));});
Hooks.on('renderChatMessageHTML',renderConcentrationActions);
Hooks.on('renderChatMessageHTML',renderExtendedActions);
Hooks.on('renderChatMessageHTML',renderContestActions);
Hooks.on('createChatMessage',message=>{const id=message.flags?.midgard6?.contestResponse?.contestId;if(id)refreshContestCards(id).catch(error=>console.error('M6 | VEW',error));});
// EEW-Karten neu zeichnen, wenn eine Phase hinzukommt oder sich ändert (auch nach Schicksalsmünzen).
Hooks.on('createChatMessage',message=>{const id=message.flags?.midgard6?.extendedPhase?.cardId;if(id)refreshExtendedCards(id).catch(error=>console.error('M6 | EEW',error));});
Hooks.on('updateChatMessage',message=>{if(message.flags?.midgard6?.extended)refreshExtendedCards(message.id).catch(error=>console.error('M6 | EEW',error));});
Hooks.on('updateActor',(_actor,changed)=>{const f=changed.flags?.midgard6;if(f?.fateRolls||Object.keys(changed).some(k=>k.startsWith('flags.midgard6.fateRolls'))){refreshExtendedCards().catch(error=>console.error('M6 | EEW',error));refreshContestCards().catch(error=>console.error('M6 | VEW',error));}});

Hooks.on('updateActor',(actor,changed)=>{
  const keys=Object.keys(changed),f=changed.flags?.midgard6;
  if(f?.ongoingSpells||keys.some(k=>k.startsWith('flags.midgard6.ongoingSpells')))syncGrantedForSource(actor).catch(error=>console.error('M6 | Zauberwirkungen',error));
  if(f?.grantedSpells||keys.some(k=>k.startsWith('flags.midgard6.grantedSpells')))refreshGrantedDisplays(actor);
});
Hooks.on('deleteActor',actor=>{syncGrantedForSource(actor,{deleted:true}).catch(error=>console.error('M6 | Verwaiste Zauberwirkungen',error));});

Hooks.on('deleteToken',token=>{if(token.actor?.isToken)syncGrantedForSource(token.actor,{deleted:true}).catch(error=>console.error('M6 | Gelöschte Zauberquelle',error));});

Hooks.on('preUpdateActor',beforeResourceEdit);
Hooks.on('preUpdateActor',beforeCoinEdit);
Hooks.on('updateActor',(actor,changed,options,userId)=>{
  afterCoinEdit(actor,options,userId).catch(error=>console.error('M6 | SchiM-Protokoll',error));
  afterResourceEdit(actor,changed,options,userId).catch(error=>console.error('M6 | Ressourcenprotokoll',error));
  refreshFateDisplays(actor,changed).catch(error=>console.error('M6 | SchiM-Chatdarstellung',error));
});
