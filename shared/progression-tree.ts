import {bondAbilities,bondRequirements,bondEvolutionReady} from './bond-evolution';
import {wolfTrialStatus} from './familiar-model';
import {perceptionView} from './perception';import {perceptionSources,battleInsightReady,insightEvolutionReady,insightFocuses,insightCounterGoal,type PerceptionSource} from './perception-model';
import {allegiance,alignmentBlock} from './allegiance';
import {pathways,readPowers,trackerStats,type PathId,type PowerOwner} from './powers';
import {bladeAbilities,bladeRequirements,bladeReady,sharedDawnReady} from './blade-mastery';
import {stillwaterAbilities,stillwaterRequirements,stillwaterReady} from './stillwater';
import {ironwoodAbilities,ironwoodRequirements,ironwoodReady} from './ironwood';
import {darkAbilities,darkRequirements,darkReady,type DarkAbility} from './affliction';
import {defensiveMastery} from './dread-warden';
import {vitalityLevel} from './bloodbound';
import {weaverReady} from './lightweaver-progression';
import {kindnessStatus} from './kindness';

export type TreeState='learned'|'available'|'locked'|'sealed'|'planned';
export type TreeGroup='Combat'|'Light'|'Darkness'|'Gathering'|'Magic'|'Craft & social';
export type TreeNode={id:string;name:string;description:string;state:TreeState;column:number;row:number;parents:string[];requirements:string[];path?:PathId;target?:string;automatic?:boolean};
type Family={id:string;name:string;group:TreeGroup;origin:string;stages:string[];path?:PathId};
const planned=(id:string,name:string,group:TreeGroup,origin:string,...stages:string[]):Family=>({id,name,group,origin,stages});
export const treeFamilies:Family[]=[
 {id:'lightweaver',name:'Lightweaver',group:'Light',origin:'Light oath, three lessons and five controlled manifestations across three forms.',stages:[],path:'lightweaver'},
 {id:'kindred',name:'Kindred Keeper',group:'Light',origin:'Light oath + Kindness 1 + Bonding level 2 + companion care + Dawn Grove encounter.',stages:['Guardian Bond','Companion Scout'],path:'kindred'},
 {id:'beastform',name:'Beast Within',group:'Darkness',origin:'Darkness oath + wolf imprint + successful bites in beast form.',stages:['Moonfang','Apex Wolf'],path:'beastform'},
 {id:'blade',name:'Blade Master',group:'Combat',origin:'Sword practice, precise impacts and real evasions.',stages:[],path:'blade'},
 planned('juggernaut','Juggernaut','Combat','Survive and block meaningful enemy attacks.','Iron Skin','Unstoppable','Living Fortress'),
 planned('ironfist','Iron Fist','Combat','Develop unarmed fighting technique.','Crushing Blow','Shockwave Punch','Titan Fist'),
 planned('eagleeye','Eagle Eye','Combat','Practise accurate ranged attacks.','True Aim','Piercing Shot','Horizon Strike'),
 {id:'wind',name:'Wind Dancer',group:'Combat',origin:'Evade real creature attacks.',stages:['Afterimage','Phantom Speed'],path:'wind'},
 planned('berserker','Berserker','Combat','Survive difficult fights while injured.','Battle Fury','Pain Conversion','Blood Frenzy'),
 planned('guardian','Guardian','Combat','Protect other players from danger.','Intercept','Shared Shield','Last Bastion'),
 planned('dragoon','Dragoon','Combat','Develop polearm technique.','Lunging Strike','Sky Leap','Falling Star'),
 {id:'radiant',name:'Dawn Duelist',group:'Light',origin:'Light oath + sword mastery + successful evasions.',stages:[],path:'blade'},
 planned('luminant','Luminant','Light','Study healing and restore others.','Healing Touch','Cleansing Light','Radiant Ascension'),
 planned('sanctuary','Sanctuary Keeper','Light','Protect and shelter other players.','Sacred Barrier','Sanctuary','Dawn Sanctuary'),
 planned('lightbearer','Lightbearer','Light','Reveal hazards and guide others to safety.','Guiding Spark','Revealing Light','Radiant Horizon'),
 {id:'dread',name:'Darkness pathways',group:'Darkness',origin:'Darkness oath + earned Evil; each technique has its own requirements.',stages:[],path:'dread'},
 planned('necromancer','Necromancer','Darkness','Explore spiritual remnants and develop eligible bonds.','Grave Whisper','Raise Fallen','Legion of Souls'),
 planned('plague','Plaguebearer','Darkness','Study poisons and their consequences.','Toxic Touch','Contagion','Plague Dominion'),
 planned('void','Voidwalker','Darkness','Explore unstable passages.','Void Sight','Void Step','Abyssal Collapse'),
 planned('nightmare','Nightmare Weaver','Darkness','Study illusion and fear.','Fear Whisper','Dream Prison','Nightmare Realm'),
 planned('soulbinder','Soulbinder','Darkness','Develop connections to eligible spirits.','Soul Sight','Spirit Chains','Soul Dominion'),
 planned('pact','Pactbound','Darkness','Fulfil clearly stated magical bargains.','Dark Bargain','Contract Magic','Pact Sovereign'),
 planned('deathless','Deathless','Darkness','Survive exceptional near-death challenges.','Last Breath','Death Defiance','Undying Champion'),
 {id:'perception',name:'Perception · shared attribute',group:'Gathering',origin:'One attribute, developed through observation across different activities.',stages:[]},
 {id:'stillwater',name:'Stillwater',group:'Gathering',origin:'Fish patiently and land empowered catches.',stages:[],path:'stillwater'},
 {id:'ironwood',name:'Ironwood',group:'Gathering',origin:'Fell trees and practise empowered, well-timed axe impacts.',stages:[],path:'ironwood'},
 planned('earth','Deep Earth','Gathering','Mine and explore underground.','Ore Sense','Tremor Sense','Stone Titan'),
 {id:'tracker',name:'Primal Hunter · Tracker',group:'Gathering',origin:'Help defeat beasts and develop Hunting.',stages:['Predator Instinct','Apex Predator'],path:'tracker'},
 planned('verdant','Verdant Warden','Gathering','Grow and restore vegetation.','Rapid Growth','Entangling Roots','Living Forest'),
 planned('tideborn','Tideborn','Gathering','Swim and explore underwater.','Water Breathing','Current Walk','Ocean Form'),
 planned('beastmaster','Beastmaster','Gathering','Care for and cooperate with living familiars.','Animal Bond','Shared Senses','Primal Pack'),
 {id:'wayfinder',name:'Wayfinder',group:'Gathering',origin:'Discover dangerous regions.',stages:['Hidden Paths','Horizon Step'],path:'wayfinder'},
 {id:'skyborn',name:'Skyborn',group:'Gathering',origin:'Practise flying with your dragon.',stages:['Dragon Link','Sky Sovereign'],path:'skyborn'},
 {id:'fieldcraft',name:'Campcraft',group:'Gathering',origin:'Combine Hunting and Cooking.',stages:['Trail Shelter','Expedition Camp'],path:'fieldcraft'},
 planned('fire','Pyromancer','Magic','Study flame and learn to control it.','Firebolt','Flame Nova','Inferno Dominion'),
 planned('ice','Cryomancer','Magic','Study frost and cold.','Frost Touch','Ice Prison','Eternal Winter'),
 planned('storm','Stormcaller','Magic','Study storms and electrical charge.','Static Charge','Chain Lightning','Thunder God'),
 planned('water','Tide Weaver','Magic','Study water and its movement.','Water Lash','Healing Current','Tidal Sovereign'),
 planned('geomancer','Geomancer','Magic','Combine earth study and practical excavation.','Stone Spike','Earthwall','Mountain’s Wrath'),
 planned('air','Aeromancer','Magic','Study wind and aerial movement.','Windblade','Cyclone','Tempest Form'),
 planned('mind','Mindwalker','Magic','Meditate and practise concentration.','Mental Shield','Telekinesis','Astral Projection'),
 planned('smith','Master Smith','Craft & social','Forge and improve equipment.','Perfect Temper','Enchanted Steel','Living Weapon'),
 planned('alchemy','Alchemist','Craft & social','Prepare and study mixtures.','Potent Mixture','Transmutation','Philosopher’s Craft'),
 {id:'feast',name:'Feastweaver · Hearthkeeper',group:'Craft & social',origin:'Cook and help other players recover.',stages:['Battle Feast','Banquet of Heroes']},
 planned('fate','Fate Gambler','Craft & social','Develop Luck through bounded risks.','Lucky Break','Probability Twist','Fortune’s Hand'),
 planned('trade','Silver Tongue','Craft & social','Trade and fulfil negotiations.','Appraise Intent','Persuasive Aura','King’s Bargain'),
 planned('artificer','Artificer','Craft & social','Build useful devices.','Mechanical Trap','Arcane Construct','Living Machine'),
 planned('runes','Runesmith','Craft & social','Study and inscribe runes.','Minor Rune','Rune Fusion','Legendary Inscription'),
 {id:'shadowhand',name:'Shadowhand',group:'Craft & social',origin:'Develop Stealth through successful stealing.',stages:['Silent Touch','Ghost Hand'],path:'shadowhand'},
];
const req=(items:{name:string;have:number;need:number}[])=>items.map(r=>`${r.name}: ${Math.floor(r.have)} / ${r.need}`);
export function progressionTree(owner:PowerOwner,id:string):{family:Family;nodes:TreeNode[]}{
 const family=treeFamilies.find(f=>f.id===id)??treeFamilies[0],b=readPowers(owner.powers),nodes:TreeNode[]=[];
 const add=(id:string,name:string,description:string,state:TreeState,column:number,row:number,parents:string[]=[],requirements:string[]=[],path=family.path,target?:string,automatic=false)=>nodes.push({id,name,description,state,column,row,parents,requirements,path,target,automatic});
 const state=(owned:boolean,ready:boolean,sealed=false):TreeState=>sealed?'sealed':owned?'learned':ready?'available':'locked';
 const base=(path:PathId,row=0)=>{const p=pathways.find(p=>p.id===path)!,owned=b.learned.includes(path);const sealed=(path==='kindred'&&allegiance(owner).side==='darkness')||(path==='beastform'&&allegiance(owner).side==='light');let ready=!sealed&&b.counts[path]>=p.goal;if(path==='dread'&&alignmentBlock(owner,'darkness'))ready=false;
  if(path==='shadowhand')ready&&=(owner.stealth??0)>=10;
  if(path==='tracker'||path==='fieldcraft'){const s=trackerStats(owner);ready&&=s.hunting>=10&&(path!=='fieldcraft'||s.cooking>=5);}
  add(path,p.ability,p.description,state(owned,ready,sealed||path==='dread'&&allegiance(owner).side==='light'),0,row,[],path==='beastform'?wolfTrialStatus(owner).requirements.map(r=>`${r.label}: ${Math.min(r.have,r.need)} / ${r.need}`):[`${p.action}: ${Math.floor(b.counts[path])} / ${p.goal}`],path);return owned;
 };
 if(family.id==='lightweaver'){
  const w=b.weaver,sealed=allegiance(owner).side==='darkness';
  add('lightweaver','Floating Ward','Form a frontal ward in 2.6 seconds. Holds for 6 seconds or 30 damage. Rear attacks bypass it; other spells cannot be cast while maintaining it.',state(w.accepted,weaverReady(w)&&allegiance(owner).side==='light',sealed),0,0,[],[`Magic Knowledge lessons: ${w.study} / 3`,`Stable manifestations: ${w.practice} / 5`,`Different forms: ${w.forms.length} / 3`,'Explicit permanent acceptance required.'],'lightweaver');
  add('luminous-blade','Luminous Blade','Form a floating sword, then direct it at your selected enemy within 9m. Other spells are locked while summoned.',state(w.bladeAccepted,w.accepted,sealed),1,1,['lightweaver'],['Floating Ward accepted · Explicit acceptance required'],'lightweaver');
  add('luminous-control','Controlled Edge','Real blade impacts improve future strikes from 18 to 22 damage.',state(w.bladeAccepted&&w.bladeHits>=10,false,sealed),2,1,['luminous-blade'],[`Successful creature hits: ${w.bladeHits} / 10`],'lightweaver',undefined,true);
  add('luminous-charge','Charged Luminous Strike','A separate hotbar ability: charge for 1.2 seconds, then deal double blade damage. Damage or dodging interrupts.',state(w.chargedAccepted,w.bladeAccepted&&w.bladeHits>=20,sealed),3,1,['luminous-control'],[`Successful creature hits: ${w.bladeHits} / 20`,'Explicit acceptance required'],'lightweaver');
  add('prismatic','Prismatic Construct','Place a destructible distraction within 8m. Bosses ignore it. Requires explicit acceptance.',state(w.prismAccepted,w.accepted,sealed),1,2,['lightweaver'],['Floating Ward accepted · Explicit acceptance required'],'lightweaver');
  add('prismatic-focus','Resilient Pattern','Future prisms gain 45 HP at 5 assisted evasions and 60 HP at 15.',state(w.prismAccepted&&w.prismEvades>=5,false,sealed),2,2,['prismatic'],[`Real attacks aimed at your prism evaded: ${w.prismEvades} / 5`],'lightweaver',undefined,true);
  add('woven-focus','Woven Focus','Future casts absorb up to 36 frontal damage.',state(w.accepted&&w.blocks>=10,false,sealed),1,0,['lightweaver'],[`Distinct creature attacks blocked: ${w.blocks} / 10`],'lightweaver',undefined,true);
  add('woven-mastery','Woven Mastery','Future casts absorb up to 42 frontal damage.',state(w.accepted&&w.blocks>=30,false,sealed),2,0,['woven-focus'],[`Distinct creature attacks blocked: ${w.blocks} / 30`],'lightweaver',undefined,true);
 }else if(family.id==='kindred'||family.id==='beastform'){
  const path=family.id,learned=base(path),stage=path==='kindred'?'guardian':'moonfang',a=bondAbilities[stage],sealed=allegiance(owner).side===(path==='kindred'?'darkness':'light');add(stage,a.name,a.description,state(b.bondEvolution[stage].accepted,learned&&bondEvolutionReady(stage,b.bondEvolution),sealed),1,0,[path],req(bondRequirements(stage,b.bondEvolution)),path,`[data-bond-stage="${stage}"]`);add('future-bond',family.stages[1],'Future expression · not implemented.','planned',2,0,[stage],['Design preview only.']);
 }else if(family.id==='blade'||family.id==='radiant'){
  const learned=base('blade',1),s=b.blade,light=allegiance(owner).side==='light',sealed=allegiance(owner).side==='darkness';
  for(const [stage,row] of [['counter',0],['breaker',1],['radiant',2]] as const){const a=bladeAbilities[stage];add(stage,a.name,a.description,state(learned&&s.learned.includes(stage),learned&&bladeReady(stage,s,b.counts.blade)&&(stage!=='radiant'||light),stage==='radiant'&&sealed),1,row,['blade'],[...req(bladeRequirements(stage,s,b.counts.blade)),...(stage==='radiant'?['Light oath required']:[])],'blade',`[data-blade-stage="${stage}"]`);}
  const radiant=learned&&s.learned.includes('radiant');
  add('radiant-5','Focused Light','Your next counters gain +60% damage and restore up to 9 HP.',state(radiant&&s.radiantHits>=5,false,sealed),2,2,['radiant'],[`Clean Radiant counters: ${s.radiantHits} / 5`],'blade','.radiant-mastery',true);
  add('radiant-15','Practised Light','Your next counters gain +70% damage and restore up to 10 HP.',state(radiant&&s.radiantHits>=15,false,sealed),3,2,['radiant-5'],[`Clean Radiant counters: ${s.radiantHits} / 15`],'blade','.radiant-mastery',true);
  for(const [focus,row,name,description] of [['dawnblade',1.5,'Dawnblade','+100% damage and up to 6 HP restored. Permanently closes Merciful Light.'],['mercy',2.5,'Merciful Light','+70% damage and up to 16 HP restored. Permanently closes Dawnblade.']] as const)add(focus,name,description,state(radiant&&s.radiantFocus===focus,radiant&&light&&s.radiantHits>=30&&!s.radiantFocus,sealed||!!s.radiantFocus&&s.radiantFocus!==focus),4,row,['radiant-15'],[`Clean Radiant counters: ${s.radiantHits} / 30`,'Light oath · permanent exclusive choice'],'blade',`[data-radiant-focus="${focus}"]`);
  add('shared-dawn','Shared Dawn','A clean Radiant counter also heals one nearby injured player for up to 6 HP. Develops by helping other players recover.',state(learned&&s.sharedDawn,learned&&light&&sharedDawnReady(s),sealed||s.radiantFocus==='dawnblade'),5,2.5,['mercy'],['Merciful Light required',`Clean Radiant counters: ${s.radiantHits} / 30`,`Meaningful Hearthkeeper comforts: ${s.radiantCare} / 10`],'blade','[data-manifestation="shared-dawn"]');
 }else if(family.id==='perception'){
  const v=perceptionView(owner,Date.now());
  (Object.keys(perceptionSources) as PerceptionSource[]).forEach((source,row)=>add('observe-'+source,perceptionSources[source].name,`${perceptionSources[source].xp} Perception XP per qualifying observation. No XP for empty inputs.`,state(v.sources[source]>0,false),0,row,[],[`Successful observations: ${v.sources[source]}`],undefined,undefined,true));
  add('perception',`Perception ${v.level}`,'A shared attribute that develops independently of spell acceptance. It improves awareness across combat, gathering and exploration.',state(v.xp>0,false),1,1.5,['observe-fishing','observe-combat','observe-gathering','observe-exploration'],[`Total XP: ${v.xp} / ${v.next}`,`Base awareness range: ${(v.level?Math.min(20,8+v.level*.4):0).toFixed(1)}m`,'This is an attribute, not another hotbar power.'],'stillwater','.perception-character-note',true);
  add('awareness','Combat awareness','Extra cues identify nearby unobstructed creature attack tells and recovery openings. Basic combat warnings remain available to everyone.',state(v.level>0||b.learned.includes('stillwater')&&b.stillwater.learned.includes('perfect'),false),2,1.5,['perception','perfect-focus'],['Perception provides base awareness; Perfect Stillness is an optional temporary boost.','No damage increase, automatic dodge or hidden-target wall vision.'],'stillwater','.perception-character-note',true);
  add('battle-insight','Battle Insight','After a genuine creature evasion, read that creature’s real recovery opening. A passive manifestation; no extra hotkey or damage bonus.',state(b.perception.insight,battleInsightReady(b.perception)),3,1.5,['awareness','observe-combat'],[`Base Perception: ${v.level} / 3`,`Successful attack reads: ${b.perception.sources.combat} / 8`,'Both oaths may accept. Temporary focus cannot replace base Perception.'],'wind','[data-manifestation="battle-insight"]');
  add('insight-mastery','Recovery mastery','Land a clean sword hit during an earned recovery reading. Only one mastery point is awarded per reading.',state(b.perception.insight&&b.perception.insightCounters>=insightCounterGoal,false),4,1.5,['battle-insight'],[`Clean recovery counters: ${b.perception.insightCounters} / ${insightCounterGoal}`],'wind','.insight-mastery',true);
  for(const [focus,row] of [['duelist',.5],['battlefield',2.5]] as const){const a=insightFocuses[focus];add('insight-'+focus,a.name,a.description,state(b.perception.insightFocus===focus,insightEvolutionReady(b.perception),!!b.perception.insightFocus&&b.perception.insightFocus!==focus),5,row,['insight-mastery'],['Battle Insight accepted',`Clean recovery counters: ${b.perception.insightCounters} / ${insightCounterGoal}`,'Permanent choice · the other branch closes.'],'wind',`[data-insight-focus="${focus}"]`);}
  add('perfect-focus','Perfect Stillness focus','The learned power heightens effective Perception by 4–8 after 2 undisturbed seconds. Movement or damage breaks focus for the rest of this cast.',state(b.learned.includes('stillwater')&&b.stillwater.learned.includes('perfect'),b.learned.includes('stillwater')&&stillwaterReady('perfect',b.stillwater,owner.patience??0)),1,3.5,[],['Learn and activate Perfect Stillness.','Cross-activity benefit; Perception exists without this power.'],'stillwater','[data-stillwater-stage="perfect"]');
 }else if(family.id==='stillwater'){
  const learned=base('stillwater');for(const [stage,col] of [['ripple',1],['perfect',2]] as const)add(stage,stillwaterAbilities[stage].name,stillwaterAbilities[stage].description,state(learned&&b.stillwater.learned.includes(stage),learned&&stillwaterReady(stage,b.stillwater,owner.patience??0)),col,0,[col===1?'stillwater':'ripple'],req(stillwaterRequirements(stage,b.stillwater,owner.patience??0)),'stillwater',`[data-stillwater-stage="${stage}"]`);
 }else if(family.id==='ironwood'){
  const learned=base('ironwood');for(const [stage,col] of [['grain',1],['heart',2]] as const)add(stage,ironwoodAbilities[stage].name,ironwoodAbilities[stage].description,state(learned&&b.ironwood.learned.includes(stage),learned&&ironwoodReady(stage,b.ironwood,owner.woodcutting??0)),col,0,[col===1?'ironwood':'grain'],req(ironwoodRequirements(stage,b.ironwood,owner.woodcutting??0)),'ironwood',`[data-ironwood-stage="${stage}"]`);
 }else if(family.id==='dread'){
  const learned=base('dread',3),sealed=allegiance(owner).side==='light',mastery=defensiveMastery(b.blade.dodges,b.warden),vitality=vitalityLevel(b.bloodbound);
  const stages:[DarkAbility,number,number,string][]=[['bloodprice',1,0,'dread'],['shadowstep',1,2,'dread'],['dreadmark',2,2,'dread'],['blackaegis',1,4,'dread'],['retaliation',2,4,'blackaegis'],['withering',1,6,'dread'],['harvest',2,6,'withering']];
  for(const [stage,col,row,parent] of stages){const a=darkAbilities[stage];add(stage,a.name,a.description,state(learned&&b.affliction.learned.includes(stage),learned&&!alignmentBlock(owner,'darkness')&&darkReady(stage,b.affliction,b.dark.evil,b.counts.blade,vitality,owner.stealth??0,mastery,b.warden.timedBlocks),sealed),col,row,[parent],req(darkRequirements(stage,b.affliction,b.dark.evil,b.counts.blade,vitality,owner.stealth??0,mastery,b.warden.timedBlocks)),'dread',`[data-dark-stage="${stage}"]`);}
  const hunting=trackerStats(owner).hunting;add('claim-shadow','Claim Shadow','Bind an eligible defeated boar or wolf; summon one companion at a time.',state(b.shadow.accepted,!alignmentBlock(owner,'darkness')&&b.dark.evil>=3&&hunting>=10,sealed),1,8,[],[`Evil: ${b.dark.evil} / 3`,`Hunting: ${hunting} / 10`,'Independent awakening; does not require Siphon Strike.'],'dread','.shadow-sovereign');
 }else if(family.id==='feast'){
  const k=kindnessStatus(owner);add('hearthkeeper','Hearthkeeper','Your completed trail roasts comfort nearby resting players. Speak to Alden to accept.',state(k.accepted,k.eligible),0,0,[],[`Kindness: ${k.points} / 3`,`Cooking: ${k.cooking} / 5`]);
  family.stages.forEach((name,i)=>add(`future-${i}`,name,'Planned development. This power is not available in the current game.','planned',i+1,0,[i?'future-'+(i-1):'hearthkeeper'],['Design preview · no unlock requirement has been implemented.'],undefined));
 }else{
  if(family.path)base(family.path);
  const sealed=family.group==='Light'&&allegiance(owner).side==='darkness'||family.group==='Darkness'&&allegiance(owner).side==='light';
  family.stages.forEach((name,i)=>add(`future-${i}`,name,'A proposed future expression of this pathway. Not implemented or obtainable yet.','planned',i+(family.path?1:0),0,i?['future-'+(i-1)]:family.path?[family.path]:[],[family.origin,'Design preview; the arrows describe a proposed direction, not confirmed unlock requirements.',...(sealed?['Opposite oath would seal this pathway.']:[])],undefined));
 }
 for(const node of nodes)if(node.state==='planned')delete node.path;
 return {family,nodes};
}
