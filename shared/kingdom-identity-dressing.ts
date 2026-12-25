import type {FocusLoadout} from './kingdom-focus-model';
/** Cosmetic dressing follows every equipped value; it grants no capacity, stock or safety. */
export function kingdomIdentityStyles(cards:FocusLoadout|undefined,building:string){
 const chosen=new Set(cards?.filter(Boolean));
 return {
  trade:chosen.has('trade-builds-bridges')&&['airship-dock','tailor','bakery','trading-house','tavern','inn'].includes(building),
  military:chosen.has('strength-protects')&&['guard-post','blacksmith'].includes(building),
  welcoming:(chosen.has('everyone-has-a-home')||chosen.has('no-one-left-behind')||chosen.has('our-island-our-future'))&&(building.startsWith('cottage:')||building.startsWith('home:')||['tavern','school'].includes(building))
 };
}
