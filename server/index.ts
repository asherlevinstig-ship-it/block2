import {stewardSitingAction} from '../shared/steward-siting';
import {savedFamiliarScouting} from './familiar-scouting';
import {savedFamiliarAction} from './familiar-actions';
import {transactDragonCargo} from './dragon-cargo';
import {DragonCargoFlights} from '../shared/dragon-cargo';
import {transactDragonExploration} from './dragon-exploration';
import {worldDragonEggAction} from './dragon-egg-world';
import {GuildDungeonRoomCombat} from './guild-dungeon-room';
import {captureDungeonDefeat} from '../shared/dungeon-results-model';
import {DungeonLastStand} from '../shared/dungeon-last-stand';
import {readDungeonFinale} from '../shared/dungeon-finale';
import {DungeonEncounters} from '../shared/dungeon-encounters';
import {newDungeonCore,corePublic,chooseCore,advanceCore,abandonCore,secureCoreClear,coreWon,coreHazards,coreSettlementGraceMs} from '../shared/dungeon-core';
import {settleSharedRun} from './shared-dungeon-service';
import {planKitBuilding} from '../shared/kit-building-planning';
import {applyLevinTownPreview,armLevinFoodworksPreview} from './levin-town-preview';
import {prepareHallUpgrade} from '../shared/hall-preparation';
import {renameKingdom} from '../shared/kingdom-visits';
import {citizenWorkforceAction} from '../shared/citizen-workforce';
import {autoPathSetting} from '../shared/construction-roads';
import {buildingLayoutAction} from '../shared/building-layout';
import {acceptResidentRecommendation} from '../shared/resident-introduction';
import {claimKingdomTerritory} from '../shared/kingdom-territory';
import {stewardAction} from '../shared/kingdom-steward';
import {homeStorageAction} from '../shared/home-storage';
import {contributeAtSite} from '../shared/construction';
import {applyTestingOverrides,clearTestingOverrides} from '../shared/testing-sandbox';
import {DungeonDevices} from '../shared/dungeon-devices';
import {editDungeonLayout,dungeonBuildRooms,dungeonEncounterSpawns} from '../shared/dungeon-building';
import {dungeonSpawn as kingdomDungeonSpawn,inDungeon as insideKingdomDungeon} from '../shared/dungeon-layout';
import {getKingdomRun,finishKingdomRun,setDungeonReturn,type KingdomRunHandle} from './kingdom-dungeon-runs';
import {dungeonSpawn,inDungeon} from '../shared/dungeon-layout';
import {startHouseholdPopulation,kingdomPopulation} from '../shared/kingdom-population';
import {SharedKingdomWorld,kingdomWorldRoom,worldCharacters,worldTransactionLocks,handoffKingdomCharacter} from './shared-kingdom-world';
import {kingdomAccessAction,buyKingdomGoods,giveTravelGoods} from '../shared/kingdom-visits';
import {kingdomQuality} from '../shared/kingdom';
import {startResidentSchedules} from '../shared/resident-schedules';
import {startResidentProfiles} from '../shared/resident-profiles';
import {publicDecorAction} from '../shared/kingdom-decor';
import {startResidentEconomy} from '../shared/resident-economy';
import {startVisitorCommerce} from '../shared/capital-visitors';
import {startKingdom} from '../shared/kingdom';
import {upgradeIslandHall} from '../shared/island-hall-upgrades';
import {islandShopAction} from '../shared/island-shops';
import {islandShuttleBlock,islandShuttleArrival} from '../shared/island-airship';
import {islandAirshipTicket,consumeIslandAirshipTicket} from './island-airship-travel';
import {editIslandPath} from '../shared/island-paths';
import {planIslandBuilding,buildIslandProject} from '../shared/island-planning';
import {assignResident,advanceResidents} from '../shared/resident-jobs';
import {islandDevelopment,storeIslandTrees,contributeIslandHall,contributeIslandCottage,islandHallBlocks} from '../shared/island-development';
import {inHome,walkable} from '../shared/world';
import {personalIslandRegion,personalSpawn,nearIslandDeparture} from '../shared/personal-island';
import {guildDiscoveryAction} from './guild-discoveries';import {discoveryView} from '../shared/guild-discoveries';
import {guildSkywreckAction,guildSkywreckView,recordSkywreckBattle} from './guild-skywreck';
import {wingView} from '../shared/guild-wings';
import {guildChatAction,registerGuildChat,unregisterGuildChat} from './guild-chat';
import {guildShipmentAction,guildShipmentView,recordGuildShipmentBattle,interruptGuildCargo,dropGuildCargo} from './guild-expedition';
import {guildTravelTicket,consumeGuildTravel} from './guild-travel';import {guildHall,badgeFor} from '../shared/guilds';import {guildData} from './profiles';import {guildKey} from './guilds';import {guildInterior,guildRoomSpawn,guildRoomDoor,inGuildRoom,guildRoomWalkable,readGuildDevelopment} from '../shared/guild-room';
import {guildAction,guildState,syncGuild,guildRevision} from './guilds';
import {starfallLifeAction,advanceStarfallAid} from '../shared/starfall-life';
import {starfallAction} from '../shared/starfall';
import {upgradeGoalAction,advanceUpgradeGoal} from '../shared/upgrade-goal';
import {testPlayerAction,localTestingAllowed} from '../shared/testing-controls';
import {readPowers as readLuminousPowers} from '../shared/powers';
import {luminousUse,bladeHeld} from '../shared/lightweaver-progression';
import {manifestLightweaver,studyLightweaver} from '../shared/lightweaver';
import {readSkyLookout,knowsSkyLookout} from '../shared/sky-lookout-discovery';
import {claimWildheartCache,wildheartCacheClaimed} from '../shared/wildheart-discovery';
import {parachuteAction,advanceParachute,grantParachute,overlookReturn,skyLookoutReturn} from '../shared/parachute';
import {airshipAction,advanceAirship} from '../shared/airship';
import {StormreachFlights,stormreachAction} from '../shared/stormreach';
import {cloudrestAction,advanceCloudrestRecovery} from '../shared/cloudrest-expedition';
import {craftIronwood} from '../shared/ironwood-gear';
import {craftStillwater,missStillwaterCatch} from '../shared/stillwater-gear';
import {exchangeTwinfang} from '../shared/twinfang-loot';
import {transforming} from '../shared/transformation-model';
import {wolfForm} from '../shared/familiar-model';
import {familiarAction} from '../shared/familiars';
import {farmAction} from '../shared/farming';
import {ownsSword,readCombatLoot} from '../shared/combat-loot';
import {dungeonTravel} from '../shared/dungeon';
import {chooseAllegiance} from '../shared/allegiance';
import {kindnessAction} from '../shared/kindness';
import {armourAction} from '../shared/armour';
import {tailorAction,wearOutfit} from '../shared/tailor';
import {inventoryAction} from '../shared/inventory';
import {SmithAdventure} from '../shared/smith-adventure';import {smithState,setSmith} from '../shared/smith-state';
import {DragonBondFlights,wingBurst} from '../shared/dragon-bond';import {dragonLeague} from '../shared/dragon-league';
import {FirstFlight} from '../shared/first-flight';
import {companionAction} from '../shared/dragon-companion';
import {chooseAdventure,finishAdventure} from '../shared/first-adventure';
import {forgeIronSword} from '../shared/forge';
import {combatLessonAction} from '../shared/combat-lesson';
import {collectPersonalLoot} from '../shared/combat-loot';
import {swingTiming} from '../shared/blade-mastery';
import {startChairSit,startBedRest,stopBedRest,advanceBedRest} from '../shared/bed-rest';
import {buyFurnitureTemplate} from '../shared/furniture-templates';
import {hasCharacterProfile,characterStart} from '../shared/character-start';
import {Cooking} from '../shared/cooking';
import {gamble,gamblingDefaults} from '../shared/gambling';
import {newCampEncounter} from '../shared/camp-encounter';
import {QuietRoute,routeDefaults} from '../shared/stealth-route';
import {CampInfiltration,infiltrationDefaults} from '../shared/infiltration';
import {createHash,randomInt} from 'node:crypto';
import {HearthgateLaw,lawDefaults,type PublicBounty} from '../shared/town-law';
import {Pickpocketing,setSneaking,type TheftScene} from '../shared/pickpocket';
import {lootAction} from '../shared/combat-loot';
import {rodAction} from '../shared/fishing-rods';
import {keepFish} from '../shared/fish-collection';
import {newPowerBook,recordPower,powerAction,discoverPowers,syncTrackerPaths,syncStealthPath} from '../shared/powers';
import {restoreProfile,snapshotProfile} from '../shared/profile';
import {loadProfile,saveProfile,saveProfiles,activeProfiles,wantedProfiles,raceProfiles} from './profiles';
import {DragonTrials,readRace} from '../shared/dragon-race';
import {bracing} from '../shared/dread-warden';
import {smoothWalk,walkingDefaults,steerWalking} from '../shared/walking';
import {Woodcutting,newTimberTrees} from '../shared/woodcutting';
import {loadHome,saveHome} from './homes';
import {homeAction} from '../shared/housing';
import {indoors} from '../shared/world';
import { Server, Room, type Client } from '@colyseus/core';
import { WebSocketTransport } from '@colyseus/ws-transport';
import { ArraySchema, MapSchema, Schema, defineTypes } from '@colyseus/schema';
import { canFish, cleanInput, inTavern, move, roomName, tickRate, world, type Input } from '../shared/world';
import { createEnemies, CrownwoodCombat, goblinHomes, maxHealth, newGoblin, type Goblin as GoblinData } from '../shared/combat';
import { advanceDragon, dragonCommand, dragonDefaults, type RideMode } from '../shared/dragon';
import { marketTrade } from '../shared/market';
import { supplyAction, supplyDefaults } from '../shared/supply-run';
import { expeditionDefaults, relicValue, tradeRelic } from '../shared/expedition';

import {validOutfit,type OutfitSet} from '../shared/outfits';
import type { TradeAction, TradeScene } from '../shared/trade-scene';
import {awardFishingCatch,fishingWindowMs,fishingCatchMs,fishingHeading,biteWindow} from '../shared/fishing';
import type {WorldClockSample} from '../shared/day-night';

class Adventurer extends Schema {
  declare dungeonRooms:string;declare vaultOpen:boolean;declare vaultEntranceOpen:boolean;
  declare wantedFine:number;declare bountyGold:number;declare wantedSince:number;declare caughtAt:number;declare wantedPlace:string;
  declare luck:number;declare gambleReadyAt:number;declare lastGambleId:string;declare gambleEvent:string;declare exploration:number;declare quietRouteFound:boolean;declare quietRouteCleared:boolean;declare stashAt:number;declare stashReadyAt:number;declare infiltrations:number;declare sneaking:boolean;declare stealth:number;declare stealReadyAt:number;
  declare combatEvent:string;declare combatLoot:string;declare fishingRods:string;declare fishCollection:string;
  declare powers:string;
  declare dragonRace:string;
  declare name: string;
  declare x: number;
  declare z: number;
  declare heading: number;
  declare moving: boolean;
  declare sprint: boolean;
  declare fish: number;
  declare castAt: number;
  declare health: number;
  declare gold: number;
  declare swingAt: number;
  declare dodgeAt: number;
  declare hitAt: number;
  declare pvpShieldUntil: number;
  declare pvpAt: number;
  declare rideMode: RideMode;
  // Server-local seat cache; flightPhaseTime transmits the seat while aboard a ferry.
  declare airshipSeat:number;
  declare flightY: number;
  declare verticalSpeed: number;
  declare walkVX:number;declare walkVZ:number;
  declare velocityX:number;declare velocityZ:number;declare flightStage:import('../shared/dragon').FlightStage;declare flightPhaseTime:number;declare flightBank:number;declare flightPitch:number;
  declare relics: number;
  declare windglassSword: boolean;
  declare supplyStage: number;
  declare patrolCleared: number;
  declare ironSword: boolean;
  declare swordDrawn:boolean;
  declare swordChangedAt:number;
  declare fishBiteAt:number;
  declare farming:number;declare farmState:string;declare patience:number;
  declare outfitSet:OutfitSet;
  declare homeItems:string;
  declare wood:number;declare woodcutting:number;declare woodcutTree:string;declare chopAt:number;
  constructor() {
    super();
    Object.assign(this,gamblingDefaults,routeDefaults,infiltrationDefaults,lawDefaults);this.sneaking=false;this.stealth=0;this.stealReadyAt=0;this.combatEvent='';this.combatLoot='';this.fishingRods='';this.fishCollection='';this.powers=JSON.stringify(newPowerBook());this.dragonRace='';this.name = 'Adventurer'; this.x = world.spawn.x; this.z = world.spawn.z;
    this.dungeonRooms='';this.airshipSeat=-1;this.vaultEntranceOpen=false;this.vaultOpen=false;this.heading = 180; this.moving = false; this.sprint = false; this.fish = 0; this.castAt = 0;
    this.wood=0;this.woodcutting=0;this.woodcutTree='';this.chopAt=0;this.homeItems='[]';this.outfitSet='adventurer';this.farming=0;this.farmState='';this.patience=0;this.fishBiteAt=0;this.swordDrawn=false;this.swordChangedAt=0;
    this.health = maxHealth; this.gold = 0; this.swingAt = 0; this.dodgeAt = 0; this.hitAt = 0;
    this.pvpShieldUntil=0;this.pvpAt=0;
    Object.assign(this,dragonDefaults,walkingDefaults);
    Object.assign(this,expeditionDefaults,supplyDefaults);
  }
}
// Dungeon access is derived from Valley.vaultEncounter; keep it outside the full player schema.
defineTypes(Adventurer, {luck:'uint32',gambleReadyAt:'number',gambleEvent:'string',exploration:'uint32',quietRouteFound:'boolean',quietRouteCleared:'boolean',wantedFine:'uint16',bountyGold:'uint16',wantedSince:'number',caughtAt:'number',wantedPlace:'string',stashAt:'number',stashReadyAt:'number',infiltrations:'uint32',sneaking:'boolean',stealth:'uint32',stealReadyAt:'number',combatEvent:'string', combatLoot:'string',fishingRods:'string',fishCollection:'string',powers:'string',name: 'string', x: 'float32', z: 'float32', heading: 'float32', moving: 'boolean', sprint: 'boolean', fish: 'uint16', castAt: 'number',
  health: 'float32', gold: 'uint16', swingAt: 'number', dodgeAt: 'number', hitAt: 'number', pvpShieldUntil:'number', pvpAt:'number',
  rideMode:'string',flightY:'float32',verticalSpeed:'float32',walkVX:'float32',walkVZ:'float32',velocityX:'float32',velocityZ:'float32',flightStage:'string',flightPhaseTime:'float32',flightBank:'float32',flightPitch:'float32',relics:'uint16',windglassSword:'boolean', supplyStage:'uint8',patrolCleared:'uint8',ironSword:'boolean',swordDrawn:'boolean',swordChangedAt:'number',fishBiteAt:'number',patience:'uint32',outfitSet:'string',homeItems:'string',wood:'uint32',woodcutting:'uint32',woodcutTree:'string',chopAt:'number' });

