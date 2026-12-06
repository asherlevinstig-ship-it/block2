import {readFishBook} from './fish-collection';import {readKitchen} from './kitchen-book';import {readKindness} from './kindness-model';import {fieldRestReady} from './field-camp';
import {readPowers} from './powers';import {allegiance} from './allegiance';
export const traveler={x:-51.6,z:-24.5,radius:2.6};
type Visitor={powers?:string;x:number;z:number;fishCollection?:string;health:number;rideMode:string;castAt:number;woodcutTree:string;moving?:boolean;swordDrawn?:boolean;hitAt?:number;swingAt?:number;pvpAt?:number};
export function kindnessStatus(h:{fishCollection?:string},now=Date.now()){const k=readKitchen(readFishBook(h.fishCollection).kitchen),b=readKindness(k.kindness);return {...b,cooking:k.skill,roasts:k.meals.roast,givenToday:b.giftDay===Math.floor(now/86400000),eligible:b.points>=3&&k.skill>=5};}
export function kindnessAction(h:Visitor,action:unknown,now=Date.now()){
 if(!['give-roast','accept-hearthkeeper'].includes(String(action)))return {ok:false,message:'Choose Alden’s request or the Hearthkeeper pathway.'};
 if(Math.hypot(h.x-traveler.x,h.z-traveler.z)>traveler.radius)return {ok:false,message:'Speak to Alden at the trail shelter.'};
 if(h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree)return {ok:false,message:'Finish your activity and approach Alden on foot.'};
 const f=readFishBook(h.fishCollection),k=readKitchen(f.kitchen),b=readKindness(k.kindness);if(k.work||k.smith?.work)return {ok:false,message:'Finish your current work first.'};
 if(action==='give-roast'){
  const day=Math.floor(now/86400000);if(b.giftDay===day)return {ok:false,message:'Alden: Thank you. You already helped me today; keep your food for the road.'};if(!k.meals.roast)return {ok:false,message:'Cook one Trail Roast at the shelter campfire first.'};if(b.points>=1e8)return {ok:false,message:'Your Kindness stat is at its maximum.'};
  k.meals.roast--;b.points++;b.giftDay=day;b.event={at:now,kind:'gift',helped:1};
 }else{if(b.accepted)return {ok:false,message:'Hearthkeeper is already accepted.'};if(b.points<3||k.skill<5)return {ok:false,message:'Hearthkeeper requires Kindness 3 and Cooking 5.'};b.accepted=true;b.event={at:now,kind:'accepted',helped:0};}
 k.kindness=b;f.kitchen=k;h.fishCollection=JSON.stringify(f);return {ok:true,message:action==='give-roast'?'Alden: A warm meal! Thank you. · −1 Trail Roast · +1 Kindness':'Hearthkeeper accepted · Your roasts can comfort nearby resting players. This passive pathway is permanent.'};
}
export function hearthkeeperComfort(id:string,h:Visitor,players:ReadonlyMap<string,Visitor>,now:number){const f=readFishBook(h.fishCollection),k=readKitchen(f.kitchen),b=readKindness(k.kindness);if(!b.accepted||b.points<3||k.skill<5||now<b.readyAt)return [];const healed:{id:string;amount:number}[]=[];
 for(const [other,p] of players){const work=readFishBook(p.fishCollection).kitchen;if(work?.work||work?.smith?.work)continue;if(other===id||p.health>=100||Math.hypot(p.x-h.x,p.z-h.z)>5||!fieldRestReady(p,now))continue;const amount=Math.min(10,100-p.health);p.health+=amount;healed.push({id:other,amount});}
 if(healed.length){b.readyAt=now+60000;b.event={at:now,kind:'comfort',helped:Math.min(100,healed.length)};k.kindness=b;f.kitchen=k;h.fishCollection=JSON.stringify(f);if(h.powers&&allegiance(h).side==='light'&&healed.reduce((sum,p)=>sum+p.amount,0)>=5){const powers=readPowers(h.powers);if(powers.learned.includes('blade')&&powers.blade.learned.includes('radiant')&&(!powers.blade.radiantCareAt||now-powers.blade.radiantCareAt>=60000)){powers.blade.radiantCare=Math.min(1e8,powers.blade.radiantCare+1);powers.blade.radiantCareAt=now;h.powers=JSON.stringify(powers);}}}return healed;
}
