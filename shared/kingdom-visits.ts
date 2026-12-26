import {marketDayOpen} from './market-day';
import {recordHospitality,recordTailorCash} from './hospitality-finance';
import {toolStockBatch,consumeToolStock} from './tool-stock-model';
import {tavernOpen,tavernCrowded} from './tavern-service';
import {recordProsperityTrade} from './kingdom-prosperity-record';
import {availableShelfStock} from './retail-stock-model';
import {businessSale,businessCanSell} from './resident-business-model';
import {recordTradeProof} from './kingdom-trade-reputation';
import type {PublicTradeReputation} from './kingdom-trade-reputation';
import {foreignShoppingAway} from './resident-travel-shopping-model';
import {advanceFounding} from './kingdom-founding-model';
import type {PublicFrontierConflict} from './kingdom-map-model';
import type {IslandResources} from './island-resources';
import {islandDevelopment,islandCottages,cottageBuilt} from './island-development';
import {hasIslandBuilding,islandProjectEntrance} from './island-planning';
import {readCombatLoot} from './combat-loot';
import {visitorGoods} from './capital-visitors';
export type PublicKingdom={supplyRequests?:number;tradeReputation?:PublicTradeReputation;reputation?:number;conflict?:PublicFrontierConflict;allies?:string[];x?:number;z?:number;resources?:IslandResources;id:string;name:string;owner:string;appeal:number;population:number;online:boolean};
export type KingdomView={id:string;name:string;owner:string;wood:number;combatLoot:string};
export function kingdomAccessAction(h:{combatLoot?:string},payload:unknown){
 const p=payload as {open?:unknown;name?:unknown};
 if(typeof p?.open!=='boolean'||typeof p.name!=='string')return {ok:false,message:'Choose visitor access and a kingdom name.'};
 const name=p.name.replace(/[^\p{L}\p{N} _’'-]/gu,'').trim().slice(0,30);
 if(!name)return {ok:false,message:'Give your kingdom a name.'};
 const d=islandDevelopment(h);if(p.open&&!hasIslandBuilding(d,'airship-dock'))return {ok:false,message:'Complete an Airship Dock before opening your kingdom.'};
 d.visitorAccess={open:p.open,name};const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);
 return {ok:true,message:p.open?'Your kingdom is open to visiting players while you host it online.':'Your kingdom is closed to new visitors and purchases.'};
}
/** Host and buyer are distinct server-authoritative characters. Persist both atomically. */
export function buyKingdomGoods(buyer:{x:number;z:number;gold:number;health:number;rideMode:string;castAt:number;woodcutTree:string;name?:string;combatLoot?:string},host:{combatLoot?:string},payload:unknown,now=Date.now(),sharedWorld=false){
 const p=payload as {store?:unknown},g=visitorGoods.find(g=>g.id===p?.store),fail=(message:string)=>({ok:false as const,message});
 if(buyer===host)return fail('Use your own shop controls.');
 if(!g)return fail('Choose a shop.');
 const d=islandDevelopment(host);if(!sharedWorld&&!d.visitorAccess.open)return fail('This kingdom is closed to purchases.');
 const project=d.projects.find(p=>p.id===g.id&&hasIslandBuilding(d,g.id));if(!project)return fail('This shop is not complete.');
 const q=islandProjectEntrance(project);
 if(Math.hypot(buyer.x-q.x,buyer.z-q.z)>5||buyer.health<=0||buyer.rideMode!=='off'||buyer.castAt||buyer.woodcutTree)return fail('Approach the host shop on foot to buy.');
 if(g.id==='tavern'&&!tavernOpen(d,now))return fail('The Tavern is closed. Visit when a Shopkeeper is on duty.');
 if(g.id==='tavern'&&tavernCrowded(d,now))return fail('The Tavern terrace is full. Try again after guests leave.');
 const shelf=d.visitors.shelves[g.id];if(!availableShelfStock(d,g.id,now,undefined,marketDayOpen(d,now)?.id))return fail('This shop is sold out or its remaining goods are reserved for arriving customers.');if(buyer.gold<shelf.price)return fail('You need '+shelf.price+' gold.');
 if(d.economy.treasury+shelf.price>4294967295||!businessCanSell(d,g.id,shelf.price))return fail('The host treasury is full.');
 const own=readCombatLoot(buyer.combatLoot),inventory=islandDevelopment(buyer);
 if(g.id==='bakery'&&inventory.bread>=4294967295||g.id==='potions'&&inventory.potions>=999||g.id==='blacksmith'&&inventory.travelTools>=999||g.id==='tailor'&&inventory.travelCloaks>=999)return fail('Your purchased supplies are full.');
 if((g.id==='kitchen'||g.id==='tavern')&&buyer.health>=100)return fail('You are already at full health. Buy a meal when you need healing.');
 advanceFounding(d);recordTradeProof(d,g.id,1,now);const businessIncome=businessSale(d,g.id,shelf.price,now);shelf.stock--;d.visitors.sales=Math.min(1e9,d.visitors.sales+1);d.visitors.income=Math.min(Number.MAX_SAFE_INTEGER,d.visitors.income+shelf.price);d.visitors.receipts.push({at:now,name:(buyer.name??'Guest').slice(0,20),store:g.id,outcome:'bought',gold:shelf.price,source:'player'});d.visitors.receipts=d.visitors.receipts.slice(-12);buyer.gold-=shelf.price;recordProsperityTrade(inventory,'import',shelf.price,now);recordProsperityTrade(d,'export',shelf.price,now);d.economy.treasury+=businessIncome;if(g.id==='tailor')recordTailorCash(d,now,businessIncome,0);if(g.id==='bakery')recordHospitality(d,now,{bakerySales:shelf.price,credited:businessIncome});
 d.economy.ledger.push({at:now,kind:'capital-sale',amount:businessIncome});d.economy.ledger=d.economy.ledger.slice(-96);
 if(g.id==='bakery')inventory.bread++;else if(g.id==='potions')inventory.potions++;else if(g.id==='kitchen'||g.id==='tavern')buyer.health=Math.min(100,buyer.health+25);else if(g.id==='blacksmith')inventory.travelTools++;else inventory.travelCloaks++;
 own.island=inventory;buyer.combatLoot=JSON.stringify(own);advanceFounding(d);const hostBook=readCombatLoot(host.combatLoot);hostBook.island=d;host.combatLoot=JSON.stringify(hostBook);
 return {ok:true as const,message:'Bought '+g.name+' · −'+shelf.price+' gold.'+(g.id==='blacksmith'||g.id==='tailor'?' Give it to a resident at your Town Hall.':'')};
}
export function giveTravelGoods(h:{x:number;z:number;health:number;rideMode:string;combatLoot?:string},payload:unknown){
 const p=payload as {resident?:unknown;store?:unknown},d=islandDevelopment(h),i=islandCottages.findIndex(c=>c.id===p?.resident),w=d.residents[i];
 if(i<0||!cottageBuilt(d.cottages[i])||!w.present||foreignShoppingAway(w,Date.now()))return {ok:false,message:'Choose a housed resident.'};
 if(Math.hypot(h.x-8,h.z-704)>3.2||h.health<=0||h.rideMode!=='off')return {ok:false,message:'Visit your Town Hall on foot to give supplies.'};
 const tools=p.store==='blacksmith',cloak=p.store==='tailor';if(!tools&&!cloak)return {ok:false,message:'Choose tools or a cloak.'};
 if(tools?(!d.travelTools||w.goods.blacksmith):(!d.travelCloaks||w.goods.tailor))return {ok:false,message:'No spare item available, or this resident already owns one.'};
 if(tools){const batch=toolStockBatch(d,'travelTools',1);consumeToolStock(d,'travelTools',1);d.travelTools--;w.goods.blacksmith=1;if(batch.maker)w.equipmentMaker=batch.maker;else delete w.equipmentMaker;if(batch.supplier)w.equipmentOrigin={supplier:batch.supplier,at:Date.now()};else delete w.equipmentOrigin;}else{d.travelCloaks--;w.goods.tailor=1;}
 const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);
 return {ok:true,message:islandCottages[i].resident+' received '+(tools?'travel tools · +5% work speed.':'a travel cloak · +4 happiness target.')};
}

export function renameKingdom(h:{combatLoot?:string},payload:unknown,at=Date.now()){const p=payload as {name?:unknown};if(typeof p?.name!=='string')return {ok:false,message:'Enter a name for your island.'};const name=p.name.normalize('NFKC').replace(/[^\p{L}\p{N} _’'-]/gu,'').replace(/\s+/g,' ').trim();if(!name||[...name].length>30)return {ok:false,message:'Choose an island name from 1 to 30 letters, numbers or spaces.'};const b=readCombatLoot(h.combatLoot),d=islandDevelopment(h);d.visitorAccess.name=name;d.kingdom.publicName=name;d.kingdom.namedAt=at;b.island=d;h.combatLoot=JSON.stringify(b);return {ok:true,renamed:true,name,message:'Island named '+name+'.'};}
