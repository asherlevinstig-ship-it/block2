import type {KingdomDungeon} from './kingdom-dungeon-model';
export const dungeonBreakWarningMs=120000,dungeonBreakDurationMs=300000;
export type DungeonBreak={id:string;phase:'warning'|'active'|'repelled'|'withdrawn'|'averted';at:number;phaseAt:number;health:[number,number,number];guardStrikes:number};
export function readDungeonBreak(v:any):DungeonBreak|undefined{if(!v||typeof v.id!=='string'||v.id.length>80||!['warning','active','repelled','withdrawn','averted'].includes(v.phase)||!['at','phaseAt','guardStrikes'].every(k=>Number.isSafeInteger(v[k])&&v[k]>=0)||!Array.isArray(v.health)||v.health.length!==3||!v.health.every((n:any)=>Number.isFinite(n)&&n>=0&&n<=60))return;return {id:v.id,phase:v.phase,at:v.at,phaseAt:v.phaseAt,health:[...v.health] as [number,number,number],guardStrikes:v.guardStrikes};}
export function dungeonThreat(g:KingdomDungeon,at=Date.now()){
 const b=g.break,active=b?.phase==='active',warning=b?.phase==='warning',stage=active||warning||g.instability>=75||g.condition<=0?'breaking':g.instability>=40?'restless':'safe';
 const seconds=warning?Math.max(0,Math.ceil((b.phaseAt+dungeonBreakWarningMs-at)/1000)):0;
 return {stage,label:active?'Dungeon break!':stage==='breaking'?'Breaking':stage==='restless'?'Restless':'Safe',pressure:Math.ceil(g.instability),seconds,
 hint:active?'Defeat the escaped monsters. Guards are responding.':warning?'Monsters emerge in '+seconds+'s. Repair the gate until it leaves Breaking.':g.instability>=100||g.condition<=0?'Gate sealed. A two-minute warning starts when players return.':stage==='breaking'?'Repair or clear the dungeon before pressure reaches 100.':stage==='restless'?'Clears reduce pressure. Invite adventurers or repair the gate.':'Containment is holding. Higher risk builds pressure faster.'};
}
export function dungeonBreakShelter(g:KingdomDungeon,at:number){const b=g.break;return b?.phase==='active'&&at>=b.phaseAt&&at<b.phaseAt+dungeonBreakDurationMs?b:undefined;}
/** Called only in the authoritative, present-player encounter loop. */
export function advanceDungeonBreak(g:KingdomDungeon,at:number,present:boolean,reentered=false){
 const b=g.break;if(b?.phase==='active'){
  if(b.health.every(n=>n<=0)||!present||at>=b.phaseAt+dungeonBreakDurationMs){b.phase=b.health.every(n=>n<=0)?'repelled':'withdrawn';b.phaseAt=at;g.instability=b.phase==='repelled'?30:60;g.condition=Math.max(25,g.condition);g.open=false;g.revision++;return true;}return false;
 }
 if(b?.phase==='warning'){
  if(g.instability<75&&g.condition>0){b.phase='averted';b.phaseAt=at;g.revision++;return true;}
  if(!present)return false;
  if(reentered){b.phaseAt=at;g.revision++;return true;}
  if(at>=b.phaseAt+dungeonBreakWarningMs){b.phase='active';b.phaseAt=at;g.open=false;g.condition=Math.max(0,g.condition-15);g.revision++;return true;}return false;
 }
 if(!present||g.instability<100&&g.condition>0)return false;
 g.open=false;g.break={id:'break:'+at+':'+g.revision,phase:'warning',at,phaseAt:at,health:[40,40,60],guardStrikes:0};g.revision++;return true;
}
