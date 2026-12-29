export type DungeonFinale={kind:'boss'|'core';seconds:45|60|75};
export const defaultDungeonFinale:DungeonFinale={kind:'core',seconds:60};
export function readDungeonFinale(raw:unknown):DungeonFinale{const r=raw as any;return {kind:r?.kind==='boss'?'boss':'core',seconds:[45,60,75].includes(r?.seconds)?r.seconds:60};}
export function validDungeonFinale(raw:unknown):raw is DungeonFinale{const r=raw as any;return !!r&&['boss','core'].includes(r.kind)&&[45,60,75].includes(r.seconds);}
export function dungeonFinaleDescription(raw:unknown){const f=readDungeonFinale(raw);return f.kind==='boss'?'Boss victory · Defeat the Guardian and bank your clear loot.':'Core escape · After the Guardian, leave safely or take its core. Reach the exit in '+f.seconds+' seconds for +50 gold, +6 scrap and improved weapon odds. Failed escape loses unbanked clear loot.';}
