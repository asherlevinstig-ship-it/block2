import {trialNextStrike} from './path-trial-tactics';
import {guardianStrike} from './sanctum-guardian';
export const creatureStrikes=['thrust','sweep','cleave','duel-lunge','arrow','heavy-arrow','quick-arrow','followup-arrow','charge','lunge'] as const;
export type CreatureStrike=typeof creatureStrikes[number];
/** Shared by the AI and earned forecasts; predicts attack type, never its target or position. */
export function creatureAttack(kind:string,index:number,count:number,fullCamp:boolean,health=360):CreatureStrike{
 if(kind==='sky-slinger')return 'arrow';
 if(kind==='vault-archon')return guardianStrike(count,health<=180);
 if(kind==='vault-wisp')return 'arrow';if(kind==='vault-revenant')return count%2?'cleave':'duel-lunge';
 if(kind==='vault-channeler')return 'arrow';if(kind==='vault-warden')return count%2?'sweep':'cleave';
 if(kind==='trial-hunter'||kind==='trial-beast')return trialNextStrike(kind,count);
 if(kind==='boar')return 'charge';if(kind==='wolf')return 'lunge';
 return fullCamp&&index===1?(['duel-lunge','thrust','sweep'] as const)[count%3]:kind==='patrol'?(['thrust','sweep','cleave'] as const)[count%3]:kind==='lookout'?'arrow':kind==='guardian'||count%2?'sweep':'thrust';
}

export const strikeNames:Record<CreatureStrike,string>={thrust:'Thrust',sweep:'Sweep',cleave:'Heavy cleave','duel-lunge':'Lunging thrust',arrow:'Arrow shot','heavy-arrow':'Charged arrow','quick-arrow':'Paired shot · First','followup-arrow':'Paired shot · Second',charge:'Charge',lunge:'Pounce'};
