import {inTavern,tavernFixtures} from './world';
export const gamblingTables=[{id:'coin',name:'Coin Toss',x:tavernFixtures[1].x,z:tavernFixtures[1].z,radius:2.8},{id:'dice',name:'Dice Duel',x:tavernFixtures[2].x,z:tavernFixtures[2].z,radius:2.8}] as const;
export const stakes=[2,5,10,25] as const;
export const gamblingDefaults={luck:0,gambleReadyAt:0,lastGambleId:'',gambleEvent:''};
export type Gambler={x:number;z:number;gold:number;luck:number;gambleReadyAt:number;lastGambleId:string;gambleEvent:string;health:number;rideMode:string;castAt:number;woodcutTree:string};
export type GambleEvent={id:string;at:number;game:'coin'|'dice';bet:number;net:number;outcome:'win'|'loss'|'draw';roll:number;house:number;choice:'heads'|'tails';luckGain:number};
export type GambleResult={ok:boolean;message:string;event?:GambleEvent};
export function nearbyGamblingTable(p:{x:number;z:number}){if(!inTavern(p.x,p.z))return;return gamblingTables.find(t=>Math.hypot(p.x-t.x,p.z-t.z)<=t.radius);}
export function readGambleEvent(raw:string):GambleEvent|undefined{try{const e=JSON.parse(raw);if(['coin','dice'].includes(e.game)&&['win','loss','draw'].includes(e.outcome)&&typeof e.id==='string'&&['at','bet','net','roll','house','luckGain'].every(k=>Number.isFinite(e[k])))return e;}catch{}}
// Settlement is immediate and authoritative. Animation never awards or removes money.
export function gamble(h:Gambler,payload:unknown,now:number,die:(sides:number)=>number=sides=>1+Math.floor(Math.random()*sides)):GambleResult{
 const p=payload as {id?:unknown;game?:unknown;bet?:unknown;choice?:unknown}|null;
 if(!p||typeof p!=='object'||typeof p.id!=='string'||!/^[a-zA-Z0-9_-]{8,64}$/.test(p.id)||!['coin','dice'].includes(String(p.game))||typeof p.bet!=='number'||!stakes.includes(p.bet as 2)||p.game==='coin'&&!['heads','tails'].includes(String(p.choice)))return {ok:false,message:'Choose a game and one of the listed gold wagers.'};
 if(p.id===h.lastGambleId)return {ok:false,message:'That wager has already been settled.'};
 const table=gamblingTables.find(t=>t.id===p.game);if(!table||!inTavern(h.x,h.z)||Math.hypot(h.x-table.x,h.z-table.z)>table.radius)return {ok:false,message:'Visit that gaming table inside the Copper Kettle first.'};
 if(h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree)return {ok:false,message:'Finish your activity and approach the table on foot.'};
 if(now<h.gambleReadyAt)return {ok:false,message:`Next round in ${Math.ceil((h.gambleReadyAt-now)/1000)}s.`};
 if(h.gold<p.bet)return {ok:false,message:'You do not have enough gold for that wager.'};
 if(h.gold>65535-p.bet)return {ok:false,message:'Make room in your purse for a possible win first.'};
 const roll=die(p.game==='coin'?2:6),house=p.game==='dice'?die(6):0,choice=p.choice==='tails'?'tails':'heads';
 if(!Number.isInteger(roll)||roll<1||roll>(p.game==='coin'?2:6)||p.game==='dice'&&(!Number.isInteger(house)||house<1||house>6))return {ok:false,message:'The round could not start. No gold was spent.'};
 const outcome=p.game==='coin'?(roll===(choice==='heads'?1:2)?'win':'loss'):roll===house?'draw':roll>house?'win':'loss',net=outcome==='win'?p.bet:outcome==='loss'?-p.bet:0,luckGain=h.luck<4294967295?1:0;
 h.gold+=net;h.luck+=luckGain;h.gambleReadyAt=now+4000;h.lastGambleId=p.id;
 const event:GambleEvent={id:p.id,at:now,game:p.game as 'coin'|'dice',bet:p.bet,net,outcome,roll,house,choice,luckGain};h.gambleEvent=JSON.stringify(event);
 return {ok:true,message:outcome==='draw'?'Draw · Your wager is returned.':outcome==='win'?`You won! +${p.bet} gold.`:`You lost ${p.bet} gold.`,event};
}
