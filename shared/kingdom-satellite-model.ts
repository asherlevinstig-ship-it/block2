import {generateIslandResources, resourceHarvest, type IslandResources} from './island-resources';
import {localSpecialistJob} from './kingdom-specialities';

export const satelliteClaimGold = 450;
export const satelliteOutpostCost = {wood: 25, stone: 15};
export const satelliteFreightGold = 4;
export const satelliteDeliveryInterval = 12 * 60_000;

export type KingdomSatellite = {
  seed: number;
  claimedAt: number;
  nextAt?: number;
  lastDelivery?: {at: number; amount: number};
};

export function readKingdomSatellite(raw: unknown): KingdomSatellite | undefined {
  const island = raw as KingdomSatellite | undefined;
  if (!island || !Number.isInteger(island.seed) || island.seed < 0 || island.seed > 0xffffffff ||
    !validTime(island.claimedAt)) return;
  const result: KingdomSatellite = {seed: island.seed, claimedAt: island.claimedAt};
  if (validTime(island.nextAt) && island.nextAt >= island.claimedAt) result.nextAt = island.nextAt;
  const delivery = island.lastDelivery;
  if (result.nextAt && delivery && validTime(delivery.at) && delivery.at >= island.claimedAt &&
    Number.isInteger(delivery.amount) && delivery.amount > 0 && delivery.amount <= 100) {
    result.lastDelivery = {at: delivery.at, amount: delivery.amount};
  }
  return result;
}

function validTime(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

export function satelliteOrigin(home: {x: number; z: number}) {
  // Halfway between rows and columns in the primary island grid.
  return {x: home.x + 90, z: home.z + 90};
}

export function satelliteResources(island: KingdomSatellite) {
  return generateIslandResources(island.seed);
}

export function satelliteName(resources: IslandResources) {
  const names = {
    woodland: ['Fernreach', 'Pineveil', 'Mosswood'],
    highland: ['Coppercrest', 'Greyhorn', 'Slatepeak'],
    meadow: ['Goldmere', 'Cloverdown', 'Larkfield'],
    dryland: ['Amber Bluff', 'Sundrift', 'Glassbank'],
  }[resources.biome];
  return names[resources.seed % names.length] + ' Isle';
}

export function satelliteSupply(r: IslandResources) {
  const deposits = [
    {good: 'heartwood', label: 'heartwood', quality: 'timber'},
    {good: 'ironOre', label: 'iron ore', quality: 'stone'},
    {good: 'grain', label: 'grain', quality: 'fertility'},
    {good: 'medicinal', label: 'medicinal leaves', quality: 'herbs'},
    {good: 'sunGlass', label: 'sun glass', quality: 'stone'},
  ] as const;
  const native = {woodland: 'heartwood', highland: 'ironOre', meadow: 'grain', dryland: 'sunGlass'}[r.biome];
  const richest = deposits.filter(entry => localSpecialistJob(r, entry.good)).sort((a, b) =>
    r[b.quality] - r[a.quality] || Number(b.good === native) - Number(a.good === native))[0];
  return {...richest, amount: resourceHarvest(r, richest.quality, 3)};
}
