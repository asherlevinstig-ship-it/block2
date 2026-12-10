import type {IslandDevelopment,ResidentJob} from './island-development';
export type SettlementEmployment={job:ResidentJob;until:number;credit:number};
const jobs=['wood','stone','build','farmer','cook','miller','baker','teacher','innkeeper','smith','tailor','gardener','alchemist','shopkeeper','carpenter','courier'];
export const householdOfferWages=4,settlementEmploymentDuration=2400000;
export function readSettlementEmployment(raw:unknown):SettlementEmployment|undefined{const r=raw as any;return r&&jobs.includes(r.job)&&Number.isSafeInteger(r.until)&&r.until>0&&Number.isSafeInteger(r.credit)&&r.credit>=0&&r.credit<=20?{job:r.job,until:r.until,credit:r.credit}:undefined;}
export function validOfferFunding(v:unknown){return Number.isSafeInteger(v)&&Number(v)>=0&&Number(v)<=20?Number(v):0;}
/** Refund only actual set-aside money. An overflowing treasury keeps the escrow intact. */
export function refundOfferFunding(d:IslandDevelopment,offer:{funding?:number}){const amount=offer.funding??0;if(d.economy.treasury+amount>4294967295)return false;d.economy.treasury+=amount;offer.funding=0;return true;}
export function expireSettlementEmployment(d:IslandDevelopment,w:{settlement?:SettlementEmployment},at:number){const s=w.settlement;if(!s||at<s.until)return false;if(d.economy.treasury+s.credit>4294967295)return false;d.economy.treasury+=s.credit;delete w.settlement;return true;}
export function settlementEscrowTotal(d:IslandDevelopment){return (d.population.worldArrivals??[]).reduce((n,r)=>n+(r.funding??0),0)+d.residents.reduce((n,w)=>n+(w.incoming?.funding??0)+(w.settlement?.credit??0),0)+(d.population.citizens??[]).reduce((n,c)=>n+(c.work?.settlement?.credit??0),0);}
