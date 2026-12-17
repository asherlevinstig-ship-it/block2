export const hospitalityTravellers=['Sylvie','Cedar','Hazel','Linden','Iris','Aster'] as const;
export const hospitalityInterval=300000;
export type HospitalityChoice={at:number;name:string;selected:boolean;text:string};

export function readHospitalityChoices(raw:unknown):HospitalityChoice[] {
 if(!Array.isArray(raw))return [];
 return raw.slice(-8).flatMap(value=>{
  if(!value||!hospitalityTravellers.includes(value.name)||!Number.isSafeInteger(value.at)||value.at<=0||typeof value.selected!=='boolean'||typeof value.text!=='string'||!value.text.trim())return [];
  return [{at:value.at,name:value.name,selected:value.selected,text:value.text.slice(0,180)}];
 });
}
