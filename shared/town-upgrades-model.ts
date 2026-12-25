export const townUpgradeRecipes=[
 {kind:'watchtower',name:'Watchtower',hall:2,gold:45,wood:18,stone:12,work:3,benefit:'Recovered blueprint required. A visible lookout raises the Guard Post patrol range from 30 to 42 metres. Existing staffing, wages and duty rules still apply.'},
 {kind:'quarry-yard',name:'Quarry Yard',hall:2,gold:30,wood:12,stone:18,work:3,benefit:'+1 base stone per completed resident extraction. A stone crane and cut-block yard mark the improvement.'},
 {kind:'grain-house',name:'Grain House',hall:3,gold:160,wood:40,stone:25,work:4,benefit:'+32 flour storage. Millers can process two batches per completed effort pair, consuming 4 grain for 4 flour when supplies and space allow.'},
 {kind:'bakehouse',name:'Bakehouse',hall:3,gold:180,wood:45,stone:25,work:4,benefit:'+16 bread storage. Bakers can bake two batches per completed effort pair, consuming 4 flour for 8 loaves when supplies and space allow.'},
 {kind:'workshop-annex',name:'Workshop Annex',hall:3,gold:180,wood:40,stone:25,work:4,benefit:'A covered work counter lets a Shopkeeper restock up to two items per effort. Each item still uses its full recipe and protected reserves.'},
 {kind:'townhouse',name:'Townhouse',hall:3,gold:120,wood:45,stone:25,work:4,benefit:'Housing grows from 3 to 6 places on the same plot. Residents arrive normally; no free citizens.'},
 {kind:'cookhouse',name:'Cookhouse',hall:3,gold:180,wood:50,stone:30,work:4,benefit:'+1 meal per completed cooking batch; +24 meal and +48 vegetable storage. Uses the existing Kitchen and its workers.'},
 {kind:'market-hall',name:'Market Hall',hall:3,gold:300,wood:70,stone:40,work:5,benefit:'Trading House merchant sale bonus rises from 25% to 40%. Actual surplus sales only; no passive gold.'}
] as const;
export type TownUpgradeKind=typeof townUpgradeRecipes[number]['kind'];
export const stewardUpgradeReasons={housing:"This home is full.",flour:"The Bakery needs more flour.",bread:"The Bakery keeps selling out."} as const;
export type StewardUpgradeReason=keyof typeof stewardUpgradeReasons;
export type TownUpgrade={watchFinish?:true;stewardReason?:StewardUpgradeReason;target:string;kind:TownUpgradeKind;startedAt:number;wood:number;stone:number;work:number;completedAt:number};
export const townUpgradeRecipe=(kind:unknown)=>townUpgradeRecipes.find(r=>r.kind===kind);
export const townUpgradeKey=(target:string)=>'town:'+target;
export function townUpgradeComplete(d:{townUpgrades?:TownUpgrade[]},target:string){const p=d.townUpgrades?.find(u=>u.target===target),r=p&&townUpgradeRecipe(p.kind);return !!(p&&r&&p.completedAt>0&&p.wood>=r.wood&&p.stone>=r.stone&&p.work>=r.work);}
export function townUpgradeActiveAt(d:{townUpgrades?:TownUpgrade[]},target:string,at:number){
 return townUpgradeComplete(d,target)&&!!d.townUpgrades?.some(u=>u.target===target&&u.completedAt<=at);
}
export function readTownUpgrades(raw:unknown):TownUpgrade[]|undefined{
 if(!Array.isArray(raw))return;const seen=new Set<string>(),n=(v:unknown,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&Number(v)>=0?Math.min(max,Number(v)):0;
 return raw.slice(0,42).flatMap((u:any)=>{const r=townUpgradeRecipe(u?.kind),target=u?.target,validHome=typeof target==='string'&&(/^(?:willow|meadow|sunrise|brook|cedar|fern|oak|starling)$/.test(target)||/^home:[1-9][0-9]{0,5}$/.test(target));if(!r||!n(u.startedAt)||typeof target!=='string'||seen.has(target)||!(r.kind==='watchtower'?target==='guard-post':r.kind==='quarry-yard'?target==='stoneworks':r.kind==='townhouse'?validHome:r.kind==='grain-house'?target==='mill':r.kind==='bakehouse'?target==='bakery':r.kind==='cookhouse'?target==='kitchen':r.kind==='workshop-annex'?['blacksmith','tailor','potions'].includes(target):target==='trading-house'))return [];seen.add(target);const wood=n(u.wood,r.wood),stone=n(u.stone,r.stone),work=n(u.work,r.work);const reason=u.stewardReason;const matches=reason==='housing'&&r.kind==='townhouse'||reason==='flour'&&r.kind==='grain-house'||reason==='bread'&&r.kind==='bakehouse';return [{...(u.watchFinish===true&&target==='willow'&&!u.completedAt?{watchFinish:true as const}:{}),...(matches?{stewardReason:reason as StewardUpgradeReason}:{}),target,kind:r.kind,startedAt:n(u.startedAt),wood,stone,work,completedAt:wood===r.wood&&stone===r.stone&&work===r.work?n(u.completedAt):0}];});
}
