export const ironwoodAbilities={
 heavy:{name:'Heavy Swing',rarity:'Common',cooldown:30000,duration:20000,description:'Empower your next axe impact with extra timber. Successful empowered impacts strengthen its yield.'},
 grain:{name:'Grain Sense',rarity:'Uncommon',cooldown:30000,duration:20000,description:'Reveal a weak point on your next tree. During the next swing, press R in the gold window to gain +2 wood and train precision. E still stops chopping.'},
 heart:{name:'Heartwood Strike',rarity:'Rare',cooldown:60000,duration:20000,description:'Charge your next axe impact: +8 bonus wood and two extra points of tree damage. The shared tree falls sooner; its felling bonus is awarded only once.'}
} as const;
export type IronwoodStage=keyof typeof ironwoodAbilities;
export type IronwoodProgress={version:1;learned:IronwoodStage[];selected:IronwoodStage;active:IronwoodStage;heavyHits:number;weakHits:number;heartHits:number;kinds:string[];feedback?:{at:number;stage:IronwoodStage;bonus:number;tree:string;success:boolean}};
export const grainWindow={start:180,end:420};
export function readIronwood(raw:any,legacyUses=0):IronwoodProgress{
 const count=(v:unknown)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(1e8,Math.floor(v))):0;
 const learned:IronwoodStage[]=['heavy',...(['grain','heart'] as const).filter(id=>raw?.learned?.includes?.(id))];
 const s:IronwoodProgress={version:1,learned,selected:learned.includes(raw?.selected)?raw.selected:'heavy',active:learned.includes(raw?.active)?raw.active:'heavy',heavyHits:count(raw?.heavyHits??legacyUses),weakHits:count(raw?.weakHits),heartHits:count(raw?.heartHits),kinds:Array.isArray(raw?.kinds)?['oak','pine'].filter(k=>raw.kinds.includes(k)):[]};
 const f=raw?.feedback;if(f&&learned.includes(f.stage)&&Number.isFinite(f.at)&&f.at>=0&&typeof f.tree==='string'&&f.tree.length<40&&Number.isFinite(f.bonus)&&f.bonus>=0&&f.bonus<=8)s.feedback={at:f.at,stage:f.stage,bonus:f.bonus,tree:f.tree,success:f.success===true};return s;
}
export function heavyBonus(s:IronwoodProgress){return s.heavyHits>=25?5:s.heavyHits>=5?4:3;}
export function ironwoodRequirements(stage:IronwoodStage,s:IronwoodProgress,woodcutting:number){if(stage==='heavy')return [];if(stage==='grain')return [{name:'Successful Heavy Swing impacts',have:s.heavyHits,need:10},{name:'Woodcutting',have:woodcutting,need:25}];return [{name:'Successful Heavy Swing impacts',have:s.heavyHits,need:25},{name:'Timed Grain Sense impacts',have:s.weakHits,need:10},{name:'Oak and pine practice with a power',have:s.kinds.length,need:2},{name:'Woodcutting',have:woodcutting,need:75}];}
export function ironwoodReady(stage:IronwoodStage,s:IronwoodProgress,woodcutting:number){return stage!=='heavy'&&!s.learned.includes(stage)&&(stage!=='heart'||s.learned.includes('grain'))&&ironwoodRequirements(stage,s,woodcutting).every(r=>r.have>=r.need);}
