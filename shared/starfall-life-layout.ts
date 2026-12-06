export const surveyor={x:-1,z:-61,radius:2.7};
export const surveyCamp={x:-18,z:-83};
export const stolenCart={x:-38,z:-44,radius:2.7};
export const surveyReturn=[surveyor,{x:-3,z:-78},{x:-12,z:-87},surveyCamp];
export const surveyShortcut=[{x:-22,z:-82},{x:-11,z:-72},surveyor];
export const surveyAidMs=3000;
export function surveyorPose(now:number,helpedAt=0){if(!helpedAt)return {...surveyor,moving:false,arrived:false,heading:180};let remaining=Math.max(0,now-helpedAt-1500)/1000*1.65;for(let i=1;i<surveyReturn.length;i++){const a=surveyReturn[i-1],b=surveyReturn[i],d=Math.hypot(b.x-a.x,b.z-a.z);if(remaining<d){const t=remaining/d;return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,moving:now>=helpedAt+1500,arrived:false,heading:Math.atan2(b.x-a.x,b.z-a.z)*180/Math.PI};}remaining-=d;}return {...surveyCamp,moving:false,arrived:true,heading:150};}
