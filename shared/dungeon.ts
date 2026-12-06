import {transforming} from './transformation-model';
import {wolfForm} from './familiar-model';
import {startExpedition,finishExpedition} from './expedition-log';
import {dungeonGate,dungeonReturn,dungeonExit,dungeonSpawn,inDungeon} from './dungeon-layout';
type Traveler={powers?:string;combatLoot?:string;x:number;z:number;health:number;rideMode:string;castAt:number;woodcutTree?:string;swingAt?:number;hitAt?:number;pvpAt?:number;moving?:boolean;walkVX?:number;walkVZ?:number;heading?:number;dodgeAt?:number};
export function dungeonTravel(h:Traveler,action:unknown,now=Date.now()){
 if(action!=='enter'&&action!=='leave')return {ok:false,message:'Choose Enter or Return.'};
 const inside=inDungeon(h.x,h.z),source=action==='enter'?dungeonGate:dungeonExit;
 if(inside!==(action==='leave')||Math.hypot(h.x-source.x,h.z-source.z)>source.radius)return {ok:false,message:action==='enter'?'Approach the Vaultreach Isle portal to enter the vault.':'Return to the portal in the Entrance Hall.'};
 if(transforming(h,now)||wolfForm(h,now)||h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree)return {ok:false,message:'Finish your activity and approach the portal on foot.'};
 if((h.hitAt??0)>0&&now-(h.hitAt??0)<2500||(h.pvpAt??0)>0&&now-(h.pvpAt??0)<8000||(h.swingAt??0)>0&&now-(h.swingAt??0)<1200||(h.dodgeAt??0)>0&&now-(h.dodgeAt??0)<450)return {ok:false,message:'Finish the fight before travelling through the portal.'};
 if(action==='enter')startExpedition(h,now);else finishExpedition(h,now);
 Object.assign(h,action==='enter'?dungeonSpawn:dungeonReturn,{moving:false,walkVX:0,walkVZ:0,heading:action==='enter'?180:0});return {ok:true,message:action==='enter'?'The Aether Vault · Draw your sword, then cross the gold line to face the Gatekeeper. Your return portal is behind you.':'Returned to Vaultreach Isle.'};
}
