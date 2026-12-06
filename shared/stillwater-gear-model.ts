import {ironwoodGearOf} from './ironwood-gear-model';
export type StillwaterPiece='coat'|'charm';
export type StillwaterCraft=StillwaterPiece|'rod';
export const stillwaterRecipes={
 coat:{name:'Reedwoven Coat',components:12,wood:4,moonscale:0,perch:0,patience:10},
 charm:{name:'Stillwater Charm',components:20,wood:0,moonscale:0,perch:1,patience:20},
 rod:{name:'Stillwater Moonwood Rod',components:30,wood:6,moonscale:2,perch:0,patience:75}
} as const;
export const stillwaterCoatWindow=250,stillwaterMaxStreak=5;
export type StillwaterGear={components:number;owned:StillwaterPiece[];coat:boolean;charm:boolean;streak:number;catches:number;lastBite:number;last?:{at:number;kind:'catch'|'craft'|'miss';components:number;item?:StillwaterCraft}};
const n=(v:unknown,max=1000000)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
export function readStillwaterGear(raw?:unknown):StillwaterGear{const r=raw as any,b:StillwaterGear={components:n(r?.components),owned:(['coat','charm'] as const).filter(i=>Array.isArray(r?.owned)&&r.owned.includes(i)),coat:false,charm:false,streak:0,catches:n(r?.catches),lastBite:n(r?.lastBite,Number.MAX_SAFE_INTEGER)};b.coat=b.owned.includes('coat')&&r?.coat===true;b.charm=b.owned.includes('charm')&&r?.charm===true;b.streak=b.charm?n(r?.streak,stillwaterMaxStreak):0;const last=r?.last;if(last&&n(last.at,Number.MAX_SAFE_INTEGER)&&['catch','craft','miss'].includes(last.kind))b.last={at:n(last.at,Number.MAX_SAFE_INTEGER),kind:last.kind,components:n(last.components,3),...(['coat','charm','rod'].includes(last.item)?{item:last.item}:{})};return b;}
type Owner={fishingRods?:string;combatLoot?:string};const cache=new WeakMap<Owner,{text?:string;loot?:string;value:StillwaterGear}>();
export function stillwaterGearOf(h:Owner){const old=cache.get(h);if(old&&old.text===h.fishingRods&&old.loot===h.combatLoot)return old.value;let raw;try{raw=JSON.parse(h.fishingRods??'null')?.gear;}catch{}const value=readStillwaterGear(raw),wood=ironwoodGearOf(h);if(wood.coat)value.coat=false;if(wood.charm){value.charm=false;value.streak=0;}cache.set(h,{text:h.fishingRods,loot:h.combatLoot,value});return value;}
export const stillwaterWindowBonus=(h:Owner)=>stillwaterGearOf(h).coat?stillwaterCoatWindow:0;
export function charmChances(h:Owner,base:{silverfin:number;reedperch:number;moonscale:number},rareAllowed:boolean){const g=stillwaterGearOf(h),stacks=g.charm?g.streak:0,reed=stacks*.004,moon=rareAllowed?stacks*.002:0;return {silverfin:base.silverfin-reed-moon,reedperch:base.reedperch+reed,moonscale:base.moonscale+moon};}
