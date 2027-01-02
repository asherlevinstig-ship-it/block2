import {playerFamiliarHelp} from './familiar-help';
import {absorbDragonLandingWard} from './dragon-journey';
import {dragonEggGuardTrail} from './dragon-nursery-model';
import {actorDungeonRooms} from './dungeon-room-plan';
import {dungeonWeaponBonus} from './dungeon-loot-model';
import {ironreachFoeAt,ironreachFoes,ironreachRegion} from './ironreach-layout';
import {ironreachGuardTrail} from './ironreach-layout';
import {strongholdFoeTrail} from './raider-stronghold-model';
import {frontierFoes,frontierFoeAt,frontierRegion,frontierGuardTrail} from './frontier-model';
import {testingFlags} from './testing-state';
import {skywreckFoes,wreckFoeAt} from './skywreck-layout';
import {noteSupplyPatrolVictory} from './starfall-life';
import {SkyRescue} from './sky-rescue';
import {rescueRaiderHomes,isRescueRaider} from './sky-rescue-layout';
import {WeaverTrial} from './weaver-trial';import {isWeaverEnemy,weaverTrialHomes} from './weaver-trial-layout';
import {PrismaticLures} from './prismatic-combat';
import {advanceLightweaver} from './lightweaver';
import {weaverState,bladeHeld,bladeDamage,luminousCastBlock,absorbFloatingWard} from './lightweaver-progression';
import {dragonDefaults} from './dragon-state';
import {groundCombatTarget} from './combat-presence';
import {noteRidgeEvade} from './twinfang-loot';
import {trialMove} from './path-trial-tactics';
import {noteBondHurt,noteWolfBite,noteWolfEvade,absorbGuardian,consumeMoonfang,clearBondEffects} from './bond-evolution';
import {PathTrialEncounter} from './path-trial';
import {inPathTrial,isPathTrialEnemy,pathTrialHomes,trialBeastHealth,trialHunterHealth} from './path-trial-layout';
import {advanceKindred} from './kindred-bond';
import {advanceWolfAwakening} from './wolf-awakening';
import {transforming} from './transformation-model';
import {bondSide,familiarPerk,wolfForm,familiarBook,bondingLevel,addBondXP,recordWolfLungeDodge} from './familiar-model';
import {observeExpedition,noteExpeditionKill,finishExpedition} from './expedition-log';
import {guardianRestReady} from './sanctum-preparation';
import {smithTraining} from './smith-layout';
import {inSanctum,readGuardianTell,guardianHealthAfterDamage,guardianMaxHealth,guardianArmour,guardianOpeningBonus} from './sanctum-guardian';
import {chamberEnemies,chamberForEnemy} from './vault-chambers';
import {vaultGatekeeper,entranceCache,inEntranceArena,gatekeeperRadius} from './vault-entrance';
import {cryptArmour,cryptOpeningBonus,cryptRadius} from './crypt-duel';
import {VaultEncounter,vaultSentinels,isVaultEnemy,isDungeonEnemy,inVaultArena,vaultWindup,vaultRecovery} from './vault-encounter';
import {inDungeon} from './dungeon-layout';
import {battleInsightTargets} from './battle-insight';import {creatureAttack} from './enemy-pattern';
import {refreshPerceptionFocus} from './perception';import {trainPerception} from './perception-model';
import {allegiance} from './allegiance';
import {inHuntingRefuge,fieldRestReady} from './field-camp';
import {armourDamage} from './armour';
import {noteSmithVictory,recordSmithPractice} from './smith-adventure';
import {absorbAegis,bracing,clearWarden,wardenCone} from './dread-warden';
import {clearFootpath} from './camp-footwork';
import {behindTarget} from './nightstalker';
import {absorbBloodPrice} from './bloodbound';
import {ShadowCompanions} from './shadows';
import {DecayMarks} from './affliction';
import {CampFootwork,turnToward} from './camp-footwork';
import {EnemyPoise} from './enemy-reaction';
import {noteCombatLesson,syncCombatLesson} from './combat-lesson';
import {addPersonalDrop,type LootCredit} from './loot-drops';
import {enemyName} from './targeting';
import {validEnemyTarget} from './targeting';
import {type SwordOutcome} from './sword-feedback';
import {arrowBlock,duelistWindup,duelistSpeed,duelistRecovery,duelistWidth,duelistMaxTravel} from './camp-combat';
import {segmentDistance} from './camp-layout';
import {bladeTiming,preciseMultiplier,radiantStats,swingTiming,type BladeStage} from './blade-mastery';
import {readBedRest} from './bed-rest';
import {WolfBrain,wolfWindup,wolfRecovery} from './wolf';
import {wolfWood,wolfHealth} from './hunting-layout';
import {DeerBrain} from './deer';
import {WildlifeTracks} from './wildlife-tracks';
import {deerMeadow,deerHealth,isWildlife} from './hunting-layout';
import {BoarBrain,boarExposed,boarRecoveryMs} from './boar';
import {boarGlade,boarHealth,boarHomes} from './hunting-layout';
import {readFishBook} from './fish-collection';
import {readKitchen} from './kitchen-book';
import {creatureSees,quietApproach} from './mob-awareness';
import {collectBounty} from './town-law';
import {type CombatEvent} from './combat-events';
import {campRoles,crownwoodCamp,campBell,reinforcementHomes,inRetreatLane} from './camp-layout';
import {newCampEncounter,claimCampChest,campComplete} from './camp-encounter';
import {readCombatLoot} from './combat-loot';
import {awardGuardLoot,equippedWeapon} from './combat-loot';
import {recordPlayerKill,syncTrackerPaths,recordPower,consumePower,powerDodgeDuration,recordCombatPowerFeedback,readPowers,powerActive} from './powers';
import { cleanInput, walkable, standingHeight, world, type Input } from './world';
import { creditPatrol, type SupplyRunner } from './supply-run';
import { guardianHealth, guardianHome, swordChance } from './expedition';

export const camp = crownwoodCamp;
export const pvpRadius = 31, pvpGraceMs = 5000;
export const insidePvp = (point: {x:number;z:number}) => Math.hypot(point.x-camp.x,point.z-camp.z)<pvpRadius&&!inHuntingRefuge(point);
export const goblinHomes: {x:number;z:number}[] = campRoles.map(role=>({...role.home}));
export const maxHealth = 100, goblinHealth = 75, guardHealth=120, swordReach = 3.4;
const dodgeDuration = 310, respawnDelay = 14000;
export type CombatHero = SupplyRunner & {
  dungeonRooms?:string;woodcutTree?:string;vaultOpen?:boolean;vaultEntranceOpen?:boolean;fish?:number;fishCollection?:string;
  wood?:number;sneaking?:boolean;sprint?:boolean;swordDrawn?:boolean;rideMode?:string;wantedFine?:number;bountyGold?:number;wantedSince?:number;caughtAt?:number;wantedPlace?:string;stealReadyAt?:number;combatEvent?:string;combatLoot?:string;powers?:string;heading: number; health: number; castAt: number;
  swingAt: number; dodgeAt: number; hitAt: number; pvpShieldUntil: number; pvpAt: number;
  relics:number;windglassSword:boolean;
};
export type Goblin = {
  encounterTag?:string;
  trail?:string;hitEvent?:string;attackEvent?:string;x: number; z: number; powers?:string;heading: number; health: number; phase: string;
  strike: string; aimX: number; aimZ: number; changedAt: number;
  kind: 'sky-raider'|'sky-slinger'|'weaver-scout'|'weaver-guard'|'trial-beast'|'trial-hunter'|'goblin'|'guardian'|'patrol'|'lookout'|'boar'|'deer'|'wolf'|'vault-warden'|'vault-channeler'|'vault-wisp'|'vault-revenant'|'vault-archon'|'training'|'vault-gatekeeper';
};
type Point = { x: number; z: number;dungeonRooms?:string;vaultOpen?:boolean;vaultEntranceOpen?:boolean };
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
const heading = (a: Point, b: Point) => Math.atan2(b.x - a.x, b.z - a.z) * 180 / Math.PI;
export const dodgeInput = (hero: CombatHero, input: Input) => {
  if (input.x || input.z) return input;
  const angle = hero.heading * Math.PI / 180;
  return cleanInput({ x: Math.sin(angle), z: Math.cos(angle) });
};
export function slide(point: Point, input: Input, speed: number, dt: number) {
  const x = point.x + input.x * speed * dt, z = point.z + input.z * speed * dt;
  const nx = walkable(x, point.z,point.vaultOpen??true,point.vaultEntranceOpen??true,actorDungeonRooms(point)) ? x : point.x;
  return { x: nx, z: walkable(nx, z,point.vaultOpen??true,point.vaultEntranceOpen??true,actorDungeonRooms(point)) ? z : point.z };
}
export const newGoblin = (home: Point,kind:Goblin['kind']='goblin'): Goblin => ({
  ...home,encounterTag:frontierGuardTrail(home),trail:ironreachFoeAt(home)?ironreachGuardTrail(ironreachFoes.findIndex(f=>f===ironreachFoeAt(home))):dragonEggGuardTrail(home)||strongholdFoeTrail(home),hitEvent:'',attackEvent:'', heading: 0, health: ironreachFoeAt(home)?.health??frontierFoeAt(home)?.health??(wreckFoeAt(home)?.id==='guard'?240:kind==='trial-beast'?trialBeastHealth:kind==='trial-hunter'?trialHunterHealth:kind==='vault-gatekeeper'?vaultGatekeeper.health:kind==='vault-archon'?guardianMaxHealth:kind==='vault-wisp'?65:kind==='vault-revenant'?190:kind==='vault-warden'?140:kind==='vault-channeler'?95:kind==='wolf'?wolfHealth:kind==='deer'?deerHealth:kind==='boar'?boarHealth:kind==='guardian'?guardianHealth:kind==='patrol'?guardHealth:goblinHealth), phase: 'idle', strike: '',kind,
  aimX: home.x, aimZ: home.z, changedAt: 0
});
export const createEnemies = () => [
  newGoblin(goblinHomes[0], 'patrol'),
  newGoblin(goblinHomes[1]),
  newGoblin(goblinHomes[2], 'lookout'),
  newGoblin(guardianHome, 'guardian'),
  ...reinforcementHomes.map(home=>({...newGoblin(home),phase:'reserve',health:0})),
  newGoblin(boarGlade,'boar'),
  newGoblin(deerMeadow,'deer'),
  newGoblin(wolfWood,'wolf'),
  ...boarHomes.slice(1).map(home=>newGoblin(home,'boar')),
  ...vaultSentinels.map(s=>newGoblin(s,s.kind)),
  ...chamberEnemies.map(s=>newGoblin(s,s.kind)),
  newGoblin(smithTraining,'training'),
  newGoblin(vaultGatekeeper,'vault-gatekeeper'),
  ...rescueRaiderHomes.map(h=>({...newGoblin(h,h.kind),health:0,phase:'reserve'})),
  ...weaverTrialHomes.map(h=>({...newGoblin(h,h.kind),health:0,phase:'reserve'})),
  ...pathTrialHomes.map(h=>({...newGoblin(h,h.kind),health:0,phase:'reserve'})),
 ...skywreckFoes.map(h=>newGoblin(h,h.kind)),
 ...frontierFoes.map(h=>newGoblin(h,h.kind)),
  ...ironreachFoes.map(home=>newGoblin(home,home.kind)),
];
const patrolBit = (kind: Goblin['kind']) => kind === 'patrol' ? 1 : kind === 'lookout' ? 2 : 0;
const onSupplyRun = (hero: CombatHero) => hero.supplyStage === 1 && distance(hero, camp) < 19;
const alliesOnSupplyRun = (a: CombatHero, b: CombatHero) => onSupplyRun(a) && onSupplyRun(b);

