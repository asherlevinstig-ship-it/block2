import {assistantEmployer} from './business-expansion-model';
import {businessOperator} from './resident-business-model';
import type {IslandDevelopment,ResidentWork} from './island-development';
import type {ResidentJob} from './island-development';
export const residentWage=(job:ResidentJob)=>job==='rest'?0:job==='courier'?4:['smith','tailor','alchemist','carpenter','guard'].includes(job)?5:3;

export const publicResidentWage=(d:Pick<IslandDevelopment,'businesses'>,w:Pick<ResidentWork,'job'|'shopStore'|'citizen'>)=>businessOperator(d,w)||assistantEmployer(d,w)?0:residentWage(w.job);
