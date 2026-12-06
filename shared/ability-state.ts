import {prismCastBlock} from './prismatic';
import {prismHeld,wardHeld,wardCastBlock,bladeHeld,luminousCastBlock} from './lightweaver-progression';
import {bondCastBlock} from './bond-evolution';
import {kindredTarget} from './kindred-bond';
import {transforming} from './transformation-model';
import {familiarBook,bondSide,wolfForm,wolfTrialBlock} from './familiar-model';
import type {PowerOwner,PowerBook} from './powers';
import {abilityReadyAt,abilityIsActive,type SlottedAbility} from './ability-loadout';
import {allegiance,alignmentBlock} from './allegiance';
import {swingTiming} from './blade-mastery';
import {indoors} from './world';
import {nearFieldCamp,recentCombat} from './field-camp';
import {fishingSpotPreview} from './fishing-spots';
import {timberTrees} from './timber-layout';
import {bloodPrice} from './bloodbound';

const alignmentCache=new WeakMap<PowerOwner,{powers:string;fish?:string;dark:string;side:ReturnType<typeof allegiance>['side']}>();
function alignment(h:PowerOwner){const old=alignmentCache.get(h);if(old&&old.powers===h.powers&&old.fish===h.fishCollection)return old;const value={powers:h.powers,fish:h.fishCollection,dark:alignmentBlock(h,'darkness'),side:allegiance(h).side};alignmentCache.set(h,value);return value;}

/** Shared by authoritative casts and the hotbar. Target landing validity is checked separately. */
export function abilityCastBlock(h:PowerOwner,b:PowerBook,a:SlottedAbility,now:number){
 if(a.key==='lightweaver:prism')return prismCastBlock(h,b,now);if(prismHeld(b.weaver,now))return 'Release Prismatic Construct before using another spell.';
 if(a.path==='lightweaver')return a.stage?luminousCastBlock(h,b,a.stage,now):wardCastBlock(h,b,now);
 if(bladeHeld(b.weaver,now))return 'Maintaining Luminous Blade prevents other spellcasting. Release it in the Lightweaver journal.';
 if(wardHeld(b.weaver,now))return 'Maintaining Floating Ward prevents other spellcasting. Release it with its hotkey.';
 if(transforming(h,now))return 'Transformation in progress. Let the wolf sigil finish.';
 if(a.key==='kindred:guardian'||a.key==='beastform:moonfang')return bondCastBlock(h,b,a.stage as 'guardian'|'moonfang',now);
 if(wolfForm(h,now))return a.path==='beastform'?'':'Return to human form before casting another ability.';
 const path=a.path,stage=a.stage,striking=(h.swingAt??0)>0&&now-(h.swingAt??0)<swingTiming(h).recovery,dodging=(h.dodgeAt??0)>0&&now-(h.dodgeAt??0)<450;
 if(!b.testingAbilities&&(path==='tracker'||path==='fieldcraft')&&b.counts[path]<10)return path==='tracker'?'Reach Hunting 10 to earn Hunter’s Instinct.':'Reach Hunting 10 and Cooking 5 to earn Field Dressing.';
 if(!b.testingAbilities&&path==='shadowhand'&&(h.stealth??0)<10)return 'Reach Stealth 10 to earn Light Fingers.';
 if(path==='kindred'||path==='beastform'){if(bondSide(h)!==(path==='kindred'?'light':'darkness'))return 'Your oath seals this bonding pathway.';if(indoors(h.x,h.z)||h.castAt||h.woodcutTree||striking||dodging)return 'Finish your action and step outdoors before using a bonding power.';if(path==='kindred'&&Math.hypot(kindredTarget(h,now).x-h.x,kindredTarget(h,now).z-h.z)>6)return 'Your companion is staying too far away. Ask it to Follow first.';if(path==='kindred'&&(!familiarBook(h).active||h.health>=100))return 'Call a companion and wait until you need healing.';if(path==='beastform'){const trial=wolfTrialBlock(h);if(trial)return trial;}}
 if(path==='dread'){const lock=alignment(h).dark;if(lock)return lock;}
 if(path==='blade'&&stage==='radiant'&&alignment(h).side!=='light')return 'Radiant Reversal requires the Light oath.';
 const selected=path==='blade'?b.blade.selected:path==='stillwater'?b.stillwater.selected:path==='ironwood'?b.ironwood.selected:undefined;
 if(selected&&selected!==stage&&(b.effects[path]??0)>now)return 'Finish this pathway’s active power before casting a different ability.';
 if(path==='dread'&&b.affliction.selected!==stage&&striking)return 'Finish your strike before switching Darkness abilities.';
 if(b.warden.braceUntil>now&&!(path==='dread'&&stage==='retaliation'))return 'Finish bracing or release Retaliation before using another power.';
 if(h.health<=0)return 'You cannot use powers while defeated.';
 if(abilityReadyAt(b,a)>now)return a.name+' is cooling down.';
 if((path==='tracker'||path==='fieldcraft')&&(indoors(h.x,h.z)||h.castAt||h.woodcutTree))return 'Finish your activity and step outdoors to use this Tracker power.';
 if(path==='fieldcraft'&&(!nearFieldCamp(h)||recentCombat(h,now)))return 'Visit the Boar Glade trail campfire and wait 8 seconds after combat to use Field Dressing.';
 if(path==='skyborn'&&h.rideMode!=='air')return 'Use Aerial Reflex while flying with Unka.';
 if(path!=='skyborn'&&h.rideMode!=='off')return 'Dismount Unka to use this power.';
 if(path==='shadowhand'&&(h.swordDrawn||!h.sneaking||h.castAt||h.woodcutTree))return 'Sheathe your sword, crouch with C, and finish your activity before using Light Fingers.';
 if(path==='dread'&&(!['shadowstep','blackaegis','retaliation'].includes(stage??'')&&!h.swordDrawn||h.castAt||h.woodcutTree||indoors(h.x,h.z)))return 'Draw your sword outdoors and finish your current activity to use this Darkness ability.';
 if(path==='dread'&&!['withering','bloodprice','shadowstep','dreadmark','blackaegis','retaliation'].includes(stage??'')&&h.health>=100)return 'Your health is already full. Save Siphon Strike for when you are hurt.';
 if(path==='blade'&&!h.swordDrawn)return 'Draw your sword with X first.';
 if(path==='stillwater'&&(h.moving||h.castAt))return 'Stand still and use '+a.name+' before casting.';
 if(path==='dread'&&['blackaegis','retaliation'].includes(stage??'')){
  if(striking||dodging)return 'Finish your strike or dodge before using Dread Warden.';
  if(stage==='retaliation'&&(b.warden.charge<=0||b.warden.chargeUntil<=now))return 'No stored damage. Time Black Aegis against a frontal hit, then release within 6s.';
 }
 if(path==='dread'&&stage==='shadowstep'&&(striking||dodging))return 'Finish your strike or dodge before Shadow Step.';
 if(path==='dread'&&stage==='dreadmark'&&striking)return 'Finish your strike before preparing Dread Mark.';
 if(path==='dread'&&stage==='bloodprice'){if(h.health<=bloodPrice.cost)return 'Blood Price needs more than 12 HP. It can leave you near defeat.';if(striking)return 'Finish your sword strike before paying Blood Price.';}
 if(path==='stillwater'&&stage==='ripple'&&!fishingSpotPreview(h.x,h.z))return 'Visit a Silvermere fishing spot to use this ability.';
 if(path==='ironwood'){if(h.moving||h.castAt||h.woodcutTree)return 'Stand still and use Ironwood before chopping.';if(!timberTrees.some(t=>Math.hypot(t.x-h.x,t.z-h.z)<=3.2))return 'Stand beside a harvestable tree to use Ironwood.';}
 if(path==='blade'){if(h.castAt||h.woodcutTree||striking)return 'Finish your current action before using a Blade power.';if(['counter','radiant'].includes(stage??'')&&b.blade.counterUntil<=now)return 'Dodge a real creature attack, then use this ability within 2 seconds to prepare '+a.name+'.';}
 return '';
}

