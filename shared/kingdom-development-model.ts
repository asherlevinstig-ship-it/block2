import type {IslandDevelopment} from './island-development';
export const industryCharter={gold:100,level:3,hall:2};
export const masterForge={gold:250,wood:40,stone:25,ironOre:8,work:4,smithXP:40};
export type ForgeDevelopment={projectAt:number;startedAt:number;wood:number;stone:number;ironOre:number;work:number;completedAt:number};
export type KingdomDevelopment={focus?:'industry';industry?:{charteredAt:number;forge?:ForgeDevelopment}};
const n=(v:unknown,max=Number.MAX_SAFE_INTEGER)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
export function readKingdomDevelopment(raw:unknown):KingdomDevelopment|undefined{if(!raw||typeof raw!=='object')return;const r=raw as any,i=r.industry,f=i?.forge,valid=n(i?.charteredAt)>0;if(!valid)return;const complete=f&&n(f.wood,40)===40&&n(f.stone,25)===25&&n(f.ironOre,8)===8&&n(f.work,4)===4;return {...(r.focus==='industry'?{focus:'industry' as const}:{}),industry:{charteredAt:n(i.charteredAt),...(f&&n(f.projectAt)>0&&n(f.startedAt)>=n(i.charteredAt)?{forge:{projectAt:n(f.projectAt),startedAt:n(f.startedAt),wood:n(f.wood,40),stone:n(f.stone,25),ironOre:n(f.ironOre,8),work:n(f.work,4),completedAt:complete?n(f.completedAt):0}}:{})}};}
export function currentForge(d:IslandDevelopment){const f=d.development?.industry?.forge;return f&&d.projects.some(p=>p.id==='blacksmith'&&(p.placedAt||p.builtAt)===f.projectAt&&p.builtAt>0&&p.wood>=35&&p.stone>=20)?f:undefined;}
export const industryForgeReady=(d:IslandDevelopment)=>d.development?.focus==='industry'&&!!currentForge(d)?.completedAt;
export function forgeUpgradeNeed(d:IslandDevelopment,good:string){const f=currentForge(d);if(!f||f.completedAt)return 0;return good==='wood'?40-f.wood:good==='stone'?25-f.stone:good==='ironOre'?8-f.ironOre:0;}
export function forgeUpgradeCanWork(h:{wood:number},d:IslandDevelopment){const f=currentForge(d);if(!f||f.completedAt)return false;return f.wood<40&&h.wood>0||f.stone<25&&d.stone>0||f.ironOre<8&&d.survey.iron>0||f.wood===40&&f.stone===25&&f.ironOre===8;}
