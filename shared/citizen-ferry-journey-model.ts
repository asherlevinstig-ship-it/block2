export type CitizenFerryLeg={id:string;variant:number;from:string;to:string;departureAt:number;arrivalAt:number};
export const maxCitizenFerryLegs=8;

export function readCitizenFerryJourney(raw:unknown):CitizenFerryLeg[]|undefined{
 if(!Array.isArray(raw)||!raw.length||raw.length>maxCitizenFerryLegs)return;
 const legs:CitizenFerryLeg[]=[];
 for(const r of raw){
  if(!r||!['id','from','to'].every(k=>typeof r[k]==='string'&&r[k].length>0&&r[k].length<=160)||r.from===r.to||![0,1].includes(r.variant)||!Number.isSafeInteger(r.departureAt)||r.departureAt<=0||!Number.isSafeInteger(r.arrivalAt)||r.arrivalAt<=r.departureAt)return;
  const previous=legs.at(-1);if(previous&&(previous.to!==r.from||r.departureAt<previous.arrivalAt+5000))return;
  legs.push({id:r.id,variant:r.variant,from:r.from,to:r.to,departureAt:r.departureAt,arrivalAt:r.arrivalAt});
 }
 if(legs.at(-1)!.arrivalAt-legs[0].departureAt>1800000)return;
 return legs;
}