class Goblin extends Schema implements GoblinData {
  declare trail:string;
  declare encounterTag:string;
  declare hitEvent:string;declare attackEvent:string;
  declare x: number;
  declare z: number;
  declare heading: number;
  declare health: number;
  declare phase: string;
  declare strike: string;
  declare aimX: number;
  declare aimZ: number;
  declare changedAt: number;
  declare kind: GoblinData['kind'];
  constructor() { super();this.hitEvent='';this.attackEvent=''; Object.assign(this, newGoblin(goblinHomes[0])); }
}
defineTypes(Goblin, {encounterTag:'string',trail:'string',hitEvent:'string',attackEvent:'string', x:'float32', z:'float32', heading:'float32', health:'uint16', phase:'string', strike:'string', aimX:'float32', aimZ:'float32', changedAt:'number',kind:'string' });

class Timber extends Schema {
 declare id:string;declare hits:number;declare hitAt:number;declare regrowAt:number;
 constructor(){super();this.id='';this.hits=0;this.hitAt=0;this.regrowAt=0;}
}
defineTypes(Timber,{id:'string',hits:'uint8',hitAt:'number',regrowAt:'number'});
const publicKingdomId=(key:string)=>createHash('sha256').update('kingdom:'+key).digest('hex').slice(0,24);
const kingdomHosts=new Map<string,{key:string;room:SkyreachRoom;hero:Adventurer}>();
const visitPasses=new Map<string,{key:string;id:string;expires:number}>();
const kingdomLocks=worldTransactionLocks;
function visitPass(key:string,id:string){for(const [t,p]of visitPasses)if(p.expires<Date.now())visitPasses.delete(t);const token=crypto.randomUUID();visitPasses.set(token,{key,id,expires:Date.now()+60000});return token;}
function consumeVisit(key:string,id:string,token:unknown){if(typeof token!=='string')return false;const p=visitPasses.get(token);if(!p||p.key!==key||p.id!==id||p.expires<Date.now())return false;visitPasses.delete(token);return true;}
class Valley extends Schema {
  declare kingdomFerryRoutes:string;declare kingdomFerryPassengers:string;declare kingdoms:string;declare kingdomTransits:string;declare kingdomHost:string;declare guildInterior:string;declare raceLeague:string;declare dragonRaces:MapSchema<string>;
  declare guard:string;declare bountyBoard:string;
  declare kingdomDungeon:string;declare skyRescue:string;declare pathTrial:string;declare campEncounter:string;declare vaultEncounter:string;
  declare timberTrees:ArraySchema<Timber>;
  declare players: MapSchema<Adventurer>;
  declare goblins: ArraySchema<Goblin>;
  constructor() {
    super();
    this.kingdomFerryRoutes='[]';this.kingdomFerryPassengers='{}';this.kingdoms='[]';this.kingdomTransits='{}';this.kingdomHost='';this.guildInterior='';this.kingdomDungeon='';this.skyRescue='';this.pathTrial='';this.raceLeague='[]';this.guard='';this.bountyBoard='[]';this.campEncounter=JSON.stringify(newCampEncounter());this.vaultEncounter='';
    this.players = new MapSchema<Adventurer>();this.dragonRaces=new MapSchema<string>();
    this.timberTrees=new ArraySchema(...newTimberTrees().map(t=>Object.assign(new Timber(),t)));
    this.goblins = new ArraySchema(...createEnemies().map(enemy=>Object.assign(new Goblin(),enemy)));
  }
}
defineTypes(Valley, {kingdomDungeon:'string',kingdomFerryRoutes:'string',kingdomFerryPassengers:'string',kingdoms:'string',kingdomTransits:'string',kingdomHost:'string',guildInterior:'string',skyRescue:'string',pathTrial:'string',vaultEncounter:'string',raceLeague:'string',dragonRaces:{map:'string'},guard:'string',bountyBoard:'string',campEncounter:'string', players: { map: Adventurer }, goblins: [Goblin],timberTrees:[Timber] });

