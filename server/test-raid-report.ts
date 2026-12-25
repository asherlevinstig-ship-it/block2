import type {SavedProfile} from '../shared/profile';
import {islandDevelopment} from '../shared/island-development';
import {readCombatLoot} from '../shared/combat-loot';
import {islandBuildingTypes,placementReason} from '../shared/island-planning';
import {residentPresent} from '../shared/kingdom';

/** One backed-up, user-requested replay on Test; never enables general raid cheats. */
export function prepareTestRaidReport(profile:SavedProfile,at:number){
 const hero={...profile,combatLoot:typeof profile.combatLoot==='string'?profile.combatLoot:undefined,wood:Number(profile.wood)||0},d=islandDevelopment(hero),added:string[]=[];
 if(d.hall.tier<2)throw Error('Test needs an established Tier 2 kingdom.');
 if(d.raid&&d.raid.phase!=='finished')return {profile,added:['An active raid was preserved.']};
 const guards=d.residents.filter((_,i)=>residentPresent(d,i));
 if(guards.length<3)throw Error('Test needs three housed residents for the replay.');
 let post=d.projects.find(p=>p.id==='guard-post');
 if(!post){
  const sites=Array.from({length:19},(_,i)=>-36+i*4).flatMap(x=>Array.from({length:20},(_,i)=>({x,z:662+i*4})));
  const site=sites.flatMap(p=>[0,1,2,3].map(rotation=>({...p,rotation}))).find(p=>!placementReason(d,'guard-post',p.x,p.z,p.rotation));
  if(!site)throw Error('No safe Guard Post site on Test.');
  post={id:'guard-post',...site,wood:0,stone:0,builtAt:0,placedAt:at};d.projects.push(post);
 }
 const recipe=islandBuildingTypes.find(t=>t.id==='guard-post')!;post.wood=recipe.wood;post.stone=recipe.stone;post.builtAt||=at;
 const selected=[...guards.filter(w=>w.job==='guard'),...guards.filter(w=>w.job!=='guard'&&w.job!=='cook')].slice(0,2);
 selected.forEach((w,i)=>{w.job='guard';w.assignedAt=at;w.shift=i?'night':'day';w.shiftLocked=true;w.guard={health:120,hurtAt:0,recoverAt:0};w.hunger=Math.max(80,w.hunger);w.rest=Math.max(80,w.rest);w.missedPaydays=0;added.push(w.citizen?.name??w.id);});
 hero.wood=Math.max(hero.wood,40);d.stone=Math.max(d.stone,16);
 // Preserve the previous report until the normal two-minute presence warm-up ends.
 if(d.raid)d.raid.nextAt=0;
 const book=readCombatLoot(hero.combatLoot);book.island=d;hero.combatLoot=JSON.stringify(book);
 return {profile:hero,added:['Raid replay ready · Guard Post and two shifts',...added]};
}
