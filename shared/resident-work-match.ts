import type {IslandDevelopment,ResidentJob} from './island-development';
import {residentJobDisposition} from './resident-personality';
import {residentTalent} from './resident-profiles';
import {migrationDuration} from './kingdom';
import {residentCanStartWork,routinePhase} from './resident-schedules';

export function residentWorkMatch(d:IslandDevelopment,i:number,job:ResidentJob){
 const w=d.residents[i];
 return residentJobDisposition(d,i,job)+(residentTalent(d,i)===job?20:0)+Math.log2(1+(w.jobXP[job]??0))*3+(w.job==='rest'?5:0);
}
/** Personality breaks close calls between real vacancies; emergency food/repair priorities stay first. */
export function matchNewcomerVacancies<T extends {job:ResidentJob;priority:number;shift?:'day'|'night'}>(tasks:T[],d:IslandDevelopment,eligible:number[],at:number):T[]{
 const newcomers=eligible.filter(i=>{const w=d.residents[i];return w.job==='rest'&&w.migration==='arriving'&&w.migrationAt>0&&at>=w.migrationAt+migrationDuration&&at<=w.migrationAt+migrationDuration+900000;});
 if(!newcomers.length)return tasks;
 const ranked=tasks.map((task,index)=>({task,index,score:task.priority*4+Math.max(0,...newcomers.filter(i=>{const w=d.residents[i];return (!task.shift||w.shift===task.shift||!w.shiftLocked&&(w.shift==='day'||w.managedShift))&&(residentCanStartWork(d,i,at)||!!task.shift&&routinePhase(task.shift,at).phase==='work');}).map(i=>Math.min(28,residentWorkMatch(d,i,task.job))))}));
 return ranked.sort((a,b)=>(a.task.priority>=100||b.task.priority>=100?b.task.priority-a.task.priority:b.score-a.score)||a.index-b.index).map(v=>v.task);
}
