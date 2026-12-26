import {innMerchantAction} from './inn-merchant';
import {buyMarketDayGood} from './market-day';
import {innAction} from './kingdom-inn';
import {upgradeCottageComfort} from './cottage-comfort';
import {serveResidentMeals} from './resident-meals';
import {kingdomDungeonAction} from './kingdom-dungeon';
import {industryAction} from './island-industry';
import {supplyOrderAction} from './supply-orders';
import {residentScheduleAction} from './resident-schedules';
import {shopkeeperAction} from './shopkeepers';
import {publicDecorAction} from './kingdom-decor';
import {treasuryAction} from './resident-economy';
import {visitorCommerceAction} from './capital-visitors';
import {islandTradeAction} from './island-trade';
import {islandProductionAction} from './island-production';
import {residentWorkwearAction} from './resident-workwear';
import {assignResident} from './resident-jobs';
import {craftIronGatheringKit,orderResidentTools} from './resident-tools';
import {nearIslandShop,islandShopIds} from './island-shop-location';import {islandDevelopment} from './island-development';import {readCombatLoot} from './combat-loot';import {tailorAction,type TailorOwner} from './tailor';import {forgeIronSword} from './forge';import {armourAction} from './armour';
export type IslandCustomer=TailorOwner&{wood:number;ironSword:boolean;windglassSword:boolean;combatLoot?:string};
export function healingPotionBlock(h:{health:number;rideMode:string;castAt:number;woodcutTree:string;combatLoot?:string},now=Date.now()){const d=islandDevelopment(h);if(h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree)return 'Finish your activity on foot before drinking a potion.';if(!d.potions)return 'Buy Healing Potions from your Potion Shop.';if(h.health>=100)return 'Your health is already full.';if(now<d.potionReadyAt)return 'Potion ready in '+Math.ceil((d.potionReadyAt-now)/1000)+'s.';return '';}
export function islandShopAction(h:IslandCustomer,payload:unknown,now=Date.now()){
 const p=payload as {shop?:unknown;action?:unknown;id?:unknown},fail=(message:string)=>({ok:false as const,message});if(!p||typeof p!=='object')return fail('Choose a shop item.');
 if(p.shop==='market-day')return buyMarketDayGood(h,h,payload,now);
 if(p.shop==='inn-merchant')return innMerchantAction(h,payload,now);
 if(p.shop==='inn')return innAction(h,payload,now);
 if(p.shop==='potions'&&p.action==='serve-meals')return serveResidentMeals(h,now);
 if(p.shop==='cottage-comfort')return upgradeCottageComfort(h,payload);
 if(p.shop==='kingdom-dungeon')return kingdomDungeonAction(h,payload,now);
 if(p.shop==='industry')return industryAction(h,payload,now);
 if(p.shop==='capital-orders')return supplyOrderAction(h,payload,now);
 if(p.shop==='resident-schedule')return residentScheduleAction(h,payload);
 if(p.shop==='public-decor')return publicDecorAction(h,payload,now);
 if(p.shop==='treasury')return treasuryAction(h,payload,now);
 if(p.shop==='visitor-commerce'&&['shopkeeper-target','shopkeeper-assign','shopkeeper-auto'].includes(String(p.action)))return shopkeeperAction(h,payload,now);
 if(p.shop==='visitor-commerce')return visitorCommerceAction(h,payload,now);
 if(p.shop==='merchant')return islandTradeAction(h,payload,now);
 if(p.shop==='potions'&&['assign-gardener','assign-alchemist','assign-farmer','assign-cook','set-potion-target'].includes(String(p.action)))return islandProductionAction(h,payload,now);
 if(p.action==='drink'){const reason=healingPotionBlock(h,now);if(reason)return fail(reason);const d=islandDevelopment(h);const gained=Math.min(40,100-h.health);h.health+=gained;d.potions--;d.potionReadyAt=now+8000;const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);return {ok:true,message:'Healing Potion · +'+gained+' health · '+d.potions+' remaining.'};}
 if(!islandShopIds.includes(p.shop as any)||!nearIslandShop(h,p.shop as any))return fail('Approach the entrance of your completed shop.');if(h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree)return fail('Finish your activity and shop on foot.');
 if(p.shop==='tailor'){if(p.action==='assign-tailor')return assignResident(h,{id:(payload as {resident?:unknown}).resident,job:'tailor'},now);if(['order-workwear','cancel-workwear','equip-workwear'].includes(String(p.action)))return residentWorkwearAction(h,payload,now);return tailorAction(h,{action:p.action,id:p.id},now);}
 if(p.shop==='blacksmith'){if(p.action==='craft-iron-tools')return craftIronGatheringKit(h,payload);if(p.action==='assign-smith')return assignResident(h,{id:(payload as {resident?:unknown}).resident,job:'smith'},now);if(p.action==='order-tools'||p.action==='cancel-tools')return orderResidentTools(h,payload,now);if(p.action==='forge')return forgeIronSword(h,now);if(p.action==='armour')return armourAction(h,{action:'buy',id:'padded'},now);if(p.action!=='buy-sword')return fail('Choose a sword or armour.');if(h.ironSword||h.windglassSword)return fail('You already own an Iron Sword or better.');if(h.gold<55)return fail('You need 55 gold for an Iron Sword.');h.gold-=55;h.ironSword=true;const b=readCombatLoot(h.combatLoot);b.equipped='best';h.combatLoot=JSON.stringify(b);return {ok:true,message:'Iron Sword bought · −55 gold · Draw your sword with X.'};}
 if(p.shop==='potions'&&p.action==='buy'){const d=islandDevelopment(h);if(d.potions>=999)return fail('Your potion pouch is full.');if(h.gold<12)return fail('You need 12 gold for a Healing Potion.');h.gold-=12;d.potions++;const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);return {ok:true,message:'Healing Potion bought · −12 gold · '+d.potions+' in your pouch.'};}
 return fail('Choose a valid shop item.');
}