let encounterSequence=0;
export class CrownwoodCombat {
  onHeroDefeated?: (id:string,point:{x:number;z:number})=>void;
  private raidControllers=new Map<number,(enemy:Goblin,players:ReadonlyMap<string,CombatHero>,now:number,dt:number)=>boolean>();
  addRaidEnemy(enemy:Goblin,home:Point,control:(enemy:Goblin,players:ReadonlyMap<string,CombatHero>,now:number,dt:number)=>boolean,rewardAtSettlement=false){const index=this.addMiningEnemy(enemy,home);this.raidControllers.set(index,control);if(rewardAtSettlement)this.lastStandEnemies.add(index);return index;}
  hitMiningEnemy(index:number,amount:number,from:Point,now:number){const g=this.goblins[index];if(!this.miningEnemies.has(index)||!g?.health)return;g.health=Math.max(0,g.health-amount);g.hitEvent=this.event('impact',g,from,now,amount,'guard-strike',{defeated:g.health===0,reaction:g.health===0?'defeat':'light'});if(!g.health)this.phase(g,'down',now);}
  setMiningPatrol(index:number,control:(enemy:Goblin,players:ReadonlyMap<string,CombatHero>,now:number,dt:number)=>boolean){if(this.miningEnemies.has(index))this.raidControllers.set(index,control);}
  raidHome(index:number,home:Point){this.homes[index]=home;}
  hitRaidEnemy(index:number,amount:number,from:Point,now:number){const g=this.goblins[index];if(!this.raidControllers.has(index)||!g?.health)return;g.health=Math.max(0,g.health-amount);g.hitEvent=this.event('impact',g,from,now,amount,'guard-strike',{defeated:g.health===0,reaction:g.health===0?'defeat':'light'});if(!g.health)this.phase(g,'down',now);}
  private miningEnemies=new Set<number>();
  addMiningEnemy(enemy:Goblin,home:Point){const index=this.goblins.length;this.goblins.push(enemy);this.enemyMaxHealth.set(enemy,enemy.health);this.homes.push(home);this.miningEnemies.add(index);return index;}
  resetMiningEnemy(index:number,home:Point,active:boolean,at:number,kind:Goblin['kind']='wolf'){this.raidControllers.delete(index);this.raidDefeatParticipants.delete(index);if(!this.miningEnemies.has(index))return;this.homes[index]=home;Object.assign(this.goblins[index],newGoblin(home,kind),active?{}:{health:0,phase:'down',changedAt:at});this.contributors.delete(index);this.lootCredits.delete(index);this.attackCount.delete(index);this.decay.clear(index);this.shadows.forgetFight(index);}
  lastStandActive=false;private lastStandEnemies=new Set<number>();
  addLastStandEnemy(enemy:Goblin,home:Point){const i=this.addMiningEnemy(enemy,home);this.lastStandEnemies.add(i);return i;}
  resetLastStandEnemy(i:number,kind:'vault-warden'|'vault-channeler',home:Point,active:boolean,now:number){if(!this.lastStandEnemies.has(i))return;const g=this.goblins[i];this.contributors.delete(i);this.lootCredits.delete(i);this.attackCount.delete(i);this.poise.clear(i);this.decay.clear(i);this.shadows.forgetFight(i);this.homes[i]={...home};Object.assign(g,newGoblin(home,kind),{changedAt:now},active?{}:{health:0,phase:'reserve'});this.enemyMaxHealth.set(g,g.health);}
  dungeonDamageScale=1;
  readonly rescue:SkyRescue;readonly prisms=new PrismaticLures();readonly weaverTrial:WeaverTrial;
  readonly vault=new VaultEncounter();
  readonly pathTrial:PathTrialEncounter;
  private releasedWardens=new Map<string,number>();
  readonly shadows=new ShadowCompanions();
  readonly campEncounter=newCampEncounter();
  private readonly encounterPrefix=Date.now().toString(36)+'-'+(++encounterSequence);
  private encounterRound=0;
  private skywreckVictories:{ids:string[];foe:string;at:number}[]=[];
  takeSkywreckVictories(){return this.skywreckVictories.splice(0);}
  private shipmentVictories:{ids:string[];at:number}[]=[];
  takeShipmentVictories(){return this.shipmentVictories.splice(0);}
  private trailChanges=new Set<string>();
  takeTrailChanges(){const ids=[...this.trailChanges];this.trailChanges.clear();return ids;}
  private boars=new Map<number,BoarBrain>();
  private deer=new DeerBrain();
  private wolf=new WolfBrain();
  private wildlifeTracks=new WildlifeTracks();
  private sabotageAttempt:{id:string;at:number;x:number;z:number;hitAt:number}|undefined;
  private readonly patrolWaypoints=new Map<number,number>();
  private readonly patrolPauses=new Map<number,number>();
  private readonly investigations=new Map<number,Point&{until:number}>();
  private readonly fullCamp:boolean;
  private eventSequence=0;
  private readonly dodgeOrigins=new Map<string,Point&{at:number}>();
  private event(kind:CombatEvent['kind'],point:Point,from:Point,now:number,amount=0,strike='',extra:Partial<CombatEvent>={}){return JSON.stringify({id:++this.eventSequence,at:now,kind,x:point.x,z:point.z,fromX:from.x,fromZ:from.z,amount,strike,...extra} satisfies CombatEvent);}
  private readonly lungeContacts=new Map<number,Set<string>>();
  private readonly blows = new Map<string, { at: number; target: number|string|null;miss?:'miss'|'out-of-range';started:number;hitAt:number;stage:BladeStage;empowered:boolean }>();
  private readonly inPvp = new Set<string>();
  private readonly dodges = new Map<string, Input>();
  private readonly lootCredits=new Map<number,Map<string,LootCredit>>();
  private readonly contributors = new Map<number, Map<string, number>>();
  capturePartyContributors=false;private partyContributors=new Set<string>();
  sharedParticipantIds(){return [...this.partyContributors];}
  creditSideActivity(ids:readonly string[]){if(this.capturePartyContributors)for(const id of ids)this.partyContributors.add(id);}
  private sleepingDungeonEnemies=new Set<Goblin>();private finishedDungeonEnemies=new Set<Goblin>();
  sleepDungeonEnemy(index:number){const e=this.goblins[index];if(e){this.sleepingDungeonEnemies.add(e);e.phase='reserve';}}
  wakeDungeonEnemy(index:number,now:number){const e=this.goblins[index];if(e&&this.sleepingDungeonEnemies.delete(e)){e.phase='idle';e.changedAt=now;}}
  finishDungeonEnemy(index:number){const e=this.goblins[index];if(e){this.sleepingDungeonEnemies.delete(e);this.finishedDungeonEnemies.add(e);e.health=0;e.phase='down';}}
  private sideAdjustedHealth(e:Goblin,amount:number){if(this.sleepingDungeonEnemies.has(e))return e.health;if(this.finishedDungeonEnemies.has(e))return 0;return guardianHealthAfterDamage(e,Math.round(amount*this.vault.sideDamageMultiplier(e)));}
  private raidDefeatParticipants=new Map<number,{id:string;at:number}[]>();
  raidParticipants(index:number){return [...(this.raidDefeatParticipants.get(index)??[]),...[...(this.contributors.get(index)??new Map<string,number>())].map(([id,at])=>({id,at}))];}
  private readonly attackCount = new Map<number,number>();
  private readonly decay=new DecayMarks();
  private readonly poise=new EnemyPoise();
  private readonly footwork=new CampFootwork();
  private readonly guardPressure = new Map<number,number>();
  private enemyMaxHealth=new WeakMap<Goblin,number>();
  private readonly homes:Point[];
  constructor(readonly goblins: Goblin[],private readonly pvpEnabled=false,private readonly roll=Math.random,private readonly onBounty?:(winner:string,loser:string,reward:number)=>void,private readonly onPlayerKill?:(winner:string,loser:string)=>void) {
    for(const g of goblins)this.enemyMaxHealth.set(g,g.health);this.rescue=new SkyRescue(goblins);this.weaverTrial=new WeaverTrial(goblins);this.pathTrial=new PathTrialEncounter(goblins,this.roll,this.encounterPrefix);this.homes=goblins.map(({x,z})=>({x,z}));this.fullCamp=campRoles.every((r,i)=>goblins[i]?.kind===r.kind&&distance(goblins[i],r.home)<.1);
  }

  attack(id: string, hero: CombatHero, now: number, players?: ReadonlyMap<string,CombatHero>,selectedTarget?:unknown) {
    if (transforming(hero,now)||bracing(hero,now)||hero.health<=0||hero.castAt||hero.swordDrawn===false&&!wolfForm(hero,now)||hero.rideMode&&hero.rideMode!=='off'||now-hero.swingAt<swingTiming(hero).recovery||this.isDodging(hero,now))return;
    const book=readPowers(hero.powers??''),empowered=powerActive(hero,'blade',now),stage=empowered?book.blade.active:'precise';
    if(inHuntingRefuge(hero)){this.swordResult(hero,now,now,'cancelled');return;}
    hero.swingAt=now;if(hero.powers){book.blade.swing={at:now,stage,empowered};hero.powers=JSON.stringify(book);}
    let reach = swordReach, selection: number|string|null = null;
    const explicit=selectedTarget!==undefined;
    this.goblins.forEach((goblin, index) => {
      if(goblin.phase==='reserve')return;if(explicit&&index!==selectedTarget)return;if(isWeaverEnemy(goblin)&&!this.weaverTrial.canHit(id,hero,goblin))return;if(isPathTrialEnemy(goblin)&&!inPathTrial(hero))return;
      if(isWildlife(goblin)&&inHuntingRefuge(hero))return;
      if(this.fullCamp&&index<6&&index!==3&&(this.campEncounter.mask&1)&&inRetreatLane(hero))return;
      if(goblin.kind==='vault-archon'&&!inSanctum(hero))return;
      const gap = distance(hero, goblin);
      if (goblin.health && goblin.phase !== 'return' && gap <= reach && (!empowered||!['counter','radiant'].includes(stage)||index===book.blade.counterTarget)) { reach = gap; selection = index; }
    });
    if(!explicit&&(!empowered||stage==='precise')&&this.pvpEnabled&&players&&insidePvp(hero)&&hero.pvpShieldUntil<=now){
      for(const [otherId,other] of players){
        if(otherId===id||other.health<=0||!insidePvp(other)||other.pvpShieldUntil>now||alliesOnSupplyRun(hero,other))continue;
        const gap=distance(hero,other),angle=Math.abs(((heading(hero,other)-hero.heading+540)%360)-180);
        if(gap<=reach&&angle<=75){selection=otherId;reach=gap;}
      }
    }
    if(explicit&&!validEnemyTarget(selectedTarget,this.goblins,hero)){this.swordResult(hero,now,now,'target-gone');return;}
    if(explicit&&empowered&&['counter','radiant'].includes(stage)&&selectedTarget!==book.blade.counterTarget){this.swordResult(hero,now,now,'wrong-target');return;}
    if(selection===null){const near=this.goblins.some(g=>g.health>0&&g.phase!=='return'&&distance(hero,g)<8);this.blows.set(id,{at:now+bladeTiming[stage].impact,target:null,miss:explicit||near?'out-of-range':'miss',started:now,hitAt:hero.hitAt,stage,empowered});return;}
    const target=typeof selection==='number'?this.goblins[selection]:players?.get(selection);
    if(!target)return;
    hero.heading = heading(hero,target);
    this.blows.set(id,{at:now+bladeTiming[stage].impact,target:selection,started:now,hitAt:hero.hitAt,stage,empowered});
  }

