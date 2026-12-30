export const dungeonWeapons=[
 {id:'galeedge',name:'Galeedge',rarity:'rare',rank:'Bronze',damage:40,guardian:25,color:'#72ddeb',description:'A silver blade with a cyan wind channel. Keen Wind: +6 creature damage while you have at least 80 HP.'},
 {id:'stonecleaver',name:'Stonecleaver',rarity:'rare',rank:'Bronze',damage:39,guardian:26,color:'#e8bc69',description:'A broad bronze-edged blade. Guard Crusher: +10 creature damage against an active armoured guard, before its armour reduction.'},
 {id:'riftblade',name:'Riftblade',rarity:'epic',rank:'Silver',damage:43,guardian:28,color:'#bc87f5',description:'A violet split-tip blade. Rift Finish: +10 creature damage against enemies at or below 35% health.'}
] as const;
export type DungeonWeaponId=typeof dungeonWeapons[number]['id'];
export const isDungeonWeapon=(id:unknown):id is DungeonWeaponId=>dungeonWeapons.some(w=>w.id===id);
export type DungeonArsenal={owned:DungeonWeaponId[];salvaged:number};
export function readDungeonArsenal(r:any):DungeonArsenal|undefined{if(!r||!Array.isArray(r.owned))return;return {owned:[...new Set<DungeonWeaponId>(r.owned.filter(isDungeonWeapon))].slice(0,3),salvaged:Number.isSafeInteger(r.salvaged)&&r.salvaged>=0?Math.min(1000000,r.salvaged):0};}
export type DungeonLootTerms={shard?:{kind:'empowered'};level:number;risk:string;rare:number};
export const dungeonLootTables=[
 {id:'delver',name:'Delver cache',galeedge:.06,stonecleaver:.06,riftblade:0,requires:'Levels 1–2, Controlled or Adventurous'},
 {id:'veteran',name:'Veteran cache',galeedge:.10,stonecleaver:.10,riftblade:.04,requires:'Levels 3–4, or Dangerous risk'},
 {id:'rift',name:'Rift cache',galeedge:.12,stonecleaver:.12,riftblade:.11,requires:'Level 5+, or Overcharged risk'}
] as const;
export function dungeonLootTable(t:DungeonLootTerms){return dungeonLootTables[Math.min(2,(t.level>=5||t.risk==='overcharged'?2:t.level>=3||t.risk==='dangerous'?1:0)+(t.shard?1:0))];}
export function dungeonLootDescription(t:DungeonLootTerms){const table=dungeonLootTable(t);return table.name+': '+dungeonWeapons.filter(w=>table[w.id]>0).map(w=>Math.round(table[w.id]*(t.shard&&table.id==='rift'?1.2:1)*1000)/10+'% '+w.name).join(' · ')+'. One equipment roll for the whole run; duplicate Rare/Epic swords become 6/12 scrap.';}
/** One mutually exclusive equipment check per completed run. No client input or preview awards. */
export function rollDungeonEquipment(t:DungeonLootTerms,roll:number):{sabre:number;weapon?:DungeonWeaponId}{if(!Number.isFinite(roll)||roll<0||roll>=1)return {sabre:0};if(roll<t.rare)return {sabre:1};let cursor=roll-t.rare;const table=dungeonLootTable(t);for(const w of dungeonWeapons){const chance=table[w.id]*(t.shard&&table.id==='rift'?1.2:1);if(cursor<chance)return {sabre:0,weapon:w.id};cursor-=chance;}return {sabre:0};}
/** Stable per saved reservation, so a failed save cannot reroll its equipment. */
export function dungeonEquipmentRoll(run:string){let h=2166136261;for(const c of 'dungeon-equipment:'+run)h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0)/4294967296;}
export function dungeonWeaponBonus(id:unknown,health:number,enemyHealth:number,enemyMax:number,armour:number){return id==='galeedge'&&health>=80?6:id==='stonecleaver'&&armour<1&&armour>0?10:id==='riftblade'&&enemyMax>0&&enemyHealth<=enemyMax*.35?10:0;}
/** First copy is permanent gear. Duplicates become scrap; full storage must stop the transaction. */
export function addDungeonWeapon(loot:{arsenal?:DungeonArsenal;bag:{scrap:number}},id:DungeonWeaponId){const a=loot.arsenal??={owned:[],salvaged:0};if(!a.owned.includes(id)){a.owned.push(id);return {weapon:id,scrap:0};}const scrap=id==='riftblade'?12:6;if(loot.bag.scrap>65535-scrap)throw Error('Make room for duplicate weapon salvage.');loot.bag.scrap+=scrap;a.salvaged=Math.min(1000000,a.salvaged+scrap);return {weapon:id,scrap};}
export type WeaponPreference='swift'|'protective'|'finisher';
export function chooseAdventurerWeapon(a:{weapons?:DungeonWeaponId[];dungeonWeapon?:DungeonWeaponId},preference?:WeaponPreference){const preferred=preference==='swift'?'galeedge':preference==='protective'?'stonecleaver':preference==='finisher'?'riftblade':undefined;const best=dungeonWeapons.filter(w=>a.weapons?.includes(w.id)).sort((a,b)=>(b.damage+(b.id===preferred?8:0))-(a.damage+(a.id===preferred?8:0)))[0];if(best)a.dungeonWeapon=best.id;return best?.id;}
export function giveAdventurerWeapon(a:{weapons?:DungeonWeaponId[];dungeonWeapon?:DungeonWeaponId},id:DungeonWeaponId,preference?:WeaponPreference){a.weapons??=[];if(a.weapons.includes(id))return id==='riftblade'?12:6;a.weapons.push(id);chooseAdventurerWeapon(a,preference);return 0;}
