import {finishTestingConstruction} from './construction';
import {grantTestingUnlocks,applyTestingOverrides} from './testing-sandbox';
import {readPowers,pathways,type PowerOwner} from './powers';
import {snapshotProfile} from './profile';
import {bladeAbilities} from './blade-mastery';
import {stillwaterAbilities} from './stillwater';
import {ironwoodAbilities} from './ironwood';
import {darkAbilities} from './affliction';
import {readFishBook} from './fish-collection';
import {readKitchen} from './kitchen-book';
import {allegiance} from './allegiance';
import {abilitySlots,unlockedAbilities} from './ability-loadout';
import {perceptionLevel} from './perception-model';
export const localTestingAllowed=(env:{NODE_ENV?:string;HOST?:string;COLYSEUS_CLOUD?:string})=>env.COLYSEUS_CLOUD===undefined&&env.NODE_ENV!=='production'&&['127.0.0.1','localhost','::1'].includes(env.HOST??'127.0.0.1');
export function testPlayerAction(h:PowerOwner,payload:unknown,allowed:boolean,now=Date.now()):{ok:boolean;message:string}{
 if(!allowed)return {ok:false,message:'Test player controls are unavailable on this server.'};
 const option=payload as any;if(option?.action==='finish-construction')return finishTestingConstruction(h,true,now,option.id);
 if(option?.action==='disable'){const b=readPowers(h.powers);delete b.testingOverrides;h.powers=JSON.stringify(b);return {ok:true,message:'God overrides disabled. Granted items, skills and unlocks remain.'};}
 if(option?.action==='toggle'){if(!['god','resources','cooldowns'].includes(option.id)||typeof option.enabled!=='boolean')return {ok:false,message:'Choose a valid god-mode toggle.'};const b=readPowers(h.powers);b.testingOverrides={god:false,resources:false,cooldowns:false,...b.testingOverrides,[option.id]:option.enabled};h.powers=JSON.stringify(b);applyTestingOverrides(h,true,true);return {ok:true,message:option.id+' override '+(option.enabled?'enabled.':'disabled.')};}
 if(option?.action==='sandbox'||option?.action==='unlock-all'){const result=testPlayerAction(h,{action:'unlock'},allowed,now);if(!result.ok)return result;grantTestingUnlocks(h,now);if(option.action==='sandbox'){const b=readPowers(h.powers);b.testingOverrides={god:true,resources:true,cooldowns:true};h.powers=JSON.stringify(b);applyTestingOverrides(h,true,true);}return {ok:true,message:'Test sandbox unlocked: all implemented abilities, gear, outfits, furniture templates, familiars and dragon access; Town Hall Tier 3 and skill requirements met.'+(option.action==='sandbox'?' Invincibility, resource refill and no ability cooldowns are ON.':'')};}
 const p=payload as {action?:unknown;side?:unknown;value?:unknown};if(!p||!['oath','unlock','cooldowns','radiant','insight'].includes(String(p.action)))return {ok:false,message:'Choose a test player action.'};
 if(p.action==='oath'&&!['light','darkness'].includes(String(p.side))||p.action==='radiant'&&!['base','dawnblade','mercy'].includes(String(p.value))||p.action==='insight'&&!['base','duelist','battlefield'].includes(String(p.value)))return {ok:false,message:'Choose a valid testing option.'};
 if(h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree)return {ok:false,message:'Finish your activity and dismount before changing test settings.'};
 const b=readPowers(snapshotProfile(h).powers as string);for(const path of pathways)b.effects[path.id]=0;b.stillwater.charges=0;b.affliction.charges=0;
 let message='';
 if(p.action==='oath'){const f=readFishBook(h.fishCollection);f.kitchen??=readKitchen();f.kitchen.oath={side:p.side as 'light'|'darkness',required:false,at:now};h.fishCollection=JSON.stringify(f);message='Test oath changed to '+(p.side==='light'?'Light':'Darkness')+'. Learned abilities are retained.';}
 if(p.action==='unlock'){
  const f=readFishBook(h.fishCollection);f.kitchen??=readKitchen();f.kitchen.oath={side:allegiance(h).side??'light',required:false,at:now};h.fishCollection=JSON.stringify(f);
  b.testingAbilities=true;b.learned=pathways.map(p=>p.id);for(const path of pathways)b.counts[path.id]=Math.max(b.counts[path.id],path.goal);
  b.stillwater.learned=Object.keys(stillwaterAbilities) as typeof b.stillwater.learned;b.ironwood.learned=Object.keys(ironwoodAbilities) as typeof b.ironwood.learned;b.blade.learned=Object.keys(bladeAbilities) as typeof b.blade.learned;b.affliction.learned=Object.keys(darkAbilities) as typeof b.affliction.learned;
  for(const id of ['guardian','moonfang'] as const){b.bondEvolution[id].accepted=true;b.bondEvolution[id].acceptedAt=now;}
  b.weaver.study=3;b.weaver.practice=Math.max(5,b.weaver.practice);b.weaver.forms=['blade','shield','construct'];b.weaver.accepted=true;b.weaver.acceptedAt=now;b.weaver.bladeAccepted=true;b.weaver.chargedAccepted=true;b.weaver.prismAccepted=true;
  b.shadow.accepted=true;b.shadow.bound=['boar','wolf'];while(perceptionLevel(b.perception.xp)<3)b.perception.xp++;b.perception.sources.combat=Math.max(8,b.perception.sources.combat);b.perception.insight=true;b.perception.insightAt=now;
  b.hotbar=abilitySlots(b.hotbar,b);delete b.event;message='All '+unlockedAbilities(b).length+' implemented hotbar abilities unlocked, plus Battle Insight and Claim Shadow. Choose your oath and assign any of its abilities to slots 1–9.';
 }
 if(p.action==='radiant'){if(!b.testingAbilities)return {ok:false,message:'Unlock test abilities first.'};b.blade.radiantHits=Math.max(30,b.blade.radiantHits);b.blade.radiantCare=Math.max(10,b.blade.radiantCare);b.blade.radiantFocus=p.value==='base'?undefined:p.value as 'dawnblade'|'mercy';b.blade.sharedDawn=p.value==='mercy';message='Test Radiant specialisation changed.';}
 if(p.action==='insight'){if(!b.testingAbilities)return {ok:false,message:'Unlock test abilities first.'};b.perception.insightCounters=Math.max(20,b.perception.insightCounters);b.perception.insightFocus=p.value==='base'?undefined:p.value as 'duelist'|'battlefield';b.perception.insightFocusAt=now;message='Test Battle Insight specialisation changed.';}
 if(p.action==='cooldowns'){b.cooldowns={};b.weaver.prismReadyAt=b.weaver.readyAt=b.weaver.bladeReadyAt=b.weaver.strikeReadyAt=0;b.bondEvolution.guardian.readyAt=b.bondEvolution.moonfang.readyAt=0;b.bloodbound.priceReadyAt=0;b.nightstalker.stepReadyAt=0;b.warden.aegisReadyAt=b.warden.retaliationReadyAt=0;b.shadow.readyAt=0;message='All ability cooldowns reset. Temporary effects released.';}
 h.powers=JSON.stringify(b);h.swordDrawn=false;h.moving=false;h.walkVX=h.walkVZ=0;return {ok:true,message};
}
