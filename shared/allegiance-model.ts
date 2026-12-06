export type AllegianceSide='light'|'darkness';
export type Oath={required:boolean;side?:AllegianceSide;at?:number};
export const validSide=(v:unknown):v is AllegianceSide=>v==='light'||v==='darkness';
export function readOath(raw:unknown):Oath|undefined{const r=raw as any;if(!r||typeof r!=='object')return;const b:Oath={required:r.required===true};if(validSide(r.side)){b.side=r.side;b.required=false;if(Number.isSafeInteger(r.at)&&r.at>0)b.at=r.at;}return b;}
