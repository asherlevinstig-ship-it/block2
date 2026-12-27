export type DefenceLocalSupport={state:'waiting'|'ready';block?:'post'|'coverage'|'smith'|'iron'|'payroll'|'food'|'resident'|'shift'|'health'|'rest';reason:string;at:number;resident?:string;name?:string};
export function readDefenceLocalSupport(v:any):DefenceLocalSupport|undefined{
 if(!v||!['waiting','ready'].includes(v.state)||typeof v.reason!=='string'||!Number.isSafeInteger(v.at)||v.at<0)return;
 if(v.state==='ready'&&(typeof v.resident!=='string'||!['willow','meadow','sunrise','brook','cedar','fern','oak','starling'].includes(v.resident)))return;
 return {state:v.state,reason:v.reason.slice(0,160),at:v.at,...(v.state==='waiting'&&['post','coverage','smith','iron','payroll','food','resident','shift','health','rest'].includes(v.block)?{block:v.block}:{}),...(typeof v.resident==='string'?{resident:v.resident.slice(0,16)}:{}),...(typeof v.name==='string'?{name:v.name.slice(0,40)}:{})};
}