  directLuminousBlade(id:string,hero:CombatHero,target:unknown,charged:boolean,now:number){
    const b=readPowers(hero.powers??''),stage=charged?'charged':'blade',blocked=luminousCastBlock(hero,b,stage,now);
    if(blocked)return blocked;
    if(!bladeHeld(b.weaver,now))return 'Summon Luminous Blade first.';
    if(!validEnemyTarget(target,this.goblins,hero,9))return 'Select a living enemy within 9m with T or click it, then press the blade hotkey again.';
    const g=this.goblins[target];if(isWeaverEnemy(g)&&!this.weaverTrial.canHit(id,hero,g))return 'This echo belongs to another adventurer’s Lightweaver trial.';
    if(inHuntingRefuge(hero)||isWildlife(g)&&inHuntingRefuge(g)||!clearFootpath(hero,g)||Math.abs(standingHeight(hero.x,hero.z)-standingHeight(g.x,g.z))>3)return 'The blade needs a clear path to its target.';
    if(this.fullCamp&&target<6&&target!==3&&(this.campEncounter.mask&1)&&inRetreatLane(hero))return 'That creature is protected beyond the retreat line.';
    b.weaver.blade!.strike={at:now,due:now+(charged?1200:350),target,charged,hitAt:hero.hitAt,x:g.x,z:g.z};
    b.weaver.strikeReadyAt=now+(charged?4000:1400);hero.heading=heading(hero,g);hero.powers=JSON.stringify(b);
    return charged?'Charging Luminous Strike · Stay safe for 1.2 seconds.':'Luminous Blade · Striking selected enemy.';
  }
  private updateLuminousBlades(players:ReadonlyMap<string,CombatHero>,now:number){
    for(const [id,h] of players){if(!weaverState(h).blade?.strike)continue;const b=readPowers(h.powers??''),w=b.weaver,strike=w.blade?.strike;if(!strike)continue;
      const interrupted=!bladeHeld(w,now)||allegiance(h).side!=='light'||h.health<=0||h.castAt||h.woodcutTree||h.rideMode!=='off'||h.hitAt>strike.hitAt||h.dodgeAt>=strike.at||transforming(h,now)||wolfForm(h,now);
      if(!interrupted&&now<strike.due)continue;
      delete w.blade!.strike;
      const fail=(message:string)=>{w.bladeFeedback={at:now,message};h.powers=JSON.stringify(b);h.combatEvent=this.event('affliction',h,h,now,0,'luminous-miss',{missed:true});};
      if(interrupted){fail('Luminous strike interrupted');continue;}
      if(!validEnemyTarget(strike.target,this.goblins,h,9)||inHuntingRefuge(h)){fail('Target lost or out of reach');continue;}
      const g=this.goblins[strike.target];if(isWeaverEnemy(g)&&!this.weaverTrial.canHit(id,h,g)){fail('This echo belongs to another trial');continue;}
      if(!clearFootpath(h,g)||Math.abs(standingHeight(h.x,h.z)-standingHeight(g.x,g.z))>3||isWildlife(g)&&inHuntingRefuge(g)||this.fullCamp&&strike.target<6&&strike.target!==3&&(this.campEncounter.mask&1)&&inRetreatLane(h)){fail('Target moved behind cover');continue;}
      if(g.kind==='training'){w.bladeFeedback={at:now,message:'Practice impact · No mastery'};h.powers=JSON.stringify(b);g.hitEvent=this.event('impact',g,h,now,0,'luminous-blade',{reaction:'light'});continue;}
      const facing=Math.abs(((heading(g,h)-g.heading+540)%360)-180),armour=g.kind==='vault-archon'?guardianArmour(g,now):g.kind==='vault-revenant'?cryptArmour(g,now):g.kind==='patrol'&&!guardOpening(g,now)&&facing<=100?.4:1;
      const before=g.health,amount=bladeDamage(w)*(strike.charged?2:1);g.health=this.sideAdjustedHealth(g,Math.round(amount*armour*cryptOpeningBonus(g,now)*guardianOpeningBonus(g,now)));
      g.health=this.weaverTrial.healthAfter(id,h,g,before,g.health,true);const removed=before-g.health;
      if(removed>0){w.bladeHits=Math.min(1e8,w.bladeHits+1);const contributors=this.contributors.get(strike.target)??new Map<string,number>();if(now-(contributors.get(id)??now)>20000)this.lootCredits.get(strike.target)?.delete(id);contributors.set(id,now);this.contributors.set(strike.target,contributors);const credits=this.lootCredits.get(strike.target)??new Map<string,LootCredit>(),credit=credits.get(id)??{hits:0,precise:0,counter:0,breaker:0};credit.hits++;credits.set(id,credit);this.lootCredits.set(strike.target,credits);if(isPathTrialEnemy(g))this.pathTrial.hit(id,h,removed,false);}
      w.bladeFeedback={at:now,message:removed?(strike.charged?'Charged strike':'Luminous Blade')+' · '+removed+' damage · Mastery '+w.bladeHits:'Aether core protected · No mastery'};h.powers=JSON.stringify(b);
      g.hitEvent=this.event('impact',g,h,now,removed,strike.charged?'luminous-charge':'luminous-blade',{armoured:armour<1||!removed,defeated:g.health===0,reaction:g.health===0?'defeat':!removed||armour<1?'block':strike.charged?'heavy':'light'});
      this.weaverTrial.bladeHit(id,h,g,now);if(g.health===0)this.defeatEnemy(strike.target,players,now);else if(removed>0&&['idle','patrol'].includes(g.phase))this.phase(g,g.kind==='deer'?'flee':'chase',now);
    }
  }

  dodge(id: string, hero: CombatHero, input: Input, now: number) {
    if (transforming(hero,now)||bracing(hero,now)||hero.health<=0||hero.castAt || now - hero.dodgeAt < 1000) return;
    hero.dodgeAt = now;this.dodgeOrigins.set(id,{x:hero.x,z:hero.z,at:now});
    this.dodges.set(id, dodgeInput(hero, input));
    const pending=this.blows.get(id);if(pending)this.swordResult(hero,pending.started,now,'cancelled');this.blows.delete(id);
  }

  isDodging(hero: CombatHero, now: number) {
    return hero.dodgeAt > 0 && now - hero.dodgeAt < powerDodgeDuration(hero,now);
  }

  moveDodge(id: string, hero: CombatHero, now: number, dt: number) {
    const input = this.dodges.get(id);
    if (!input || !this.isDodging(hero, now)) return null;
    return slide(hero, input, 13, dt);
  }

  remove(id: string) {this.releasedWardens.delete(id);
    this.decay.remove(id);this.shadows.remove(id);
    this.blows.delete(id); this.dodges.delete(id);this.dodgeOrigins.delete(id);
    if(this.sabotageAttempt?.id===id)this.cancelSabotage();
    this.inPvp.delete(id);
    for (const players of this.contributors.values()) players.delete(id);for(const credits of this.lootCredits.values())credits.delete(id);
  }

  alertCamp(point:Point,now:number){if(!this.fullCamp)return;for(let i=0;i<3;i++){const enemy=this.goblins[i];if(!enemy.health||enemy.phase==='down'||enemy.phase==='return'||distance(enemy,point)>22)continue;this.investigations.set(i,{x:point.x,z:point.z,until:now+9000});if(['idle','patrol','investigate'].includes(enemy.phase))this.phase(enemy,'investigate',now);}}

  claimCamp(hero:CombatHero&{rideMode?:string},now:number){return claimCampChest(hero,this.campEncounter,now);}

  private beginCamp(now:number){if(!this.campEncounter.id){this.campEncounter.id=this.encounterPrefix+'-'+(++this.encounterRound);this.campEncounter.resetAt=now+300000;}}
  private cancelSabotage(){this.sabotageAttempt=undefined;this.campEncounter.sabotageAt=0;this.campEncounter.saboteur='';}
  sabotageStatus(hero:CombatHero,now:number){return campSabotageStatus(hero,this.goblins,this.campEncounter,now,this.fullCamp);}

  sabotage(id:string,hero:CombatHero,now:number){const status=this.sabotageStatus(hero,now);if(!status.near)return 'Approach the alarm bell behind the camp.';if(status.reason)return status.reason;this.beginCamp(now);this.sabotageAttempt={id,at:now,x:hero.x,z:hero.z,hitAt:hero.hitAt};this.campEncounter.sabotageAt=now;this.campEncounter.saboteur=id;return 'Cutting the bell rope · stay crouched and still for 2.5 seconds.';}
  private updateSabotage(players:ReadonlyMap<string,CombatHero>,now:number){const a=this.sabotageAttempt;if(!a)return;const h=players.get(a.id);
    if(!h||!quietApproach(h)||h.castAt||(h as {woodcutTree?:string}).woodcutTree||h.health<=0||distance(h,a)>.3||h.hitAt>a.hitAt||h.swingAt>a.at||h.dodgeAt>a.at||this.campEncounter.alarmAt||this.campEncounter.mask||this.goblins.some(e=>creatureSees(e,h))){this.cancelSabotage();return;}
    if(now-a.at<2500)return;this.campEncounter.alarmDisabled=true;const b=readCombatLoot(h.combatLoot);b.campTicket=this.campEncounter.id;h.combatLoot=JSON.stringify(b);this.cancelSabotage();
  }
  private recordCampKill(index:number,now:number){
    if(!this.fullCamp||index===3||index>5)return;this.beginCamp(now);
    if(index<3)this.campEncounter.mask|=1<<index;else this.campEncounter.reinforcementMask|=1<<(index-4);
    if(campComplete(this.campEncounter)){this.campEncounter.resetAt=now+60000;this.campEncounter.reinforceAt=0;}
  }
  private updateAlarm(now:number){if(!this.fullCamp||campComplete(this.campEncounter))return;const s=this.campEncounter,lookout=this.goblins[2];
    if(!s.alarmAt&&lookout.health>0&&['tell','chase','retreat'].includes(lookout.phase)){this.beginCamp(now);s.alarmAt=now;s.reinforceAt=now+(s.alarmDisabled?26000:8000);}
    if(!s.reinforced&&s.reinforceAt&&now>=s.reinforceAt){s.reinforced=true;s.reinforceAt=0;for(let i=4;i<6;i++){if(!this.goblins[i])continue;Object.assign(this.goblins[i],newGoblin(this.homes[i]),{phase:'chase',changedAt:now});}}
  }

