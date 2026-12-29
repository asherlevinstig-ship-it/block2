import {actorDungeonRooms,type DungeonRoomPlan} from './dungeon-room-plan';
import {ironreachRegion,ironreachHeight,ironreachWalkable} from './ironreach-layout';
import {frontierRegion,frontierHeight,frontierWalkable} from './frontier-model';
import {harbourBlocks,harbourMarketRoute} from './hearthgate-harbour';
import {capitalTerrain,capitalBlocks,capitalApproach,capitalHarbourRoad} from './hearthgate-capital';
import {isSatelliteView,kingdomAt,kingdomAtlas,worldKingdomPoint} from './kingdom-atlas';
import {islandHallBlocks} from './island-development';
import {personalIslandRegion,personalIslandHeight,personalIslandWalkable,islandDoor} from './personal-island';
import {skywreck,skywreckRegion,skywreckHeight,skywreckWalkable} from './skywreck-layout';
import {inGuildRoom,guildRoomWalkable} from './guild-room';
import {surveyShortcut} from './starfall-life-layout';
import {starfallRoutes,starfallTower} from './starfall-layout';
import {weaverTrialGround,weaverTrialEntrance,inWeaverTrial,weaverTrialBlocks} from './weaver-trial-layout';
import {lightweaverLecternBlocks} from './lightweaver-layout';
import {skyLookoutRegion,skyLookoutHeight,skyLookoutWalkable} from './sky-lookout-layout';
import {skygearCounterBlocks} from './parachute-shop-layout';
import {coastSolid} from './cloudrest-layout';
import {cloudrest,cloudrestLanding,cloudrestEdge,cloudrestRegion,cloudrestSurfaceHeight,cloudrestWalkable} from './cloudrest-layout';
import {raceRegion} from './galecrest';
import {stormreach,stormreachRegion,stormreachHeight,stormreachWalkable,stormreachLanding} from './stormreach-layout';
import {sanctuaryRegion,sanctuaryHeight,sanctuaryEdge,sanctuaryLanding} from './cloudrest-layout';
import {vaultIsland,vaultIslandRegion,vaultIslandHeight,vaultIslandWalkable,vaultLanding} from './vault-island';
import {homeFurnitureBlocks,safeHomeFloor} from './home-navigation';
import {countrysideRelief} from './countryside-landscape';
import {pathTrialEntrance,inTrialCover} from './path-trial-layout';
import {wildheart,wildheartRegion,wildheartHeight,wildheartWalkable} from './wildheart-layout';
import {smithTraining} from './smith-layout';
import {inDungeon,dungeonWalkable} from './dungeon-layout';
export {inDungeon} from './dungeon-layout';
import {tailorCounter} from './tailor-layout';
import {isFormalOutfit} from './outfits';
import {galecrest,galecrestHeight,galecrestWalkable,racePad} from './galecrest';
import {gateVergeRelief} from './gate-landscape';
import {carpenterCounter} from './furniture-shop-layout';
import {fieldCampfire} from './field-camp';
import {wolfWood,deerMeadow,deerTrail,boarGlade,huntingTrail} from './hunting-layout';
import {bountyBoard} from './law-layout';
import {crownwoodRelief} from './crownwood-terrain';
import {inCampProp} from './camp-dressing-layout';
import {extraFishingDeck,fishingSpotAt} from './fishing-spots';
import {timberTrees} from './timber-layout';
export const tickRate = 30;
export const roomName = 'skyreach';
export const world = { width: 236, depth: 260, spawn: { x: 2, z: 28 } };
export const hearthgateGate = { x: 2, z: 14, width: 8.5, height: 6.6, openHalfWidth: 2.55 };
export const hearthgateFountain = { x: 6, z: -3.3, radius: 2.4 };
export const hearthgateGroves = [
  {x:-29,z:-20,rx:9,rz:11,rise:3.8},
  {x:0,z:-36,rx:8,rz:11,rise:3.1},
  {x:27,z:-42,rx:14,rz:12,rise:6.5},
  {x:47,z:-13,rx:11,rz:15,rise:4.7}
];
export const fountainSeats = [
  {x:6.1,z:-8.5,w:2.55,d:.72,yaw:0},
  {x:11.1,z:-2.9,w:2.55,d:.72,yaw:270},
  {x:6.2,z:1.75,w:2.55,d:.72,yaw:180}
];
export const fountainPlanters = [
  {x:4.1,z:-8.85},{x:7.8,z:-8.85},
  {x:4.1,z:2.1},{x:8.3,z:2.1}
];
export const hearthgateTowerXs = [-16.7,20.63];
export const hearthgateWalls = [
  { x: -13.1, width: 7.2 }, { x: -5.8, width: 7.4 },
  { x: 9.8, width: 7.2 }, { x: 17, width: 7.3 }
];
export const hearthgateStalls = [
  { x: -7.4, z: 5.2, model: 'stall-a' },
  { x: -7.4, z: .2, model: 'stall-b' },
  { x: -7.4, z: -4.8, model: 'stall-a' },
  { x: -7.4, z: -9.8, model: 'stall-a' }
] as const;
export const lake = { x: -43, z: 18, rx: 26, rz: 33, level: -2.1 };
export {perch} from './hearthgate-dragon-layout';
import {perch} from './hearthgate-dragon-layout';
export const skyIsland = cloudrest;
export const landmarks = [
 {name:'Hearthgate Royal Court',x:56,z:-8,type:'village'},
 {name:'Hearthgate Sky Harbour',x:78,z:18,type:'village'},
 {name:skywreck.name,x:327,z:-103,type:'ruins'},
  {name:'Lightweaver Proving Circle',x:weaverTrialEntrance.x,z:weaverTrialEntrance.z,type:'ruins'},
 {name:'Guild Hall',x:31,z:-16.5,type:'village'},
 { name: 'Hearthgate', x: 1, z: -4, type: 'village' },
  { name: 'Mira’s Tailor', x:-15, z:-3.5, type:'village' },
  {name:'Hearthgate Allotment',x:32,z:17,type:'village'},
  { name: 'Timber Grove', x: 15, z: 29, type: 'forest' },
  { name: 'Embercut Quarry', x:46, z:37, type:'ruins' },
  { name: 'Silvermere', x: -25, z: 28, type: 'lake' },
  {name:'Starfall Watch',x:starfallTower.x,z:starfallTower.z,type:'ruins'},
  { name: 'Crownwood', x: -44, z: -53, type: 'forest' },
  {name:stormreach.name,x:stormreachLanding.x,z:stormreachLanding.z,type:'ruins'},
  {name:vaultIsland.name,x:vaultLanding.x,z:vaultLanding.z,type:'ruins'},
  {name:'Skykeeper Sanctuary',x:sanctuaryLanding.x,z:sanctuaryLanding.z,type:'ruins'},
  { name: 'Skywatch Ruins', x: 23, z: -82, type: 'ruins' },
  { name: 'Drake’s Perch', ...perch, type: 'lookout' },
  {name:'Wildheart Sanctuary',x:wildheart.x,z:wildheart.z,type:'forest'},
  {name:'Galecrest Isle',x:galecrest.x,z:galecrest.z,type:'lookout'},
  { name: 'Cloudrest Ruin', x:cloudrestLanding.x, z:cloudrestLanding.z, type: 'ruins' },
  {name:'Boar Glade',...boarGlade,type:'forest'},
  {name:'Deer Meadow',...deerMeadow,type:'forest'},
  {name:'Wolfwood Edge',...wolfWood,type:'forest'},
  {name:'Twinfang Proving Ground',x:pathTrialEntrance.x,z:pathTrialEntrance.z,type:'ruins'}
] as const;
export const fishDock = { x: -27, z: 32, radius: 5 };
export const buildings = [
  { x: -15, z: -11, w: 10, d: 10, style: 0 },
  { x: 15, z: -12.2, w: 13, d: 11, style: 1 },
  { x: -14, z: 6, w: 9, d: 8, style: 2 },
  { x: 22, z: 0, w: 10, d: 9, style: 0 },
  { x: -4, z: -18.1, w: 7.6, d: 6, style: 2 },
  { x: 13, z: -27, w: 9, d: 8, style: 0 },
  { x: -18, z: 39, w: 7, d: 6, style: 2 },
  { x: 31, z: -23, w: 10, d: 8, style: 2 },
  { x: 36, z: -3, w: 8, d: 7, style: 1 }
];
export const playerHouse=buildings[5];
export const houseDoor={x:playerHouse.x,z:playerHouse.z+playerHouse.d/2};
// The public route follows the open lane west of the tavern, not through its footprint.
export const homeTownRoute:[number,number][]=[[houseDoor.x,houseDoor.z+2.12],[9,-20.88],[3,-19],[2,-11],[2,-9.7]];
export const home={x:13,z:400,w:12,d:12};
export const homeDoor={x:home.x,z:home.z+home.d/2};
export const inHome=(x:number,z:number)=>Math.abs(x-home.x)<=home.w/2&&Math.abs(z-home.z)<=home.d/2;
export const indoors=(x:number,z:number)=>inGuildRoom(x,z)||inHome(x,z)||inTavern(x,z);
export const tavern = buildings[1];
export const tavernDoor = { x: tavern.x, z: tavern.z + tavern.d / 2 };
export const inn = { x: 15, z: 320, w: 20, d: 17, floor: 0 };
export const innDoor = { x: inn.x, z: inn.z + inn.d / 2 };
export const tavernFixtures = [
  { x: 15, z: 314.1, w: 8.5, d: 1.25 },
  { x: 9.1, z: 319.4, w: 2.25, d: 1.4 },
  { x: 21, z: 320.4, w: 2.25, d: 1.4 },
  { x: 9.1, z: 324.1, w: 2.25, d: 1.4 }
];
export const innSolidDecor = [
  {x:15,z:312.1,w:8.6,d:.78},
  {x:20.15,z:315.2,w:.9,d:1.05},
  {x:23.45,z:315.2,w:.9,d:1.05},
  {x:21.8,z:316.1,w:.75,d:.62}
];
export const inTavern = (x: number, z: number) =>
  Math.abs(x - inn.x) <= inn.w / 2 && Math.abs(z - inn.z) <= inn.d / 2;
