export const worldDayDurationMs=40*60*1000;
export const worldDayEpoch=Date.UTC(2026,0,1);
export type DayPhase='Dawn'|'Day'|'Sunset'|'Night';
export type WorldClockSample={serverNow:number;sentAt:number};
export function worldDayProgress(timestamp:number){
  return ((timestamp-worldDayEpoch)%worldDayDurationMs+worldDayDurationMs)%worldDayDurationMs/worldDayDurationMs;
}
export function dayPhase(progress:number):DayPhase {
  const p=((progress%1)+1)%1;
  return p<.125?'Dawn':p<.625?'Day':p<.75?'Sunset':'Night';
}