  update(players: ReadonlyMap<string, CombatHero>, now: number, dt: number, wildlifeObservers:ReadonlyMap<string,CombatHero>=players) {
    for(const e of this.sleepingDungeonEnemies)e.phase='reserve';for(const e of this.finishedDungeonEnemies){e.health=0;e.phase='down';}
    this.rescue.update(wildlifeObservers,now);for(const h of wildlifeObservers.values())if(!groundCombatTarget(h))advanceLightweaver(h,now);
    players=new Map([...players].filter(([,h])=>groundCombatTarget(h)));
    const resetVault=this.lastStandActive?false:this.vault.sync(this.goblins,players,now),resetRooms=this.vault.takeRoomResets(),resetEntrance=this.vault.takeEntranceReset();this.goblins.forEach((e,i)=>{if(resetEntrance&&e.kind==='vault-gatekeeper'||resetVault&&isVaultEnemy(e)||resetRooms.has(chamberForEnemy(e)!)){Object.assign(e,newGoblin(this.homes[i],e.kind));this.contributors.delete(i);this.lootCredits.delete(i);this.poise.clear(i);this.decay.clear(i);this.attackCount.delete(i);}});
    this.weaverTrial.tick(wildlifeObservers,now);for(const hero of wildlifeObservers.values())refreshPerceptionFocus(hero,now,this.goblins);
    if(this.campEncounter.id&&now>=this.campEncounter.resetAt){
      Object.assign(this.campEncounter,newCampEncounter());this.cancelSabotage();this.decay.reset();this.shadows.reset();
      for(let i=0;i<this.goblins.length;i++){if(i===3||i>5)continue;Object.assign(this.goblins[i],newGoblin(this.homes[i],this.goblins[i].kind),i>=4?{phase:'reserve',health:0}:{});this.attackCount.delete(i);this.contributors.delete(i);this.lootCredits.delete(i);this.investigations.delete(i);this.patrolWaypoints.delete(i);this.patrolPauses.delete(i);this.footwork.clear(i);}
      for(const [id,blow] of this.blows)if(typeof blow.target==='number'&&blow.target!==3&&blow.target<6)this.blows.delete(id);
    }
    if(this.pvpEnabled){
      for(const [id,hero] of players){
        if(!insidePvp(hero)){this.inPvp.delete(id);hero.pvpShieldUntil=0;}
        else if(!this.inPvp.has(id)){
          this.inPvp.add(id);
          hero.pvpShieldUntil=now-hero.pvpAt>=12000?now+pvpGraceMs:0;
        }
      }
    }
    for (const [id, blow] of this.blows) {
      if (now < blow.at) continue;
      this.blows.delete(id);
      const hero=players.get(id);
      if(!hero)continue;
      if(hero.health<=0||hero.castAt||hero.hitAt>blow.hitAt||this.isDodging(hero,now)||hero.swordDrawn===false&&!wolfForm(hero,now)||hero.rideMode&&hero.rideMode!=='off'){this.swordResult(hero,blow.started,now,'interrupted');continue;}
      if(blow.target===null){this.swordResult(hero,blow.started,now,blow.miss??'miss');continue;}
      if(typeof blow.target==='string'){
        const rival=players.get(blow.target);
        if(!rival||rival.health<=0||!insidePvp(hero)||!insidePvp(rival)||hero.pvpShieldUntil>now||rival.pvpShieldUntil>now||
           alliesOnSupplyRun(hero,rival)||distance(hero,rival)>swordReach+.4||this.isDodging(rival,now)){this.swordResult(hero,blow.started,now,!rival?'target-gone':distance(hero,rival)>swordReach+.4?'out-of-range':this.isDodging(rival,now)?'evaded':'cancelled');continue;}
        hero.pvpAt=rival.pvpAt=now;
        const ambush=this.ambush(hero,rival,now),source={x:rival.x,z:rival.z},result=this.damage(blow.target,rival,Math.round(22*(1+ambush)),now,hero,ambush?'dread-ambush':'sword'),bounty=result.defeated?collectBounty(hero,rival,now):undefined;
        if(result.defeated)recordPlayerKill(hero,now);this.siphon(hero,source,result.removed,now);this.swordResult(hero,blow.started,now,'hit',result.removed,false);
        if(bounty)this.onBounty?.(id,blow.target,bounty.reward);if(result.defeated)this.onPlayerKill?.(id,blow.target);

        continue;
      }
      const goblin = this.goblins[blow.target];
      if(this.fullCamp&&blow.target<6&&blow.target!==3&&(this.campEncounter.mask&1)&&inRetreatLane(hero)){this.swordResult(hero,blow.started,now,'cancelled');continue;}
      if(goblin&&isPathTrialEnemy(goblin)&&!inPathTrial(hero)){this.swordResult(hero,blow.started,now,'cancelled');continue;}
      if(goblin?.kind==='vault-archon'&&!inSanctum(hero)){this.swordResult(hero,blow.started,now,'cancelled');continue;}
      if(!goblin?.health||goblin.phase==='return'){this.swordResult(hero,blow.started,now,'target-gone');continue;}
      if(distance(hero,goblin)>swordReach+.4){this.swordResult(hero,blow.started,now,'out-of-range');continue;}
      if(goblin.kind==='training'){const amount=equippedWeapon(hero).damage;recordSmithPractice(hero,now);goblin.hitEvent=this.event('impact',goblin,hero,now,amount,'practice',{reaction:'light'});this.swordResult(hero,blow.started,now,'hit',amount);continue;}
      if(isWeaverEnemy(goblin)&&!this.weaverTrial.canHit(id,hero,goblin)){this.swordResult(hero,blow.started,now,'cancelled');continue;}
      const guardian=goblin.kind==='guardian', staggered=goblin.phase==='stagger';
      const contributors = this.contributors.get(blow.target) ?? new Map(),priorContribution=contributors.has(id);
      if(now-(contributors.get(id)??now)>20000)this.lootCredits.get(blow.target)?.delete(id);
      contributors.set(id,now); this.contributors.set(blow.target,contributors);
      const weapon=equippedWeapon(hero);let damage=(wolfForm(hero,now)?22+Math.min(10,bondingLevel(familiarBook(hero).xp)*2):guardian?weapon.guardian+(staggered?12:0):weapon.damage)+(familiarPerk(hero,'wolf')?2:0);
      const facing=Math.abs(((heading(goblin,hero)-goblin.heading+540)%360)-180),armour=goblin.kind==='vault-archon'?guardianArmour(goblin,now):goblin.kind==='vault-revenant'?cryptArmour(goblin,now):goblin.kind==='patrol'&&!guardOpening(goblin,now)&&facing<=100?.4:1;
      this.enemyMaxHealth.set(goblin,Math.max(this.enemyMaxHealth.get(goblin)??0,goblin.health));
      if(!wolfForm(hero,now))damage+=dungeonWeaponBonus(weapon.id,hero.health,goblin.health,this.enemyMaxHealth.get(goblin)??goblin.health,armour);
      if(hero.powers&&!wolfForm(hero,now))recordPower(hero as {powers:string},'blade');
      const empowered=blow.empowered&&powerActive(hero,'blade',now)&&readPowers(hero.powers!).blade.active===blow.stage&&consumePower(hero,'blade',now),progress=readPowers(hero.powers??'').blade;
      const bonus=empowered?(blow.stage==='radiant'?radiantStats(progress).multiplier:blow.stage==='counter'?1.75:blow.stage==='breaker'?1.25:preciseMultiplier(progress)):1,actualArmour=empowered&&blow.stage==='breaker'?1:armour;
      const insightRead=battleInsightTargets(hero,this.goblins,now).find(r=>r.index===blow.target&&!r.credited);
      const moon=readPowers(hero.powers??'');const moonBonus=wolfForm(hero,now)?consumeMoonfang(moon.bondEvolution,damage,actualArmour>0&&(goblin.phase==='recover'||goblin.phase==='stagger'),now,goblin.x,goblin.z):0;if(moonBonus)hero.powers=JSON.stringify(moon);
      const ambush=this.ambush(hero,goblin,now),beforeHealth=goblin.health;goblin.health=this.sideAdjustedHealth(goblin,Math.round((damage*(bonus+ambush)+moonBonus)*actualArmour*(boarExposed(goblin,now)?1.2:1)*cryptOpeningBonus(goblin,now)*guardianOpeningBonus(goblin,now)));
      goblin.health=this.weaverTrial.healthAfter(id,hero,goblin,beforeHealth,goblin.health);
      if(goblin.kind==='vault-archon'&&goblin.health===beforeHealth){if(!priorContribution)contributors.delete(id);this.swordResult(hero,blow.started,now,'blocked');goblin.hitEvent=this.event('impact',goblin,hero,now,0,'core-ward',{armoured:true,reaction:'block'});continue;}
      if(insightRead&&actualArmour===1&&beforeHealth>goblin.health&&hero.powers){const b=readPowers(hero.powers),p=b.perception,r=(p.insightFocus==='battlefield'?p.readings??[]:p.reading?[p.reading]:[]).find(r=>r.target===blow.target&&r.at===insightRead.readingAt);if(r&&!r.credited){r.credited=true;p.insightCounters=Math.min(1e8,p.insightCounters+1);hero.powers=JSON.stringify(b);}}
      if(this.fullCamp&&blow.target===0&&actualArmour===1)noteCombatLesson(hero,'opening');
      if(this.fullCamp&&blow.target===1&&readCombatLoot(hero.combatLoot).lesson.dodge)noteCombatLesson(hero,'counter');
      if(this.fullCamp&&blow.target<3&&weapon.id==='iron'){const b=readCombatLoot(hero.combatLoot);if(b.upgrade.at&&!b.upgrade.provedAt){b.upgrade.provedAt=now;b.upgrade.damage=beforeHealth-goblin.health;b.upgrade.baseline=Math.min(beforeHealth,Math.round(b.upgrade.before*bonus*actualArmour));hero.combatLoot=JSON.stringify(b);}}
      if(wolfForm(hero,now)&&goblin.health<beforeHealth){addBondXP(hero,1);noteWolfBite(hero,beforeHealth-goblin.health,now);}
      if(isPathTrialEnemy(goblin))this.pathTrial.hit(id,hero,beforeHealth-goblin.health,wolfForm(hero,now));
      this.swordResult(hero,blow.started,now,actualArmour<1?'blocked':'hit',beforeHealth-goblin.health,!!empowered||goblin.health===0||beforeHealth-goblin.health>=34);
      let staggerMs=0;
      if(goblin.health>0){
        if(moonBonus)staggerMs=this.poise.moonfang(blow.target,goblin,now);
        else if(empowered&&blow.stage==='breaker')staggerMs=this.poise.begin(blow.target,goblin,now,true);
        else if(guardian&&!staggered&&this.poise.ready(blow.target,goblin,now)){
          const pressure=(this.guardPressure.get(blow.target)??0)+1;
          if(pressure>=3)staggerMs=this.poise.begin(blow.target,goblin,now,true);else this.guardPressure.set(blow.target,pressure);
        }else if(!guardian&&actualArmour===1&&damage*bonus>=34)staggerMs=this.poise.begin(blow.target,goblin,now,false);
        if(staggerMs){this.phase(goblin,'stagger',now);this.guardPressure.delete(blow.target);}
      }
      if(goblin.health>0)this.shadows.coordinated(id,hero,blow.target,now);
      this.afflict(id,hero,blow.target,actualArmour===1,now);
      goblin.hitEvent=this.event('impact',goblin,hero,now,beforeHealth-goblin.health,moonBonus?'moonfang':ambush?'dread-ambush':'sword',{...this.decay.status(blow.target,now),armoured:actualArmour<1,defeated:goblin.health===0,reaction:goblin.health===0?'defeat':actualArmour<1?'block':staggerMs?'stagger':damage*bonus>=34?'heavy':'light',...(staggerMs?{staggerMs}:{}),...(empowered&&blow.stage==='breaker'&&!staggerMs&&goblin.health>0?{resisted:true}:{})});
      if(empowered&&hero.powers){const b=readPowers(hero.powers);if(blow.stage==='precise')b.blade.preciseHits++;else if(blow.stage==='counter'||blow.stage==='radiant'){if(blow.stage==='radiant'){if(actualArmour===1&&beforeHealth>goblin.health)b.blade.radiantHits=Math.min(1e8,b.blade.radiantHits+1);}else b.blade.counterHits++;b.blade.counterUntil=0;}else b.blade.breakerHits++;hero.powers=JSON.stringify(b);recordCombatPowerFeedback(hero,{kind:blow.stage,at:now,x:goblin.x,z:goblin.z,amount:beforeHealth-goblin.health,bonus:Math.max(0,beforeHealth-goblin.health-Math.min(beforeHealth,Math.round(damage*armour)))});

      }
      if(empowered&&blow.stage==='radiant'&&actualArmour===1){const amount=Math.max(0,Math.min(radiantStats(progress).healing,beforeHealth-goblin.health,maxHealth-hero.health));hero.health+=amount;hero.combatEvent=this.event('heal',hero,goblin,now,amount,'radiant-reversal');
        if(progress.sharedDawn&&progress.radiantFocus==='mercy'&&allegiance(hero).side==='light'&&(!hero.pvpAt||now-hero.pvpAt>=30000)){
          const nearby=[...players.entries()].filter(([other,p])=>other!==id&&p.health>0&&p.health<maxHealth&&groundCombatTarget(p)&&(!p.pvpAt||now-p.pvpAt>=30000)&&distance(hero,p)<=4&&clearFootpath(hero,p)).sort(([aid,a],[bid,b])=>a.health-b.health||distance(hero,a)-distance(hero,b)||aid.localeCompare(bid));
          const target=nearby[0]?.[1];if(target){const shared=Math.max(0,Math.min(6,beforeHealth-goblin.health,maxHealth-target.health));if(shared>0){target.health+=shared;target.combatEvent=this.event('heal',target,hero,now,shared,'shared-dawn');}}
        }
      }
      this.siphon(hero,goblin,beforeHealth-goblin.health,now);
      const credits=this.lootCredits.get(blow.target)??new Map<string,LootCredit>(),credit=credits.get(id)??{hits:0,precise:0,counter:0,breaker:0};credit.hits++;if(empowered&&blow.stage!=='radiant')credit[blow.stage]++;credits.set(id,credit);this.lootCredits.set(blow.target,credits);
      if(goblin.kind==='deer'&&goblin.health>0&&goblin.phase!=='stagger')this.phase(goblin,'flee',now);
      if(goblin.kind==='boar'&&goblin.health>0&&['idle','patrol'].includes(goblin.phase))this.phase(goblin,'chase',now);
      if(goblin.health===0)this.defeatEnemy(blow.target,players,now);
    }
    this.updateLuminousBlades(players,now);this.releaseWardens(players,now);this.tickDecay(players,now);
    this.shadows.update(players,this.goblins,now,dt,(id,index,amount,from)=>{const g=this.goblins[index],owner=players.get(id);if(!g?.health||g.kind==='training'||isWeaverEnemy(g)||!owner||isPathTrialEnemy(g)&&!inPathTrial(owner)||g.kind==='vault-archon'&&!inSanctum(owner)||isWildlife(g)&&inHuntingRefuge(owner))return;const contributors=this.contributors.get(index)??new Map<string,number>();const facing=Math.abs(((heading(g,from)-g.heading+540)%360)-180),armour=g.kind==='vault-archon'?guardianArmour(g,now):g.kind==='vault-revenant'?cryptArmour(g,now):g.kind==='patrol'&&!guardOpening(g,now)&&facing<=100?.4:1;const before=g.health;g.health=this.sideAdjustedHealth(g,Math.round(amount*armour*cryptOpeningBonus(g,now)*guardianOpeningBonus(g,now)));const removed=before-g.health;if(!removed)return;contributors.set(id,now);this.contributors.set(index,contributors);this.shadows.participated(id,index,now);g.hitEvent=this.event('impact',g,from,now,removed,from.trickAt===now?'shadow-'+from.trick:'shadow',{...this.decay.status(index,now),defeated:g.health===0,armoured:armour<1,reaction:g.health===0?'defeat':armour<1?'block':'light'});if(!g.health)this.defeatEnemy(index,players,now);});
    this.prisms.sync(players,now);this.updateSabotage(players,now);
    this.pathTrial.tick(players,now);const frontierActive=[...players.values()].some(h=>h.health>0&&frontierRegion(h.x,h.z)),ironreachActive=[...players.values()].some(h=>h.health>0&&ironreachRegion(h.x,h.z));this.goblins.forEach((goblin,index) => {if(this.lastStandActive&&!this.lastStandEnemies.has(index))return;if(!ironreachActive&&ironreachFoeAt(this.homes[index]))return;if(!frontierActive&&frontierFoeAt(this.homes[index]))return;this.updateGoblin(goblin,index,players,now,dt,wildlifeObservers);});
    this.weaverTrial.after(players,now);this.wildlifeTracks.update(this.goblins,now);
    this.vault.updateArchive(players,now,(id,h,amount,from)=>{this.damage(id,h,amount,now,from,'archive-pulse');},h=>this.isDodging(h,now));
    this.updateAlarm(now);
    if(!this.lastStandActive)this.vault.sync(this.goblins,players,now);
    if(this.fullCamp)for(const hero of players.values())syncCombatLesson(hero,this.goblins,now);
    for (const hero of players.values()) {
      advanceLightweaver(hero,now);advanceKindred(hero,now);advanceWolfAwakening(hero,now);observeExpedition(hero,this.vault.state);
      if(guardianRestReady(hero,now)){hero.health=Math.min(maxHealth,hero.health+Math.max(0,Math.min(.1,dt))*12);continue;}
      if(inHuntingRefuge(hero)){if(fieldRestReady(hero,now))hero.health=Math.min(maxHealth,hero.health+Math.max(0,Math.min(.1,dt))*9);continue;}
      if ((!inDungeon(hero.x,hero.z)||hero.z>=252) && !(this.vault.state.entrance.status==='active'&&inEntranceArena(hero)) && !readBedRest(hero) && hero.health < maxHealth && now - hero.hitAt > 7000 && distance(hero,camp) > 25 && distance(hero,guardianHome)>14) {
        hero.health = Math.min(maxHealth, hero.health + dt * 9);
      }
    }
  }

