export const firstMealWalk=14000,firstMealDining=26000;

export type StartingMeal={
 at:number;
 serveAt:number;
 cook:string;
 diners:{id:string;name:string}[];
 kitchen:{x:number;z:number;rotation:number;builtAt:number};
 source:'cooked'|'pantry';
 served?:{at:number;diners:string[]};
};

const positive=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>0;
export function readStartingMeal(raw:unknown):StartingMeal|undefined{
 const m=raw as StartingMeal|undefined,k=m?.kitchen;
 if(!m||!positive(m.at)||typeof m.cook!=='string'||!m.cook||!k||!Number.isInteger(k.x)||Math.abs(k.x)>82||
  !Number.isInteger(k.z)||k.z<628||k.z>772||![0,1,2,3].includes(k.rotation)||!positive(k.builtAt)||
  !Array.isArray(m.diners)||m.diners.length!==2||m.diners.some(c=>!c||typeof c.id!=='string'||!c.id||typeof c.name!=='string')||
  m.diners[0].id===m.diners[1].id||m.source!=='cooked'&&m.source!=='pantry')return;
 const serveAt=positive(m.serveAt)&&m.serveAt>=m.at+firstMealWalk&&m.serveAt<=m.at+180000?m.serveAt:m.at+firstMealWalk;
 const meal:StartingMeal={at:m.at,serveAt,cook:m.cook.slice(0,96),diners:m.diners.map(c=>({id:c.id.slice(0,96),name:c.name.slice(0,30)})),
  kitchen:{x:k.x,z:k.z,rotation:k.rotation,builtAt:k.builtAt},source:m.source};
 if(m.served?.at===serveAt&&Array.isArray(m.served.diners)){
  const diners=[...new Set(m.served.diners)].filter(id=>meal.diners.some(c=>c.id===id));
  if(diners.length)meal.served={at:m.served.at,diners};
 }
 return meal;
}

export function firstMealPoint(site:{x:number;z:number;rotation:number},x:number,z:number){
 const r=site.rotation*Math.PI/2;
 return {x:site.x+Math.cos(r)*x-Math.sin(r)*z,z:site.z+Math.sin(r)*x+Math.cos(r)*z};
}

export function firstMealSeat(site:{x:number;z:number;rotation:number},i:number){
 return {...firstMealPoint(site,i===0?-3.75:3.75,9),heading:(i===0?90:-90)-site.rotation*90};
}
