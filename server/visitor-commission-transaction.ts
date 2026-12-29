import {visitorCommissionAction} from '../shared/visitor-commission';
type Party={id:string;key:string;hero:any};
/** Save both drafts together before touching either live hero. Shared by online/offline host paths. */
export async function transactVisitorCommission(visitor:Party,host:Party,p:unknown,local:{x:number;z:number},locks:Set<string>,save:(rows:[string,any][])=>Promise<unknown>,at:number){
 if(visitor.key===host.key||visitor.id===host.id)return {ok:false,message:'Choose another kingdom’s visitor job.'};
 if(locks.has(visitor.key)||locks.has(host.key))return {ok:false,message:'A kingdom change is saving. Try again shortly.'};
 locks.add(visitor.key);locks.add(host.key);
 try{const v={...visitor.hero,...local},h={...host.hero};const result=visitorCommissionAction(v,h,visitor.id,p,at);if(!result.ok)return result;
  const persistedVisitor={...visitor.hero,gold:v.gold,wood:v.wood,combatLoot:v.combatLoot};
  try{await save([[visitor.key,persistedVisitor],[host.key,h]]);}catch{return {ok:false,message:'The job could not be saved. Supplies and gold are unchanged.'};}
  Object.assign(visitor.hero,{gold:v.gold,wood:v.wood,combatLoot:v.combatLoot});Object.assign(host.hero,{gold:h.gold,wood:h.wood,combatLoot:h.combatLoot});return result;
 }finally{locks.delete(visitor.key);locks.delete(host.key);}
}