  private defeatEnemy(index:number,players:ReadonlyMap<string,CombatHero>,now:number){if(this.lastStandEnemies.has(index)){for(const [id]of this.contributors.get(index)??[])this.partyContributors.add(id);this.phase(this.goblins[index],'down',now);this.contributors.delete(index);this.lootCredits.delete(index);this.poise.clear(index);this.decay.clear(index);this.shadows.forgetFight(index);return;}if(isRescueRaider(this.goblins[index])){this.phase(this.goblins[index],'down',now);this.rescue.defeated(index,this.contributors.get(index)??new Map(),players,now);this.contributors.delete(index);this.lootCredits.delete(index);this.poise.clear(index);this.decay.clear(index);return;}if(isWeaverEnemy(this.goblins[index])){this.phase(this.goblins[index],'down',now);this.contributors.delete(index);this.lootCredits.delete(index);return;}const goblin=this.goblins[index],guardian=goblin.kind==='guardian',contributors=this.contributors.get(index)??new Map<string,number>(),credits=this.lootCredits.get(index)??new Map<string,LootCredit>();
        if(this.raidControllers.has(index))this.raidDefeatParticipants.set(index,[...contributors].filter(([id,at])=>{const h=players.get(id);return h&&h.health>0&&now-at<=20000&&distance(h,goblin)<=36;}).map(([id,at])=>({id,at})));
        if(this.capturePartyContributors)for(const [id,at]of contributors){const h=players.get(id);if(h&&h.health>0&&now-at<=20000&&distance(h,goblin)<=36)this.partyContributors.add(id);}
        this.phase(goblin,'down',now);this.shadows.defeated(index,goblin,[...contributors].filter(([id,at])=>{const h=players.get(id);return h&&now-at<=20000&&distance(h,goblin)<=36;}).map(([id])=>id),players,now);
        if(isPathTrialEnemy(goblin)){this.pathTrial.killed(goblin,contributors.keys(),players,now);this.contributors.delete(index);this.lootCredits.delete(index);this.poise.clear(index);this.decay.clear(index);return;}
        if(this.fullCamp&&index===0)this.shipmentVictories.push({ids:[...contributors].filter(([id,at])=>{const h=players.get(id);return h&&h.health>0&&now-at<=20000&&distance(h,goblin)<=36;}).map(([id])=>id),at:now});
        const wreckFoe=wreckFoeAt(this.homes[index]);if(wreckFoe)this.skywreckVictories.push({foe:wreckFoe.id,ids:[...contributors].filter(([id,at])=>{const h=players.get(id);return h&&h.health>0&&now-at<=20000&&distance(h,goblin)<=36;}).map(([id])=>id),at:now});
        this.recordCampKill(index,now);if(this.fullCamp&&index===0)this.campEncounter.supplyCartAt??=now;this.vault.noteDefeat(goblin,contributors);
        for(const [id] of contributors){const p=players.get(id);if(p&&p.health>0&&distance(p,goblin)<=36)noteExpeditionKill(p,goblin.kind);}
        const bit = patrolBit(goblin.kind);
        if (bit) for (const teammate of players.values()) creditPatrol(teammate, goblin, bit);
        for (const [participant, at] of contributors) {
          const ally = players.get(participant);
          if(isDungeonEnemy(goblin)&&!this.vault.rewards)continue;
          if (!ally||now-at>20000||distance(ally,goblin)>(guardian?16:36))continue;
          noteSmithVictory(ally,goblin,now);if(this.fullCamp&&index===0&&ally.health>0&&noteSupplyPatrolVictory(ally,now))this.trailChanges.add(participant);
          if(isWildlife(goblin)){const hunter=ally as CombatHero&{fish:number;fishCollection:string};const book=readFishBook(hunter.fishCollection,hunter.fish),k=readKitchen(book.kitchen);const gain=k.hunting<4294967295?1:0,meat=k.rawMeat<65535?1:0,hide=k.hide<65535?1:0;k.hunting=Math.min(4294967295,k.hunting+1);k.rawMeat=Math.min(65535,k.rawMeat+1);k.hide=Math.min(65535,k.hide+1);k.hunt={id:this.encounterPrefix+':hunt:'+now,at:now,meat,hide,gain};book.kitchen=k;hunter.fishCollection=JSON.stringify(book);if(hunter.powers)syncTrackerPaths(hunter as typeof hunter&{powers:string},now);}
          else if(guardian){
            ally.relics=Math.min(65535,ally.relics+1);
            if(!ally.windglassSword&&this.roll()<swordChance)ally.windglassSword=true;
          }else if(goblin.kind==='vault-gatekeeper'){const b=readCombatLoot(ally.combatLoot);addPersonalDrop(b.drops,{...entranceCache,id:this.encounterPrefix+':entrance:'+now+':'+participant,at:now,gold:12,scrap:2,leather:0,sabre:0,hits:0,precise:0,counter:0,breaker:0});ally.combatLoot=JSON.stringify(b);
          }else {const b=readCombatLoot(ally.combatLoot),reward=goblin.kind==='patrol'?awardGuardLoot({combatLoot:''},this.roll,now,8):{gold:8,scrap:0,leather:0,sabre:0};if(goblin.kind==='patrol')b.guardKills=Math.min(1e8,b.guardKills+1);const practice=credits.get(participant)??{hits:0,precise:0,counter:0,breaker:0};const guardDrop=goblin.kind==='patrol'&&!b.armour.owned.includes('guard')&&!b.drops.some(d=>d.armour==='guard')&&(this.fullCamp&&index===0||this.roll()<.18);const archerDrop=this.fullCamp&&index===2&&!b.armour.owned.includes('archer')&&!b.drops.some(d=>d.armour==='archer');if(this.fullCamp&&index===1&&!b.bag.sabre&&!b.drops.some(d=>d.sabre))reward.sabre=1;addPersonalDrop(b.drops,{...(guardDrop?{armour:'guard' as const}:archerDrop?{armour:'archer' as const}:{}),...practice,...reward,id:this.encounterPrefix+':loot:'+now+':'+index,at:now,x:goblin.x,z:goblin.z,name:enemyName(goblin.kind,index,goblin)});ally.combatLoot=JSON.stringify(b);}
          if(this.fullCamp&&index<3){const b=readCombatLoot(ally.combatLoot);if(b.lesson.active)b.lesson.cleared|=1<<index;ally.combatLoot=JSON.stringify(b);}
          if(this.fullCamp&&index!==3&&index<6){const b=readCombatLoot(ally.combatLoot);b.campTicket=this.campEncounter.id;ally.combatLoot=JSON.stringify(b);}
        }
        this.contributors.delete(index);this.lootCredits.delete(index);
        this.guardPressure.delete(index);
        this.poise.clear(index);
    this.decay.clear(index);
  }

