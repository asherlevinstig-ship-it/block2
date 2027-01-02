import {readFarmFor} from './farming';
/** Network projection only: parse saved farming data when its source changes, never each render tick. */
export function makeClientFarmMirror(){
 let ready=false,loot:string|undefined,farm:string|undefined,xp=0,text='';
 return {apply(source:{combatLoot?:string;farmState?:string},target:{farming?:number;farmState?:string}){
  if(!ready||loot!==source.combatLoot||farm!==source.farmState){ready=true;loot=source.combatLoot;farm=source.farmState;const value=readFarmFor(source);xp=value.xp;text=JSON.stringify(value);}
  target.farming=xp;target.farmState=text;
 }};
}