class SkyreachRoom extends Room {
  declare state: Valley;
  private controls = new Map<string, { input: Input; until: number }>();
  private smith=new SmithAdventure();private stormFlights=new StormreachFlights();private bondFlights=new DragonBondFlights();private cargoFlights=new DragonCargoFlights();private nextLeague=0;private trials=new DragonTrials();private firstFlight=new FirstFlight();
  private bites = new Map<string, number>();
  private fishingReady=new Map<string,number>();
  private combat!: CrownwoodCombat;
  private infiltration!:CampInfiltration;
  private quietRoute=new QuietRoute();
  private cooking=new Cooking();
  private theft=new Pickpocketing();
  private law=new HearthgateLaw();private nextBoard=0;private savedTrialClear=0;
  private tradeSequence = 0;
  private woodcutting!:Woodcutting;
  private guildRoomCombat:GuildDungeonRoomCombat|undefined;private sharedWorld:SharedKingdomWorld|undefined;private kingdomRun:KingdomRunHandle|undefined;private dungeonDevices:DungeonDevices|undefined;private dungeonEncounters:DungeonEncounters|undefined;private dungeonDevicePositions=new Map<string,{x:number;z:number}>();private dungeonEnding=false;private dungeonRetryAt=0;
  private islandBuildPending=new Set<string>();private islandOwner:string|undefined;private guildId:string|undefined;private nextGuildSync=0;private nextShipmentSync=0;private shipmentTexts=new Map<string,string>();private guildViewTexts=new Map<string,string>();
  async onCreate(options?:{guildId?:unknown;islandOwner?:unknown;homeKey?:unknown;dungeonRun?:unknown}) {
 if(this.roomName==='kingdom-dungeon'){this.kingdomRun=getKingdomRun(options?.dungeonRun);if(!this.kingdomRun||this.kingdomRun.ended)throw Error('This expedition reservation is unavailable.');}
 if(this.roomName==='personal-island'&&!options?.islandOwner)throw Error('An island owner is required.');if(this.roomName!=='personal-island'&&options?.islandOwner!==undefined)throw Error('Use the personal island room.');if(options?.islandOwner!==undefined){const raw=String(options.islandOwner);if(/^[0-9a-f-]{36}$/i.test(raw))this.islandOwner=raw;else if(/^[0-9a-f]{24}$/.test(raw)&&typeof options.homeKey==='string'&&publicKingdomId(options.homeKey)===raw)this.islandOwner=options.homeKey;else throw Error('This host is unavailable. Refresh the destination board.');}

    if(options?.guildId!==undefined&&(typeof options.guildId!=='string'||!/^[0-9a-f-]{36}$/i.test(options.guildId)))throw new Error('Invalid guild room.');this.guildId=options?.guildId as string|undefined;
    this.maxClients = this.roomName===kingdomWorldRoom?Infinity:20;if(this.roomName===kingdomWorldRoom)this.autoDispose=false;
    this.setState(new Valley());if(this.kingdomRun){this.maxClients=this.kingdomRun.shared?2:1;const keep=this.kingdomRun.build||this.kingdomRun.guildRoom?[]:dungeonEncounterSpawns(this.kingdomRun.snapshot.layout,this.kingdomRun.snapshot.rooms).map(p=>Object.assign(new Goblin(),newGoblin(p,p.kind as GoblinData['kind']),{heading:p.rotation*90}));this.state.goblins.splice(0,this.state.goblins.length,...keep);this.state.timberTrees.splice(0,this.state.timberTrees.length);}if(this.guildId||this.islandOwner){this.state.goblins.splice(0,this.state.goblins.length);this.state.timberTrees.splice(0,this.state.timberTrees.length);}
    if(this.islandOwner){this.state.timberTrees.push(...newTimberTrees().filter(t=>t.id.startsWith('island-tree-')).map(t=>Object.assign(new Timber(),t)));}else if(!this.guildId){for(let i=this.state.timberTrees.length-1;i>=0;i--)if(this.state.timberTrees[i].id.startsWith('island-tree-'))this.state.timberTrees.splice(i,1);}
    this.woodcutting=new Woodcutting(Array.from(this.state.timberTrees));
    // Guests receive a deliberately small protocol. Owner messages never run against a guest profile.
    const register=this.onMessage.bind(this);
    this.onMessage=((type:any,callback:any)=>register(type,(client:Client,...args:any[])=>{
      const key=this.homeKeys.get(client.sessionId),guest=this.islandOwner&&key!==this.islandOwner;
      if(String(type).startsWith('kingdom-')&&this.islandBuildPending.has(client.sessionId))return client.send('kingdom-result',{ok:false,message:'Your previous action is saving. Please retry.'});
      if((this.sharedWorld?.locked(key??'')||kingdomLocks.has(key??'')||this.islandOwner&&kingdomLocks.has(this.islandOwner))&&type==='home-action')return client.send('home-result','An action is saving. Please retry in a moment.');
      if(this.sharedWorld?.locked(key??'')||kingdomLocks.has(key??'')||this.islandOwner&&kingdomLocks.has(this.islandOwner))return client.send(type==='home-storage'?'home-storage-result':type==='construction-action'?'construction-result':type==='testing-action'?'testing-result':type==='kingdom-dungeon-edit'?'kingdom-dungeon-edit-result':type==='kingdom-dungeon-enter'?'kingdom-dungeon-result':'kingdom-result',{ok:false,message:'A purchase is saving. Please retry in a moment.'});
      if(guest&&!['input','kingdom-list','kingdom-buy','kingdom-return'].includes(String(type)))return client.send('kingdom-result',{ok:false,message:'You are a guest. Building, gathering and kingdom management belong to the host.'});
      if(!['input','testing-action'].includes(String(type))){const h=this.state.players.get(client.sessionId);if(h)applyTestingOverrides(h,localTestingAllowed(process.env),true);}
      return callback(client,...args);
    })) as typeof register;
    this.onMessage('kingdom-list',client=>client.send('kingdom-list',[...kingdomHosts].filter(([,v])=>islandDevelopment(v.hero).visitorAccess.open&&v.room.clients.length<v.room.maxClients).map(([id,v])=>{const d=islandDevelopment(v.hero),q=kingdomQuality(d);return {id,name:d.visitorAccess.name,owner:v.hero.name,appeal:q.appeal,population:q.population,online:true};}).sort((a,b)=>b.appeal-a.appeal).slice(0,100)));
    this.onMessage('kingdom-access',async(client,payload:unknown)=>{
      const h=this.state.players.get(client.sessionId),key=this.homeKeys.get(client.sessionId);if(!h||!key||key!==this.islandOwner)return;
      if(h.health<=0||h.rideMode!=='off')return client.send('kingdom-result',{ok:false,message:'Rename your island while on foot.'});
      kingdomLocks.add(key);const before=h.combatLoot;try{const r=typeof (payload as any)?.open==='boolean'?kingdomAccessAction(h,payload):renameKingdom(h,payload);if(r.ok&&!await this.persist(client.sessionId,h)){h.combatLoot=before;client.send('kingdom-result',{ok:false,message:'Access changes could not be saved. Please retry.'});}else client.send('kingdom-result',r);}finally{kingdomLocks.delete(key);this.syncKingdomHost();}
    });
    this.onMessage('kingdom-give',async(client,payload:unknown)=>{const h=this.state.players.get(client.sessionId),key=this.homeKeys.get(client.sessionId);if(!h||!key||key!==this.islandOwner)return;kingdomLocks.add(key);const before=h.combatLoot;try{const r=giveTravelGoods(h,payload);if(r.ok&&!await this.persist(client.sessionId,h)){h.combatLoot=before;client.send('kingdom-result',{ok:false,message:'Supplies could not be saved. Items restored.'});}else client.send('kingdom-result',r);}finally{kingdomLocks.delete(key);}});
    this.onMessage('kingdom-visit',async(client,id:unknown)=>{
      const h=this.state.players.get(client.sessionId),key=this.homeKeys.get(client.sessionId),target=typeof id==='string'?kingdomHosts.get(id):undefined;
      if(!h||!key||!target||target.key===key||!islandDevelopment(target.hero).visitorAccess.open||target.room.clients.length>=target.room.maxClients)return client.send('kingdom-result',{ok:false,message:'This kingdom is unavailable. Refresh the destination board.'});
      const reason=islandShuttleBlock(h,this.islandOwner?'depart':'return');if(reason||readCombatLoot(h.combatLoot).guildCargo||this.guildId)return client.send('kingdom-result',{ok:false,message:reason||'Leave guild cargo before boarding.'});
      if(this.islandBuildPending.has(client.sessionId))return;
      if(await this.persist(client.sessionId,h))client.send('kingdom-travel',{id,ticket:visitPass(key,String(id))});
    });
    this.onMessage('kingdom-return',async client=>{const h=this.state.players.get(client.sessionId),key=this.homeKeys.get(client.sessionId);if(!h||!key||!this.islandOwner||key===this.islandOwner)return;if(await this.persist(client.sessionId,h))client.send('kingdom-travel',{});});
    this.onMessage('kingdom-buy',async(client,payload:unknown)=>{
      const buyer=this.state.players.get(client.sessionId),key=this.homeKeys.get(client.sessionId),host=this.islandOwner?kingdomHosts.get(publicKingdomId(this.islandOwner)):undefined;
      if(!buyer||!key||!host||host.room!==this||key===host.key)return client.send('kingdom-result',{ok:false,message:'This host is no longer available.'});
      if(this.islandBuildPending.size)return client.send('kingdom-result',{ok:false,message:'The host is saving changes. Please retry.'});
      kingdomLocks.add(key);kingdomLocks.add(host.key);const beforeBuyer={gold:buyer.gold,health:buyer.health,combatLoot:buyer.combatLoot},beforeHost=host.hero.combatLoot;
      try{const r=buyKingdomGoods(buyer,host.hero,payload);if(r.ok){try{await saveProfiles([[key,buyer],[host.key,host.hero]]);}catch{Object.assign(buyer,beforeBuyer);host.hero.combatLoot=beforeHost;client.send('kingdom-result',{ok:false,message:'Purchase could not be saved. Gold, stock and items restored.'});return;}}client.send('kingdom-result',r);}finally{kingdomLocks.delete(key);kingdomLocks.delete(host.key);this.syncKingdomHost();}
    });
    this.onMessage('island-build',async(client,payload:unknown)=>{const h=this.state.players.get(client.sessionId);if(!h||!this.islandOwner||this.islandBuildPending.has(client.sessionId))return;this.islandBuildPending.add(client.sessionId);try{const before={gold:h.gold,wood:h.wood,combatLoot:h.combatLoot},r=payload&&typeof payload==='object'&&(payload as {action?:unknown}).action==='prepare-hall'?prepareHallUpgrade(h,'prepare'):payload&&typeof payload==='object'&&(payload as {action?:unknown}).action==='cancel-hall'?prepareHallUpgrade(h,'cancel'):payload&&typeof payload==='object'&&(payload as {action?:unknown}).action==='upgrade-hall-treasury'?upgradeIslandHall(h,Date.now(),'treasury'):payload&&typeof payload==='object'&&(payload as {action?:unknown}).action==='upgrade-hall'?upgradeIslandHall(h):payload&&typeof payload==='object'&&'cottage' in payload?contributeIslandCottage(h,(payload as {cottage:unknown}).cottage):contributeIslandHall(h);if(r.ok&&!await this.persist(client.sessionId,h)){Object.assign(h,before);client.send('island-build-result',{ok:false,message:'Building could not be saved. Your gold and materials were returned. Please retry.'});return;}this.controls.delete(client.sessionId);client.send('island-build-result',r);}finally{this.islandBuildPending.delete(client.sessionId);}});
    this.onMessage('construction-action',async(client,payload:unknown)=>{if(this.sharedWorld)return;const h=this.state.players.get(client.sessionId);if(!h||!this.islandOwner||this.homeKeys.get(client.sessionId)!==this.islandOwner)return client.send('construction-result',{ok:false,message:'Only the owner can build here.'});if(this.islandBuildPending.has(client.sessionId))return client.send('construction-result',{ok:false,message:'Your previous change is saving.'});this.islandBuildPending.add(client.sessionId);const before={gold:h.gold,wood:h.wood,combatLoot:h.combatLoot};try{let r=contributeAtSite(h,payload);if(r.ok&&!await this.persist(client.sessionId,h)){Object.assign(h,before);r={ok:false,message:'Construction could not be saved. Materials and progress restored.'};}this.controls.delete(client.sessionId);client.send('construction-result',r);}finally{this.islandBuildPending.delete(client.sessionId);}});
    this.onMessage('island-planning',async(client,payload:unknown)=>{const h=this.state.players.get(client.sessionId);if(h&&this.islandOwner&&this.homeKeys.get(client.sessionId)!==this.islandOwner){client.send('island-planning-result',{ok:false,message:'Only the kingdom owner can change its layout.'});return;}if(!h||!this.islandOwner||this.islandBuildPending.has(client.sessionId))return;this.islandBuildPending.add(client.sessionId);try{const before={gold:h.gold,wood:h.wood,combatLoot:h.combatLoot},p=payload as {action?:unknown;id?:unknown},r=h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree?{ok:false,message:'Finish your activity and dismount before building.'}:p?.action==='citizen-workforce'||p?.action==='citizen-job'?citizenWorkforceAction(h,payload):['siting-settings','protect-land','unprotect-land'].includes(String(p?.action))?stewardSitingAction(h,p):p?.action==='auto-paths'?autoPathSetting(h,payload):p?.action==='decor-place'||p?.action==='decor-remove'?publicDecorAction(h,payload):p?.action==='path'||p?.action==='erase-path'?editIslandPath(h,payload):p?.action==='relocate'||p?.action==='cancel-blueprint'?buildingLayoutAction(h,payload,Date.now(),[...this.state.players.values()]):p?.action==='plan'?planKitBuilding(h,payload):p?.action==='contribute'?buildIslandProject(h,p.id):{ok:false,message:'Choose a valid building action.'};if(r.ok&&!await this.persist(client.sessionId,h)){Object.assign(h,before);client.send('island-planning-result',{ok:false,message:'Building changes could not be saved. Materials returned. Please retry.'});return;}client.send('island-planning-result',r);}finally{this.islandBuildPending.delete(client.sessionId);}});
    this.onMessage('kingdom-territory',async(client,payload:unknown)=>{const h=this.state.players.get(client.sessionId);if(!h||!this.islandOwner||this.islandBuildPending.has(client.sessionId))return;this.islandBuildPending.add(client.sessionId);try{const before={wood:h.wood,combatLoot:h.combatLoot},r=claimKingdomTerritory(h,payload);if(r.ok&&!await this.persist(client.sessionId,h)){Object.assign(h,before);client.send('territory-result',{ok:false,message:'Land claim could not be saved. Treasury and materials restored.'});return;}client.send('territory-result',r);}finally{this.islandBuildPending.delete(client.sessionId);}});
    this.onMessage('kingdom-steward',async(client,payload:unknown)=>{const h=this.state.players.get(client.sessionId);if(!h||!this.islandOwner||this.islandBuildPending.has(client.sessionId))return;this.islandBuildPending.add(client.sessionId);try{const before={wood:h.wood,combatLoot:h.combatLoot},r=stewardAction(h,payload);if(r.ok&&!await this.persist(client.sessionId,h)){Object.assign(h,before);client.send('steward-result',{ok:false,message:'Steward settings could not be saved. Please retry.'});return;}client.send('steward-result',r);}finally{this.islandBuildPending.delete(client.sessionId);}});
    this.onMessage('island-resident-job',async(client,payload:unknown)=>{const h=this.state.players.get(client.sessionId);if(!h||!this.islandOwner||this.homeKeys.get(client.sessionId)!==this.islandOwner||this.islandBuildPending.has(client.sessionId))return;this.islandBuildPending.add(client.sessionId);try{const before={wood:h.wood,combatLoot:h.combatLoot},r=(payload as any)?.recommendation===true?acceptResidentRecommendation(h,payload):assignResident(h,payload);if(r.ok&&!await this.persist(client.sessionId,h)){Object.assign(h,before);client.send('island-build-result',{ok:false,message:'Job assignment could not be saved. Please retry.'});return;}client.send('island-build-result',r);}finally{this.islandBuildPending.delete(client.sessionId);}});
    this.onMessage('island-shop',async(client,payload:unknown)=>{if(this.sharedWorld)return;const h=this.state.players.get(client.sessionId);if(!h)return;if(this.islandBuildPending.has(client.sessionId)){client.send('island-shop-result',{ok:false,message:'Your previous action is saving. Please retry in a moment.'});return;}this.islandBuildPending.add(client.sessionId);try{const before={gold:h.gold,wood:h.wood,health:h.health,ironSword:h.ironSword,outfitSet:h.outfitSet,combatLoot:h.combatLoot,fishCollection:h.fishCollection},r=islandShopAction(h,payload);if(r.ok&&!await this.persist(client.sessionId,h)){Object.assign(h,before);client.send('island-shop-result',{ok:false,message:'Changes could not be saved. Your gold, materials and items were restored. Please retry.'});return;}client.send('island-shop-result',r);}finally{this.islandBuildPending.delete(client.sessionId);}});
    this.onMessage('island-airship',async(client,direction:unknown)=>{const h=this.state.players.get(client.sessionId),key=this.homeKeys.get(client.sessionId);if(!h||!key)return;const reason=islandShuttleBlock(h,direction);if(reason||direction==='depart'&&!this.islandOwner||direction==='return'&&(this.islandOwner||this.guildId)||readCombatLoot(h.combatLoot).guildCargo){client.send('island-result',reason||'Use the island or Hearthgate boarding point without guild cargo.');return;}if(!await this.persist(client.sessionId,h))return;this.controls.delete(client.sessionId);const destination=direction==='depart'?'world':'island';client.send('island-travel',{destination,airshipTicket:islandAirshipTicket(key,destination)});});
    this.onMessage('island-travel',async(client,destination:unknown)=>{const h=this.state.players.get(client.sessionId);if(!h||!['island','world'].includes(String(destination)))return;const now=Date.now();if(h.health<=0||h.castAt||h.woodcutTree||h.rideMode!=='off'||now-h.hitAt<4500||now-h.swingAt<1200||readCombatLoot(h.combatLoot).guildCargo){client.send('island-result','Finish your activity, dismount and get clear of combat before travelling.');return;}if(destination==='world'&&(!this.islandOwner||!nearIslandDeparture(h))){client.send('island-result','Approach your island’s departure beacon to visit the shared world.');return;}if(destination==='island'&&this.islandOwner){client.send('island-result','You are already on your own island.');return;}if(await this.persist(client.sessionId,h)){this.controls.delete(client.sessionId);client.send('island-travel',{destination});}});
    this.onMessage('farm-action',(client,payload:unknown)=>{const hero=this.state.players.get(client.sessionId);if(!hero)return;const result=farmAction(hero,payload);if(result.ok){hero.walkVX=hero.walkVZ=0;this.controls.delete(client.sessionId);void this.persist(client.sessionId,hero);}client.send('farm-result',result);});
    this.onMessage('woodcut',(client,tree:unknown)=>{const hero=this.state.players.get(client.sessionId);if(!hero)return;if(tree===null){this.woodcutting.stop(client.sessionId,hero);void this.persist(client.sessionId,hero);}else if(this.woodcutting.start(client.sessionId,hero,tree,Date.now())){hero.walkVX=0;hero.walkVZ=0;this.controls.delete(client.sessionId);}});
    this.state.guard=JSON.stringify(this.law.state);
    this.combat = new CrownwoodCombat(Array.from(this.state.goblins),!this.kingdomRun,Math.random,(winner,loser,reward)=>{this.clients.find(c=>c.sessionId===winner)?.send('law-result',`Bounty collected · +${reward} gold`);this.clients.find(c=>c.sessionId===loser)?.send('law-result','Your bounty was claimed. Your wanted status is cleared.');void this.persistTheft(winner,loser);this.nextBoard=0;},(winner,loser)=>{const hero=this.state.players.get(winner);if(!hero)return;const dark=JSON.parse(hero.powers).dark;this.clients.find(c=>c.sessionId===winner)?.send('power-result',`PvP victory · +1 Evil · ${dark?.pvpKills??0} player kills`);void this.persist(winner,hero);const rival=this.state.players.get(loser);if(rival)void this.persist(loser,rival);});
    this.onMessage('sky-rescue-action',async(client,payload:unknown)=>{const h=this.state.players.get(client.sessionId);if(!h)return;const r=this.combat.rescue.action(client.sessionId,h,payload,new Map(this.state.players),Date.now());if(r.ok&&!await this.persist(client.sessionId,h)){client.send('sky-rescue-result',{ok:false,message:'Rescue action recorded, but saving failed. Keep the game open while saving retries.'});return;}client.send('sky-rescue-result',r);});
    this.onMessage('law-action',(client,payload:unknown)=>{const hero=this.state.players.get(client.sessionId);if(!hero)return;if(payload==='pay'){const result=this.law.pay(client.sessionId,hero,Date.now());client.send('law-result',result.message);if(result.ok){void this.persist(client.sessionId,hero);this.nextBoard=0;}}else if(payload==='flee')client.send('law-result',this.law.flee(client.sessionId,hero,Date.now()));});
    this.infiltration=new CampInfiltration((point,now)=>this.combat.alertCamp(point,now));
    this.onMessage('infiltrate',client=>{const hero=this.state.players.get(client.sessionId);if(!hero)return;client.send('infiltration-result',this.infiltration.start(client.sessionId,hero,Array.from(this.state.goblins),Date.now()));});
    this.onMessage('sneak',(client,value:unknown)=>{const hero=this.state.players.get(client.sessionId);if(hero)client.send('stealth-result',setSneaking(hero,value,Date.now()));});
    this.onMessage('pickpocket',(client,payload:unknown)=>{
      const thief=this.state.players.get(client.sessionId),victim=typeof payload==='string'?this.state.players.get(payload):undefined;
      if(!thief||!victim){client.send('theft-result','That player is no longer nearby.');return;}
      const now=Date.now(),victimId=payload as string,thiefKey=this.homeKeys.get(client.sessionId)??client.sessionId,victimKey=this.homeKeys.get(victimId)??victimId;
      const beforeStealth=thief.stealth;const result=this.theft.attempt(thiefKey,victimKey,thief,victim,now);client.send('theft-result',result.message);
      if(!result.attempted)return;
      if(result.success)void this.persistTheft(client.sessionId,victimId);else{const held=this.law.report(client.sessionId,thief,now);client.send('law-result',`Caught stealing · Fine ${thief.wantedFine} gold. ${held} gold held for the bounty. Pay the guard or flee.`);void this.persist(client.sessionId,thief);this.nextBoard=0;}
      this.clients.find(c=>c.sessionId===victimId)?.send('theft-result',result.success?`${thief.name} stole ${result.amount} gold from you.`:`You caught ${thief.name} trying to pickpocket you.`);
      const scene:TheftScene={at:now,thiefId:client.sessionId,victimId,thiefName:thief.name,victimName:victim.name,thiefX:thief.x,thiefZ:thief.z,victimX:victim.x,victimZ:victim.z,success:result.success,amount:result.amount,stealthGain:thief.stealth-beforeStealth};
      for(const peer of this.clients){const hero=this.state.players.get(peer.sessionId);if(hero&&Math.hypot(hero.x-thief.x,hero.z-thief.z)<22)peer.send('theft-scene',scene);}
    });
    this.onMessage('wood-focus',client=>{const hero=this.state.players.get(client.sessionId);if(hero)client.send('power-result',this.woodcutting.focus(client.sessionId,hero,Date.now()));});
    this.onMessage('shadow-action',(client,payload:unknown)=>{const hero=this.state.players.get(client.sessionId);if(!hero)return;const message=this.combat.shadows.action(client.sessionId,hero,payload,Array.from(this.state.goblins),Date.now());client.send('shadow-result',message);void this.persist(client.sessionId,hero);});
    this.onMessage('twinfang-exchange',async(client,payload:unknown)=>{const h=this.state.players.get(client.sessionId);if(!h)return;const r=exchangeTwinfang(h,payload);if(r.ok&&!await this.persist(client.sessionId,h)){client.send('twinfang-result',{ok:false,message:'Reward claimed in this session, but saving failed. Keep the game open while saving retries.'});return;}client.send('twinfang-result',r);});
    this.onMessage('weaver-trial',(client,payload:unknown)=>{const h=this.state.players.get(client.sessionId);if(!h)return;const p=payload as {action?:unknown};const r=p?.action==='start'?this.combat.weaverTrial.start(client.sessionId,h,Date.now()):p?.action==='leave'?this.combat.weaverTrial.end(client.sessionId,h,Date.now()):{ok:false,message:'Choose Start or Leave trial.'};client.send('weaver-trial-result',r);});
    this.onMessage('path-trial',(client,payload:unknown)=>{const h=this.state.players.get(client.sessionId);if(!h)return;const p=payload as {action?:unknown};const result=p?.action==='start'?this.combat.pathTrial.start(h,Date.now()):{ok:false,message:'Choose Start at the proving-ground board.'};client.send('path-trial-result',result);});
    this.onMessage('familiar-action',async(client,payload:unknown)=>{const h=this.state.players.get(client.sessionId),key=this.homeKeys.get(client.sessionId);if(!h||!key)return;const result=await savedFamiliarAction(key,h,payload,worldTransactionLocks,saveProfiles);client.send('familiar-result',result);});
    this.onMessage('parachute-action',async(client,action:unknown)=>{if(this.sharedWorld?.ferryJump(client,action))return;const h=this.state.players.get(client.sessionId);if(!h)return;const before={gold:h.gold,fishCollection:h.fishCollection};const result=parachuteAction(h,action,Date.now());if(result.ok&&action==='buy'&&!await this.persist(client.sessionId,h)){Object.assign(h,before);client.send('parachute-result',{ok:false,message:'Purchase could not be saved. Your gold was returned. Please try again.'});return;}this.controls.delete(client.sessionId);client.send('parachute-result',result);});
    this.onMessage('lightweaver-study',(client)=>{const h=this.state.players.get(client.sessionId);if(!h)return;const result=studyLightweaver(h,Date.now());if(result.ok)this.controls.delete(client.sessionId);client.send('lightweaver-result',result);});
    this.onMessage('lightweaver-manifest',(client,kind:unknown)=>{const h=this.state.players.get(client.sessionId);if(!h)return;const result=manifestLightweaver(h,kind,Date.now());if(result.ok)this.controls.delete(client.sessionId);client.send('lightweaver-result',result);});
    this.onMessage('sky-lookout',async(client,action:unknown)=>{const h=this.state.players.get(client.sessionId);if(!h)return;const result=action==='return'?skyLookoutReturn(h,Date.now()):readSkyLookout(h,action,Date.now());this.controls.delete(client.sessionId);h.walkVX=h.walkVZ=0;if(action==='read'&&(result.ok||knowsSkyLookout(h))&&!await this.persist(client.sessionId,h)){client.send('sky-lookout-result',{ok:false,message:'The route is recorded for this session, but saving failed. Keep the game open and retry.'});return;}client.send('sky-lookout-result',result);});
    this.onMessage('wildheart-cache',async(client,action:unknown)=>{const h=this.state.players.get(client.sessionId);if(!h)return;const result=action==='return'?overlookReturn(h,Date.now()):claimWildheartCache(h,action,Date.now());this.controls.delete(client.sessionId);h.walkVX=h.walkVZ=0;if((result.ok||wildheartCacheClaimed(h))&&!await this.persist(client.sessionId,h)){client.send('wildheart-cache-result',{ok:false,message:'Supplies are in your bag, but saving failed. Keep the game open and retry to save them.'});return;}client.send('wildheart-cache-result',result);});
    this.onMessage('airship-action',(client,action:unknown)=>{const h=this.state.players.get(client.sessionId);if(!h)return;const result=airshipAction(h,action,this.state.players.values(),Date.now());this.controls.delete(client.sessionId);client.send('airship-result',result);});
    this.onMessage('dragon-cargo-action',async(client,p:any)=>{const h=this.state.players.get(client.sessionId),key=this.homeKeys.get(client.sessionId);if(!h||!key)return;if(!this.sharedWorld)return client.send('dragon-cargo-result',{ok:false,message:'Return to the shared world to carry outpost cargo.'});const result=await transactDragonCargo(key,h,p,kingdomLocks);client.send('dragon-cargo-result',result);this.sharedWorld.publish();});
    this.onMessage('dragon-explore-action',async(client,p:any)=>{const h=this.state.players.get(client.sessionId),key=this.homeKeys.get(client.sessionId);if(!h||!key)return;if(!this.sharedWorld)return client.send('dragon-explore-result',{ok:false,message:'Return to the shared world to explore with your dragon.'});const result=await transactDragonExploration(key,h,p,kingdomLocks);client.send('dragon-explore-result',result);this.sharedWorld.publish();});
    this.onMessage('dragon-egg-action',async(client,p:any)=>{const h=this.state.players.get(client.sessionId),key=this.homeKeys.get(client.sessionId);if(!h||!key)return;if(!this.sharedWorld)return client.send('dragon-egg-result',{ok:false,message:'Return to the shared world to find and give dragon eggs.'});const r=await worldDragonEggAction(key,h,p,kingdomLocks);client.send('dragon-egg-result',r);this.sharedWorld.publish();});
    this.onMessage('companion-action',async(client,payload:unknown)=>{const h=this.state.players.get(client.sessionId),key=this.homeKeys.get(client.sessionId);if(!h||!key)return;if(kingdomLocks.has(key))return client.send('companion-result',{ok:false,message:'Your previous action is saving.'});kingdomLocks.add(key);const before={fishCollection:h.fishCollection,combatLoot:h.combatLoot};try{const result=companionAction(h,payload);if(result.ok&&!await this.persist(client.sessionId,h)){Object.assign(h,before);client.send('companion-result',{ok:false,message:'Dragon progress could not be saved. Please try again.'});return;}client.send('companion-result',result);}finally{kingdomLocks.delete(key);}});
    this.onMessage('first-adventure',(client,choice:unknown)=>{const h=this.state.players.get(client.sessionId);if(h&&chooseAdventure(h,choice))void this.persist(client.sessionId,h);});
    this.onMessage('wing-burst',(client)=>{const h=this.state.players.get(client.sessionId);if(!h)return;const result=wingBurst(h);client.send('wing-burst-result',result);if(result.ok)void this.persist(client.sessionId,h);});
    this.onMessage('race-action',(client,payload:unknown)=>{const h=this.state.players.get(client.sessionId);if(!h)return;const message=this.trials.action(client.sessionId,h,payload,Date.now());if(message.startsWith('Trial countdown'))this.controls.delete(client.sessionId);client.send('race-result',message);});
    this.onMessage('stormreach-action',async(client,action:unknown)=>{const h=this.state.players.get(client.sessionId);if(!h)return;const r=stormreachAction(h,action,Date.now());if(r.ok&&!await this.persist(client.sessionId,h)){client.send('stormreach-result',{ok:false,message:'Discovery recorded, but saving failed. Keep the game open while saving retries.'});return;}client.send('stormreach-result',r);});
    this.onMessage('guild-chat-action',(client,payload:unknown)=>client.send('guild-chat-result',guildChatAction(client.sessionId,payload)));
    this.onMessage('guild-skywreck-action',async(client,payload:unknown)=>{const h=this.state.players.get(client.sessionId),key=this.homeKeys.get(client.sessionId);if(!h||!key)return;const r=await guildSkywreckAction(key,h,payload,this.guildId,()=>this.state.players.get(client.sessionId)===h);client.send('guild-skywreck-result',r);this.nextShipmentSync=0;});
    this.onMessage('guild-expedition-action',async(client,payload:unknown)=>{const h=this.state.players.get(client.sessionId),key=this.homeKeys.get(client.sessionId);if(!h||!key)return;const r=await guildShipmentAction(key,h,payload,this.guildId,()=>this.state.players.get(client.sessionId)===h);client.send('guild-expedition-result',r);this.nextShipmentSync=0;});
    this.onMessage('guild-room-leave',async client=>{const h=this.state.players.get(client.sessionId),key=this.homeKeys.get(client.sessionId);if(!h||!key||!this.guildId||!inGuildRoom(h.x,h.z)||Math.hypot(h.x-guildRoomDoor.x,h.z-guildRoomDoor.z)>3)return;if(await this.persist(client.sessionId,h))client.send('guild-travel',guildTravelTicket(key));});
    this.onMessage('guild-action',async(client,payload:unknown)=>{const h=this.state.players.get(client.sessionId),key=this.homeKeys.get(client.sessionId);if(!h||!key)return;if((payload as any)?.action==='enter'){const badge=badgeFor(guildData(),guildKey(key));if(readCombatLoot(h.combatLoot).guildCargo||this.guildId||!badge||h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree||Math.hypot(h.x-guildHall.x,h.z-guildHall.z)>guildHall.radius){client.send('guild-result',{ok:false,message:'Visit Registrar Elara on foot to enter your guild hall.',view:guildState(key)});return;}if(await this.persist(client.sessionId,h))client.send('guild-travel',guildTravelTicket(key,badge.id));return;}if((payload as any)?.action==='list'){client.send('guild-result',{ok:true,view:guildState(key)});return;}const r=await (String((payload as any)?.action).startsWith('discovery-')?guildDiscoveryAction:guildAction)(key,h,payload,()=>this.state.players.get(client.sessionId)===h,this.guildId);client.send('guild-result',r);if(r.ok)for(const peer of this.clients){if(peer.sessionId===client.sessionId)continue;const peerKey=this.homeKeys.get(peer.sessionId);if(peerKey)peer.send('guild-state',guildState(peerKey));}});
    this.onMessage('starfall-life-action',async(client,payload:unknown)=>{const h=this.state.players.get(client.sessionId);if(!h)return;const r=starfallLifeAction(h,payload,Date.now(),this.combat.campEncounter);if(r.ok){h.walkVX=h.walkVZ=0;this.controls.delete(client.sessionId);}if(r.ok&&!await this.persist(client.sessionId,h)){client.send('starfall-life-result',{ok:false,message:'Your trail progress changed, but saving failed. Keep the game open while saving retries.'});return;}client.send('starfall-life-result',r);});
    this.onMessage('starfall-action',async(client,payload:unknown)=>{const h=this.state.players.get(client.sessionId);if(!h)return;const r=starfallAction(h,payload,Date.now());if(r.ok&&!await this.persist(client.sessionId,h)){client.send('starfall-result',{ok:false,message:'Your discovery is recorded, but saving failed. Keep the game open while saving retries.'});return;}client.send('starfall-result',r);});
    this.onMessage('upgrade-goal-action',async(client,payload:unknown)=>{const h=this.state.players.get(client.sessionId);if(!h)return;const r=upgradeGoalAction(h,payload,Date.now());if(r.ok&&!await this.persist(client.sessionId,h)){client.send('upgrade-goal-result',{ok:false,message:'Your goal changed, but saving failed. Keep the game open while saving retries.'});return;}client.send('upgrade-goal-result',r);});
    this.onMessage('cloudrest-action',async(client,action:unknown)=>{const h=this.state.players.get(client.sessionId);if(!h)return;const r=cloudrestAction(h,action,Date.now());if(r.ok&&!await this.persist(client.sessionId,h)){client.send('cloudrest-result',{ok:false,message:'Discovery recorded in this session, but saving failed. Keep the game open while saving retries.'});return;}client.send('cloudrest-result',r);});
    this.onMessage('guild-room-start',async c=>{const h=this.state.players.get(c.sessionId);if(h&&this.kingdomRun?.guildRoom&&this.homeKeys.get(c.sessionId)===this.kingdomRun.playerKey){if(!this.guildRoomCombat)this.tickGuildRoom(Date.now(),0);const r=await this.guildRoomCombat!.start(h,Date.now());c.send('kingdom-dungeon-result',r);}});
    this.onMessage('dungeon-action',(client,action:unknown)=>{if(this.kingdomRun){if(action==='leave')void this.endKingdomExpedition(client,false);return;}const h=this.state.players.get(client.sessionId);if(!h)return;const result=dungeonTravel(h,action);if(result.ok){this.controls.delete(client.sessionId);this.combat.remove(client.sessionId);this.cooking.remove(client.sessionId);void this.persist(client.sessionId,h);}client.send('dungeon-result',result);});
    this.onMessage('power-action',(client,payload:unknown)=>{const hero=this.state.players.get(client.sessionId);if(hero){const block=this.sharedWorld?.powerBlock(client.sessionId,payload);if(block){client.send('power-result',block);return;}const beforePower={x:hero.x,z:hero.z,flightY:hero.flightY};const now=Date.now(),book=readLuminousPowers(hero.powers),luminous=luminousUse(book,payload);const result=luminous&&bladeHeld(book.weaver,now)?this.combat.directLuminousBlade(client.sessionId,hero,(payload as {target?:unknown}).target,luminous==='charged',now):powerAction(hero,payload,now);this.sharedWorld?.enforce(client.sessionId,hero,beforePower);if(result.startsWith('Shadow Step used'))this.controls.delete(client.sessionId);applyTestingOverrides(hero,localTestingAllowed(process.env),true);client.send('power-result',result);void this.persist(client.sessionId,hero);}});
    this.onMessage('input', (client, payload: unknown) => {
      this.controls.set(client.sessionId, { input: cleanInput(payload), until: Date.now() + 400 });
    });
    this.onMessage('furniture-template',async(client,payload:unknown)=>{
      const hero=this.state.players.get(client.sessionId);if(!hero)return;const result=buyFurnitureTemplate(hero,payload);
      if(result.ok){await this.persist(client.sessionId,hero);this.showTrade(client,'buy-template',result.spent!,1,result.id);}
      client.send('template-result',result);
    });
    this.onMessage('bed-rest',(client,action:unknown)=>{const hero=this.state.players.get(client.sessionId);if(!hero||!['toggle','stop','chair'].includes(String(action)))return;const result=action==='stop'?{ok:stopBedRest(hero),message:'You got out of bed.'}:action==='chair'?startChairSit(hero,Date.now()):startBedRest(hero,Date.now());this.controls.delete(client.sessionId);client.send('bed-result',result);if(result.ok)void this.persist(client.sessionId,hero);});
    this.onMessage('home-storage',async(client,payload:unknown)=>{
      const hero=this.state.players.get(client.sessionId),key=this.homeKeys.get(client.sessionId);if(!hero||!key)return;
      const before={wood:hero.wood,fish:hero.fish,fishCollection:hero.fishCollection,combatLoot:hero.combatLoot,relics:hero.relics};
      kingdomLocks.add(key);this.controls.delete(client.sessionId);
      try{let result:{ok:boolean;message:string}=homeStorageAction(hero,payload);if(result.ok){try{await saveProfile(key,hero);this.savedSignatures.set(client.sessionId,JSON.stringify(snapshotProfile(hero)));}catch{Object.assign(hero,before);result={ok:false,message:'Storage could not be saved. Nothing was transferred. Please retry.'};}}client.send('home-storage-result',result);}finally{kingdomLocks.delete(key);}
    });
    this.onMessage('home-action',async(client,payload:unknown)=>{
      const hero=this.state.players.get(client.sessionId);if(!hero)return;
      const key=this.homeKeys.get(client.sessionId)??client.sessionId,before={homeItems:hero.homeItems,wood:hero.wood,fish:hero.fish,fishCollection:hero.fishCollection,combatLoot:hero.combatLoot,gold:hero.gold};kingdomLocks.add(key);
      try{const result=homeAction(hero,payload);if(hero.homeItems!==before.homeItems){
        const items=hero.homeItems;try{await saveProfile(key,hero);this.savedSignatures.set(client.sessionId,JSON.stringify(snapshotProfile(hero)));}catch{Object.assign(hero,before);client.send('home-result','Furniture saving failed. Nothing changed. Please retry.');return;}
        this.state.players.forEach((peer,id)=>{if(this.homeKeys.get(id)===key)peer.homeItems=items;});
        try{await saveHome(key,items);}catch{/* Profile holds furniture and materials together. */}
      }client.send('home-result',result);}finally{kingdomLocks.delete(key);}
    });
    this.onMessage('outfit-set',async(client,value:unknown)=>{const h=this.state.players.get(client.sessionId);if(!h)return;const r=wearOutfit(h,value);if(r.ok)await this.persist(client.sessionId,h);client.send('tailor-result',r);});
    this.onMessage('character-checkpoint',async(client,request:unknown)=>{if(typeof request!=='string'||request.length>80)return;const h=this.state.players.get(client.sessionId);if(!h)return;const ok=await this.persist(client.sessionId,h);client.send('character-checkpoint-result',{request,ok,...(ok?{profile:snapshotProfile(h),homeItems:h.homeItems}:{})});});
    this.onMessage('testing-action',async(client,payload:unknown)=>{const h=this.state.players.get(client.sessionId);if(!h)return;const before={...snapshotProfile(h),swordDrawn:h.swordDrawn,moving:h.moving,walkVX:h.walkVX,walkVZ:h.walkVZ};let r=testPlayerAction(h,payload,localTestingAllowed(process.env));if(r.ok){this.controls.delete(client.sessionId);if(!await this.persist(client.sessionId,h)){Object.assign(h,before);r={ok:false,message:'Test settings could not be saved. Please retry.'};}}client.send('testing-result',r);});
    this.onMessage('allegiance-choice',async(client,payload:unknown)=>{const h=this.state.players.get(client.sessionId);if(!h)return;const before=h.fishCollection,r=chooseAllegiance(h,payload);if(r.ok&&!await this.persist(client.sessionId,h)){h.fishCollection=before;client.send('allegiance-result',{ok:false,message:'Your oath could not be saved. Please try again.'});return;}client.send('allegiance-result',r);});
    this.onMessage('kindness-action',async(client,payload:unknown)=>{const h=this.state.players.get(client.sessionId);if(!h)return;const r=kindnessAction(h,payload);if(r.ok)await this.persist(client.sessionId,h);client.send('kindness-result',r);});
    this.onMessage('armour-action',async(client,payload:unknown)=>{const h=this.state.players.get(client.sessionId);if(!h)return;const r=armourAction(h,payload);if(r.ok)await this.persist(client.sessionId,h);client.send('armour-result',r);});
    this.onMessage('tailor-action',async(client,payload:unknown)=>{const h=this.state.players.get(client.sessionId);if(!h)return;const r=tailorAction(h,payload);if(r.ok){await this.persist(client.sessionId,h);if(r.spent)this.showTrade(client,'buy-outfit',r.spent,1,r.id);}client.send('tailor-result',r);});
    this.onMessage('fish', client => this.fish(client));
    this.onMessage('world-clock',(client,payload:unknown)=>{
      const sentAt=(payload as {sentAt?:unknown})?.sentAt;
      if(typeof sentAt==='number'&&Number.isFinite(sentAt))
        client.send('world-clock',{serverNow:Date.now(),sentAt} satisfies WorldClockSample);
    });
    this.onMessage('supply-run', (client, action: unknown) => {
      const hero = this.state.players.get(client.sessionId);
      if (hero?.rideMode === 'off') supplyAction(hero, action);
    });
    this.onMessage('cooking-action',async(client,payload:unknown)=>{const hero=this.state.players.get(client.sessionId);if(!hero)return;const result=this.cooking.action(client.sessionId,hero,payload,Date.now());if(result.ok)await this.persist(client.sessionId,hero);client.send('cooking-result',result);});
    this.onMessage('gamble',async(client,payload:unknown)=>{const hero=this.state.players.get(client.sessionId);if(!hero)return;const result=gamble(hero,payload,Date.now(),sides=>randomInt(1,sides+1));if(result.ok)await this.persist(client.sessionId,hero);client.send('gamble-result',result);});
    this.onMessage('camp-sabotage',client=>{const hero=this.state.players.get(client.sessionId);if(hero)client.send('camp-result',this.combat.sabotage(client.sessionId,hero,Date.now()));});
    this.onMessage('camp-chest',(client)=>{const hero=this.state.players.get(client.sessionId);if(!hero)return;const result=this.combat.claimCamp(hero,Date.now());client.send('camp-result',result.message);if(result.ok)void this.persist(client.sessionId,hero);});
    this.onMessage('archive-action',(client,node:unknown)=>{if(this.kingdomRun?.build){client.send('archive-result',{ok:false,message:'Memory challenges activate during an expedition.'});return;}const h=this.state.players.get(client.sessionId);if(!h)return;const r=this.combat.vault.archiveAction(client.sessionId,h,node);if(r.ok){this.controls.delete(client.sessionId);h.walkVX=h.walkVZ=0;}client.send('archive-result',r);});
    this.onMessage('smith-action',async(client,payload:unknown)=>{const hero=this.state.players.get(client.sessionId);if(!hero)return;const result=this.smith.action(hero,payload);if(result.ok){this.controls.delete(client.sessionId);hero.walkVX=hero.walkVZ=0;await this.persist(client.sessionId,hero);}client.send('smith-result',result);});
    this.onMessage('forge-sword',async client=>{const hero=this.state.players.get(client.sessionId);if(!hero)return;const result=forgeIronSword(hero,Date.now());if(result.ok){await this.persist(client.sessionId,hero);this.showTrade(client,'buy-iron',result.spent!,1,'iron');}client.send('forge-result',result);});
    this.onMessage('combat-lesson',async(client,action:unknown)=>{const hero=this.state.players.get(client.sessionId);if(!hero)return;const message=combatLessonAction(hero,action,Date.now());await this.persist(client.sessionId,hero);client.send('lesson-result',message);});
    this.onMessage('collect-loot',async(client,id:unknown)=>{const hero=this.state.players.get(client.sessionId);if(!hero)return;const result=collectPersonalLoot(hero,id,Date.now());if(result.ok)await this.persist(client.sessionId,hero);client.send('collect-loot-result',result);});
    this.onMessage('inventory-action',async(client,payload:unknown)=>{const hero=this.state.players.get(client.sessionId);if(!hero)return;const result=inventoryAction(hero,payload,this.cooking,client.sessionId);if(result.ok)await this.persist(client.sessionId,hero);client.send('inventory-result',result);});
    this.onMessage('loot-action',(client,payload:unknown)=>{const hero=this.state.players.get(client.sessionId);if(!hero)return;client.send('loot-result',lootAction(hero,payload));void this.persist(client.sessionId,hero);});
    this.onMessage('ironwood-gear',async(client,payload:unknown)=>{const h=this.state.players.get(client.sessionId);if(!h)return;const r=craftIronwood(h,payload);if(r.ok&&!await this.persist(client.sessionId,h)){client.send('forge-result',{ok:false,message:'Equipment crafted in this session, but saving failed. Keep the game open while saving retries.'});return;}client.send('forge-result',r);});
    this.onMessage('stillwater-gear',async(client,payload:unknown)=>{const h=this.state.players.get(client.sessionId);if(!h)return;const r=craftStillwater(h,payload);if(r.ok&&!await this.persist(client.sessionId,h)){client.send('rod-result','Equipment crafted in this session, but saving failed. Keep the game open while saving retries.');return;}client.send('rod-result',r.message);});
    this.onMessage('rod-action',(client,payload:unknown)=>{const hero=this.state.players.get(client.sessionId);if(!hero)return;const result=rodAction(hero,payload);client.send('rod-result',result.message);if(result.ok){if(result.spent)this.showTrade(client,'buy-rod',result.spent,1,result.id);void this.persist(client.sessionId,hero);}});
    this.onMessage('fish-keep',(client,payload:unknown)=>{const hero=this.state.players.get(client.sessionId);if(!hero)return;if(keepFish(hero,payload))void this.persist(client.sessionId,hero);else client.send('fish-result','You can only keep fish that are in your bag.');});
    this.onMessage('market-trade', (client, action: unknown) => {
      const hero = this.state.players.get(client.sessionId);
      if(!hero)return;
      if(hero.rideMode!=='off'||hero.castAt||action==='buy-iron'&&(hero.health<=0||!!hero.woodcutTree)){if(action==='buy-iron')client.send('forge-result',{ok:false,message:'Finish your activity and visit Bran on foot.'});return;}
      const receipt = marketTrade(hero, action);
      if (receipt) {
        client.send('market-receipt',receipt);
        this.showTrade(client,receipt.action,receipt.gold,receipt.action==='sell-hide'||receipt.action==='sell-fish'||receipt.action==='sell-loot'?receipt.count:1);
        void this.persist(client.sessionId,hero);
      }else if(action==='buy-iron')client.send('forge-result',{ok:false,message:'Purchase unavailable. Check your gold, equipped weapon and distance to Bran.'});else client.send('fish-result','Nothing sold. Check kept fish, gold space and your distance to the buyer.');
    });
    this.onMessage('trade-relic', client=>{
      const hero=this.state.players.get(client.sessionId);
      if(hero?.rideMode==='off' && !hero.castAt && tradeRelic(hero))
        this.showTrade(client,'sell-relic',relicValue,1);
    });
    this.onMessage('swing', (client,payload:unknown) => {
      const worker=this.state.players.get(client.sessionId);if(worker)this.woodcutting.stop(client.sessionId,worker);
      const hero = this.state.players.get(client.sessionId);
      if (hero&&(hero.swordDrawn||wolfForm(hero))&&Date.now()-hero.swordChangedAt>=900&&hero.rideMode==='off' && !indoors(hero.x,hero.z)) this.combat.attack(client.sessionId,hero,Date.now(),new Map(this.state.players.entries()),payload===undefined?undefined:payload&&typeof payload==='object'?(payload as {target?:unknown}).target??null:null);
    });
    this.onMessage('sword-carry',(client,drawn:unknown)=>{
      const hero=this.state.players.get(client.sessionId);
      if(hero&&!transforming(hero)&&!wolfForm(hero)&&(!drawn||ownsSword(hero))&&typeof drawn==='boolean'&&!hero.castAt&&hero.rideMode==='off'&&Date.now()-hero.swingAt>swingTiming(hero).duration&&Date.now()-hero.swordChangedAt>=900&&hero.swordDrawn!==drawn){hero.swordDrawn=drawn;hero.swordChangedAt=Date.now();}
    });
    this.onMessage('dodge', (client, payload: unknown) => {
      const worker=this.state.players.get(client.sessionId);if(worker)this.woodcutting.stop(client.sessionId,worker);
      const hero = this.state.players.get(client.sessionId);
      if (hero?.rideMode==='off' && !indoors(hero.x,hero.z)) this.combat.dodge(client.sessionId,hero,cleanInput(payload),Date.now());
    });
    this.onMessage('dragon', (client,action: unknown)=>{
      const hero=this.state.players.get(client.sessionId);
      const now=Date.now();
      if(hero&&!hero.castAt&&!this.combat.isDodging(hero,now)&&now-hero.hitAt>230&&dragonCommand(hero,action)){
        hero.walkVX=0;hero.walkVZ=0;
        this.cooking.remove(client.sessionId);this.quietRoute.remove(client.sessionId);this.infiltration.remove(client.sessionId);this.combat.remove(client.sessionId);if(readRace(hero.dragonRace).run)this.trials.action(client.sessionId,hero,'cancel',now);
        this.controls.delete(client.sessionId);
      }
    });
    this.combat.onHeroDefeated=(_id,point)=>{if(this.kingdomRun)captureDungeonDefeat(this.kingdomRun,point);};
    if(this.kingdomRun){this.combat.capturePartyContributors=!!this.kingdomRun.shared;if(this.kingdomRun.build){this.combat.vault.state.status='cleared';this.combat.vault.state.entrance.status='cleared';for(const r of Object.values(this.combat.vault.state.rooms))r.status='cleared';this.state.vaultEncounter=JSON.stringify(this.combat.vault.state);}if(!this.kingdomRun.build&&!this.kingdomRun.guildRoom){this.dungeonDevices=new DungeonDevices(this.kingdomRun.snapshot.layout,Date.now());this.dungeonEncounters=new DungeonEncounters(this.kingdomRun.snapshot.layout,this.kingdomRun.snapshot.encounters,dungeonEncounterSpawns(this.kingdomRun.snapshot.layout,this.kingdomRun.snapshot.rooms),this.combat,this.dungeonDevices);}this.combat.dungeonDamageScale=this.kingdomRun.snapshot.damage;this.combat.vault.rewards=false;if(!this.kingdomRun.build&&!this.kingdomRun.guildRoom)this.combat.vault.enableSideChallenges();this.state.kingdomDungeon=JSON.stringify({id:this.kingdomRun.id,title:this.kingdomRun.title,...(this.kingdomRun.guildRoom?{guildRoomMode:true}:{}),...(this.kingdomRun.shared?{shared:this.kingdomRun.shared.crew.map(c=>({name:c.name,kingdom:c.kingdom}))}:{}),build:this.kingdomRun.build,revision:this.kingdomRun.build?islandDevelopment({combatLoot:(loadProfile(this.kingdomRun.ownerKey) as any)?.combatLoot}).dungeon.revision:0,...this.kingdomRun.snapshot,devices:this.dungeonDevices?.state,encounterStates:this.dungeonEncounters?.states,expiresAt:this.kingdomRun.expiresAt});this.onMessage('kingdom-dungeon-core',(c,p:any)=>{this.chooseDungeonCore(c,p?.action);});this.onMessage('kingdom-dungeon-leave',c=>void this.endKingdomExpedition(c,false));this.onMessage('kingdom-dungeon-device',(c,p:any)=>{const h=this.state.players.get(c.sessionId);if(!h||!this.dungeonDevices||this.kingdomRun?.build||this.dungeonEnding)return;const r=this.dungeonDevices.use(p?.id,h);if(r.ok){const state=JSON.parse(this.state.kingdomDungeon);state.devices=this.dungeonDevices.state;this.state.kingdomDungeon=JSON.stringify(state);}c.send('kingdom-dungeon-device-result',r);});this.onMessage('kingdom-dungeon-edit',async(c,p:any)=>{const h=this.state.players.get(c.sessionId),key=this.homeKeys.get(c.sessionId);if(!h||!this.kingdomRun?.build||key!==this.kingdomRun.ownerKey)return c.send('kingdom-dungeon-edit-result',{ok:false,message:'Dungeon editing is owner-only in Build Mode.'});if(p?.action==='tour'){const point=dungeonBuildRooms.find(v=>v.id===p.room);if(point){if(islandDevelopment(h).dungeon.rooms&&!islandDevelopment(h).dungeon.rooms!.rooms.includes(point.id as any))return c.send('kingdom-dungeon-edit-result',{ok:false,message:'Place this room on the Rooms plan first.'});this.controls.delete(c.sessionId);Object.assign(h,{x:point.x,z:point.z,walkVX:0,walkVZ:0});}return;}if(kingdomLocks.has(key))return c.send('kingdom-dungeon-edit-result',{ok:false,message:'Your previous change is saving.'});kingdomLocks.add(key);const before={gold:h.gold,wood:h.wood,combatLoot:h.combatLoot};try{const r=editDungeonLayout(h,p);if(r.ok&&!await this.persist(c.sessionId,h)){Object.assign(h,before);return c.send('kingdom-dungeon-edit-result',{ok:false,message:'Design could not be saved. Your materials and layout were restored.'});}if(r.ok){const state=JSON.parse(this.state.kingdomDungeon),d=islandDevelopment(h).dungeon;state.rooms=d.rooms;h.dungeonRooms=d.rooms?JSON.stringify(d.rooms):'';state.layout=d.layout;state.encounters=d.encounters;state.finale=readDungeonFinale(d.finale);state.revision=d.revision;this.state.kingdomDungeon=JSON.stringify(state);}c.send('kingdom-dungeon-edit-result',{...r,revision:islandDevelopment(h).dungeon.revision});}finally{kingdomLocks.delete(key);}});}
    if(this.roomName===kingdomWorldRoom){this.sharedWorld=new SharedKingdomWorld(this,()=>new Timber(),()=>new Goblin());await this.sharedWorld.initialize();this.sharedWorld.install((c,tree)=>{const h=this.state.players.get(c.sessionId);if(!h)return;if(tree===null)this.woodcutting.stop(c.sessionId,h);else if(this.woodcutting.start(c.sessionId,h,tree,Date.now())){h.walkVX=h.walkVZ=0;this.controls.delete(c.sessionId);}},c=>{const h=this.state.players.get(c.sessionId);if(h)c.send('power-result',this.woodcutting.focus(c.sessionId,h,Date.now()));});}
    this.clock.setInterval(()=>{for(const [id,hero] of this.state.players)if(!kingdomLocks.has(this.homeKeys.get(id)??'')&&!this.sharedWorld?.locked(this.homeKeys.get(id)??''))void this.persist(id,hero);},5000);
    this.setSimulationInterval(ms => this.simulate(Math.min(ms / 1000, .065)), 1000 / tickRate);
  }
  private showTrade(client: Client,action:TradeAction,gold:number,count:number,item?:string) {
    const hero=this.state.players.get(client.sessionId);
    if(!hero)return;
    const scene:TradeScene={
      id:`${client.sessionId}:${++this.tradeSequence}`, action, at:Date.now(),
      customerId:client.sessionId, customerName:hero.name,
      x:hero.x,z:hero.z,gold,count,item
    };
    this.broadcast('trade-scene',scene);
  }
  private dungeonLastStand?:DungeonLastStand;private coreContributors=new Set<string>();private coreEscapedHeroes=new Map<string,any>();private coreText='';private coreStrikes=new Map<string,string>();
  private dungeonCoreActors(){return [...this.state.players].flatMap(([session,h])=>{const id=this.homeKeys.get(session);return id?[{id,x:h.x,z:h.z,health:h.health,rideMode:h.rideMode}]:[];});}
  private tickGuildRoom(now:number,dt:number){const run=this.kingdomRun,h=[...this.state.players.values()][0];if(!run?.guildRoom||!h)return;if(!this.guildRoomCombat){this.guildRoomCombat=new GuildDungeonRoomCombat(this,run.id,run.playerKey,()=>new Goblin(),worldTransactionLocks,saveProfiles);this.combat.lastStandActive=true;}if(!this.guildRoomCombat.busy)this.combat.update(new Map(this.state.players),now,dt,new Map(this.state.players));void this.guildRoomCombat.tick(h,now);}
  private publishDungeonCore(){const run=this.kingdomRun;if(!run?.core)return;const view=corePublic(run.core),text=JSON.stringify(view);if(text===this.coreText)return;this.coreText=text;const state=JSON.parse(this.state.kingdomDungeon);state.core=view;this.state.kingdomDungeon=JSON.stringify(state);}
  private chooseDungeonCore(c:Client,action:unknown){const run=this.kingdomRun,id=this.homeKeys.get(c.sessionId);if(!run?.core||!id||this.dungeonEnding||run.ended){c.send('kingdom-dungeon-result',{ok:false,message:'Defeat the Guardian before choosing its core.'});return;}const r=action==='chest'&&this.dungeonLastStand?this.dungeonLastStand.claim(id,this.dungeonCoreActors(),Date.now()):chooseCore(run.core,id,action,this.dungeonCoreActors(),Date.now());c.send('kingdom-dungeon-result',r);this.publishDungeonCore();if(r.ok&&coreWon(run.core))void this.endKingdomExpedition(c,true);}
  private tickDungeonCore(now:number){const run=this.kingdomRun;if(!run||run.build)return false;
   if(!run.core){if(this.combat.vault.state.rooms.sanctum.status!=='cleared'||now>run.expiresAt)return false;const members=run.shared?run.shared.crew.filter(c=>!c.left).map(c=>({id:c.key,name:c.name})):[{id:run.playerKey,name:[...this.state.players.values()][0]?.name??'Adventurer'}];run.core=newDungeonCore(members,now,run.snapshot.finale);if(readDungeonFinale(run.snapshot.finale).kind==='boss')secureCoreClear(run.core);else if(readDungeonFinale(run.snapshot.finale).kind==='stand')this.dungeonLastStand=new DungeonLastStand(run.core,run.snapshot,this.combat,now,()=>{const enemy=new Goblin();this.state.goblins.push(enemy);return enemy;});for(const session of this.combat.sharedParticipantIds()){const key=this.homeKeys.get(session);if(key)this.coreContributors.add(key);}this.state.vaultEncounter=JSON.stringify(this.combat.vault.state);for(const c of this.clients)c.send('kingdom-dungeon-result',{ok:true,message:readDungeonFinale(run.snapshot.finale).kind==='stand'?'Guardian defeated! Last Stand begins · Stay in the Sanctum, survive every wave and claim the chest.':readDungeonFinale(run.snapshot.finale).kind==='boss'?'Guardian defeated! Securing your clear loot.':'Guardian defeated! Leave safely, or take the core and escape in '+readDungeonFinale(run.snapshot.finale).seconds+' seconds.'});}
   const core=run.core;if(run.snapshot.shard&&now>run.expiresAt&&!coreWon(core)){core.phase='lost';for(const m of core.members)if(m.status==='pending')m.status='lost';}
   if(core.phase==='escaping'&&now<=core.deadline)for(const [session,h]of this.state.players){const key=this.homeKeys.get(session),member=core.members.find(m=>m.id===key);if(member?.status!=='pending'||h.health<=0)continue;for(const zone of coreHazards(core,now)){if(zone.phase!=='impact'||Math.hypot(h.x-zone.x,h.z-zone.z)>zone.radius)continue;const hitKey=session+':'+zone.id,token=core.startedAt+':'+zone.cycle;if(this.coreStrikes.get(hitKey)===token)continue;this.coreStrikes.set(hitKey,token);this.combat.collapseHit(session,h,now,zone);}}
   if(core.phase==='stand')this.dungeonLastStand?.update(this.dungeonCoreActors(),now);else advanceCore(core,this.dungeonCoreActors(),now);
   for(const [session,h]of this.state.players){const member=core.members.find(m=>m.id===this.homeKeys.get(session));if(member?.status==='escaped'&&core.phase==='escaping'){const key=this.homeKeys.get(session);if(key&&!this.coreEscapedHeroes.has(key))this.coreEscapedHeroes.set(key,h);this.controls.delete(session);Object.assign(h,{x:0,z:270,walkVX:0,walkVZ:0,moving:false});}}
   this.publishDungeonCore();const c=this.clients[0];if(c&&!this.dungeonEnding&&['safe','escaped','lost'].includes(core.phase))void this.endKingdomExpedition(c,coreWon(core));return true;
  }
  private dungeonEncounterText='';
  private syncDungeonEncounters(now:number){if(!this.dungeonEncounters)return;this.dungeonEncounters.update(new Map(this.state.players),now);const text=JSON.stringify(this.dungeonEncounters.states)+':'+JSON.stringify(this.dungeonDevices?.state.opened);if(text===this.dungeonEncounterText)return;this.dungeonEncounterText=text;const state=JSON.parse(this.state.kingdomDungeon);state.encounterStates=this.dungeonEncounters.states;state.devices=this.dungeonDevices?.state;this.state.kingdomDungeon=JSON.stringify(state);}
  private dungeonSideText='';
  private syncDungeonSides(){const run=this.kingdomRun;if(!run||run.build)return;run.sideRooms=this.combat.vault.sideMask();this.combat.creditSideActivity(this.combat.vault.sideContributorIds('archive'));const sides={mask:run.sideRooms,wards:this.combat.vault.state.sides?.wards??{}},text=JSON.stringify(sides);if(text===this.dungeonSideText)return;this.dungeonSideText=text;const state=JSON.parse(this.state.kingdomDungeon);state.sideRooms=sides.mask;state.sideWards=sides.wards;this.state.kingdomDungeon=JSON.stringify(state);}
  private async endSharedExpedition(c:Client,cleared:boolean){const run=this.kingdomRun,key=this.homeKeys.get(c.sessionId);if(!run?.shared||!key||run.ended||this.dungeonEnding||Date.now()<this.dungeonRetryAt)return;const member=run.shared.crew.find(v=>v.key===key);if(!member)return;
   if(run.core?.phase==='stand'&&!cleared){abandonCore(run.core,key);member.left=true;setDungeonReturn(key,member.returnPoint);this.publishDungeonCore();if(run.core.phase==='stand'){c.send('kingdom-dungeon-result',{ok:true,message:'You left Last Stand. Your unbanked clear loot is lost; your ally can continue.'});c.send('kingdom-dungeon-travel',{message:'Returning to the gate.'});return;}cleared=coreWon(run.core);}
   if(run.core?.phase==='escaping'){advanceCore(run.core,this.dungeonCoreActors(),Date.now());if(run.core.phase!=='escaping')cleared=coreWon(run.core);}
   if(run.core?.phase==='choice'){secureCoreClear(run.core);cleared=true;this.publishDungeonCore();}
   if(run.core?.phase==='escaping'&&run.core.members.find(m=>m.id===key)?.status==='escaped'&&!cleared){const h=this.state.players.get(c.sessionId);if(h)this.coreEscapedHeroes.set(key,h);c.send('kingdom-dungeon-result',{ok:true,message:'You reached the portal safely. Waiting for your ally to escape.'});return;}
   if(run.core?.phase==='escaping'&&!cleared){abandonCore(run.core,key);member.left=true;setDungeonReturn(key,member.returnPoint);this.publishDungeonCore();if(run.core.phase==='escaping'){c.send('kingdom-dungeon-result',{ok:true,message:'You abandoned the core escape. Your unbanked clear loot is lost; your ally can continue.'});c.send('kingdom-dungeon-travel',{message:'Returning to the gate.'});return;}cleared=coreWon(run.core);}
   if(!run.core&&!cleared&&Date.now()<=run.expiresAt){member.left=true;setDungeonReturn(key,member.returnPoint);if(run.shared.crew.some(v=>!v.left)){for(const other of this.clients)if(other!==c)other.send('kingdom-dungeon-result',{ok:true,message:member.name+' left the expedition. You can continue; their reward is withheld.'});c.send('kingdom-dungeon-result',{ok:true,message:'You left the shared run. Your ally can continue; you receive no clear loot.'});c.send('kingdom-dungeon-travel',{message:'Returning to the gate.'});return;}}
   this.dungeonEnding=true;const heroes=new Map<string,any>(this.coreEscapedHeroes);for(const [session,h]of this.state.players){const k=this.homeKeys.get(session);if(k)heroes.set(k,h);}const contributors=new Set([...this.coreContributors,...this.combat.sharedParticipantIds().flatMap(session=>{const k=this.homeKeys.get(session);return k?[k]:[];})]),owner=worldCharacters.get(run.ownerKey)??heroes.get(run.ownerKey)??{...loadProfile(run.ownerKey)},r=await settleSharedRun(run,owner,heroes,contributors,cleared,Date.now(),worldTransactionLocks,saveProfiles);
   if(r.ok){for(const member of run.shared.crew)setDungeonReturn(member.key,member.returnPoint);for(const client of this.clients){const lost=run.core?.members.find(m=>m.id===this.homeKeys.get(client.sessionId))?.status==='lost',message=lost?'Your finale failed. Your unbanked clear loot was lost.':r.message;client.send('kingdom-dungeon-result',{ok:true,message,party:r.party});client.send('kingdom-dungeon-travel',{message});}}else{this.dungeonEnding=false;this.dungeonRetryAt=Date.now()+1000;for(const client of this.clients)client.send('kingdom-dungeon-result',r);}
  }
  private async endKingdomExpedition(c:Client,cleared:boolean){if(this.kingdomRun?.shared){await this.endSharedExpedition(c,cleared);return;}if(!this.kingdomRun||this.dungeonEnding||Date.now()<this.dungeonRetryAt)return;const h=this.state.players.get(c.sessionId);if(!h)return;if(this.kingdomRun.core?.phase==='escaping'){advanceCore(this.kingdomRun.core,this.dungeonCoreActors(),Date.now());if(this.kingdomRun.core.phase!=='escaping')cleared=coreWon(this.kingdomRun.core);}this.dungeonEnding=true;this.controls.delete(c.sessionId);const r=await finishKingdomRun(this.kingdomRun,h,cleared);c.send('kingdom-dungeon-result',r);if(r.ok)c.send('kingdom-dungeon-travel',{message:r.message});else {this.dungeonRetryAt=Date.now()+1000;this.dungeonEnding=false;}}
  private homeKeys=new Map<string,string>();
  async onJoin(client: Client, options?: { name?: unknown;homeKey?:unknown;guildId?:unknown;guildTicket?:unknown;islandOwner?:unknown;islandAirshipTicket?:unknown;kingdomTicket?:unknown }) {
    const character = new Adventurer();
    const key=typeof options?.homeKey==='string'&&/^[0-9a-f-]{36}$/i.test(options.homeKey)?options.homeKey:client.sessionId;
    if(this.kingdomRun&&((this.kingdomRun.shared?!this.kingdomRun.shared.crew.some(c=>c.key===key&&!c.left):this.kingdomRun.playerKey!==key)||this.kingdomRun.ended))throw Error('This private expedition belongs to another adventurer.');
    const guest=!!this.islandOwner&&this.islandOwner!==key;if(guest){const host=kingdomHosts.get(publicKingdomId(this.islandOwner!));if(!host||host.room!==this||!islandDevelopment(host.hero).visitorAccess.open||!consumeVisit(key,publicKingdomId(this.islandOwner!),options?.kingdomTicket))throw Error('This kingdom is closed or your boarding pass expired.');}
    if(activeProfiles.has(key))throw new Error('This character is already playing in another tab. Disconnect there first.');
    const shuttle=options?.islandAirshipTicket!==undefined;if(shuttle&&(this.guildId||!consumeIslandAirshipTicket(key,this.islandOwner?'island':'world',options?.islandAirshipTicket)))throw Error('This shuttle boarding pass is invalid or expired.');const returning=options?.guildTicket!==undefined;if(this.guildId&&badgeFor(guildData(),guildKey(key))?.id!==this.guildId)throw new Error('This hall belongs to another guild.');if((this.guildId||returning)&&!consumeGuildTravel(key,this.guildId,options?.guildTicket))throw new Error('Re-enter through the Guild Hall to get a fresh travel pass.');
    activeProfiles.add(key);this.homeKeys.set(client.sessionId,key);character.homeItems=loadHome(key);const saved=loadProfile(key);Object.assign(character,characterStart(saved));restoreProfile(character,saved);const kingdomStarted=startKingdom(character);const commerceStarted=startVisitorCommerce(character);const economyStarted=startResidentEconomy(character);const profilesStarted=startResidentProfiles(character);const schedulesStarted=startResidentSchedules(character);const populationStarted=startHouseholdPopulation(character);const residentCatchup=advanceResidents(character)||populationStarted||kingdomStarted||commerceStarted||economyStarted||profilesStarted||schedulesStarted;const foodworksArmed=!guest&&!this.guildId&&!this.kingdomRun&&armLevinFoodworksPreview(key,character);syncStealthPath(character);syncTrackerPaths(character);syncGuild(key,character);if(!localTestingAllowed(process.env)){const b=readLuminousPowers(character.powers);delete b.testingAbilities;character.powers=JSON.stringify(b);}
    if(this.islandOwner&&!guest){const savedTrees=islandDevelopment(character).trees;for(const t of this.state.timberTrees){const old=savedTrees.find(s=>s.id===t.id);if(old)Object.assign(t,old);}}
    if (typeof options?.name === 'string') character.name = options.name.replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 20) || character.name;
    if(this.kingdomRun)Object.assign(character,kingdomDungeonSpawn,{dungeonRooms:this.kingdomRun.snapshot.rooms?JSON.stringify(this.kingdomRun.snapshot.rooms):'',vaultOpen:this.kingdomRun.build||!!this.kingdomRun.guildRoom,vaultEntranceOpen:this.kingdomRun.build||!!this.kingdomRun.guildRoom,rideMode:'off',walkVX:0,walkVZ:0,castAt:0,woodcutTree:'',swordDrawn:false});else if(this.guildId)Object.assign(character,guildRoomSpawn,{rideMode:'off',walkVX:0,walkVZ:0,castAt:0,woodcutTree:'',swordDrawn:false});else if(returning)Object.assign(character,guildHall,{rideMode:'off',walkVX:0,walkVZ:0});else Object.assign(character,this.islandOwner?personalSpawn:world.spawn,{rideMode:'off',walkVX:0,walkVZ:0});
    if(shuttle){const arrival=islandShuttleArrival(character,this.islandOwner?'island':'world');if(!arrival)throw Error('Your airship dock is not available.');Object.assign(character,arrival,{heading:180,walkVX:0,walkVZ:0});}
    this.state.players.set(client.sessionId, character);if(this.islandOwner&&!guest){kingdomHosts.set(publicKingdomId(key),{key,room:this,hero:character});this.syncKingdomHost();}if(guest){const host=kingdomHosts.get(publicKingdomId(this.islandOwner!))!;const arrival=islandShuttleArrival(host.hero,'island');if(arrival)Object.assign(character,arrival,{heading:180});}this.state.dragonRaces.set(client.sessionId,character.dragonRace);this.refreshLeague();
    if(this.sharedWorld)await this.sharedWorld.join(key,character,client.sessionId,returning);
    if(!localTestingAllowed(process.env))clearTestingOverrides(character);else applyTestingOverrides(character,true);
    if(this.kingdomRun?.guildRoom)Object.assign(character,{x:5,z:270,heading:180});
    worldCharacters.set(key,character);if(this.kingdomRun?.build){const state=JSON.parse(this.state.kingdomDungeon),g=islandDevelopment(character).dungeon;state.rooms=g.rooms;character.dungeonRooms=g.rooms?JSON.stringify(g.rooms):'';state.layout=g.layout;state.encounters=g.encounters;state.finale=readDungeonFinale(g.finale);state.revision=g.revision;this.state.kingdomDungeon=JSON.stringify(state);}
    registerGuildChat(client.sessionId,{key,name:()=>character.name,hall:()=>this.guildId,send:(channel,payload)=>client.send(channel,payload)});
    const grantedParachute=process.env.NODE_ENV!=='production'&&grantParachute(character);
    if(!hasCharacterProfile(saved)||grantedParachute||residentCatchup||foodworksArmed)void this.persist(client.sessionId,character);
  }
  private nextKingdomView=0;
  private syncKingdomHost(){if(!this.islandOwner)return;const host=kingdomHosts.get(publicKingdomId(this.islandOwner));if(!host||host.room!==this)return;const d=islandDevelopment(host.hero),text=JSON.stringify({id:publicKingdomId(this.islandOwner),name:d.visitorAccess.name,owner:host.hero.name,wood:host.hero.wood,combatLoot:JSON.stringify({version:1,island:d})});if(this.state.kingdomHost!==text)this.state.kingdomHost=text;}
  private savedSignatures=new Map<string,string>();
  private flightDistances=new Map<string,number>();
  private refreshLeague(){const records=new Map(raceProfiles().map(([key,p])=>[key,{...p,session:undefined as string|undefined}]));for(const [id,h] of this.state.players){const key=this.homeKeys.get(id);if(key)records.set(key,{...snapshotProfile(h),session:id});}const rows=dragonLeague([...records].map(([key,p])=>[createHash('sha256').update(key).digest('hex').slice(0,16),p]));const text=JSON.stringify(rows);if(this.state.raceLeague!==text)this.state.raceLeague=text;}
  private refreshBounties(){
    const records=new Map(wantedProfiles());for(const [id,hero] of this.state.players){const key=this.homeKeys.get(id);if(key){if(hero.wantedFine>0)records.set(key,snapshotProfile(hero));else records.delete(key);}}
    const rows:PublicBounty[]=[...records].map(([key,p])=>({id:createHash('sha256').update(key).digest('hex').slice(0,12),name:typeof p.name==='string'?p.name:'Adventurer',fine:Number(p.wantedFine)||0,reward:Number(p.bountyGold)||0,place:typeof p.wantedPlace==='string'?p.wantedPlace:'The First Isle',online:activeProfiles.has(key),here:[...this.homeKeys.values()].includes(key)})).sort((a,b)=>b.reward-a.reward||b.fine-a.fine||a.name.localeCompare(b.name)).slice(0,30);
    const text=JSON.stringify(rows);if(text!==this.state.bountyBoard)this.state.bountyBoard=text;
  }
  private async persistTheft(thiefId:string,victimId:string){
    const entries:[string,Adventurer][]=[],signatures=new Map<string,string>();
    for(const id of [thiefId,victimId]){const hero=this.state.players.get(id),key=this.homeKeys.get(id);if(hero&&key){entries.push([key,hero]);signatures.set(id,JSON.stringify(snapshotProfile(hero)));}}
    try{await saveProfiles(entries);for(const [id,signature] of signatures){const hero=this.state.players.get(id);if(hero&&JSON.stringify(snapshotProfile(hero))===signature)this.savedSignatures.set(id,signature);}}
    catch{for(const id of [thiefId,victimId])this.clients.find(c=>c.sessionId===id)?.send('theft-result','The steal completed, but saving failed. Keep this session open while the game retries.');}
  }
  private async persist(id:string,hero:Adventurer){const key=this.homeKeys.get(id);if(!key)return false;const signature=JSON.stringify(snapshotProfile(hero));if(this.savedSignatures.get(id)===signature)return true;try{await saveProfile(key,hero);this.savedSignatures.set(id,signature);return true;}catch{this.clients.find(c=>c.sessionId===id)?.send('power-result','Progress could not be saved. Please keep this session open and retry.');return false;}}
  async onLeave(client: Client) {
    const leavingKey=this.homeKeys.get(client.sessionId);while(leavingKey&&kingdomLocks.has(leavingKey))await new Promise(r=>setTimeout(r,20));
    if(leavingKey&&leavingKey===this.islandOwner){kingdomHosts.delete(publicKingdomId(leavingKey));for(const c of this.clients)if(c.sessionId!==client.sessionId)c.send('kingdom-travel',{reason:'The host has left. Returning to your island.'});}
    unregisterGuildChat(client.sessionId);
    const cargoKey=this.homeKeys.get(client.sessionId);if(cargoKey)dropGuildCargo(cargoKey,this.state.players.get(client.sessionId));this.shipmentTexts.delete(client.sessionId);this.shipmentTexts.delete('wreck:'+client.sessionId);this.guildViewTexts.delete(client.sessionId);
    const hero=this.state.players.get(client.sessionId);if(hero&&this.kingdomRun&&!this.kingdomRun.ended){if(this.kingdomRun.shared)await this.endSharedExpedition(client,false);else await finishKingdomRun(this.kingdomRun,hero,false);}if(hero){if(this.islandOwner&&this.homeKeys.get(client.sessionId)===this.islandOwner)storeIslandTrees(hero,Array.from(this.state.timberTrees));this.woodcutting.stop(client.sessionId,hero);const bite=this.bites.get(client.sessionId);if(bite!==undefined&&Date.now()>=bite)missStillwaterCatch(hero);const smith=smithState(hero);if(smith.work){delete smith.work;setSmith(hero,smith);}stopBedRest(hero);await this.persist(client.sessionId,hero);}
    const profileKey=this.homeKeys.get(client.sessionId);if(profileKey)activeProfiles.delete(profileKey);this.savedSignatures.delete(client.sessionId);this.flightDistances.delete(client.sessionId);
    this.homeKeys.delete(client.sessionId);this.woodcutting.remove(client.sessionId);
    this.controls.delete(client.sessionId);
    this.bites.delete(client.sessionId);this.fishingReady.delete(client.sessionId);
    this.cooking.remove(client.sessionId);this.quietRoute.remove(client.sessionId);this.infiltration.remove(client.sessionId);this.combat.remove(client.sessionId);this.trials.remove(client.sessionId);this.firstFlight.remove(client.sessionId);this.bondFlights.remove(client.sessionId);this.cargoFlights.remove(client.sessionId);this.stormFlights.remove(client.sessionId);
    if(profileKey&&hero&&!this.sharedWorld)handoffKingdomCharacter(profileKey,hero);if(profileKey&&worldCharacters.get(profileKey)===hero)worldCharacters.delete(profileKey);if(this.sharedWorld&&hero)await this.sharedWorld.leave(client.sessionId,hero);this.state.players.delete(client.sessionId);this.state.dragonRaces.delete(client.sessionId);this.refreshLeague();
  }
  private fish(client: Client) {
    const player = this.state.players.get(client.sessionId);
    if (!player || player.health<=0 || transforming(player) || wolfForm(player) || player.rideMode!=='off' || player.moving || this.combat.isDodging(player,Date.now()) || !canFish(player.x, player.z)) return;
    const now = Date.now(), bite = this.bites.get(client.sessionId);
    if(now<(this.fishingReady.get(client.sessionId)??0))return;
    if (bite === undefined) {
      player.castAt = now;player.swordDrawn=false;player.heading=fishingHeading(player.x,player.z);
      const nextBite = now + 1800 + Math.round(Math.random() * 1300);
      this.bites.set(client.sessionId, nextBite);player.fishBiteAt=nextBite;
      client.send('fishing', { phase: 'waiting', delay: nextBite - now });
      return;
    }
    if(now<bite){client.send('fishing',{phase:'early',delay:bite-now});return;}
    if (now >= bite && now <= bite + biteWindow(player,now)) {
      const catchResult=awardFishingCatch(player);
      this.fishingReady.set(client.sessionId,now+fishingCatchMs);
      client.send('fishing', { phase:catchResult?'caught':'full' });
    } else {
      missStillwaterCatch(player,now);
      client.send('fishing', { phase: now < bite ? 'early' : 'missed' });
    }
    player.castAt = 0;player.fishBiteAt=0;
    this.bites.delete(client.sessionId);void this.persist(client.sessionId,player);
  }
  private nextTestingRefill=0;private nextResidentWork=0;
  private nextFamiliarScouting=0;
  private simulate(dt: number) {
    const now = Date.now();
    const refill=now>=this.nextTestingRefill;if(refill){this.nextTestingRefill=now+1000;for(const h of this.state.players.values())applyTestingOverrides(h,localTestingAllowed(process.env));}
    this.sharedWorld?.tick(now);
    if(now>=this.nextFamiliarScouting){this.nextFamiliarScouting=now+1000;for(const [id,h]of this.state.players){const key=this.homeKeys.get(id);if(key&&h.combatLoot.includes('"active":"fox"'))void savedFamiliarScouting(key,h,!!this.sharedWorld,worldTransactionLocks,saveProfiles,now);}}
    if(!this.sharedWorld&&now>=this.nextResidentWork){this.nextResidentWork=now+1000;for(const [id,h]of this.state.players){if(this.islandBuildPending.has(id)||kingdomLocks.has(this.homeKeys.get(id)??''))continue;if(this.islandOwner&&this.homeKeys.get(id)===this.islandOwner)storeIslandTrees(h,Array.from(this.state.timberTrees));if(advanceResidents(h,now)){if(this.islandOwner&&this.homeKeys.get(id)===this.islandOwner)for(const t of this.state.timberTrees){const saved=islandDevelopment(h).trees.find(v=>v.id===t.id);if(saved)Object.assign(t,saved);}void this.persist(id,h);}}}
    if(now>=this.nextShipmentSync){this.nextShipmentSync=now+750;for(const client of this.clients){const h=this.state.players.get(client.sessionId),key=this.homeKeys.get(client.sessionId);if(!h||!key||kingdomLocks.has(key)||this.sharedWorld?.locked(key))continue;syncGuild(key,h);const guildView=guildState(key),guildText=guildRevision()+':'+JSON.stringify(guildView);if(this.guildViewTexts.get(client.sessionId)!==guildText){this.guildViewTexts.set(client.sessionId,guildText);client.send('guild-state',guildView);}const interrupted=interruptGuildCargo(key,h,now);if(interrupted)client.send('guild-expedition-result',{...interrupted,view:guildShipmentView(key)});const wreck=guildSkywreckView(key),wreckText=JSON.stringify(wreck??null),wreckKey='wreck:'+client.sessionId;if(this.shipmentTexts.get(wreckKey)!==wreckText){this.shipmentTexts.set(wreckKey,wreckText);client.send('guild-skywreck-state',wreck??null);}const view=guildShipmentView(key),text=JSON.stringify(view??null);if(this.shipmentTexts.get(client.sessionId)!==text){this.shipmentTexts.set(client.sessionId,text);client.send('guild-expedition-state',view??null);}}}
    if(this.islandOwner){if(kingdomLocks.has(this.islandOwner))return;if(now>=this.nextKingdomView){this.nextKingdomView=now+250;this.syncKingdomHost();}const host=kingdomHosts.get(publicKingdomId(this.islandOwner))?.hero;this.state.players.forEach((h,id)=>{if(kingdomLocks.has(this.homeKeys.get(id)??''))return;const guest=this.homeKeys.get(id)!==this.islandOwner;if(!personalIslandRegion(h.x,h.z)&&!inHome(h.x,h.z)||h.rideMode==='off'&&(!walkable(h.x,h.z)||islandHallBlocks(host??h,h.x,h.z))){Object.assign(h,personalSpawn,dragonDefaults);h.walkVX=h.walkVZ=0;}const c=this.controls.get(id),input=c&&c.until>now?c.input:{x:0,z:0,sprint:false};const old={x:h.x,z:h.z};if(advanceBedRest(h,input,now,dt))return;if(h.rideMode==='ground'||h.rideMode==='air')advanceDragon(h,input,dt,now);else{const q=smoothWalk(h,input,dt,!guest,now,host);h.x=q.x;h.z=q.z;steerWalking(h,input,dt);}h.moving=old.x!==h.x||old.z!==h.z;h.sprint=input.sprint&&h.moving;});const before=JSON.stringify(this.state.timberTrees);this.woodcutting.update(new Map([...this.state.players].filter(([id])=>this.homeKeys.get(id)===this.islandOwner)),now);if(before!==JSON.stringify(this.state.timberTrees))for(const [id,h]of this.state.players){if(this.homeKeys.get(id)!==this.islandOwner)continue;storeIslandTrees(h,Array.from(this.state.timberTrees));void this.persist(id,h);}return;}
    if(!this.sharedWorld)this.state.players.forEach(h=>{if(personalIslandRegion(h.x,h.z)||inHome(h.x,h.z))Object.assign(h,world.spawn,dragonDefaults);});
    if(this.guildId){if(now>=this.nextGuildSync){this.nextGuildSync=now+250;const g=guildData().guilds.find(g=>g.id===this.guildId);const text=JSON.stringify({id:this.guildId,name:g?.name??'Guild Hall',hall:readGuildDevelopment(g?.hall),wing:wingView(g),discovery:discoveryView(g)});if(text!==this.state.guildInterior)this.state.guildInterior=text;}this.state.players.forEach((h,id)=>{if(!inGuildRoom(h.x,h.z)||!guildRoomWalkable(h.x,h.z)){Object.assign(h,guildRoomSpawn);h.walkVX=h.walkVZ=0;}h.rideMode='off';const c=this.controls.get(id),input=c&&c.until>now?c.input:{x:0,z:0,sprint:false};const q=smoothWalk(h,input,dt,false,now);h.moving=q.x!==h.x||q.z!==h.z;h.x=q.x;h.z=q.z;h.sprint=input.sprint&&h.moving;steerWalking(h,input,dt);});return;}
    this.state.players.forEach((player, id) => {
      if(kingdomLocks.has(this.homeKeys.get(id)??''))return;
      if(this.dungeonDevices){const previous=this.dungeonDevicePositions.get(id)??kingdomDungeonSpawn;if(this.dungeonDevices.blocks(previous,player))Object.assign(player,previous,{walkVX:0,walkVZ:0});}
      const control = this.controls.get(id);
      const input = control && control.until > now ? control.input : { x: 0, z: 0, sprint: false, facing:control?.input.facing };
      if(this.sharedWorld&&advanceBedRest(player,input,now,dt))return;
      const beforeSharedMove={x:player.x,z:player.z,flightY:player.flightY};if(this.sharedWorld?.move(id,player,input,dt,now))return;
      if(input.sprint||player.rideMode!=='off'||player.swordDrawn||player.castAt||player.woodcutTree||now-player.dodgeAt<450)player.sneaking=false;
      if(advanceParachute(player,input,dt)){this.sharedWorld?.enforce(id,player,beforeSharedMove);return;}
      if(advanceAirship(player,now))return;
      if(advanceBedRest(player,input,now,dt))return;
      if(this.trials.holds(id,now)){player.moving=false;return;}
      if(player.rideMode!=='off'){
        const {x,z}=player;
        const wasAir=player.rideMode==='air';advanceDragon(player,input,dt,now);
        if(wasAir&&player.rideMode==='air'){const travelled=Math.hypot(player.x-x,player.z-z);const metres=(this.flightDistances.get(id)??0)+travelled;if(metres>=10){recordPower(player,'skyborn',Math.floor(metres));this.flightDistances.set(id,metres%1);}else this.flightDistances.set(id,metres);}
        player.moving=x!==player.x||z!==player.z;player.sprint=false;
        return;
      }
      const next = this.combat.moveDodge(id,player,now,dt) ?? smoothWalk(player,input,dt,true,now);
      if(this.dungeonDevices?.blocks(player,next)){next.x=player.x;next.z=player.z;player.walkVX=player.walkVZ=0;}
      player.moving = next.x !== player.x || next.z !== player.z;
      player.sprint = !bracing(player,now)&&input.sprint && player.moving;
      if(!transforming(player,now)&&!bracing(player,now)&&!player.castAt&&!player.woodcutTree&&now-player.swingAt>swingTiming(player).lock&&!this.combat.isDodging(player,now))steerWalking(player,input,dt);
      player.x = next.x; player.z = next.z;if(this.dungeonDevices)this.dungeonDevicePositions.set(id,{x:player.x,z:player.z});discoverPowers(player);
      const bite = this.bites.get(id);
      if (bite !== undefined && (player.moving || now > bite + biteWindow(player,now))) {
        if(now>=bite&&missStillwaterCatch(player,now))void this.persist(id,player);
        player.castAt = 0;player.fishBiteAt=0;
        this.bites.delete(id);
        this.clients.find(client => client.sessionId === id)?.send('fishing', { phase: player.moving ? 'cancelled' : 'missed' });
      }
    });
    for(const id of this.stormFlights.update(new Map(this.state.players),now)){const h=this.state.players.get(id);if(h)void this.persist(id,h);}
    for(const id of this.cargoFlights.update(new Map(this.state.players),now)){const h=this.state.players.get(id);if(h)void this.persist(id,h);}
    for(const id of this.bondFlights.update(new Map(this.state.players),now)){const h=this.state.players.get(id);if(h)void this.persist(id,h);}
    if(now>=this.nextLeague){this.nextLeague=now+5000;this.refreshLeague();}
    for(const id of this.firstFlight.update(new Map(this.state.players),now)){const h=this.state.players.get(id);if(h)void this.persist(id,h);}
    for(const id of this.trials.update(new Map(this.state.players),now)){const h=this.state.players.get(id);if(h){void this.persist(id,h);this.nextLeague=0;}}
    this.state.players.forEach((h,id)=>{if(finishAdventure(h))void this.persist(id,h);if(this.state.dragonRaces.get(id)!==h.dragonRace)this.state.dragonRaces.set(id,h.dragonRace);});
    for(const result of this.cooking.update(new Map(this.state.players),now)){this.clients.find(c=>c.sessionId===result.id)?.send('cooking-result',result);const hero=this.state.players.get(result.id);if(hero)void this.persist(result.id,hero);}
    const woodBefore=new Map(Array.from(this.state.players,([id,h])=>[id,[h.wood,h.combatLoot,h.powers].join("|")]));
    this.woodcutting.update(new Map(this.state.players.entries()),now);
    this.state.players.forEach((h,id)=>{if(woodBefore.get(id)!==[h.wood,h.combatLoot,h.powers].join("|"))void this.persist(id,h);});
    if(this.kingdomRun?.guildRoom){this.tickGuildRoom(now,dt);return;}if(this.kingdomRun?.build){for(const h of this.state.players.values()){h.vaultOpen=h.vaultEntranceOpen=true;}const h=[...this.state.players.values()][0],c=this.clients[0];if(h&&c&&(!insideKingdomDungeon(h.x,h.z)||now>this.kingdomRun.expiresAt))void this.endKingdomExpedition(c,false);return;}if(this.dungeonEnding)return;if(this.kingdomRun?.core){if(this.kingdomRun.core.phase==='stand'){this.tickDungeonCore(now);if(this.kingdomRun.core.phase==='stand'){this.combat.update(new Map(this.state.players),now,dt,new Map(this.state.players));this.tickDungeonCore(now);}}else this.tickDungeonCore(now);return;}this.syncDungeonEncounters(now);this.dungeonDevices?.update(new Map(this.state.players),now,(id,amount,from)=>{const h=this.state.players.get(id);if(h)this.combat.environmentalHit(id,h,amount,now,from);});this.combat.update(new Map(this.state.players),now,dt,new Map(this.state.players));this.syncDungeonEncounters(now);this.syncDungeonSides();if(this.tickDungeonCore(now))return;if(this.kingdomRun){const h=[...this.state.players.values()][0],c=this.clients[0];if(h&&c&&(!insideKingdomDungeon(h.x,h.z)||now>this.kingdomRun.expiresAt))void this.endKingdomExpedition(c,this.combat.vault.state.rooms.sanctum.status==='cleared'&&insideKingdomDungeon(h.x,h.z));}
    for(const event of this.combat.takeSkywreckVictories()){const keys=event.ids.map(id=>this.homeKeys.get(id)).filter((k):k is string=>!!k);void recordSkywreckBattle(keys,event.foe,event.at).then(changed=>{if(changed)this.nextShipmentSync=0;}).catch(()=>{for(const id of event.ids)this.clients.find(c=>c.sessionId===id)?.send('guild-skywreck-result',{ok:false,message:'Defender credit could not be saved. Defeat it again after saving recovers.'});});}
    for(const event of this.combat.takeShipmentVictories()){const keys=event.ids.map(id=>this.homeKeys.get(id)).filter((k):k is string=>!!k);void recordGuildShipmentBattle(keys,event.at).then(changed=>{if(changed)this.nextShipmentSync=0;}).catch(()=>{for(const id of event.ids)this.clients.find(c=>c.sessionId===id)?.send('guild-expedition-result',{ok:false,message:'Patrol credit could not be saved. Please defeat the guard again after saving recovers.'});});}
    for(const id of this.combat.takeTrailChanges()){const h=this.state.players.get(id);if(h){void this.persist(id,h);this.clients.find(c=>c.sessionId===id)?.send('starfall-life-result',{ok:true,message:'Supply patrol defeated · Recover your share from the cart beside the camp road.'});}}
    const rescue=JSON.stringify(this.combat.rescue.state);if(this.state.skyRescue!==rescue)this.state.skyRescue=rescue;for(const id of this.combat.rescue.takeChanges()){const h=this.state.players.get(id);if(h)void this.persist(id,h);}for(const result of this.combat.rescue.takeNotices())this.clients.find(c=>c.sessionId===result.id)?.send('sky-rescue-result',result);
    this.state.players.forEach((h,id)=>{const r=advanceStarfallAid(h,now,this.combat.campEncounter);if(r){this.clients.find(c=>c.sessionId===id)?.send('starfall-life-result',r);void this.persist(id,h);}});
    this.state.players.forEach((h,id)=>{const result=advanceUpgradeGoal(h,now);if(result){this.clients.find(c=>c.sessionId===id)?.send('upgrade-goal-result',result);void this.persist(id,h);}});
    this.state.players.forEach((h,id)=>{const result=advanceCloudrestRecovery(h,now);if(result){this.clients.find(c=>c.sessionId===id)?.send('cloudrest-result',result);void this.persist(id,h);}});
    for(const id of this.combat.weaverTrial.takeFinished()){const h=this.state.players.get(id);if(h)void this.persist(id,h);}
    const clearedTrial=this.combat.pathTrial.state;if(clearedTrial.phase==='cleared'&&clearedTrial.finishedAt!==this.savedTrialClear){this.savedTrialClear=clearedTrial.finishedAt;for(const r of clearedTrial.results){const h=this.state.players.get(r.id);if(h)void this.persist(r.id,h);}}
    for(const result of this.smith.update(new Map(this.state.players),now)){this.clients.find(c=>c.sessionId===result.id)?.send('smith-result',result);const h=this.state.players.get(result.id);if(h)void this.persist(result.id,h);}
    for(const event of this.quietRoute.update(new Map(this.state.players),Array.from(this.state.goblins),now)){this.clients.find(c=>c.sessionId===event.id)?.send('route-result',event.message);const hero=this.state.players.get(event.id);if(hero)void this.persist(event.id,hero);}
    for(const event of this.infiltration.update(new Map(this.state.players),Array.from(this.state.goblins),now)){this.clients.find(c=>c.sessionId===event.id)?.send('infiltration-result',event.message);const hero=this.state.players.get(event.id);if(hero)void this.persist(event.id,hero);}
    for(const event of this.law.update(new Map(this.state.players),now,dt)){this.clients.find(c=>c.sessionId===event.id)?.send('law-result',event.message);const hero=this.state.players.get(event.id);if(hero)void this.persist(event.id,hero);this.nextBoard=0;}
    const guard=JSON.stringify(this.law.state);if(guard!==this.state.guard)this.state.guard=guard;
    if(now>=this.nextBoard){this.nextBoard=now+1000;this.refreshBounties();}
    const vault=JSON.stringify(this.combat.vault.state);if(this.state.vaultEncounter!==vault)this.state.vaultEncounter=vault;
    const trial=this.combat.pathTrial.text(now);if(this.state.pathTrial!==trial)this.state.pathTrial=trial;
    const camp=JSON.stringify(this.combat.campEncounter);if(this.state.campEncounter!==camp)this.state.campEncounter=camp;
  }
}

await applyLevinTownPreview();
const server = new Server({ transport: new WebSocketTransport(), greet: false, express:app=>{app.get('/health',(_req:unknown,res:{json(value:unknown):void})=>res.json({ok:true,service:'skyreach-server',build:process.env.SKYREACH_BUILD??'building-upgrades-20261217'}));} });
server.define('kingdom-dungeon',SkyreachRoom).filterBy(['dungeonRun']);server.define(kingdomWorldRoom,SkyreachRoom);server.define('guild-hall',SkyreachRoom).filterBy(['guildId']);
await server.listen(Number(process.env.PORT ?? 2567), process.env.HOST ?? (process.env.NODE_ENV==='production'?'0.0.0.0':'127.0.0.1'));

if(process.send)process.send('ready');
