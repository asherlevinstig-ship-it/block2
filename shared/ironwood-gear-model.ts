export type IronwoodPiece='axe'|'coat'|'charm';
export const ironwoodRecipes={
 axe:{name:'Ironwood Axe',heartwood:8,wood:12,ore:3,woodcutting:25},
 coat:{name:'Woodworker’s Coat',heartwood:5,wood:8,ore:0,woodcutting:10},
 charm:{name:'Timber Charm',heartwood:10,wood:0,ore:0,woodcutting:25}
} as const;
export type IronwoodGear={heartwood:number;owned:IronwoodPiece[];axe:boolean;coat:boolean;charm:boolean;streak:number;lastImpact:string;last?:{at:number;kind:'precision'|'miss'|'craft';bonus:number;item?:IronwoodPiece}};
const n=(v:unknown,max=1000000)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
export function readIronwoodGear(raw?:unknown):IronwoodGear{const r=raw as any,b:IronwoodGear={heartwood:n(r?.heartwood),owned:(['axe','coat','charm'] as const).filter(i=>Array.isArray(r?.owned)&&r.owned.includes(i)),axe:false,coat:false,charm:false,streak:0,lastImpact:typeof r?.lastImpact==='string'?r.lastImpact.slice(0,80):''};for(const i of ['axe','coat','charm'] as const)b[i]=b.owned.includes(i)&&r?.[i]===true;b.streak=b.charm?n(r?.streak,5):0;if(n(r?.last?.at,Number.MAX_SAFE_INTEGER)&&['precision','miss','craft'].includes(r.last.kind))b.last={at:n(r.last.at,Number.MAX_SAFE_INTEGER),kind:r.last.kind,bonus:n(r.last.bonus,2),...(['axe','coat','charm'].includes(r.last.item)?{item:r.last.item}:{})};return b;}
type Owner={combatLoot?:string};const cache=new WeakMap<Owner,{text?:string;value:IronwoodGear}>();
export function ironwoodGearOf(h:Owner){const old=cache.get(h);if(old&&old.text===h.combatLoot)return old.value;let raw;try{raw=JSON.parse(h.combatLoot??'null')?.ironwoodGear;}catch{}const value=readIronwoodGear(raw);cache.set(h,{text:h.combatLoot,value});return value;}
export function ironwoodTiming(h:Owner){return ironwoodGearOf(h).coat?{start:140,end:460}:{start:180,end:420};}