export function abilityLiveState(h:PowerOwner,b:PowerBook,a:SlottedAbility,now:number){
 const reason=abilityCastBlock(h,b,a,now),cooldownUntil=abilityReadyAt(b,a),active=(a.path==='beastform'?wolfForm(h,now):a.path==='dread'?!alignment(h).dark:a.path==='blade'&&a.stage==='radiant'?alignment(h).side==='light':true)&&a.key!=='dread:retaliation'&&abilityIsActive(b,a,now);
 const activeUntil=!active?0:a.key==='lightweaver:prism'?b.weaver.prism?.until??0:a.path==='lightweaver'?(a.stage?b.weaver.blade?.until??0:b.weaver.ward?.until??0):a.key==='kindred:guardian'?b.bondEvolution.guardian.until:a.key==='beastform:moonfang'?b.bondEvolution.moonfang.armedUntil:a.key==='dread:bloodprice'?b.bloodbound.shieldUntil:a.key==='dread:dreadmark'?b.nightstalker.markUntil:a.key==='dread:blackaegis'?b.warden.braceUntil:b.effects[a.path]??0;
 const opportunityUntil=reason?0:a.path==='blade'&&['counter','radiant'].includes(a.stage??'')?b.blade.counterUntil:a.key==='dread:retaliation'?b.warden.chargeUntil:0;
 const opportunity=typeof opportunityUntil==='number'&&opportunityUntil>now;
 const resource=a.key==='lightweaver:prism'&&active?(now-b.weaver.prism!.at<2600?'Pattern forming · Not distracting yet':b.weaver.prism!.health+' construct HP · Press again to release'):a.path==='lightweaver'&&a.stage&&active?(now-(b.weaver.blade?.at??0)<2600?'Blade forming · Wait for the pattern':b.weaver.blade?.strike?'Strike winding up · Damage interrupts':'Select an enemy · Press again to strike'):a.path==='lightweaver'&&active?(now-(b.weaver.ward?.at??0)<2600?'Pattern forming · Not protected yet':b.weaver.ward!.capacity+' ward · Press again to release'):a.key==='kindred:guardian'&&active?b.bondEvolution.guardian.shield+' ward remaining':a.key==='beastform:moonfang'&&active?'F on a recovering enemy · +60% bite':a.key==='dread:bloodprice'&&active?b.bloodbound.shield+' shield remaining':a.key==='dread:blackaegis'&&active?b.warden.capacity+' block capacity':a.key==='dread:retaliation'&&opportunity?b.warden.charge+' stored damage':a.path==='stillwater'&&active?b.stillwater.charges+' catches remaining':a.path==='dread'&&a.stage==='withering'&&active?b.affliction.charges+' cuts remaining':'';
 return {reason,cooldownUntil,active,activeUntil,opportunity,opportunityUntil:typeof opportunityUntil==='number'?opportunityUntil:0,resource,ready:!reason,targeted:a.key==='dread:shadowstep'||a.key==='lightweaver:prism'&&!active};
}