  private afflict(owner:string,hero:CombatHero,index:number,unblocked:boolean,now:number){
    if(!powerActive(hero,'dread',now))return;const b=readPowers(hero.powers??''),g=this.goblins[index],active=b.affliction.active;
    if(active==='withering'&&unblocked&&g.health>0&&this.decay.apply(index,owner,now)){b.affliction.charges=Math.max(0,b.affliction.charges-1);b.affliction.applications++;if(!b.affliction.charges)b.effects.dread=0;b.uses.dread=(b.uses.dread??0)+1;hero.powers=JSON.stringify(b);}
    else if(active==='harvest'){const stacks=this.decay.harvest(index,owner,now);if(!stacks)return;b.effects.dread=0;b.affliction.charges=0;b.affliction.harvests++;b.uses.dread=(b.uses.dread??0)+1;hero.powers=JSON.stringify(b);const amount=Math.min(100-hero.health,stacks*5);hero.health+=amount;hero.combatEvent=this.event('heal',hero,g,now,amount,'harvest');}
  }
  private tickDecay(players:ReadonlyMap<string,CombatHero>,now:number){const ticks=this.decay.tick(now);
    for(const hit of ticks.hits){const g=this.goblins[hit.index],h=players.get(hit.owner);if(!g||!h||h.health<=0||g.health<=0||isPathTrialEnemy(g)&&!inPathTrial(h)||['return','reserve','down'].includes(g.phase)||distance(h,g)>36){this.decay.harvest(hit.index,hit.owner,now);continue;}
      const before=g.health;g.health=this.sideAdjustedHealth(g,hit.amount);const amount=before-g.health;if(!amount)continue;this.contributors.get(hit.index)?.set(hit.owner,now);g.hitEvent=this.event('impact',g,h,now,amount,'decay',{...this.decay.status(hit.index,now),defeated:g.health===0,reaction:g.health===0?'defeat':'light'});if(!g.health)this.defeatEnemy(hit.index,players,now);
    }
    for(const index of new Set(ticks.expired)){const g=this.goblins[index];if(g?.health)g.hitEvent=this.event('affliction',g,g,now,0,'decay-expired',this.decay.status(index,now));}
  }
  private releaseWardens(players:ReadonlyMap<string,CombatHero>,now:number){for(const [id,h] of players){const burst=readPowers(h.powers??'').warden.burst;if(!burst||this.releasedWardens.get(id)===burst.at)continue;this.releasedWardens.set(id,burst.at);if(inHuntingRefuge(h)||now-burst.at<0||now-burst.at>500||h.health<=0||h.rideMode!=='off'||h.castAt||distance(h,burst)>1)continue;let total=0;
   for(const [index,g] of this.goblins.entries()){if(g.health<=0||g.kind==='training'||isWeaverEnemy(g)||isPathTrialEnemy(g)&&!inPathTrial(h)||g.kind==='vault-archon'&&!inSanctum(h)||['down','reserve','return'].includes(g.phase)||!wardenCone(burst,burst.heading,g)||!clearFootpath(burst,g))continue;const facing=Math.abs(((heading(g,burst)-g.heading+540)%360)-180),armour=g.kind==='vault-archon'?guardianArmour(g,now):g.kind==='vault-revenant'?cryptArmour(g,now):g.kind==='patrol'&&!guardOpening(g,now)&&facing<=100?.4:1,before=g.health;g.health=this.sideAdjustedHealth(g,Math.round(burst.amount*armour*cryptOpeningBonus(g,now)*guardianOpeningBonus(g,now)));const removed=before-g.health;if(!removed)continue;total+=removed;const contributors=this.contributors.get(index)??new Map<string,number>();contributors.set(id,now);this.contributors.set(index,contributors);g.hitEvent=this.event('impact',g,burst,now,removed,'retaliation',{defeated:g.health===0,armoured:armour<1,reaction:g.health===0?'defeat':armour<1?'block':'heavy'});if(!g.health)this.defeatEnemy(index,players,now);}
   if(this.pvpEnabled&&insidePvp(h)&&h.pvpShieldUntil<=now)for(const [other,rival] of players){if(other===id||rival.health<=0||!insidePvp(rival)||rival.pvpShieldUntil>now||alliesOnSupplyRun(h,rival)||!wardenCone(burst,burst.heading,rival)||!clearFootpath(burst,rival)||this.isDodging(rival,now))continue;h.pvpAt=rival.pvpAt=now;const result=this.damage(other,rival,burst.amount,now,burst,'retaliation'),bounty=result.defeated?collectBounty(h,rival,now):undefined;total+=result.removed;if(result.defeated){recordPlayerKill(h,now);this.onPlayerKill?.(id,other);}if(bounty)this.onBounty?.(id,other,bounty.reward);}
   h.combatEvent=this.event('affliction',h,burst,now,total,'warden-burst');}}
  private ambush(hero:CombatHero,target:Point&{heading?:number},now:number){const b=readPowers(hero.powers??'');if(b.nightstalker.markUntil<=now)return 0;const rear=behindTarget(hero,target);b.nightstalker.markUntil=0;b.uses.dread=(b.uses.dread??0)+1;hero.powers=JSON.stringify(b);hero.combatEvent=this.event('affliction',hero,target,now,0,rear?'dread-rear':'dread-front');return rear?.5:0;}
  private siphon(hero:CombatHero,from:Point,removed:number,now:number){if(removed<=0||readPowers(hero.powers??'').affliction.active!=='siphon'||!consumePower(hero,'dread',now))return;const amount=Math.max(0,Math.min(8,removed,maxHealth-hero.health));hero.health+=amount;hero.combatEvent=this.event('heal',hero,from,now,amount,'siphon');}

  private swordResult(hero:CombatHero,swingAt:number,now:number,outcome:SwordOutcome,amount=0,strong=false){if(!hero.powers)return;const b=readPowers(hero.powers);b.sword={at:now,swingAt,outcome,amount,strong};hero.powers=JSON.stringify(b);}
  private confirmEvade(hero:CombatHero,index:number,enemy:Goblin,now:number){const prismatic=this.prisms.evaded(hero,index,enemy,now);noteRidgeEvade(hero,index,enemy.changedAt,enemy.strike,now);noteWolfEvade(hero,index,enemy.changedAt,now);if(this.fullCamp&&index===1)noteCombatLesson(hero,'dodge');hero.combatEvent=this.event('dodged',hero,enemy,now,0,prismatic?'prismatic-evade':enemy.strike);this.counterOpening(hero,index,now);if(hero.powers)recordPower(hero as {powers:string},'wind');if(consumePower(hero,'wind',now))recordCombatPowerFeedback(hero,{kind:'evaded',at:now,x:hero.x,z:hero.z,amount:0,bonus:0});}
  private counterOpening(hero:CombatHero,target:number,now:number){if(!hero.powers)return;const b=readPowers(hero.powers);b.blade.dodges++;trainPerception(b.perception,'combat',target+':'+now,now);if(b.perception.insight){const p=b.perception,e=this.goblins[target],reading={target,at:now,until:now+6000,...(p.insightFocus==='duelist'?{strike:e.kind==='boar'?'charge' as const:e.kind==='wolf'?'lunge' as const:e.strike as import('./enemy-pattern').CreatureStrike,next:isPathTrialEnemy(e)?this.pathTrial.forecast(e):creatureAttack(e.kind,target,this.attackCount.get(target)??0,this.fullCamp,e.health)}:{})};if(p.insightFocus==='battlefield')p.readings=[reading,...(p.readings??[]).filter(r=>r.target!==target&&r.until>now)].slice(0,3);p.reading=reading;}b.blade.counterUntil=now+2000;b.blade.counterTarget=target;hero.powers=JSON.stringify(b);}
  collapseHit(id:string,hero:CombatHero,now:number,from:{x:number;z:number}){if(hero.health<=0||this.isDodging(hero,now))return;this.damage(id,hero,18,now,from,'vault-collapse');}
  environmentalHit(id:string,hero:CombatHero,amount:number,now:number,from:{x:number;z:number}){if(hero.health<=0||this.isDodging(hero,now))return;this.damage(id,hero,Math.ceil(amount*this.dungeonDamageScale),now,from,'dungeon-saw');}
  private damage(id:string,hero:CombatHero,amount:number,now:number,from:Point=hero,strike='sword'){
    if(testingFlags(hero).god)return {removed:0,defeated:false};
    if(id.startsWith('$prism:')){const hit=this.prisms.hit(id,amount,now);if(hit)hit.owner.combatEvent=this.event('affliction',hit.point,from,now,hit.removed,(hit.broken?'prism-shatter':'prism-hit')+(weaverState(hit.owner).prismMasteryAt===now?'-mastery':''));return {removed:0,defeated:false};}
    if(isDungeonEnemy(from as Goblin))amount=Math.ceil(amount*this.dungeonDamageScale);const rawAmount=amount;amount=armourDamage(hero,amount);const armourSaved=rawAmount-amount,side=this.vault.absorbSideWard(id,from as Goblin,amount);amount=side.remaining;const sourceIndex=this.goblins.indexOf(from as Goblin),blood=readPowers(hero.powers??''),woven=absorbFloatingWard(blood.weaver,hero,from,amount,now,sourceIndex>=0&&!['deer','training'].includes(this.goblins[sourceIndex].kind)?sourceIndex+':'+this.goblins[sourceIndex].changedAt+':'+strike:undefined),guardian=bondSide(hero)==='light'?absorbGuardian(blood.bondEvolution,woven.remaining,now):{remaining:woven.remaining,absorbed:0},aegis=absorbAegis(blood.warden,hero,from,guardian.remaining,now,sourceIndex>=0&&this.goblins[sourceIndex].kind!=='deer');amount=aegis.remaining;const ward=absorbBloodPrice(blood.bloodbound,amount,now);if(woven.absorbed||guardian.absorbed||ward.absorbed||aegis.absorbed){hero.powers=JSON.stringify(blood);amount=ward.remaining;}
    amount=this.shadows.absorb(id,hero,amount,now,sourceIndex);const dragonSaved=absorbDragonLandingWard(hero,amount,now);amount-=dragonSaved;const familiarBlocked=sourceIndex>=0&&!['deer','training'].includes(this.goblins[sourceIndex].kind)&&amount>0?playerFamiliarHelp(hero,'wolf','guard',sourceIndex+':'+this.goblins[sourceIndex].changedAt+':'+strike,now,amount,hero):0;amount-=familiarBlocked;const result={removed:Math.min(hero.health,amount),defeated:hero.health<=amount};
    hero.combatEvent=this.event('hurt',hero,from,now,Math.min(hero.health,amount),strike,{defeated:hero.health<=amount,weaverAbsorbed:woven.absorbed,weaverBroken:woven.broken,guardianAbsorbed:guardian.absorbed,absorbed:ward.absorbed,wardBroken:ward.broken,wardenAbsorbed:aegis.absorbed,timedDefence:aegis.timed,sideAbsorbed:side.absorbed+dragonSaved+familiarBlocked,armourSaved});
    if(sourceIndex>=0&&isPathTrialEnemy(this.goblins[sourceIndex]))this.pathTrial.hurt(id,hero,Math.min(hero.health,amount));if(from!==hero)noteBondHurt(hero,Math.min(hero.health,amount),now);hero.health=Math.max(0,hero.health-amount);hero.hitAt=now;if(sourceIndex>=0&&this.goblins[sourceIndex].kind!=='deer'&&result.removed>0&&!result.defeated&&hero.powers){const b=readPowers(hero.powers);b.bloodbound.damageSurvived=Math.min(1e8,b.bloodbound.damageSurvived+result.removed);hero.powers=JSON.stringify(b);}
    const pending=this.blows.get(id);if(pending){this.swordResult(hero,pending.started,now,'interrupted');this.blows.delete(id);}
    this.weaverTrial.blocked(id,hero,this.goblins[sourceIndex],woven.absorbed,now);if(hero.health===0){this.onHeroDefeated?.(id,{x:hero.x,z:hero.z});this.weaverTrial.end(id,hero,now,false,'Trial failed. Recover and return to the proving circle to retry.');
      if(hero.powers){const b=readPowers(hero.powers);clearBondEffects(b.bondEvolution);delete b.weaver.ward;delete b.weaver.prism;delete b.weaver.blade;delete b.weaver.studyWork;delete b.weaver.practiceWork;delete b.shadow.active;delete b.transformation;b.effects.beastform=0;clearWarden(b.warden);b.nightstalker.markUntil=0;b.bloodbound.shield=0;b.bloodbound.shieldUntil=0;hero.powers=JSON.stringify(b);}
      if(inDungeon(hero.x,hero.z))finishExpedition(hero,now,true);
      if(hero.rideMode==='ground')Object.assign(hero,dragonDefaults);
      Object.assign(hero,world.spawn,{health:maxHealth,castAt:0,pvpShieldUntil:0,dodgeAt:0,swingAt:0});
      this.remove(id);
    }
    return result;
  }

