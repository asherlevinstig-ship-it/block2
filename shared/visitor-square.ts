import type {IslandDevelopment} from './island-development';
import type {CapitalVisit} from './capital-visitors';
import {publicBenchSeats} from './island-social';
import {publicLeisureSeats} from './resident-public-life';
import {residentPath} from './resident-navigation';
import {migrationPoint} from './kingdom';

export const squareWalk = 20000;
export const squareMeal = 8000;
export type VisitorSquareStop = {x:number;z:number;heading:number;seat:string;arriveAt:number;leaveAt:number;finished?:true};

export function readVisitorSquareStop(raw:unknown,buyAt:number):VisitorSquareStop|undefined {
 const r = raw as Partial<VisitorSquareStop> | undefined;
 if (!r || !Number.isFinite(r.x) || !Number.isFinite(r.z) || !Number.isFinite(r.heading) || typeof r.seat !== 'string' || !r.seat || r.seat.length > 100 || r.arriveAt !== buyAt + squareWalk || r.leaveAt !== r.arriveAt + squareMeal) return;
 return {x:r.x!,z:r.z!,heading:r.heading!,seat:r.seat,arriveAt:r.arriveAt,leaveAt:r.leaveAt,...(r.finished === true ? {finished:true as const} : {})};
}

export function visitorWalkingPath(d:IslandDevelopment,from:{x:number;z:number},to:{x:number;z:number}) {
 const route = residentPath(d,from,to);
 if (route.length < 2 || Math.hypot(route.at(-1)!.x-to.x,route.at(-1)!.z-to.z) >= 2) return;
 return [...route,{x:to.x,z:to.z}];
}

/** Assign a real square seat to a visitor after they buy bread. */
export function planVisitorSquare(d:IslandDevelopment,visit:CapitalVisit,shop:{x:number;z:number},at:number):VisitorSquareStop|undefined {
 const occupied = [...publicLeisureSeats(d,at).values()];
 const claimed = new Set(d.visitors.active.flatMap(v=>v.square && v.square.leaveAt > at ? [v.square.seat] : []));
 const dock = migrationPoint(d);
 for (const seat of publicBenchSeats(d)) {
  const key = seat.decor+':'+seat.x.toFixed(2)+':'+seat.z.toFixed(2);
  if (!seat.square || seat.placedAt > at || claimed.has(key) || occupied.some(p=>Math.hypot(p.x-seat.x,p.z-seat.z)<.4)) continue;
  if (!visitorWalkingPath(d,shop,seat) || !visitorWalkingPath(d,seat,dock)) continue;
  return {x:seat.x,z:seat.z,heading:seat.heading,seat:key,arriveAt:visit.buyAt+squareWalk,leaveAt:visit.buyAt+squareWalk+squareMeal};
 }
}
