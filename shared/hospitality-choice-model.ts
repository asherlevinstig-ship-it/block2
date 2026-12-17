export const hospitalityTravellers=['Sylvie','Cedar','Hazel','Linden','Iris','Aster'] as const;
export const hospitalityInterval=300000;
export const hospitalityFeedbackWindow=3600000;
export const hospitalityProblems=['bakery-stock','bakery-price','room-stock','room-price','reception'] as const;
export type HospitalityProblem=typeof hospitalityProblems[number];
export type HospitalityChoice={at:number;name:string;selected:boolean;text:string;problem?:HospitalityProblem;roomBudget?:number};

function legacyProblem(text:string):HospitalityProblem|undefined {
 if(text.endsWith('the Bakery was sold out here.'))return 'bakery-stock';
 if(text.endsWith('the bread cost too much here.'))return 'bakery-price';
 if(text.endsWith('no room was ready here.'))return 'room-stock';
 if(text.endsWith('the room cost too much here.'))return 'room-price';
 if(text.endsWith('reception was closed here.'))return 'reception';
}

export function readHospitalityChoices(raw:unknown):HospitalityChoice[] {
 if(!Array.isArray(raw))return [];
 return raw.slice(-16).flatMap(value=>{
  if(!value||typeof value.name!=='string'||!value.name.trim()||!Number.isSafeInteger(value.at)||value.at<=0||typeof value.selected!=='boolean'||typeof value.text!=='string'||!value.text.trim())return [];
  const problem:HospitalityProblem|undefined=value.selected?undefined:hospitalityProblems.includes(value.problem)?value.problem:legacyProblem(value.text);
  if(!hospitalityTravellers.some(name=>name===value.name)&&!problem)return [];
  const roomBudget=problem==='room-price'&&Number.isInteger(value.roomBudget)&&value.roomBudget>=6&&value.roomBudget<=8?value.roomBudget:undefined;
  return [{at:value.at,name:value.name.slice(0,20),selected:value.selected,text:value.text.slice(0,180),...(problem?{problem}:{}),...(roomBudget?{roomBudget}:{})}];
 });
}

export function recentHospitalityChoice(at:number,now:number){return at<=now&&now-at<=hospitalityFeedbackWindow;}

export function recommendedRoomPrice(choices:HospitalityChoice[]|undefined,price:number,at:number){
 const complaint=choices?.filter(c=>!c.selected&&c.problem==='room-price'&&recentHospitalityChoice(c.at,at)).sort((a,b)=>b.at-a.at)[0];
 const target=complaint?.roomBudget??6;
 return complaint&&price>target?target:undefined;
}
