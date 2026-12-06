export const dungeonBuildItems=[{id:'brazier',name:'Stone Brazier',model:'dungeon-brazier',wood:0,stone:3,gold:5,w:1,h:1.8,d:1,radius:.65},{id:'crystal',name:'Aether Crystal',model:'dungeon-crystal',wood:0,stone:5,gold:10,w:1.2,h:2,d:1.2,radius:.8},{id:'pillar',name:'Carved Pillar',model:'dungeon-pillar',wood:0,stone:5,gold:2,w:1,h:3.2,d:1,radius:.75},{id:'statue',name:'Guardian Statue',model:'dungeon-statue',wood:0,stone:8,gold:12,w:1.3,h:2.4,d:1.2,radius:.9},{id:'banner',name:'Ancient Banner',model:'ruin-banner-a',wood:2,stone:0,gold:3,w:1,h:2,d:.4,radius:.6},{id:'rubble',name:'Ruined Stonework',model:'dungeon-rubble',wood:0,stone:2,gold:0,w:1.3,h:.7,d:1.1,radius:.85},{id:'sarcophagus',name:'Sealed Sarcophagus',model:'dungeon-sarcophagus',wood:0,stone:8,gold:8,w:1.1,h:.9,d:1.7,radius:1},
{id:'sentinel',name:'Sentinel · Melee',model:'vault-warden',wood:0,stone:2,gold:15,w:1,h:2.9,d:1,radius:1,enemy:'vault-warden',room:'nave',boss:false},
{id:'channeler',name:'Channeler · Ranged',model:'vault-channeler',wood:0,stone:2,gold:20,w:1,h:2.4,d:1,radius:1,enemy:'vault-channeler',room:'nave',boss:false},
{id:'champion',name:'Crypt Champion',model:'vault-revenant',wood:0,stone:5,gold:35,w:1,h:3,d:1,radius:1.2,enemy:'vault-revenant',room:'east',boss:false},
{id:'gatekeeper',name:'Gatekeeper · Boss',model:'vault-warden',wood:0,stone:8,gold:60,w:1,h:2.9,d:1,radius:1.2,enemy:'vault-gatekeeper',room:'entrance',boss:true},
{id:'guardian',name:'Vault Guardian · Boss',model:'vault-archon',wood:0,stone:12,gold:100,w:1,h:4.6,d:1,radius:1.8,enemy:'vault-archon',room:'sanctum',boss:true},
{id:'saw',name:'Clockwork Saw Trap',model:'dungeon-saw',wood:0,stone:4,gold:25,w:.45,h:1.7,d:2.4,radius:1.35,device:'trap'},
{id:'lever',name:'Dwarven Gate Lever',model:'dungeon-lever',wood:2,stone:2,gold:10,w:.8,h:1.4,d:.9,radius:.65,device:'lever'},
{id:'gate',name:'Side-Chamber Gate',model:'dungeon-gate',wood:0,stone:8,gold:30,w:7,h:4,d:.7,radius:3.5,device:'gate'},
{id:'shrine',name:'Restoration Shrine',model:'dungeon-shrine',wood:0,stone:6,gold:40,w:2,h:2.2,d:1.6,radius:1.1,device:'shrine'}] as const;
export type DungeonBuildKind=typeof dungeonBuildItems[number]['id'];export type DungeonPiece={id:number;kind:DungeonBuildKind;x:number;z:number;rotation:number;stored:boolean};
export function readDungeonPieces(raw:unknown):DungeonPiece[]{if(!Array.isArray(raw))return [];const seen=new Set<number>();return raw.slice(0,64).flatMap(v=>{if(!v||!Number.isInteger(v.id)||v.id<1||v.id>1e9||seen.has(v.id)||!dungeonBuildItems.some(t=>t.id===v.kind)||!Number.isInteger(v.x)||Math.abs(v.x)>45||!Number.isInteger(v.z)||v.z<177||v.z>272||![0,1,2,3].includes(v.rotation))return [];seen.add(v.id);return [{id:v.id,kind:v.kind,x:v.x,z:v.z,rotation:v.rotation,stored:v.stored===true}];});}

export const dungeonEnemyItem=(kind:string)=>dungeonBuildItems.find(t=>t.id===kind&&'enemy' in t) as Extract<typeof dungeonBuildItems[number],{enemy:string}>|undefined;

export const dungeonDeviceItem=(kind:string)=>dungeonBuildItems.find(t=>t.id===kind&&'device' in t) as Extract<typeof dungeonBuildItems[number],{device:string}>|undefined;
export const dungeonSide=(x:number)=>x<0?'west':'east';
