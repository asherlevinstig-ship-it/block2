import type {IslandDevelopment} from './island-development';
import {publicDeliveryReputation} from './kingdom-trade-reputation';
import {visitorDemand} from './capital-visitors';
import {marketReferralOffers,marketShopperPoint} from './kingdom-market';
import {hallBuilt} from './island-development';
import {hasIslandBuilding} from './island-planning';
import {kingdomQuality,migrationPoint} from './kingdom';
import {residentPath} from './resident-navigation';

/** Owner explanation derived from the same stock and arrival gates used by shoppers. */
export function tradeAttractionOutlook(d:IslandDevelopment,at=Date.now()){
 const proof=publicDeliveryReputation(d,at),demand=visitorDemand(d,at),offers=proof.active?marketReferralOffers(d,at):[];
 const route=offers.length?residentPath(d,migrationPoint(d),marketShopperPoint):[],marketAccess=route.length>=2&&Math.hypot(route.at(-1)!.x-marketShopperPoint.x,route.at(-1)!.z-marketShopperPoint.z)<2;
 const marketReady=hallBuilt(d)&&hasIslandBuilding(d,'airship-dock')&&d.projects.some(p=>p.id==='airship-dock'&&p.builtAt<=at)&&kingdomQuality(d,at).appeal>=55&&d.kingdom.reputation>=45&&marketAccess&&offers.length>0;
 let status:string;
 if(!proof.active)status=proof.windows?'Complete deliveries in '+(3-proof.windows)+' more delivery rounds within the last half hour (at most one round every five minutes). Only actual arrivals count; repeating trades in one round cannot speed this up.':'Complete three delivery rounds over time within half an hour (at most one round every five minutes). Listing goods or dispatching a ship does not count as arrival.';
 else if(demand.tradeBonus&&marketReady)status='Your delivery record attracts one extra related-shop visitor per wave and market visits up to every four minutes. Customers still pay their own budgets for actual stock.';
 else if(demand.tradeBonus)status='Your delivery record attracts one extra related-shop visitor per wave. Keep the relevant shelves stocked at standard prices or less.';
 else if(marketReady)status='Your delivery record draws market visits up to every four minutes for affordable related goods. Keep your listings stocked.';
 else if(demand.deliveryShops.length&&demand.reason)status='Delivery reputation is ready. '+demand.reason;
 else if(offers.length)status='Delivery reputation is ready. Market shoppers need a completed cargo Dock, a reachable board, appeal 55 and kingdom reputation 45.';
 else if(demand.deliveryShops.length)status='Delivery reputation is ready. This visitor wave is already at its four-person limit.';
 else status='Delivery reputation is ready. Stock related goods on your Market Board within capital shopper budgets, or stock a related shop at standard prices or less. Unrelated goods receive no delivery bonus.';
 return {...proof,retailBonus:demand.tradeBonus,marketReady,status};
}
