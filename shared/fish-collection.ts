import {readKitchen,type KitchenBook} from './kitchen-book';
export const fishSpecies=[
 {id:'silverfin',name:'Silverfin',rarity:'Common',price:12,color:'#91d5d1',description:'A slender silver fish found throughout Silvermere.'},
 {id:'reedperch',name:'Reed Perch',rarity:'Uncommon',price:22,color:'#b9cf79',description:'A broad, striped perch that shelters among the reeds.'},
 {id:'moonscale',name:'Moonscale',rarity:'Rare',price:40,color:'#c5a5ec',description:'A rounded violet fish with a luminous crescent on its flank.'}
] as const;
export type FishId=typeof fishSpecies[number]['id'];
export type FishCatch={id:FishId;at:number;patience:number;discovery:boolean;luckHelped?:boolean};
export type FishBook={version:1;bag:Record<FishId,number>;kept:Record<FishId,number>;caught:Record<FishId,number>;last?:FishCatch;kitchen?:KitchenBook};
const counts=():Record<FishId,number>=>({silverfin:0,reedperch:0,moonscale:0});
const integer=(v:unknown,max:number)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
export function readFishBook(text?:string,legacyTotal=0,legacyCatches=legacyTotal):FishBook{
 const b:FishBook={version:1,bag:counts(),kept:counts(),caught:counts()};let raw:any;try{raw=JSON.parse(text??'');}catch{}
 if(raw?.version!==1){b.bag.silverfin=integer(legacyTotal,65535);b.caught.silverfin=Math.max(b.bag.silverfin,integer(legacyCatches,1e8));return b;}
 let space=65535;for(const p of fishSpecies){const n=integer(raw.bag?.[p.id],space);space-=n;b.bag[p.id]=n;b.kept[p.id]=integer(raw.kept?.[p.id],n);b.caught[p.id]=Math.max(n,integer(raw.caught?.[p.id],1e8));}
 if(raw.kitchen&&typeof raw.kitchen==='object')b.kitchen=readKitchen(raw.kitchen);
 const last=raw.last;if(last&&fishSpecies.some(p=>p.id===last.id)&&Number.isFinite(last.at)&&last.at>=0)b.last={id:last.id,at:last.at,patience:integer(last.patience,2),discovery:last.discovery===true,...(last.luckHelped===true?{luckHelped:true}:{})};return b;
}
export const fishTotal=(b:FishBook)=>fishSpecies.reduce((n,p)=>n+b.bag[p.id],0);
export function fishingLuckBonus(luck=0){const t=Number.isFinite(luck)?Math.max(0,Math.min(100,luck))/100:0;return {reedperch:.02*t,moonscale:.03*t};}
export function fishChances(patience:number,uncommonBonus=0,spotUncommon=0,spotRare=0,luck=0,rareAllowed=true){const progress=Number.isFinite(patience)?Math.max(0,Math.min(200,patience))/200:0;const bonus=Number.isFinite(uncommonBonus)?Math.max(0,Math.min(.04,uncommonBonus)):0;const reed=Number.isFinite(spotUncommon)?Math.max(0,Math.min(.08,spotUncommon)):0,rare=Number.isFinite(spotRare)?Math.max(0,Math.min(.015,spotRare)):0,lucky=fishingLuckBonus(luck),reedperch=.18+progress*.07+bonus+reed+lucky.reedperch,moonscale=rareAllowed?.02+progress*.03+rare+lucky.moonscale:0;return {silverfin:1-reedperch-moonscale,reedperch,moonscale};}
export function rollFish(patience:number,roll:number,uncommonBonus=0,spotUncommon=0,spotRare=0,luck=0,rareAllowed=true):FishId{const chances=fishChances(patience,uncommonBonus,spotUncommon,spotRare,luck,rareAllowed),n=Number.isFinite(roll)?Math.max(0,Math.min(.999999,roll)):0;return rollFishChances(chances,n);}
export function rollFishChances(chances:{silverfin:number;reedperch:number;moonscale:number},roll:number):FishId{const n=Number.isFinite(roll)?Math.max(0,Math.min(.999999,roll)):0;return n<chances.silverfin?'silverfin':n<chances.silverfin+chances.reedperch?'reedperch':'moonscale';}
export function keepFish(hero:{fish:number;fishCollection?:string},payload:unknown){
 if(!payload||typeof payload!=='object')return false;const {id,delta}=payload as {id?:unknown;delta?:unknown};const p=fishSpecies.find(p=>p.id===id);if(!p||(delta!==1&&delta!==-1))return false;const b=readFishBook(hero.fishCollection,hero.fish),next=b.kept[p.id]+delta;if(next<0||next>b.bag[p.id])return false;b.kept[p.id]=next;hero.fishCollection=JSON.stringify(b);hero.fish=fishTotal(b);return true;
}
