import {dungeonWeapons} from './dungeon-loot-model';
import {awakeningCandidate,readCitizenAwakening} from './citizen-awakening-model';
import type {CitizenLife} from './citizen-life-model';
import {adventurerLevel} from './adventurers-guild-model';
export function adventurerAbilities(life:CitizenLife|undefined){
 const a=life?.adventurer,r=a?.record,successes=(r?.hunts??0)+(r?.finds??0)+(r?.clears??0),abilities:{id:string;name:string;kind:'technique'|'magic';description:string}[]=[];
 if(successes>=3)abilities.push({id:'fieldcraft',name:'Fieldcraft',kind:'technique',description:'Stronger strikes and less incoming damage in local hunts; better expedition odds.'});
 const cls=life&&awakeningCandidate(life.id)?readCitizenAwakening(life.awakening)?.class:undefined;if(successes>=3&&cls){const power=cls==='artificer'?{id:'aether-bolt',name:'Aether Bolt',description:'Fires a luminous bolt during local hunts; improves expedition odds.'}:cls==='druid'?{id:'verdant-mend',name:'Verdant Mend',description:'Heals an injured companion during local hunts; 6-minute injury recovery.'}:{id:'resolute-guard',name:'Resolute Guard',description:'Creates an absorbing shield during local hunts; 8-minute injury recovery.'};abilities.push({...power,kind:'magic'});}
 return {abilities,successes,next:successes<3?Math.max(0,3-successes)+' more successful hunts, searches or clears for Fieldcraft.':!cls?'Magical gifts have not awakened.':'Uses learned powers automatically on expeditions.'};
}
export function adventurerExpeditionBonus(life:CitizenLife|undefined){const powers=adventurerAbilities(life).abilities;return (life?.adventurer?.dungeonWeapon?(life.adventurer.dungeonWeapon==='riftblade'?.06:.04):life?.adventurer?.equipment?.weapon==='iron-blade'?.02:0)+(powers.some(p=>p.id==='fieldcraft')?.03:0)+(powers.some(p=>p.id==='aether-bolt')?.04:0);}
export function adventurerInjuryDuration(life:CitizenLife|undefined){const p=adventurerAbilities(life).abilities;return p.some(p=>p.id==='verdant-mend')?360000:p.some(p=>p.id==='resolute-guard')?480000:600000;}
export function adventurerProfile(life:CitizenLife|undefined,at:number){const a=life?.adventurer;return {...adventurerLevel(a),...adventurerAbilities(life),weapon:dungeonWeapons.find(w=>w.id===a?.dungeonWeapon)?.name??(a?.equipment?.weapon==='iron-blade'?'Iron blade':'No weapon issued'),armour:'No armour issued',status:(a?.recoveryUntil??0)>at?'Recovering':(a?.readyAt??0)>at?'Reporting back':a?.town?.trip?'Visiting '+a.town.trip.store:a?.duty&&a.duty!=='guild-member'?'On assignment':'Ready',bonus:adventurerExpeditionBonus(life)};}
