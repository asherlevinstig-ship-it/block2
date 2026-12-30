import {randomInt} from 'node:crypto';
import {readDragonEggWorld,newDragonEggWorld,type DragonEggWorld} from '../shared/dragon-egg-spawns';
import {dataDirectory} from './data-directory';
import {emptyGuilds,type GuildData} from '../shared/guilds';
import {readFile,mkdir,writeFile,rename} from 'node:fs/promises';import {resolve} from 'node:path';import {snapshotProfile,type SavedProfile} from '../shared/profile';
const dir=dataDirectory,file=resolve(dir,'player-profiles.json');
let eggs:DragonEggWorld=newDragonEggWorld(randomInt(1,4294967295));let eggWorldSaved=false;let guilds:GuildData=emptyGuilds();const profiles=new Map<string,SavedProfile>();try{for(const [key,value] of Object.entries(JSON.parse(await readFile(file,'utf8')))){if(key==='__dragonEggWorld'){const parsed=readDragonEggWorld(value);if(parsed){eggs=parsed;eggWorldSaved=true;}}else if(key==='__guilds'){const g=value as GuildData;if(g?.version===1&&Array.isArray(g.guilds))guilds=g;}else profiles.set(key,value as SavedProfile);}}catch(error){if((error as NodeJS.ErrnoException).code!=='ENOENT')throw error;}
let writes=Promise.resolve();export function loadProfile(key:string){return profiles.get(key);}
export function saveProfile(key:string,hero:Record<string,any>){return saveProfiles([[key,hero]]);}
export function guildData(){return guilds;}
export function saveGuildRegistry(data:GuildData){return enqueue([],data);}
export function saveGuildProfile(data:GuildData,key:string,hero:Record<string,any>){return enqueue([[key,snapshotProfile(hero)]],data);}
export function saveProfiles(entries:[string,Record<string,any>][]){return enqueue(entries.map(([key,h])=>[key,snapshotProfile(h)]));}
function enqueue(entries:[string,SavedProfile][],registry?:GuildData,eggRegistry?:DragonEggWorld){const pending=writes.then(async()=>{const next=new Map(profiles);for(const [key,h]of entries)next.set(key,h);const current=registry??guilds,snapshot=JSON.stringify({...Object.fromEntries(next),__guilds:current,__dragonEggWorld:eggRegistry??eggs});await mkdir(dir,{recursive:true});await writeFile(file+'.tmp',snapshot,'utf8');await rename(file+'.tmp',file);for(const [key,h]of entries)profiles.set(key,h);guilds=current;if(eggRegistry)eggs=eggRegistry;eggWorldSaved=true;});writes=pending.catch(()=>{});return pending;}
export const activeProfiles=new Set<string>();

export function wantedProfiles(){return [...profiles].filter(([,p])=>Number(p.wantedFine)>0);}

export function raceProfiles(){return [...profiles].filter(([,p])=>typeof p.dragonRace==='string');}


export function kingdomProfiles(){return [...profiles];}

export const dragonEggWorld=()=>readDragonEggWorld(eggs)!;
export const ensureDragonEggWorld=()=>eggWorldSaved?Promise.resolve():enqueue([]);
export const saveDragonEggProfile=(world:DragonEggWorld,key:string,h:Record<string,any>)=>enqueue([[key,snapshotProfile(h)]],undefined,world);