  private phase(goblin: Goblin, phase: string, now: number) {
    goblin.phase = phase; goblin.changedAt = now;
    if (phase !== 'tell'&&!(isDungeonEnemy(goblin)&&phase==='recover')&&!(goblin.kind==='patrol'&&phase==='recover')&&!(goblin.kind==='goblin'&&(phase==='recover'||goblin.strike==='duel-lunge'&&phase==='lunge'))) goblin.strike = '';
  }

  private step(goblin: Goblin, destination: Point, speed: number, dt: number) {
    const dx = destination.x - goblin.x, dz = destination.z - goblin.z;
    const travel = Math.hypot(dx,dz);
    if (travel < .1) return;
    goblin.heading = this.fullCamp&&this.goblins[0]===goblin?turnToward(goblin.heading,heading(goblin,destination),80,dt):heading(goblin,destination);
    const next = slide(goblin, { x: dx/travel, z: dz/travel, sprint: false }, Math.min(speed,travel/dt),dt);
    if(goblin.kind==='boar'&&inHuntingRefuge(next))return;
    goblin.x = next.x; goblin.z = next.z;
  }

  private updateGoblin(goblin: Goblin,index: number,players: ReadonlyMap<string, CombatHero>,now: number,dt: number,wildlifeObservers:ReadonlyMap<string,CombatHero>) {
    if(this.sleepingDungeonEnemies.has(goblin)){goblin.phase='reserve';return;}if(this.finishedDungeonEnemies.has(goblin)){goblin.health=0;goblin.phase='down';return;}
    if(this.miningEnemies.has(index)&&goblin.health<=0)return;
    if(this.raidControllers.get(index)?.(goblin,players,now,dt))return;
    if(isRescueRaider(goblin)&&(!goblin.health||this.rescue.state.phase!=='active'))return;const home=this.homes[index];if(isWeaverEnemy(goblin)){this.weaverTrial.updateEnemy(goblin,index,players,now,dt,this.prisms,(p,speed)=>this.step(goblin,p,speed,dt),(id,h,amount)=>{this.damage(id,h,amount,now,goblin,goblin.strike);},(kind,p,amount,strike)=>this.event(kind,p,goblin,now,amount,strike),h=>this.isDodging(h,now),h=>this.confirmEvade(h,index,goblin,now));return;}if(isPathTrialEnemy(goblin)){this.pathTrial.update(goblin,players,now,dt,(p,speed)=>this.step(goblin,p,speed,dt),(id,h,amount)=>{this.damage(id,h,amount,now,goblin,goblin.strike);},h=>this.isDodging(h,now),(id,h)=>{this.pathTrial.evade(id,h);this.confirmEvade(h,index,goblin,now);},(point,blocked)=>{goblin.attackEvent=this.event('attack',point,goblin,now,0,blocked?'arrow-blocked':goblin.strike);},this.poise.duration(index,goblin));return;}if(goblin.kind==='training')return;if(isDungeonEnemy(goblin)){if(['down','return'].includes(goblin.phase)){this.decay.clear(index);this.shadows.forgetFight(index);}if(goblin.phase==='stagger'&&now-goblin.changedAt>=this.poise.duration(index,goblin))this.phase(goblin,'recover',now);const previousTell=goblin.changedAt,previousGuardianPhase=goblin.kind==='vault-archon'?readGuardianTell(goblin.trail).phaseAt:0;this.vault.update(goblin,index,players,now,dt,(q,speed)=>this.step(goblin,q,speed,dt),(id,h,amount)=>{this.damage(id,h,amount,now,goblin,goblin.strike);},(id,h)=>this.confirmEvade(h,index,goblin,now),h=>this.isDodging(h,now),(q,blocked)=>{goblin.attackEvent=this.event('attack',q,goblin,now,0,blocked?'arrow-blocked':goblin.strike);},home,this.lastStandEnemies.has(index)?{active:this.lastStandActive,arena:inSanctum}:undefined);if(goblin.kind==='vault-archon'&&readGuardianTell(goblin.trail).phaseAt!==previousGuardianPhase)this.attackCount.set(index,0);if(goblin.phase==='tell'&&goblin.changedAt!==previousTell)this.attackCount.set(index,(this.attackCount.get(index)??0)+1);return;}
    const guardian=goblin.kind==='guardian',ranged=goblin.kind==='lookout'||goblin.kind==='sky-slinger';
    if(['return','down','reserve'].includes(goblin.phase)){this.decay.clear(index);this.shadows.forgetFight(index);}
    if(this.fullCamp&&index<3){if(['down','return'].includes(goblin.phase))this.footwork.clear(index);else if(goblin.phase==='stagger')this.footwork.interrupt(index);}
    if(goblin.phase==='stagger'){
      if(now-goblin.changedAt<this.poise.duration(index,goblin))return;
      this.phase(goblin,'recover',now);
    }
    if(goblin.phase==='down'&&goblin.encounterTag?.startsWith('elderwild-')){if(now-goblin.changedAt>=120000){Object.assign(goblin,newGoblin(home,goblin.kind));this.attackCount.delete(index);}return;}
    if(goblin.kind==='deer'){this.deer.update(goblin,home,wildlifeObservers,now,dt,(p,speed)=>this.step(goblin,p,speed,dt),this.goblins.filter(e=>e.kind==='wolf'));return;}
    players=this.prisms.opponents(players,goblin,index,now);
    if(goblin.kind==='wolf'){this.wolf.update(goblin,home,this.shadows.opponents(players),this.goblins,now,dt,(p,speed)=>this.step(goblin,p,speed,dt),(id,h)=>id.startsWith('$shadow:')?this.shadows.hit(id.slice(8),players,18,now):this.damage(id,h,18,now,goblin,'lunge'),h=>this.isDodging(h,now),h=>{noteWolfEvade(h,index,goblin.changedAt,now);recordWolfLungeDodge(h,index,goblin.changedAt);h.combatEvent=this.event('dodged',h,goblin,now,0,this.prisms.evaded(h,index,goblin,now)?'prismatic-evade':'lunge');this.counterOpening(h,index,now);},()=>{goblin.attackEvent=this.event('attack',goblin,goblin,now,0,'lunge');},prey=>{const amount=Math.min(12,prey.health);prey.health-=amount;prey.hitEvent=this.event('impact',prey,goblin,now,amount,'bite',{defeated:prey.health===0});this.phase(prey,prey.health?'flee':'down',now);},(this.prisms.focus(index,goblin)??this.shadows.focus(index,players,now))?.id);return;}
    if(goblin.kind==='boar'){let brain=this.boars.get(index);if(!brain){brain=new BoarBrain(index);this.boars.set(index,brain);}const opponents=new Map([...this.shadows.opponents(players)].filter(([,h])=>!inHuntingRefuge(h)&&h.health>0&&groundCombatTarget(h)));brain.update(goblin,home,opponents,now,dt,(p,speed)=>this.step(goblin,p,speed,dt),(id,h)=>id.startsWith('$shadow:')?this.shadows.hit(id.slice(8),players,20,now):this.damage(id,h,20,now,goblin,'charge'),h=>this.isDodging(h,now),h=>{noteWolfEvade(h,index,goblin.changedAt,now);h.combatEvent=this.event('dodged',h,goblin,now,0,this.prisms.evaded(h,index,goblin,now)?'prismatic-evade':'charge');this.counterOpening(h,index,now);},()=>{goblin.attackEvent=this.event('attack',goblin,goblin,now,0,'charge');},(this.prisms.focus(index,goblin)??this.shadows.focus(index,players,now))?.hero,target=>![...this.boars.entries()].some(([other,b])=>other!==index&&b.focus===target&&(['tell','charge'].includes(this.goblins[other].phase)||this.goblins[other].phase==='recover'&&now-this.goblins[other].changedAt<900)));return;}
    const campMember=this.fullCamp&&index<3;
    if(goblin.phase==='reserve')return;
    const leash=guardian?10:campMember&&goblin.kind==='patrol'?12:22, targetRadius=guardian?13:25;
    if(goblin.phase==='lunge'&&goblin.strike==='duel-lunge'){
     const before={x:goblin.x,z:goblin.z};this.step(goblin,{x:goblin.aimX,z:goblin.aimZ},duelistSpeed,dt);const contacts=this.lungeContacts.get(index)??new Set<string>();this.lungeContacts.set(index,contacts);this.shadows.hitArea(players,goblin,.85,27,now,contacts);
     for(const [id,hero] of players){if(hero.health<=0||contacts.has(id)||this.fullCamp&&(this.campEncounter.mask&1)&&inRetreatLane(hero))continue;const origin=this.dodgeOrigins.get(id),inside=segmentDistance(hero.x,hero.z,before,goblin)<=duelistWidth,escaped=origin&&origin.at>=goblin.changedAt-duelistWindup&&now-origin.at<=700&&segmentDistance(origin.x,origin.z,before,goblin)<=duelistWidth;
      if(!inside&&!escaped)continue;contacts.add(id);if(escaped&&!inside||this.isDodging(hero,now))this.confirmEvade(hero,index,goblin,now);else this.damage(id,hero,27,now,goblin,'duel-lunge');
     }
     if(distance(goblin,{x:goblin.aimX,z:goblin.aimZ})<.3||now-goblin.changedAt>=650)this.phase(goblin,'recover',now);return;
    }
    if (goblin.phase === 'down') {
      if(this.fullCamp&&index>=4&&!wreckFoeAt(home)&&!frontierFoeAt(home)&&!ironreachFoeAt(home))return;
      if(campMember&&(this.campEncounter.mask&(1<<index))&&now<this.campEncounter.resetAt)return;
      if (now-goblin.changedAt>=(goblin.trail?.startsWith('raider-')||goblin.encounterTag?.startsWith('elderwild-')||ironreachFoeAt(home)?120000:guardian?30000:respawnDelay)){Object.assign(goblin,newGoblin(home,goblin.kind));this.attackCount.delete(index);}
      return;
    }
    if (goblin.phase === 'return') {
      if (distance(goblin,home)<.45){Object.assign(goblin,newGoblin(home,goblin.kind));this.attackCount.delete(index);}
      else this.step(goblin,home,5.3,dt);
      return;
    }
    let target: CombatHero | undefined, gap = Infinity;
    for (const hero of [...players.values(),...this.shadows.targets(players)]) {
      if(this.fullCamp&&index<6&&index!==3&&(this.campEncounter.mask&1)&&inRetreatLane(hero))continue;
      if(campMember&&['idle','patrol','investigate'].includes(goblin.phase)&&hero.sneaking&&!creatureSees(goblin,hero))continue;
      const separation = distance(goblin,hero);
      if (hero.health>0&&distance(hero,home)<targetRadius&&separation<gap) { gap=separation;target=hero; }
    }
    const focus=this.prisms.focus(index,goblin)??this.shadows.focus(index,players,now);if(focus&&distance(focus.hero,home)<targetRadius&&distance(goblin,focus.hero)<=10){target=focus.hero;gap=distance(goblin,target);}
    const resting=['idle','patrol','investigate'].includes(goblin.phase),detection=ranged?11:guardian?8:8.5;
    if (distance(goblin,home)>leash||(!target&&!resting)) {
      this.contributors.delete(index);this.lootCredits.delete(index);this.guardPressure.delete(index);this.investigations.delete(index);this.phase(goblin,'return',now);return;
    }
    if(campMember&&resting){
      if(target&&gap<=detection){
        this.investigations.delete(index);
        for(let ally=0;ally<3;ally++){
          const other=this.goblins[ally];
          if(ally!==index&&other.health&&['idle','patrol','investigate'].includes(other.phase)&&distance(goblin,other)<14){
            this.investigations.set(ally,{x:target.x,z:target.z,until:now+7000});
            this.phase(other,'investigate',now);
          }
        }
      }else{
        const clue=this.investigations.get(index);
        if(clue&&clue.until>now&&distance(clue,home)<=leash){
          if(goblin.phase!=='investigate')this.phase(goblin,'investigate',now);
          this.step(goblin,clue,2.35,dt);return;
        }
        this.investigations.delete(index);
        const route=campRoles[index].route,waypoint=this.patrolWaypoints.get(index)??0,destination=route[waypoint%route.length];
        if(distance(goblin,destination)<.35){
          const pause=this.patrolPauses.get(index);if(pause===undefined)this.patrolPauses.set(index,now+1500+index*300);
          else if(now>=pause){this.patrolWaypoints.set(index,(waypoint+1)%route.length);this.patrolPauses.delete(index);}
          if(goblin.phase!=='idle')this.phase(goblin,'idle',now);
        }else{if(goblin.phase!=='patrol')this.phase(goblin,'patrol',now);this.step(goblin,destination,1.65,dt);}
        return;
      }
    }
    if (goblin.phase === 'tell') {
      const sweep = goblin.strike === 'sweep';
      if (now-goblin.changedAt<(attackWindup(goblin)))return;
      if(goblin.strike==='duel-lunge'){this.lungeContacts.set(index,new Set());goblin.attackEvent=this.event('attack',{x:goblin.aimX,z:goblin.aimZ},goblin,now,0,goblin.strike);this.phase(goblin,'lunge',now);return;}
      const hit = sweep ? goblin : {x:goblin.aimX,z:goblin.aimZ};
      const blocked=goblin.strike==='arrow'?arrowBlock(goblin,hit):undefined;
      goblin.attackEvent=this.event('attack',blocked??hit,goblin,now,0,blocked?'arrow-blocked':goblin.strike);
      if(blocked){if(this.fullCamp&&index===2)for(const hero of players.values())if(distance(hero,hit)<=attackRadius(goblin)&&arrowBlock(goblin,hero))noteCombatLesson(hero,'cover');this.phase(goblin,'recover',now);return;}
      this.shadows.hitArea(players,hit,attackRadius(goblin),guardian?32:ranged?19:goblin.kind==='patrol'?goblin.strike==='cleave'?32:sweep?18:22:sweep?18:24,now);
      let connected=false;
      for (const [id, hero] of players) {
        if(hero.health<=0)continue;
        if(this.fullCamp&&index<6&&index!==3&&(this.campEncounter.mask&1)&&inRetreatLane(hero))continue;
        const inside=distance(hero,hit)<=attackRadius(goblin),origin=this.dodgeOrigins.get(id);
        const movedClear=!inside&&origin&&origin.at>=goblin.changedAt&&now-origin.at<=700&&distance(origin,hit)<=attackRadius(goblin);
        if((inside&&this.isDodging(hero,now))||movedClear){
          this.confirmEvade(hero,index,goblin,now);
          continue;
        }
        if(!inside)continue;
        connected=true;this.damage(id,hero,guardian?32:ranged?19:goblin.kind==='patrol'?(goblin.strike==='cleave'?32:sweep?18:22):sweep?18:24,now,goblin,goblin.strike);
      }
      if(goblin.kind==='patrol'&&goblin.strike==='cleave')goblin.attackEvent=JSON.stringify({...JSON.parse(goblin.attackEvent!),missed:!connected});
      this.phase(goblin,'recover',now);
      return;
    }
    if (!target || (resting && gap > detection) || (goblin.phase === 'recover' && now-goblin.changedAt<recoveryDuration(goblin))) return;
    const nextStrike=creatureAttack(goblin.kind==='sky-slinger'?'lookout':goblin.kind,index,this.attackCount.get(index)??0,this.fullCamp);
    if(campMember&&index===1){const retreat=this.footwork.disengage(goblin,target,home,now,goblin.phase==='recover'&&['thrust','sweep'].includes(goblin.strike)?goblin.changedAt:-1);if(retreat){if(goblin.phase!=='retreat')this.phase(goblin,'retreat',now);this.step(goblin,retreat,2.8,dt);goblin.heading=heading(goblin,target);return;}}
    let duelReady=false;
    if(campMember&&index===1){const plan=this.footwork.duelist(goblin,target,home,now);duelReady=plan.ready;if(plan.destination){if(goblin.phase!=='circle')this.phase(goblin,'circle',now);this.step(goblin,plan.destination,2.8,dt);goblin.heading=heading(goblin,target);return;}}
    if(campMember&&ranged){const plan=this.footwork.archer(goblin,target,home,now);if(plan.mode==='retreat'){if(goblin.phase!=='retreat')this.phase(goblin,'retreat',now);this.step(goblin,plan.destination,3,dt);goblin.heading=heading(goblin,target);return;}if(plan.mode==='brace'){this.phase(goblin,'recover',now);return;}}
    if(ranged&&target&&arrowBlock(goblin,target)){
     const dx=target.x-goblin.x,dz=target.z-goblin.z,d=Math.hypot(dx,dz)||1,side=index%2?1:-1;
     const options=[1,-1].map(sign=>({x:goblin.x-dz/d*sign*side*2.8,z:goblin.z+dx/d*sign*side*2.8})).filter(p=>distance(p,home)<leash&&clearFootpath(goblin,p));
     const destination=options.find(p=>!arrowBlock(p,target))??options[0];if(destination){if(goblin.phase!=='chase')this.phase(goblin,'chase',now);this.step(goblin,destination,2.5,dt);goblin.heading=heading(goblin,target);}return;
    }
    if (ranged && !campMember && gap < 4.4 && distance(goblin,home) < 5) {
      this.phase(goblin,'chase',now);
      this.step(goblin,{ x: 2*goblin.x-target.x,z: 2*goblin.z-target.z },3,dt);
      goblin.heading=heading(goblin,target);
    } else if (gap > (ranged?13:guardian?3.25:campMember&&index===1?(nextStrike==='duel-lunge'?(duelReady?6:4):nextStrike==='sweep'?3.4:2.8):2.8)) {
      if (goblin.phase !== 'chase') this.phase(goblin,'chase',now);
      const flank=campMember&&goblin.kind==='goblin';
      const angle=heading(home,target)*Math.PI/180,side=index%2?1:-1;
      const destination=flank&&gap>4?{x:target.x+Math.cos(angle)*3.2*side,z:target.z-Math.sin(angle)*3.2*side}:target;
      this.step(goblin,destination,guardian?2.85:campMember&&index===0?2.45:flank?3.8:4.15,dt);
    } else {
      if(campMember&&index===0){const facing=heading(goblin,target),error=Math.abs(((facing-goblin.heading+540)%360+360)%360-180);if(error>45){if(goblin.phase!=='chase')this.phase(goblin,'chase',now);goblin.heading=turnToward(goblin.heading,facing,80,dt);return;}}
      this.phase(goblin,'tell',now);
      const count=this.attackCount.get(index)??0;
      goblin.strike=creatureAttack(goblin.kind==='sky-slinger'?'lookout':goblin.kind,index,count,this.fullCamp);
      this.attackCount.set(index,count+1);
      const travel=goblin.strike==='duel-lunge'?Math.min(1,duelistMaxTravel/Math.max(.01,gap)):1;goblin.aimX=goblin.x+(target.x-goblin.x)*travel;goblin.aimZ=goblin.z+(target.z-goblin.z)*travel;goblin.heading=campMember&&index===0?turnToward(goblin.heading,heading(goblin,target),80,dt):heading(goblin,target);
    }
  }
}

