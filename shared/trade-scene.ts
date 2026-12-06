export type TradeAction = 'buy-outfit'| 'sell-hide'|'sell-fish'|'sell-relic'|'buy-iron'|'buy-rod'|'sell-loot'|'buy-template';
export type TradeScene = {
  item?:string;
  id: string;
  action: TradeAction;
  at: number;
  customerId: string;
  customerName: string;
  x: number;
  z: number;
  gold: number;
  count: number;
};
