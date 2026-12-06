/** One source for authoritative resolution, attack forecasts and floor warnings. */
export const trialMoves={charge:{windup:1150,damage:26,radius:1.2,recovery:1800},cleave:{windup:1650,damage:32,radius:2.1,recovery:2400},arrow:{windup:1400,damage:18,radius:1.3,recovery:1500},'heavy-arrow':{windup:1850,damage:32,radius:1.3,recovery:1900},'quick-arrow':{windup:1100,damage:14,radius:1.15,recovery:300},'followup-arrow':{windup:800,damage:14,radius:1.15,recovery:2600},sweep:{windup:1700,damage:28,radius:3.8,recovery:3200}} as const;
export const wolfEscape={range:7.4,speed:3.8,duration:850,cooldown:5500};
export const missedChargeRecovery=2700;
export const isArrowStrike=(strike:string)=>['arrow','heavy-arrow','quick-arrow','followup-arrow'].includes(strike);
export function trialNextStrike(kind:string,committed:number,lastStand=false){if(lastStand)return kind==='trial-beast'?(committed%2?'charge':'sweep'):(committed%2?'followup-arrow':'quick-arrow');return kind==='trial-beast'?(committed%3===2?'cleave':'charge'):(committed%3===2?'heavy-arrow':'arrow');}
export function trialMove(e:{kind:string;strike:string}){return trialMoves[e.strike as keyof typeof trialMoves]??trialMoves[e.kind==='trial-beast'?'charge':'arrow'];}
export type TrialTactic='wolf-retreat'|'committed-shot'|'missed-charge'|'wall-crash'|'recover'|'flank'|'partner-opening'|'stagger-opening'|'last-stand-retreat';
export function trialTactic(e:{trail?:string}){try{const p=JSON.parse(e.trail??'');return ['wolf-retreat','committed-shot','missed-charge','wall-crash','recover','flank','partner-opening','stagger-opening','last-stand-retreat'].includes(p?.tactic)?p.tactic as TrialTactic:undefined;}catch{return;}}

export const trialLastStandPause=1600;
export const loneHunterEscape={range:8,speed:4.2,duration:650,cooldown:4000};