export function attackRadius(enemy:Goblin){
  if(isPathTrialEnemy(enemy))return trialMove(enemy).radius;
  return enemy.kind==='vault-gatekeeper'?gatekeeperRadius(enemy.strike):enemy.kind==='vault-archon'?(enemy.strike==='sweep'?4.6:enemy.strike==='arrow'?.85:3.1):enemy.kind==='vault-revenant'?cryptRadius(enemy):enemy.kind==='vault-warden'&&enemy.strike==='cleave'?2.3:enemy.strike==='duel-lunge'?duelistWidth:enemy.kind==='wolf'?.95:enemy.kind==='boar'||enemy.kind==='trial-beast'?1.2:enemy.kind==='guardian'?5.3:enemy.kind==='patrol'&&enemy.strike==='cleave'?2.3:enemy.strike==='sweep'?3.9:enemy.strike==='arrow'?1.45:1.75;
}

export function attackWindup(enemy: Goblin) {if(enemy.kind==='weaver-guard')return enemy.strike==='cleave'?6000:2100;if(enemy.kind==='weaver-scout')return 1400;
  if(isDungeonEnemy(enemy))return vaultWindup(enemy);
  if(isPathTrialEnemy(enemy))return trialMove(enemy).windup;
  return enemy.strike==='duel-lunge'?duelistWindup:enemy.kind==='wolf'?wolfWindup:enemy.kind==='boar'?1100:enemy.kind === 'patrol'?(enemy.strike==='cleave'?1400:enemy.strike==='sweep'?1150:900):enemy.kind === 'guardian' ? 1320 : enemy.strike === 'arrow' ? 1250 : enemy.strike === 'sweep' ? 1080 : 760;
}

// Only the current resolved attack can extend recovery; old event receipts cannot.
export function missedCleave(enemy:Goblin){if(enemy.strike!=='cleave'||enemy.phase!=='recover')return false;try{const event=JSON.parse(enemy.attackEvent??'');return event.strike==='cleave'&&event.at===enemy.changedAt&&event.missed===true;}catch{return false;}}
export const guardRecovery=(enemy:Goblin)=>enemy.strike==='cleave'?(missedCleave(enemy)?3000:2200):enemy.strike==='sweep'?1400:1000;
export function recoveryDuration(e:Goblin){if(isPathTrialEnemy(e))return trialMove(e).recovery;return isDungeonEnemy(e)?vaultRecovery(e):e.kind==='boar'?boarRecoveryMs:e.kind==='wolf'?wolfRecovery:e.kind==='patrol'?guardRecovery(e):e.kind==='lookout'?1400:e.strike==='duel-lunge'?duelistRecovery:1050;}
export function enemyRecoveryRemaining(e:Goblin,now:number){if(e.health<=0||e.phase!=='recover'||now<e.changedAt||e.kind==='patrol'&&now-e.changedAt<350)return 0;return Math.max(0,recoveryDuration(e)-(now-e.changedAt));}
export const guardOpening=(enemy:Goblin,now:number)=>enemy.kind==='patrol'&&(enemy.phase==='stagger'&&now-enemy.changedAt>=0&&now-enemy.changedAt<2250||enemy.phase==='recover'&&now-enemy.changedAt>=350&&now-enemy.changedAt<guardRecovery(enemy));

export function campSabotageStatus(hero:CombatHero,enemies:readonly Goblin[],state:ReturnType<typeof newCampEncounter>,now:number,fullCamp=true){
    const near=distance(hero,campBell)<=campBell.radius;
    let reason='';if(!fullCamp)reason='This bell is not available.';
    else if(state.alarmDisabled)reason='Alarm sabotaged · reinforcements will be delayed.';
    else if(state.alarmAt)reason='The alarm has already been raised this attempt.';
    else if(state.sabotageAt)reason='Someone is already cutting the bell rope.';
    else if(state.mask||enemies.slice(0,3).some(e=>!e.health||['down','return'].includes(e.phase)))reason='Sabotage the bell before the camp fight begins.';
    else if(hero.health<=0||hero.castAt||(hero as {woodcutTree?:string}).woodcutTree||!quietApproach(hero))reason='Sheathe your sword and crouch on foot before cutting the rope.';
    else if(enemies.some(e=>creatureSees(e,hero)))reason='You have been spotted. Wait for an unseen approach.';
    return {near,reason,ready:!reason};
}
