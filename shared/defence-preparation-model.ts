export type DefencePreparation={supportRequired?:true;verdict:'ready'|'risky'|'need-support';reason:string;checkedAt:number;travelSeconds:number;localGuards:number;enemyCount:number;availableHits:number;requiredHits:number;guard?:string};
export const defencePreparationLabels={'ready':'Ready','risky':'Risky','need-support':'Need support'} as const;
export function readDefencePreparation(v:any):DefencePreparation|undefined{
 const whole=(n:any,max:number)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
 if(!v||!['ready','risky','need-support'].includes(v.verdict)||typeof v.reason!=='string'||!whole(v.checkedAt,Number.MAX_SAFE_INTEGER)||!whole(v.travelSeconds,1800)||!whole(v.localGuards,8)||!whole(v.enemyCount,3)||!whole(v.availableHits,1000)||!whole(v.requiredHits,1000))return;
 return {...(v.supportRequired===true?{supportRequired:true as const}:{}),verdict:v.verdict,reason:v.reason.slice(0,160),checkedAt:v.checkedAt,travelSeconds:v.travelSeconds,localGuards:v.localGuards,enemyCount:v.enemyCount,availableHits:v.availableHits,requiredHits:v.requiredHits,...(typeof v.guard==='string'&&/^[a-z]{1,16}$/.test(v.guard)?{guard:v.guard}:{})};
}
export function preparationKey(p:DefencePreparation|undefined){if(!p)return '';const {checkedAt,...state}=p;return JSON.stringify(Object.fromEntries(Object.entries(state).sort(([a],[b])=>a.localeCompare(b))));}
