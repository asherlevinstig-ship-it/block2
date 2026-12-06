import {readCombatLoot} from './combat-loot';
import {newCombatLesson,lessonStep} from './combat-lesson-model';
import {crownwoodCamp} from './camp-layout';
type Learner={x:number;z:number;combatLoot?:string;health:number;rideMode?:string;castAt:number};
export function nearCombatLesson(h:{x:number;z:number}){return Math.hypot(h.x-crownwoodCamp.x,h.z-crownwoodCamp.z)<38;}
export function combatLessonAction(h:Learner,action:unknown,now:number){const b=readCombatLoot(h.combatLoot),s=b.lesson;if(action==='leave'){s.active=false;h.combatLoot=JSON.stringify(b);return 'Combat guide closed. Your normal combat progress is kept.';}if(action==='start'){
 if(!nearCombatLesson(h)||h.health<=0||h.castAt||h.rideMode&&h.rideMode!=='off')return 'Visit the Crownwood approach on foot to start the guide.';
 if(s.active)return 'Your combat guide is already active.';b.lesson={...newCombatLesson(),completed:s.completed,active:true,startedAt:now};h.combatLoot=JSON.stringify(b);return 'Combat guide started. A starter sword is enough; no abilities are required.';
 }if(action==='finish'&&s.active&&lessonStep(s)===3&&!b.drops.length){s.active=false;s.completed++;h.combatLoot=JSON.stringify(b);return 'Walkthrough complete. No extra loot or mastery was granted.';}return 'Finish the camp steps and collect your own loot to complete the guide.';}
export function noteCombatLesson(h:{combatLoot?:string},event:'opening'|'dodge'|'counter'|'cover'){const b=readCombatLoot(h.combatLoot);if(!b.lesson.active||b.lesson[event])return;b.lesson[event]=true;h.combatLoot=JSON.stringify(b);}
const activeCache=new WeakMap<object,{text:string|undefined;active:boolean}>();
export function syncCombatLesson(h:Learner,enemies:readonly {health:number;phase:string}[],now:number){let cached=activeCache.get(h);if(!cached||cached.text!==h.combatLoot){cached={text:h.combatLoot,active:readCombatLoot(h.combatLoot).lesson.active};activeCache.set(h,cached);}if(!cached.active||!nearCombatLesson(h)||enemies.length<3)return;const b=readCombatLoot(h.combatLoot),s=b.lesson;let changed=false;for(let i=0;i<3;i++)if(enemies[i].health<=0&&enemies[i].phase==='down'&&!(s.cleared&(1<<i))){s.cleared|=1<<i;s.skipped|=1<<i;changed=true;}
 if(lessonStep(s)===3&&b.receipt&&b.receipt.at>=s.startedAt&&b.receipt.collectedAt>=s.startedAt){s.collected=true;s.active=false;s.completed++;changed=true;}
 if(changed)h.combatLoot=JSON.stringify(b);
}
