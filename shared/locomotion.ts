export const walkDirections=['Walking_A','Walk_ForwardRight','Walk_Right','Walk_BackwardRight','Walking_Backwards','Walk_BackwardLeft','Walk_Left','Walk_ForwardLeft'] as const;
export const runDirections=['Running_A','Run_ForwardRight','Run_Right','Run_BackwardRight','Run_Backward','Run_BackwardLeft','Run_Left','Run_ForwardLeft'] as const;
export function movementClip(dx:number,dz:number,heading:number,sprint:boolean){
 const angle=heading*Math.PI/180,forward=dx*Math.sin(angle)+dz*Math.cos(angle),right=-dx*Math.cos(angle)+dz*Math.sin(angle);
 const sector=(Math.round(Math.atan2(right,forward)/(Math.PI/4))+8)%8;
 return (sprint?runDirections:walkDirections)[sector];
}
export function crossedContact(before:number,after:number,contact:number){const step=(after-before+1)%1,offset=(contact-before+1)%1;return step<.8&&offset>0&&offset<=step;}
