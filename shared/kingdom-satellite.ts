import {hallBuilt, islandDevelopment, islandHall, type IslandDevelopment} from './island-development';
import {townHallTier} from './island-hall-upgrades';
import {hasIslandBuilding} from './island-planning';
import {readCombatLoot} from './combat-loot';
import {adjustMarketStock, marketCapacity, marketStock} from './kingdom-market';
import {territoryFunds, type TerritoryHero} from './kingdom-territory';
import {satelliteClaimGold, satelliteDeliveryInterval, satelliteFreightGold, satelliteOutpostCost, satelliteResources, satelliteSupply} from './kingdom-satellite-model';

export function satelliteActionBlock(h: {wood:number}, d: IslandDevelopment, action: 'claim' | 'outpost') {
  if (action === 'claim' && d.territory.satellite) return 'Your kingdom already owns a second island.';
  if (action === 'outpost' && !d.territory.satellite) return 'Claim an island first.';
  if (action === 'outpost' && d.territory.satellite?.nextAt) return 'Your outpost is already open.';
  if (!hallBuilt(d) || townHallTier(d) < 2) return 'Reach Town Hall Tier 2.';
  if (!hasIslandBuilding(d, 'airship-dock')) return 'Build an Airship Dock to connect your islands.';
  if (action === 'claim' && territoryFunds(d) < satelliteClaimGold) {
    return 'Needs '+satelliteClaimGold+' treasury gold after reserves and wages.';
  }
  if (action === 'outpost' && (h.wood < satelliteOutpostCost.wood || d.stone < satelliteOutpostCost.stone)) {
    return 'Needs '+satelliteOutpostCost.wood+' timber and '+satelliteOutpostCost.stone+' stone.';
  }
  return '';
}

export function changeKingdomSatellite(h: TerritoryHero, action: 'claim' | 'outpost', seed: number, now = Date.now()) {
  const fail = (message: string) => ({ok:false as const, message});
  if (Math.hypot(h.x-islandHall.board.x, h.z-islandHall.board.z) > islandHall.board.radius) {
    return fail('Visit your Town Hall board.');
  }
  if (h.health <= 0 || h.rideMode !== 'off' || h.castAt || h.woodcutTree) {
    return fail('Finish your activity and approach the board on foot.');
  }
  const d = islandDevelopment(h), reason = satelliteActionBlock(h, d, action);
  if (reason) return fail(reason);
  if (action === 'claim') {
    d.economy.treasury -= satelliteClaimGold;
    d.economy.ledger = [...d.economy.ledger,{at:now,kind:'territory-claim' as const,amount:satelliteClaimGold}].slice(-96);
    d.territory.satellite = {seed, claimedAt:now};
  } else {
    h.wood -= satelliteOutpostCost.wood;
    d.stone -= satelliteOutpostCost.stone;
    d.territory.satellite!.nextAt = now + satelliteDeliveryInterval;
  }
  const book = readCombatLoot(h.combatLoot);
  book.island = d;
  h.combatLoot = JSON.stringify(book);
  return {ok:true as const, message:action === 'claim'
    ? 'Second island claimed. Press M to find its ferry.'
    : 'Outpost opened. The Steward can now arrange supply deliveries.'};
}

export function satelliteFreightBlock(h: {wood:number;combatLoot?:string}, d: IslandDevelopment) {
  if (!d.steward.enabled) return 'Turn on the Steward to send supplies.';
  if (!hasIslandBuilding(d, 'airship-dock')) return 'Needs a working Airship Dock.';
  if (territoryFunds(d) < satelliteFreightGold) return 'Waiting for '+satelliteFreightGold+' gold after reserves and wages.';
  const {good} = satelliteSupply(satelliteResources(d.territory.satellite!));
  if (marketStock(h, d, good) >= marketCapacity(h, d, good)) return 'Home storage is full.';
  return '';
}

/** Process one shipment per visit to the clock, without a backlog of unpaid work. */
export function advanceSatelliteFreight(h: {wood:number;combatLoot?:string}, d: IslandDevelopment, now: number) {
  if(d.steward.realmExpansion?.claimedAt)return false;
  const island = d.territory.satellite;
  if (!island?.nextAt || now < island.nextAt || satelliteFreightBlock(h, d)) return false;
  const {good, amount} = satelliteSupply(satelliteResources(island));
  const delivered = Math.min(amount, marketCapacity(h, d, good) - marketStock(h, d, good));
  if (delivered <= 0) return false;
  adjustMarketStock(h, d, good, delivered);
  d.economy.treasury -= satelliteFreightGold;
  d.economy.ledger = [...d.economy.ledger,{at:now,kind:'supply-order' as const,amount:satelliteFreightGold}].slice(-96);
  island.lastDelivery = {at:now, amount:delivered};
  island.nextAt = now + satelliteDeliveryInterval;
  return true;
}
