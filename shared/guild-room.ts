export const guildInterior={x:0,z:520,w:22,d:18};
export const guildRoomDoor={x:0,z:528},guildRoomSpawn={x:0,z:526};
export const guildProjectBoard={x:0,z:516,radius:3};
export const inGuildRoom=(x:number,z:number)=>Math.abs(x-guildInterior.x)<=guildInterior.w/2&&Math.abs(z-guildInterior.z)<=guildInterior.d/2;
export const guildProjects=[{id:'hearth',name:'Shared hearth',wood:12,gold:40,description:'A warm hearth and seating for your guild.',x:-7,z:514},{id:'table',name:'Meeting table',wood:8,gold:25,description:'A table and chairs for planning together.',x:5,z:521},{id:'banners',name:'Guild banners',wood:4,gold:15,description:'Hang your colours inside the hall.',x:0,z:512}] as const;
export type GuildProjectId=typeof guildProjects[number]['id'];export type GuildDevelopment=Record<GuildProjectId,{wood:number;gold:number}>;
export function readGuildDevelopment(raw?:unknown):GuildDevelopment{const r=raw as any,b={} as GuildDevelopment;for(const p of guildProjects){const n=(v:unknown,max:number)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;b[p.id]={wood:n(r?.[p.id]?.wood,p.wood),gold:n(r?.[p.id]?.gold,p.gold)};}return b;}
export const guildProjectBuilt=(d:GuildDevelopment,id:GuildProjectId)=>{const p=guildProjects.find(p=>p.id===id)!;return d[id].wood>=p.wood&&d[id].gold>=p.gold;};
/** Fixtures reserve space before construction, so building cannot trap a member. */
export function guildRoomWalkable(x:number,z:number){return Math.abs(x)<10.5&&Math.abs(z-520)<8.5&&!(Math.abs(x)<1.25&&Math.abs(z-516)<.65)&&!(Math.abs(x-5)<1.7&&Math.abs(z-521)<1.2)&&!(Math.abs(x-7)<2.2&&Math.abs(z-525)<1.8)&&!(Math.abs(x+7)<2.1&&Math.abs(z-523)<1.9)&&!(Math.abs(x+7)<1.7&&Math.abs(z-514)<1.1);}
