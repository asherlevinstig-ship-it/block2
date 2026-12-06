import {prismaticAbility} from './prismatic';
import {wardHeld,bladeHeld,prismHeld,luminousBlade,luminousCharge} from './lightweaver-progression';
import {bondAbilities} from './bond-evolution';
import {pathways,type PowerBook,type PathId} from './powers';
import {stillwaterAbilities} from './stillwater';
import {ironwoodAbilities} from './ironwood';
import {bladeAbilities,radiantStats,radiantDescription} from './blade-mastery';
import {darkAbilities} from './affliction';
export const abilitySlotCount=9;
export type SlottedAbility={key:string;path:PathId;stage?:string;name:string;description:string;cooldown:number;duration:number};
/** Accepted active abilities only. Passive manifestations never consume a slot. */
export function unlockedAbilities(b:PowerBook):SlottedAbility[]{
 return pathways.filter(p=>b.learned.includes(p.id)).flatMap<SlottedAbility>(p=>{
  const stages=p.id==='stillwater'?b.stillwater.learned:p.id==='ironwood'?b.ironwood.learned:p.id==='blade'?b.blade.learned:p.id==='dread'?b.affliction.learned:undefined;
  if(!stages){const base={key:p.id,path:p.id,name:p.ability,description:p.description,cooldown:p.cooldown,duration:p.duration};return [base,...(p.id==='lightweaver'&&b.weaver.prismAccepted?[prismaticAbility]:[]),...(p.id==='lightweaver'&&b.weaver.bladeAccepted?[luminousBlade,...(b.weaver.chargedAccepted?[luminousCharge]:[])]:[]),...(p.id==='kindred'&&b.bondEvolution.guardian.accepted?[bondAbilities.guardian]:p.id==='beastform'&&b.bondEvolution.moonfang.accepted?[bondAbilities.moonfang]:[])];}
  return stages.flatMap(stage=>{const a=p.id==='stillwater'?stillwaterAbilities[stage as keyof typeof stillwaterAbilities]:p.id==='ironwood'?ironwoodAbilities[stage as keyof typeof ironwoodAbilities]:p.id==='blade'?bladeAbilities[stage as keyof typeof bladeAbilities]:darkAbilities[stage as keyof typeof darkAbilities];if(!a)return [];return [{key:p.id+':'+stage,path:p.id,stage,name:p.id==='blade'&&stage==='radiant'?radiantStats(b.blade).name:a.name,description:p.id==='blade'&&stage==='radiant'?radiantDescription(b.blade):a.description,cooldown:a.cooldown,duration:a.duration}];});
 });
}
export function abilitySlots(raw:unknown,b:PowerBook):(string|null)[]{
 const available=unlockedAbilities(b),valid=new Set(available.map(a=>a.key)),seen=new Set<string>();
 const source=Array.isArray(raw)?raw:pathways.filter(p=>b.learned.includes(p.id)).map(p=>{const stage=p.id==='stillwater'?b.stillwater.selected:p.id==='ironwood'?b.ironwood.selected:p.id==='blade'?b.blade.selected:p.id==='dread'?b.affliction.selected:undefined;return p.id+(stage?':'+stage:'');});
 return Array.from({length:abilitySlotCount},(_,i)=>{const key=source[i];if(typeof key!=='string'||!valid.has(key)||seen.has(key))return null;seen.add(key);return key;});
}
export function slottedAbility(b:PowerBook,index:number){return unlockedAbilities(b).find(a=>a.key===abilitySlots(b.hotbar,b)[index]);}
export function abilityReadyAt(b:PowerBook,a:SlottedAbility){if(a.key==='lightweaver:prism')return b.weaver.prismReadyAt;if(a.path==='lightweaver')return a.stage?b.weaver.blade?b.weaver.strikeReadyAt:b.weaver.bladeReadyAt:b.weaver.readyAt;if(a.key==='kindred:guardian')return b.bondEvolution.guardian.readyAt;if(a.key==='beastform:moonfang')return b.bondEvolution.moonfang.readyAt;return a.path==='dread'&&a.stage==='bloodprice'?b.bloodbound.priceReadyAt:a.path==='dread'&&a.stage==='shadowstep'?b.nightstalker.stepReadyAt:a.path==='dread'&&a.stage==='blackaegis'?b.warden.aegisReadyAt:a.path==='dread'&&a.stage==='retaliation'?b.warden.retaliationReadyAt:b.cooldowns[a.path]??0;}
export function abilityIsActive(b:PowerBook,a:SlottedAbility,now:number){if(a.key==='lightweaver:prism')return prismHeld(b.weaver,now);if(a.path==='lightweaver')return a.stage?bladeHeld(b.weaver,now):wardHeld(b.weaver,now);if(a.key==='kindred:guardian')return b.bondEvolution.guardian.shield>0&&b.bondEvolution.guardian.until>now;if(a.key==='beastform:moonfang')return b.bondEvolution.moonfang.armedUntil>now;if(a.path==='dread'){return a.stage==='bloodprice'?b.bloodbound.shield>0&&b.bloodbound.shieldUntil>now:a.stage==='dreadmark'?b.nightstalker.markUntil>now:a.stage==='blackaegis'?b.warden.braceUntil>now:a.stage==='retaliation'?b.warden.charge>0&&b.warden.chargeUntil>now:b.affliction.active===a.stage&&(b.effects.dread??0)>now;}return (b.effects[a.path]??0)>now&&(!a.stage||(a.path==='stillwater'?b.stillwater.active:a.path==='ironwood'?b.ironwood.active:b.blade.active)===a.stage);}
