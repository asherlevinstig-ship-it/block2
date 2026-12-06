import { inTavern, inn } from './world';

export const supplyBoard = { x: inn.x + 2.95, z: inn.z - 4.1 };
export const supplyCrate = { x: -49, z: -61 };
export const trailFork = { x: -22, z: -32 };
export const ridgeLookout = { x: -32, z: -65 };
export const supplyReward = 60;
export const patrolMask = 3;
export const supplyDefaults = { supplyStage: 0, patrolCleared: 0, ironSword: false };

type Point = { x: number; z: number };
export type SupplyRunner = Point & typeof supplyDefaults & { gold: number };
export type SupplyAction = 'accept' | 'recover' | 'deliver';
export const nearSupplyBoard = (player: Point) =>
  inTavern(player.x, player.z) && Math.hypot(player.x - supplyBoard.x, player.z - supplyBoard.z) <= 3.1;
export const nearSupplyCrate = (player: Point) =>
  Math.hypot(player.x - supplyCrate.x, player.z - supplyCrate.z) <= 2.7;

export function creditPatrol(player: SupplyRunner, point: Point, bit: number) {
  if (player.supplyStage === 1 && Math.hypot(player.x - point.x, player.z - point.z) <= 19)
    player.patrolCleared |= bit;
}

export function supplyAction(player: SupplyRunner, action: unknown) {
  if (action === 'recover') {
    if (player.supplyStage !== 1 || player.patrolCleared !== patrolMask || !nearSupplyCrate(player)) return false;
    player.supplyStage = 2;
    return true;
  }
  if (!nearSupplyBoard(player)) return false;
  if (action === 'accept' && player.supplyStage === 0) {
    player.supplyStage = 1;
    return true;
  }
  if (action === 'deliver' && player.supplyStage === 2) {
    player.supplyStage = 3;
    player.gold = Math.min(65535, player.gold + supplyReward);
    return true;
  }
  return false;
}

export function availableSupplyAction(player: SupplyRunner): SupplyAction | undefined {
  if (nearSupplyCrate(player) && player.supplyStage === 1 && player.patrolCleared === patrolMask) return 'recover';
  if (!nearSupplyBoard(player)) return;
  if (player.supplyStage === 0) return 'accept';
  if (player.supplyStage === 2) return 'deliver';
}
