import {validDungeonFinale,readDungeonFinale,dungeonFinaleReason} from './dungeon-finale';
import {dungeonEncounterReason,type DungeonEncounter} from './dungeon-encounter-model';
import {inEntranceArena} from './vault-entrance';
import {inSanctum} from './sanctum-guardian';
import {dungeonBuildItems,dungeonEnemyItem,dungeonDeviceItem,dungeonSide,type DungeonPiece} from './dungeon-building-model';import {dungeonAreas,dungeonWalkable,inDungeon} from './dungeon-layout';import {islandDevelopment} from './island-development';import {dungeonGateProject} from './kingdom-dungeon';import {readCombatLoot} from './combat-loot';
export const dungeonBuildRooms=[{id:'entrance',name:'Entrance Hall',x:0,z:264},{id:'nave',name:'Sentinel Hall',x:0,z:241},{id:'sanctum',name:'Guardian Sanctum',x:0,z:198},{id:'west',name:'West Chamber',x:-34,z:238},{id:'east',name:'East Chamber',x:34,z:238}] as const;
export function dungeonPieceReason(pieces:DungeonPiece[],kind:string,x:number,z:number,rotation:number,ignore?:number){
 const t=dungeonBuildItems.find(t=>t.id===kind),enemy=dungeonEnemyItem(kind),device=dungeonDeviceItem(kind);
 if(!t||!Number.isInteger(x)||!Number.isInteger(z)||![0,1,2,3].includes(rotation))return 'Choose an item and a whole grid position.';
 if(device){
  const active=pieces.filter(p=>!p.stored&&p.id!==ignore&&p.kind===kind);
  if(kind==='saw'&&active.length>=6)return 'Maximum six saw traps.';
  if(kind==='shrine'&&active.length>=2)return 'Maximum two restoration shrines.';
  if((kind==='gate'||kind==='lever')&&active.some(p=>dungeonSide(p.x)===dungeonSide(x)))return 'Only one '+kind+' per side chamber.';
  if(kind==='lever'&&ignore){const old=pieces.find(p=>p.id===ignore);if(old&&dungeonSide(old.x)!==dungeonSide(x)&&pieces.some(p=>!p.stored&&p.kind==='gate'&&dungeonSide(p.x)===dungeonSide(old.x)))return 'Store the linked gate before moving its lever to another side.';}
  if(kind==='gate'){
   if(Math.abs(x)!==26||z!==235||rotation!==1)return 'Gate sockets: −26,235 or 26,235; the gate faces across the passage.';
   if(!pieces.some(p=>!p.stored&&p.kind==='lever'&&dungeonSide(p.x)===dungeonSide(x)))return 'Place a lever on this side of Sentinel Hall first. It opens this gate.';
   if(pieces.some(p=>!p.stored&&p.id!==ignore&&Math.hypot(x-p.x,z-p.z)<t.radius+dungeonBuildItems.find(t=>t.id===p.kind)!.radius+.4))return 'Leave space around the gate socket.';
   return '';
  }
 }
 const r=t.radius,room=dungeonAreas.find(a=>['entrance','nave','sanctum','west','east'].includes(a.id)&&Math.abs(x-a.x)+r<a.w/2-1&&Math.abs(z-a.z)+r<a.d/2-1);
 if(!room)return 'Place inside a room, clear of walls and connecting passages.';
 if(kind==='lever'&&room.id!=='nave')return 'Place gate levers in Sentinel Hall, outside the locked side chambers.';
 if(enemy){
  if(enemy.enemy==='vault-gatekeeper'&&!inEntranceArena({x,z})||enemy.enemy==='vault-archon'&&!inSanctum({x,z}))return 'Place this boss inside its combat arena.';
  if(room.id!==enemy.room)return 'Place '+t.name+' in '+dungeonBuildRooms.find(v=>v.id===enemy.room)!.name+'.';
  if(Math.hypot(x,z-262)<5+r||Math.hypot(x,z-270)<4+r)return 'Keep enemies away from the arrival point and return portal.';
  if(pieces.some(p=>!p.stored&&p.id!==ignore&&p.kind===kind)&&['champion','gatekeeper','guardian'].includes(kind))return 'Only one '+t.name+' may be placed. Move or store the existing one.';
  if(!enemy.boss&&pieces.filter(p=>!p.stored&&p.id!==ignore&&dungeonEnemyItem(p.kind)&&!dungeonEnemyItem(p.kind)!.boss).length>=8)return 'Maximum eight extra mobs. Move or store an existing spawn.';
 }else{
  if(Math.abs(x)<3.5+r)return 'Keep the central entrance, return portal and combat route clear.';
  if(['nave','west','east'].includes(room.id)&&Math.abs(z-235)<2.5+r)return 'Keep the east–west passage clear.';
  if([{x:0,z:258,r:3},{x:-4,z:238,r:3},{x:5,z:227,r:3},{x:0,z:191,r:4}].some(p=>Math.hypot(x-p.x,z-p.z)<p.r+r))return 'Leave space around enemy encounter positions.';
 }
 if(![-r,0,r].every(dx=>[-r,0,r].every(dz=>dungeonWalkable(x+dx,z+dz,true,true))))return 'Keep existing pillars, statues and chests accessible.';
 if(enemy&&[{kind:'vault-warden',x:-4,z:238},{kind:'vault-channeler',x:5,z:227}].some(p=>Math.hypot(x-p.x,z-p.z)<r+1.4))return 'Leave space around the two existing Sentinel Hall defenders.';
 if(pieces.some(p=>!p.stored&&p.id!==ignore&&Math.hypot(x-p.x,z-p.z)<r+dungeonBuildItems.find(t=>t.id===p.kind)!.radius+.4))return 'Leave space between dungeon items.';
 return '';
}
/** Validated encounter spawns from the immutable run layout. Boss entries replace their default spawn. */
export function dungeonEncounterSpawns(layout:DungeonPiece[]){
 const spawns:{kind:string;x:number;z:number;rotation:number;piece?:number}[]=[{kind:'vault-warden' as string,x:-4,z:238,rotation:0},{kind:'vault-channeler' as string,x:5,z:227,rotation:0},{kind:'vault-archon' as string,x:0,z:191,rotation:0},{kind:'vault-gatekeeper' as string,x:0,z:258,rotation:0},{kind:'vault-revenant' as string,x:34,z:231,rotation:0}];
 const accepted:DungeonPiece[]=[];
 for(const p of layout){if(p.stored)continue;const t=dungeonEnemyItem(p.kind);if(!t)continue;if(dungeonPieceReason(accepted,p.kind,p.x,p.z,p.rotation))continue;accepted.push(p);const spawn={kind:t.enemy,x:p.x,z:p.z,rotation:p.rotation,piece:p.id};const index=t.boss||t.enemy==='vault-revenant'?spawns.findIndex(v=>v.kind===t.enemy):-1;if(index>=0)spawns[index]=spawn;else spawns.push(spawn);}
 return spawns;
}
/** Called only by the authenticated owner workshop handler, never by expedition clients. */
export function editDungeonLayout(h:{x:number;z:number;gold:number;wood:number;combatLoot?:string},payload:unknown){const p=payload as any,d=islandDevelopment(h),g=d.dungeon,fail=(message:string)=>({ok:false,message});if(!inDungeon(h.x,h.z)||!dungeonGateProject(d)||g.open)return fail('Close your Dungeon Gate and enter its owner Build Mode.');if(p?.revision!==g.revision)return fail('The layout changed. Wait for the latest design and try again.');let message='';if(p.action==='finale-save'){const reason=dungeonFinaleReason(p.finale,g.layout);if(reason)return fail(reason);g.finale=readDungeonFinale(p.finale);message=g.finale.kind==='stand'?'Last Stand saved · '+g.finale.waves!.length+' waves · Fixed 40 gold + 4 scrap bonus.':g.finale.kind==='boss'?'Boss victory saved · Clear loot is banked after the Guardian.':'Core escape saved · '+g.finale.seconds+' seconds to escape after taking the core.';}else if(p.action==='encounter-save'){const rules=g.encounters??[],id=p.id===undefined?Math.max(0,...rules.map(r=>r.id))+1:p.id;if(p.id!==undefined&&!rules.some(r=>r.id===p.id))return fail('Select an existing encounter to edit.');if(p.id===undefined&&rules.length>=6)return fail('Maximum six encounters. Edit an existing one.');const rule:DungeonEncounter={id,name:typeof p.name==='string'?p.name.trim().slice(0,24)||'Ambush '+id:'Ambush '+id,x:p.x,z:p.z,radius:p.radius,mobs:Array.isArray(p.mobs)?[...p.mobs]:[],...(p.gate!==undefined?{gate:p.gate}:{})},reason=dungeonEncounterReason(g.layout,rules,rule,p.id);if(reason)return fail(reason);g.encounters=[...rules.filter(r=>r.id!==id),rule];message=rule.name+' linked · Enter area → Wake monsters → '+(rule.gate?'Open gate':'Encounter complete')+'.';}else if(p.action==='encounter-remove'){if(!g.encounters?.some(r=>r.id===p.id))return fail('Select an existing encounter.');g.encounters=g.encounters.filter(r=>r.id!==p.id);message='Encounter removed. Its monsters and gate use their normal behaviour.';}else if(p.action==='store'&&g.finale?.kind==='stand'&&g.finale.waves?.some(w=>w.includes(p.id)))return fail('Remove this monster from Last Stand before storing it.');else if((p.action==='move'||p.action==='store')&&g.encounters?.some(r=>r.mobs.includes(p.id)||r.gate===p.id))return fail('Unlink this item from its encounter before moving or storing it.');else if(p.action==='store'){const piece=g.layout.find(v=>v.id===p.id&&!v.stored);if(!piece)return fail('Select a placed item.');if(piece.kind==='lever'&&g.layout.some(v=>!v.stored&&v.kind==='gate'&&dungeonSide(v.x)===dungeonSide(piece.x)))return fail('Store the linked gate before storing its lever.');piece.stored=true;message='Item stored. Place it again for free.';}else if(p.action==='place'||p.action==='move'){const moving=p.action==='move'?g.layout.find(v=>v.id===p.id&&!v.stored):undefined;if(p.action==='move'&&!moving)return fail('Select a placed item to move.');const kind=moving?.kind??p.kind,reason=dungeonPieceReason(g.layout,kind,p.x,p.z,p.rotation,moving?.id);if(reason)return fail(reason);if(moving){Object.assign(moving,{x:p.x,z:p.z,rotation:p.rotation});message='Item moved.';}else{const stored=g.layout.find(v=>v.stored&&v.kind===kind);if(stored){Object.assign(stored,{x:p.x,z:p.z,rotation:p.rotation,stored:false});message='Stored item placed for free.';}else{const t=dungeonBuildItems.find(v=>v.id===kind)!;if(g.layout.length>=64)return fail('Your dungeon owns the maximum 64 items. Reuse stored pieces.');if(h.gold<t.gold||h.wood<t.wood||d.stone<t.stone)return fail('Needs '+t.gold+' personal gold, '+t.wood+' timber and '+t.stone+' stone.');h.gold-=t.gold;h.wood-=t.wood;d.stone-=t.stone;const id=Math.max(0,...g.layout.map(v=>v.id))+1;g.layout.push({id,kind,x:p.x,z:p.z,rotation:p.rotation,stored:false});message=t.name+' built and placed.';}}}else return fail('Choose Place, Move or Store.');g.revision++;const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);return {ok:true,message,revision:g.revision};}
