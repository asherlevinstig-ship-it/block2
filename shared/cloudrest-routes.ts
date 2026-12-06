export const cloudrestLanding={x:433,z:170},cloudrestCamp={x:441,z:166},cloudrestClue={x:501,z:131},cloudrestGuardian={x:555,z:110},cloudrestSalvage={x:590,z:140};
export const cloudrestArrivalBend={x:478,z:142};
function curve(a:{x:number;z:number},b:{x:number;z:number},c:{x:number;z:number},d:{x:number;z:number},steps:number){return Array.from({length:steps},(_,i)=>{const t=(i+1)/steps,u=1-t;return i===steps-1?d:{x:u*u*u*a.x+3*u*u*t*b.x+3*u*t*t*c.x+t*t*t*d.x,z:u*u*u*a.z+3*u*u*t*b.z+3*u*t*t*c.z+t*t*t*d.z};});}
const gateway={x:460,z:153};
export const cloudrestArrivalRoute=[cloudrestLanding,cloudrestCamp,...curve(cloudrestCamp,{x:447,z:168},{x:452,z:158},gateway,20),...curve(gateway,{x:465,z:150},{x:471,z:147},cloudrestArrivalBend,16)];
export const cloudrestMainRoute=[...cloudrestArrivalRoute,cloudrestClue,{x:532,z:113},cloudrestGuardian,{x:567,z:100},{x:599,z:116},cloudrestSalvage,{x:613,z:139}];
export const cloudrestLowerRoute=[cloudrestCamp,{x:460,z:191},{x:496,z:199},{x:536,z:190},{x:599,z:174},cloudrestSalvage];
export const cloudrestBridgeRoute=[{x:535,z:145},{x:535,z:184}];