export const trails: [number, number][][] = [harbourMarketRoute,capitalApproach,capitalHarbourRoad,
 surveyShortcut.map(p=>[p.x,p.z] as [number,number]),
 ...Object.values(starfallRoutes).map(r=>r.map(p=>[p.x,p.z] as [number,number])),
  [[3,51],[18,51],[35,51],[35,55]],
  [[-40,-88],[-34,-85]],
  [[1,94],[3,62],[2,35],[2,22],[2,0],[2,-11],[6,-13],[3,-19],[9,-36],[19,-57],[23,-83]],
  [[2,22],[-10,28],[-25,32],[-27,32]],
  [[-10,28],[-18,32],[-19.7,28],[-19.7,12],[-26,12]],
  [[2,12],[-15,12],[-26,12]],
  [[2,-11],[0,-13.9],[-9,-13.9],[-9,-18],[-24,-18],[-35,-18],[-46,-18],[-46,-2]],
  [[3,-19],[2.5,-24],[-10,-27],[-22,-32],[-33,-42],[-44,-53],[-49,-61],[-50,-72],[-40,-88],[-13,-97],[23,-83]],
  [[-22,-32],[-21,-45],[-27,-56],[-32,-65],[-41,-68],[-49,-61]],
  [[2,3],[11,1],[15,0],[15,tavernDoor.z+.4]],
  [[2,7],[13,7],[22,7]],
  homeTownRoute,
  [[2,-11],[0,-13.9],[-4,-13.9]],
  [[22,7],[29,8],[31,-17.8]],
  [[29,8],[38,7],[38,3.6]],
  [[29,8],[36,2]],
  [[2,22],[29,22],[29,17]],
  [[2,22],[25,21],[30,21],[48,12],[48,19],[73,19],[73,15]],
  huntingTrail.map(p=>[p.x,p.z]),
  deerTrail.map(p=>[p.x,p.z]),
  [[-61,-28],[fieldCampfire.x,fieldCampfire.z]],
  [[-69,-28],[-76,-26],[-82,-24],[-84,-37],[-73,-38],[-64,-41],[-65,-32],[-69,-28]]
];
export function roadDistance(x: number, z: number) {
  let best = Infinity;
  for (const route of trails) for (let i = 1; i < route.length; i++) {
    const [ax, az] = route[i - 1], [bx, bz] = route[i];
    const dx = bx - ax, dz = bz - az;
    const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    best = Math.min(best, Math.hypot(x - ax - t * dx, z - az - t * dz));
  }
  return best;
}
export function islandEdge(x: number, z: number) {
  const angle = Math.atan2(z / 121, x / 103);
  return Math.hypot(x / 103, z / 121) / (1 + .06 * Math.sin(angle * 5) + .03 * Math.cos(angle * 9));
}
export function lakeEdge(x: number, z: number) {
  return Math.hypot((x - lake.x) / lake.rx, (z - lake.z) / lake.rz);
}
export function skyIslandEdge(x:number,z:number) {
  return cloudrestEdge(x,z);
}
const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
const smooth = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n));
export function groundHeight(x: number, z: number) {
 if(ironreachRegion(x,z))return ironreachHeight(x,z);
 if(frontierRegion(x,z))return frontierHeight(x,z);
 if(personalIslandRegion(x,z))return personalIslandHeight(x,z);
 if(skywreckRegion(x,z))return skywreckHeight(x,z);
  if(inGuildRoom(x,z))return 0;
  if(skyLookoutRegion(x,z))return skyLookoutHeight(x,z);
  if(inDungeon(x,z))return 0;
  if(stormreachRegion(x,z))return stormreachHeight(x,z);
  if(sanctuaryRegion(x,z))return sanctuaryHeight(x,z);
  if(vaultIslandRegion(x,z))return vaultIslandHeight(x,z);
  if(wildheartRegion(x,z))return wildheartHeight(x,z);
  if(cloudrestRegion(x,z))return cloudrestSurfaceHeight(x,z);
  if(raceRegion(x,z))return galecrestHeight(x,z);
  if(x>114)return -35;
  const hills = Math.sin(x * .063) * 2 + Math.cos(z * .053) * 1.7 + Math.sin((x + z) * .095) * .9;
  const ridge = 14 * Math.exp(-(((x - 30) / 47) ** 2 + ((z + 95) / 43) ** 2));
  const center = smooth(Math.hypot(x, z + 4) / 43);
  const crownwoodRise = 5.2 * Math.exp(-(((x + 36) / 9) ** 2 + ((z + 64) / 11) ** 2));
  let townRise=0;
  if(x>-48&&x<69&&z>-65&&z<6){
    for(const grove of hearthgateGroves)
      townRise+=grove.rise*Math.exp(-(((x-grove.x)/grove.rx)**2+((z-grove.z)/grove.rz)**2)*1.7);
    let clearance=Infinity;
    for(const b of buildings)
      clearance=Math.min(clearance,Math.hypot(Math.max(Math.abs(x-b.x)-b.w/2-2,0),Math.max(Math.abs(z-b.z)-b.d/2-2,0)));
    townRise*=smooth(clearance/4)*smooth((roadDistance(x,z)-2.7)/4.5)*
      smooth(Math.min(x+48,69-x,z+65,6-z)/5);
  }
  const relief=x>-86&&x<-16&&z>-96&&z<-25?crownwoodRelief(x,z,roadDistance(x,z)):0;
  const land = (hills + ridge) * center + crownwoodRise + townRise + relief + gateVergeRelief(x,z,roadDistance(x,z)) + countrysideRelief(x,z,roadDistance(x,z),lakeEdge(x,z),buildings) + .2;
  const shore = smooth((lakeEdge(x, z) - .76) / .37);
  const height = (-5.1 + (land + 5.1) * shore);
  const natural=height-smooth((islandEdge(x,z)-.965)/.11)*23,trialBlend=1-smooth((Math.hypot(x-weaverTrialGround.x,z-weaverTrialGround.z)-10.5)/3);return capitalTerrain(x,z,natural*(1-trialBlend)+weaverTrialGround.height*trialBlend);
}
export function dockSurface(x: number, z: number) {
  return x >= -35 && x <= -17.7 && z >= 29.5 && z <= 34.5 || extraFishingDeck(x,z);
}
export function standingHeight(x: number, z: number) {
  if(inDungeon(x,z))return 0;
  if(stormreachRegion(x,z))return stormreachHeight(x,z);
  if(x>=198&&x<=214&&z>=16&&z<=24)return galecrest.height+.2;
  if(inHome(x,z))return 0;
  if (inTavern(x,z)) return inn.floor;
  if(Math.abs(x-perch.x)<=6&&Math.abs(z-perch.z)<=4.5)return Math.max(groundHeight(x,z),groundHeight(perch.x,perch.z)+.305);
  if(Math.abs(x-cloudrestLanding.x)<=6&&Math.abs(z-cloudrestLanding.z)<=4)return Math.max(groundHeight(x,z),4.65);
  return dockSurface(x, z) ? Math.max(lake.level + 1.3, groundHeight(x, z)) : groundHeight(x, z);
}
export function walkable(x: number, z: number,vaultOpen=true,entranceOpen=true,roomPlan?:DungeonRoomPlan) {
 if(ironreachRegion(x,z))return ironreachWalkable(x,z);
 if(frontierRegion(x,z))return frontierWalkable(x,z);
 if(personalIslandRegion(x,z))return personalIslandWalkable(x,z);
 if(skywreckRegion(x,z))return skywreckWalkable(x,z);
  if(inGuildRoom(x,z))return guildRoomWalkable(x,z);
  if(skyLookoutRegion(x,z))return skyLookoutWalkable(x,z);
    if(weaverTrialBlocks(x,z)||skygearCounterBlocks(x,z)||lightweaverLecternBlocks(x,z))return false;
  if(inTrialCover(x,z))return false;
  if(inDungeon(x,z))return dungeonWalkable(x,z,vaultOpen,entranceOpen,roomPlan);
  if(inHome(x,z))return Math.abs(x-home.x)<home.w/2-.43&&z>home.z-home.d/2+.43&&(z<homeDoor.z-.43||Math.abs(x-homeDoor.x)<1.27);
  if (inTavern(x,z)) {
    const doorway = Math.abs(x - innDoor.x) <= 1.27;
    return Math.abs(x-inn.x) < inn.w/2-.43 && z > inn.z-inn.d/2+.43 &&
      (z < innDoor.z-.43 || doorway) &&
      !(Math.abs(x-(inn.x+6.91))<2.04 && z<inn.z-6.65) &&
      !tavernFixtures.some(b => Math.abs(x-b.x) < b.w/2+.25 && Math.abs(z-b.z) < b.d/2+.25) &&
      !innSolidDecor.some(b => Math.abs(x-b.x) < b.w/2+.22 && Math.abs(z-b.z) < b.d/2+.22);
  }
  if(Math.hypot(x-smithTraining.x,z-smithTraining.z)<.6)return false;
  if(Math.abs(x-bountyBoard.x)<1.1&&Math.abs(z-bountyBoard.z)<.45)return false;
  if(Math.abs(x-starfallTower.x)<2.6&&Math.abs(z-starfallTower.z)<2.6)return false;
  if(Math.abs(x-31)<1.4&&Math.abs(z+17.9)<.65)return false;
  if(inCampProp(x,z))return false;
  if(Math.abs(x-tailorCounter.x)<tailorCounter.w/2+.16&&Math.abs(z-tailorCounter.z)<tailorCounter.d/2+.16)return false;
  if(Math.abs(x-carpenterCounter.x)<carpenterCounter.w/2+.25&&Math.abs(z-carpenterCounter.z)<carpenterCounter.d/2+.25)return false;
  if(timberTrees.some(tree=>Math.hypot(x-tree.x,z-tree.z)<.65))return false;
  if(stormreachRegion(x,z))return stormreachWalkable(x,z);
  if(vaultIslandRegion(x,z))return vaultIslandWalkable(x,z);
  if(wildheartRegion(x,z))return wildheartWalkable(x,z);
  if(cloudrestRegion(x,z))return cloudrestWalkable(x,z);
  if(raceRegion(x,z))return galecrestWalkable(x,z);
  if(sanctuaryRegion(x,z))return sanctuaryEdge(x,z)<.86&&!coastSolid(x,sanctuaryHeight(x,z)+.1,z);
  if(x>114)return false;
  if (islandEdge(x, z) > .957 || (lakeEdge(x,z) < 1.06 && groundHeight(x, z) < lake.level + .15 && !dockSurface(x, z))) return false;
  if(capitalBlocks(x,z)||harbourBlocks(x,z))return false;
  if (Math.hypot(x - hearthgateFountain.x, z - hearthgateFountain.z) < hearthgateFountain.radius) return false;
  if (fountainPlanters.some(p => Math.hypot(x-p.x,z-p.z)<.58)) return false;
  if (fountainSeats.some(seat => {
    const w=seat.yaw%180===90?seat.d:seat.w,d=seat.yaw%180===90?seat.w:seat.d;
    return Math.abs(x-seat.x)<w/2+.16 && Math.abs(z-seat.z)<d/2+.16;
  })) return false;
  if (Math.abs(z-hearthgateGate.z)<1.6 && hearthgateTowerXs.some(tx=>Math.abs(x-tx)<1.6)) return false;
  if (Math.abs(z - hearthgateGate.z) < 1.18) {
    const offset = Math.abs(x - hearthgateGate.x);
    if (offset > hearthgateGate.openHalfWidth && offset < hearthgateGate.width / 2 ||
        hearthgateWalls.some(wall => Math.abs(x - wall.x) <= wall.width / 2 + .22)) return false;
  }
  if (hearthgateStalls.some(stall => Math.abs(x - stall.x) < 1.39 && Math.abs(z - stall.z) < 2.04)) return false;
  return !buildings.some(b => {
    const dx = Math.abs(x - b.x), dz = z - b.z;
    if (dx >= b.w / 2 + .35 || Math.abs(dz) >= b.d / 2 + .35) return false;
    const door=b===tavern?tavernDoor:b===playerHouse?houseDoor:null;
    return !door || dx>1.27 || z<door.z-.75;
  });
}
export type Input = { x: number; z: number; sprint: boolean; lift?: boolean; facing?:number };
export function cleanInput(input: unknown): Input {
  if (!input || typeof input !== 'object') return { x: 0, z: 0, sprint: false };
  const { x, z, sprint, lift, facing } = input as Partial<Input>;
  const a = typeof x === 'number' && Number.isFinite(x) ? clamp(x, -1, 1) : 0;
  const b = typeof z === 'number' && Number.isFinite(z) ? clamp(z, -1, 1) : 0;
  const magnitude = Math.max(1, Math.hypot(a, b));
  return { x: a / magnitude, z: b / magnitude, sprint: sprint === true, lift: lift === true, facing:typeof facing==='number'&&Number.isFinite(facing)?((facing%360)+360)%360:undefined };
}
export function move(position: { x: number; z: number; outfitSet?: string; homeItems?:string;combatLoot?:string;dungeonRooms?:string }, input: Input, dt: number, enterDoors = true) {
  let start=position;
  if((input.x||input.z)&&inHome(position.x,position.z)&&homeFurnitureBlocks(home,position,position.homeItems)){const safe=safeHomeFloor(home,position.homeItems,position,walkable);if(safe)start={...position,...safe};}
  const speed = input.sprint ? 8.5 : 4.8;
  const x = start.x + input.x * speed * dt;
  const z = start.z + input.z * speed * dt;
  const canStand=(px:number,pz:number)=>{
    if(islandHallBlocks(position,px,pz))return false;
    if(!walkable(px,pz,(position as {vaultOpen?:boolean}).vaultOpen??true,(position as {vaultEntranceOpen?:boolean}).vaultEntranceOpen??true,actorDungeonRooms(position)))return false;
    if(!inHome(px,pz)||!start.homeItems)return true;
    return !homeFurnitureBlocks(home,{x:px,z:pz},start.homeItems);
  };
  const nextX = canStand(x, start.z) ? x : start.x;
  const nextZ = canStand(nextX,z) ? z : start.z;
  if(enterDoors){
    const currentKingdom=kingdomAt(start.x,start.z),ownSlot=(()=>{try{return JSON.parse(start.combatLoot??'').island?.worldSlot;}catch{return undefined;}})(),ownKingdom=kingdomAtlas().find(k=>k.slot===ownSlot),door=currentKingdom?worldKingdomPoint(currentKingdom,islandDoor):islandDoor,homeExit=ownKingdom?worldKingdomPoint(ownKingdom,islandDoor):islandDoor;
    if(!isSatelliteView(currentKingdom)&&personalIslandRegion(start.x,start.z)&&Math.abs(nextX-door.x)<=1.27&&start.z>=door.z-.75&&z<start.z&&z<door.z-.24)return safeHomeFloor(home,start.homeItems,{x:homeDoor.x,z:homeDoor.z-1.35},walkable)??{x:homeDoor.x,z:homeDoor.z-1.35};
    if(inHome(start.x,start.z)&&Math.abs(nextX-homeDoor.x)<=1.27&&z>start.z&&z>homeDoor.z-.58)return {x:homeExit.x,z:homeExit.z+2.12};
  }
  if (Math.abs(nextX-tavernDoor.x) <= 1.27) {
    const inside = inTavern(start.x,start.z);
    if (!inside && start.z >= tavernDoor.z-.75 && z < start.z && z < tavernDoor.z-.24)
      return !isFormalOutfit(start.outfitSet) ? {x:start.x,z:start.z} :
        enterDoors ? { x: nextX, z: innDoor.z-2.15 } : {x:nextX,z:nextZ};
    if (enterDoors && inside && z > start.z && z > innDoor.z-.58)
      return { x: nextX, z: tavernDoor.z+2.12 };
  }
  return { x: nextX, z: nextZ };
}
export function canFish(x: number, z: number) {
  return !!fishingSpotAt(x,z);
}

export const interiorRoom=(x:number,z:number)=>inGuildRoom(x,z)?'guild':inHome(x,z)?'home':inTavern(x,z)?'tavern':inDungeon(x,z)?'dungeon':'outside';
