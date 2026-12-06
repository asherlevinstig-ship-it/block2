export const bladeAbilities={
 precise:{name:'Precise Cut',rarity:'Common',cooldown:18000,duration:8000,description:'Empower your next landed sword strike. Successful Precise Cuts improve its damage bonus.'},
 counter:{name:'Riposte',rarity:'Uncommon',cooldown:18000,duration:2000,description:'After dodging a real creature attack, activate Riposte within 2 seconds, then F. A fast thrust deals +75% damage to that attacker. Empty-space dodges do not create an opening.'},
 radiant:{name:'Radiant Reversal',rarity:'Rare',cooldown:24000,duration:2000,description:'Light oath only. Dodge a real creature attack, activate this ability within 2s, then F to thrust at that attacker for +50% damage. An unarmoured hit restores up to 8 missing HP, capped by damage dealt. Misses and blocked hits do not heal.'},
 breaker:{name:'Guardbreaker',rarity:'Uncommon',cooldown:24000,duration:6000,description:'Activate this ability, then F for a slower, committed strike: +25% damage, bypass frontal armour and stagger the creature. Moving out of reach or taking damage interrupts the hit. Dodge to cancel.'}
} as const;
export type BladeStage=keyof typeof bladeAbilities;
export type RadiantFocus='dawnblade'|'mercy';
export const radiantFocuses={dawnblade:{name:'Dawnblade',description:'+100% damage; restores up to 6 HP. An offensive counter with reduced recovery.'},mercy:{name:'Merciful Light',description:'+70% damage; restores up to 16 HP. A restorative counter with lower damage.'}} as const;
export type BladeProgress={version:1;learned:BladeStage[];selected:BladeStage;active:BladeStage;preciseHits:number;radiantHits:number;radiantFocus?:RadiantFocus;radiantCare:number;radiantCareAt:number;sharedDawn:boolean;counterHits:number;breakerHits:number;dodges:number;counterUntil:number;counterTarget:number;swing?:{at:number;stage:BladeStage;empowered:boolean}};
export function readBlade(raw:any,legacyUses=0):BladeProgress{
 const count=(v:unknown)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(1e8,Math.floor(v))):0;
 const learned:BladeStage[]=['precise',...(['counter','breaker','radiant'] as const).filter(id=>Array.isArray(raw?.learned)&&raw.learned.includes(id))];
 const s:BladeProgress={version:1,learned,selected:learned.includes(raw?.selected)?raw.selected:'precise',active:learned.includes(raw?.active)?raw.active:'precise',preciseHits:count(raw?.preciseHits??legacyUses),radiantHits:count(raw?.radiantHits),radiantCare:count(raw?.radiantCare),radiantCareAt:typeof raw?.radiantCareAt==='number'&&Number.isFinite(raw.radiantCareAt)?Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,Math.floor(raw.radiantCareAt))):0,sharedDawn:false,counterHits:count(raw?.counterHits),breakerHits:count(raw?.breakerHits),dodges:count(raw?.dodges),counterUntil:typeof raw?.counterUntil==='number'&&Number.isFinite(raw.counterUntil)&&raw.counterUntil>=0?raw.counterUntil:0,counterTarget:Number.isInteger(raw?.counterTarget)&&raw.counterTarget>=0?raw.counterTarget:-1};
 if(s.learned.includes('radiant')&&s.radiantHits>=30&&(raw?.radiantFocus==='dawnblade'||raw?.radiantFocus==='mercy'))s.radiantFocus=raw.radiantFocus;
 s.sharedDawn=s.radiantFocus==='mercy'&&s.radiantCare>=10&&raw?.sharedDawn===true;
 if(raw?.swing&&learned.includes(raw.swing.stage)&&Number.isFinite(raw.swing.at)&&raw.swing.at>=0)s.swing={at:raw.swing.at,stage:raw.swing.stage,empowered:raw.swing.empowered===true};return s;
}
export function preciseMultiplier(s:BladeProgress){return s.preciseHits>=25?1.75:s.preciseHits>=5?1.6:1.5;}
export function bladeRequirements(stage:BladeStage,s:BladeProgress,hits:number){return stage==='precise'?[]:stage==='radiant'?[{name:'Successful Precise Cuts',have:s.preciseHits,need:10},{name:'Landed sword strikes',have:hits,need:40},{name:'Real attacks evaded',have:s.dodges,need:8}]:[{name:'Successful Precise Cuts',have:s.preciseHits,need:10},{name:'Landed sword strikes',have:hits,need:40}];}
export function bladeReady(stage:BladeStage,s:BladeProgress,hits:number){return stage!=='precise'&&!s.learned.includes(stage)&&bladeRequirements(stage,s,hits).every(r=>r.have>=r.need);}
export const bladeTiming={radiant:{impact:120,duration:420,recovery:500,lock:220},precise:{impact:170,duration:570,recovery:660,lock:330},counter:{impact:100,duration:380,recovery:430,lock:180},breaker:{impact:650,duration:1150,recovery:1200,lock:950}} as const;
const swingCache=new WeakMap<object,{powers:string|undefined;at:number|undefined;swing:BladeProgress['swing']}>();
export function bladeSwing(hero:{powers?:string;swingAt?:number}){const cached=swingCache.get(hero);if(cached&&cached.powers===hero.powers&&cached.at===hero.swingAt)return cached.swing;let swing:BladeProgress['swing'];try{if(hero.powers&&hero.swingAt){const s=readBlade(JSON.parse(hero.powers).blade);if(s.swing&&s.swing.at===hero.swingAt&&s.swing.empowered)swing=s.swing;}}catch{}swingCache.set(hero,{powers:hero.powers,at:hero.swingAt,swing});return swing;}
export function swingTiming(hero:{powers?:string;swingAt?:number}){let stage:BladeStage='precise';try{stage=bladeSwing(hero)?.stage??stage;}catch{}return bladeTiming[stage];}

export function radiantStats(s:BladeProgress){
 const focus=s.learned.includes('radiant')&&s.radiantHits>=30?s.radiantFocus:undefined;
 const rank=s.radiantHits>=15?3:s.radiantHits>=5?2:1;
 return {rank,focus,name:focus?radiantFocuses[focus].name:'Radiant Reversal',multiplier:focus==='dawnblade'?2:focus==='mercy'?1.7:rank===3?1.7:rank===2?1.6:1.5,healing:focus==='dawnblade'?6:focus==='mercy'?16:rank===3?10:rank===2?9:8,next:s.radiantHits<5?5:s.radiantHits<15?15:s.radiantHits<30?30:undefined};
}
export function radiantDescription(s:BladeProgress){const a=radiantStats(s);return `Light oath only. Dodge a real creature attack, activate this ability within 2s, then F against that attacker: +${Math.round((a.multiplier-1)*100)}% damage; restores up to ${a.healing} missing HP, capped by damage dealt. Unblocked counters earn mastery. Misses and blocked hits give no mastery or healing. 24s shared Blade cooldown.${s.sharedDawn?' Shared Dawn: also restores up to 6 HP to one injured nearby player within 4m along an unobstructed path. No shared healing during recent PvP.':''}`;}

export const sharedDawnReady=(s:BladeProgress)=>s.learned.includes('radiant')&&s.radiantFocus==='mercy'&&s.radiantHits>=30&&s.radiantCare>=10&&!s.sharedDawn;
