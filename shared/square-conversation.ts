/** Visual conversation requires two people actually seated at the same square. No rewards here. */
export type SquareNeighbour={id:string;name:string;x:number;z:number;moving:boolean;seated:boolean;square?:string;heading?:number};
export function squareConversation(person:SquareNeighbour,people:SquareNeighbour[],at:number){
 if(person.moving||!person.seated||!person.square)return;
 const other=people.filter(p=>p.id!==person.id&&!p.moving&&p.seated&&p.square===person.square&&Math.hypot(p.x-person.x,p.z-person.z)<1.6).sort((a,b)=>a.id.localeCompare(b.id))[0];
 if(!other)return;
 const phase=Math.floor(at/3000),first=person.id.localeCompare(other.id)<0;
 const facing=Math.atan2(other.x-person.x,other.z-person.z)*180/Math.PI,delta=((facing-(person.heading??0)+540)%360)-180;
 return {name:other.name,talking:(phase%2===0)===first,turn:Math.max(-12,Math.min(12,delta))*(.7+.3*Math.sin((at%6000)/6000*Math.PI*2)),thought:'Enjoying company with '+other.name};
}
