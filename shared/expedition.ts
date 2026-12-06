import {cloudrestGuardian} from './cloudrest-layout';
export const guardianHome=cloudrestGuardian;
export const guardianHealth=180, relicValue=35, swordChance=.12;
export const relicTrader={x:-4.6,z:.2};
export const nearRelicTrader=(point:{x:number;z:number})=>Math.hypot(point.x-relicTrader.x,point.z-relicTrader.z)<=3.6;
export type ExpeditionLoot={x:number;z:number;gold:number;relics:number;windglassSword:boolean};
export const expeditionDefaults={relics:0,windglassSword:false};

export function tradeRelic(player:ExpeditionLoot){
  if(!nearRelicTrader(player)||player.relics<1||player.gold>65535-relicValue)return false;
  player.relics--;player.gold+=relicValue;
  return true;
}
