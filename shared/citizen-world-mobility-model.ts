import {readShopMemories,type ShopMemory} from './shop-loyalty-model';
import {validOfferFunding} from './settlement-offer-model';
import {readCitizenFerryJourney,type CitizenFerryLeg} from './citizen-ferry-journey-model';
import {readTravelShopping,foreignShoppingAway,type ResidentTravelShopping} from './resident-travel-shopping-model';
import {citizenJobs,type CitizenJob} from './citizen-workforce-model';

export type CitizenWorldMove={reconsiderAt?:number;reconsiderReason?:string;phase:'notice'|'journey';destination:string;destinationName:string;targetHome:string;startedAt:number;leavesAt:number;arrivesAt:number;reason:string;job:CitizenJob;legs?:CitizenFerryLeg[];returning?:boolean};
export type CitizenWorldMobility={colonyDuty?:'journey'|'settled';outpostDuty?:true;shopMemories?:ShopMemory[];shopping?:ResidentTravelShopping;move?:CitizenWorldMove;lastMoveAt?:number;nextReviewAt?:number;decision?:{at:number;text:string};goods:{blacksmith:number;tailor:number;potions:number};fedUntil:number};
export type CitizenWorldArrival={funding?:number;uid:string;source:string;home:string;startedAt:number;job:CitizenJob};
const text=(v:unknown,max=160):v is string=>typeof v==='string'&&v.length>0&&v.length<=max;
const time=(v:unknown):v is number=>Number.isSafeInteger(v)&&Number(v)>0;
const home=(v:unknown)=>text(v,53)&&(['willow','meadow','sunrise','brook','cedar','fern','oak','starling'].includes(v)||/^home:[a-z0-9-]{1,48}$/.test(v));
export function readCitizenWorldMove(raw:unknown):CitizenWorldMove|undefined{
 const r=raw as any,legs=readCitizenFerryJourney(r?.legs);
 if(!r||!['notice','journey'].includes(r.phase)||!text(r.destination)||!text(r.destinationName,60)||!home(r.targetHome)||!time(r.startedAt)||!time(r.leavesAt)||r.leavesAt<r.startedAt||!time(r.arrivesAt)||r.arrivesAt<r.leavesAt||!citizenJobs.includes(r.job)||r.job==='rest'||!text(r.reason)||r.phase==='journey'&&(!legs||legs.at(-1)!.arrivalAt!==r.arrivesAt)||r.legs!==undefined&&!legs)return;
 return {...(time(r.reconsiderAt)?{reconsiderAt:r.reconsiderAt,...(text(r.reconsiderReason,160)?{reconsiderReason:r.reconsiderReason}:{})}:{}),phase:r.phase,destination:r.destination,destinationName:r.destinationName,targetHome:r.targetHome,startedAt:r.startedAt,leavesAt:r.leavesAt,arrivesAt:r.arrivesAt,reason:r.reason,job:r.job,...(legs?{legs}:{}),...(r.returning===true?{returning:true}:{})};
}
export function readCitizenWorldMobility(raw:unknown):CitizenWorldMobility|undefined{
 const r=raw as any;if(!r||typeof r!=='object')return;
 const shopping=readTravelShopping(r.shopping),move=readCitizenWorldMove(r.move),n=(v:unknown)=>Number.isSafeInteger(v)&&Number(v)>=0?Math.min(3,Number(v)):0;
 return {...(['journey','settled'].includes(r.colonyDuty)?{colonyDuty:r.colonyDuty}:{}),...(r.outpostDuty===true?{outpostDuty:true as const}:{}),...(Array.isArray(r.shopMemories)?{shopMemories:readShopMemories(r.shopMemories)}:{}),...(shopping?{shopping}:{}),...(move?{move}:{}),...(time(r.lastMoveAt)?{lastMoveAt:r.lastMoveAt}:{}),...(time(r.nextReviewAt)?{nextReviewAt:r.nextReviewAt}:{}),...(time(r.decision?.at)&&text(r.decision?.text,240)?{decision:{at:r.decision.at,text:r.decision.text}}:{}),goods:{blacksmith:n(r.goods?.blacksmith),tailor:n(r.goods?.tailor),potions:n(r.goods?.potions)},fedUntil:time(r.fedUntil)?r.fedUntil:0};
}
export function readCitizenWorldArrivals(raw:unknown):CitizenWorldArrival[]{
 const seen=new Set<string>();return (Array.isArray(raw)?raw.slice(0,256):[]).flatMap(r=>{if(!r||!text(r.uid,96)||seen.has(r.uid)||!text(r.source)||!home(r.home)||!time(r.startedAt)||!citizenJobs.includes(r.job)||r.job==='rest')return [];seen.add(r.uid);return [{uid:r.uid,source:r.source,home:r.home,startedAt:r.startedAt,job:r.job,...(validOfferFunding(r.funding)?{funding:validOfferFunding(r.funding)}:{})}];});
}
export function citizenWorldAway(c:{life?:{adventurer?:{duty?:string}};mobility?:CitizenWorldMobility},at:number){return !!c.mobility?.colonyDuty||!!c.mobility?.outpostDuty||!!c.life?.adventurer?.duty||c.mobility?.move?.phase==='journey'||foreignShoppingAway({travelShopping:c.mobility?.shopping},at);}

/** Arrival is already saved by the completed move; returning travellers keep their older joinedAt. */
export const citizenArrivalDuration=60000;
export function citizenSettlingIn(c:{joinedAt:number;mobility?:CitizenWorldMobility},at:number){return c.mobility?.lastMoveAt===c.joinedAt&&at>=c.joinedAt&&at<c.joinedAt+citizenArrivalDuration;}
