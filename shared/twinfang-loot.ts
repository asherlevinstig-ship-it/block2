import {readCombatLoot} from './combat-loot';
import {twinfangGear,validTwinfangGear,twinfangExchangeCost,componentsPerClear,duplicateComponents,ridgeCloakEffect,twinfangTrophy,type TwinfangReceipt} from './twinfang-loot-model';
import {pathTrialEntrance} from './path-trial-layout';
import {transforming} from './transformation-model';
import {wolfForm} from './familiar-model';
import {inHome} from './world';
import {readHome} from './housing';
import {isArrowStrike} from './path-trial-tactics';

type Owner={combatLoot?:string};
export function awardTwinfangLoot(h:Owner,token:string,now:number,roll=Math.random):TwinfangReceipt|undefined{
 const b=readCombatLoot(h.combatLoot),t=b.twinfang;if(!token||token.length>120||t.receipts.includes(token))return;
 const n=roll();if(!Number.isFinite(n)||n<0||n>=1)throw Error('Invalid Twinfang reward roll.');const item=n<twinfangGear.blade.weight/100?'blade':'cloak',duplicate=t.owned.includes(item),trophy=!t.trophy,before=t.components;
 t.components=Math.min(1000000,t.components+componentsPerClear+(duplicate?duplicateComponents:0));if(!duplicate)t.owned.push(item);t.trophy=true;t.clears=Math.min(1000000,t.clears+1);t.receipts=[...t.receipts,token].slice(-64);t.last={id:token,at:now,item,duplicate,components:t.components-before,trophy,kind:'clear'};h.combatLoot=JSON.stringify(b);return t.last;
}
export function exchangeTwinfang(h:Owner&{x:number;z:number;health:number;rideMode:string;castAt:number;woodcutTree?:string;powers?:string;fishCollection?:string;swingAt?:number;hitAt?:number;dodgeAt?:number},payload:unknown,now=Date.now()){
 const id=(payload as {item?:unknown})?.item;if(!validTwinfangGear(id))return {ok:false,message:'Choose the blade or cloak.'};if(Math.hypot(h.x-pathTrialEntrance.x,h.z-pathTrialEntrance.z)>pathTrialEntrance.radius+1)return {ok:false,message:'Visit the Twinfang entrance board to exchange components.'};
 if(h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree||transforming(h,now)||wolfForm(h,now)||[h.swingAt,h.hitAt,h.dodgeAt].some(at=>!!at&&now-at!<1500))return {ok:false,message:'Finish your activity and approach the board safely on foot.'};
 const b=readCombatLoot(h.combatLoot),t=b.twinfang;if(t.owned.includes(id))return {ok:false,message:'You already own '+twinfangGear[id].name+'. Your components are safe.'};if(t.components<twinfangExchangeCost)return {ok:false,message:'Requires 30 Twinfang Components. You have '+t.components+'.'};
 t.components-=twinfangExchangeCost;t.owned.push(id);t.last={id:'exchange:'+id+':'+now,at:now,item:id,duplicate:false,components:0,trophy:false,kind:'exchange'};h.combatLoot=JSON.stringify(b);return {ok:true,message:twinfangGear[id].name+' claimed · −30 components. Equip it in Inventory.'};
}
/** Only actual, server-confirmed ranged evasions reach this hook. The proof blocks replayed callbacks. */
export function noteRidgeEvade(h:Owner,index:number,attackAt:number,strike:string,now:number){
 if(!isArrowStrike(strike))return false;const b=readCombatLoot(h.combatLoot),t=b.twinfang,proof=index+':'+attackAt;if(!t.cloak||now<t.evadeReadyAt||t.evadeProof===proof)return false;
 t.evadeProof=proof;t.evadeAt=now;t.evadeUntil=now+ridgeCloakEffect.duration;t.evadeReadyAt=now+ridgeCloakEffect.cooldown;h.combatLoot=JSON.stringify(b);return true;
}
export function prepareTwinfangTrophy(h:Owner&{x:number;z:number;homeItems?:string}){
 if(!inHome(h.x,h.z))return {ok:false,message:'Visit your house to place your trophy.'};if(!readCombatLoot(h.combatLoot).twinfang.trophy)return {ok:false,message:'Clear Twinfang to earn this trophy.'};
 const items=readHome(h.homeItems??'[]'),existing=items.find(i=>i.kind===twinfangTrophy.id);if(existing)return {ok:true,message:'Choose a floor space for your trophy.',homeItem:existing.id};if(items.length>=40)return {ok:false,message:'Your home storage is full. Your trophy remains safe in Inventory.'};const item={id:Math.max(0,...items.map(i=>i.id))+1,kind:twinfangTrophy.id,cell:-1,rotation:0};items.push(item);h.homeItems=JSON.stringify(items);return {ok:true,message:'Choose a floor space for your trophy.',homeItem:item.id};
}
