import {isKingdomFocusId,type KingdomFocusId} from './kingdom-focus-model';

export const innVisitorKinds=['merchant','scholar','veteran','family'] as const;
export type InnVisitorKind=typeof innVisitorKinds[number];
export const innVisitorOffers={
 merchant:{name:'Sable · Travelling merchant',title:'Sable’s cargo',offer:'6 iron ore',detail:'For your smiths and gathering kits.',accept:'Buy ore',cost:18,units:6,icon:'⛏',cards:['trade-builds-bridges','earn-your-place'],colour:'#bfa069'},
 scholar:{name:'Luma · Travelling scholar',title:'A little shared knowledge',offer:'+4 Innkeeping XP',detail:'Luma coaches your host. Their existing Innkeeping skill improves.',accept:'Welcome the scholar',cost:12,units:1,icon:'📚',cards:['knowledge-is-wealth'],colour:'#9772c9'},
 veteran:{name:'Dara · Veteran defender',title:'Ready for the next raid',offer:'2 guard medicines',detail:'Two Healing Potions for your shared stock. The Steward can use them to treat guards after a raid.',accept:'Buy guard medicine',cost:12,units:2,icon:'🛡',cards:['strength-protects'],colour:'#5e9dba'},
 family:{name:'Iris · Travelling family',title:'Room for new neighbours?',offer:'Invite Iris & Moss',detail:'They will inspect a home and your meals before deciding to settle.',accept:'Invite them to visit',cost:0,units:1,icon:'🏡',cards:['everyone-has-a-home','no-one-left-behind'],colour:'#63ad85'}
} as const;
export type InnVisitorTarget={id:string;identity:string;name:string};
export type InnVisitorRecord={kind:InnVisitorKind;card?:KingdomFocusId;at:number;outcome:'bought'|'declined'|'expired'|'cancelled';result:string};
export type InnVisitors={nextAt:number;history:InnVisitorRecord[]};
export const isInnVisitorKind=(v:unknown):v is InnVisitorKind=>innVisitorKinds.includes(v as InnVisitorKind);
export function visitorCard(kind:InnVisitorKind,raw:unknown):KingdomFocusId|undefined{return isKingdomFocusId(raw)&&(innVisitorOffers[kind].cards as readonly string[]).includes(raw)?raw:undefined;}
export function readInnVisitorTarget(raw:unknown):InnVisitorTarget|undefined{const r=raw as InnVisitorTarget;return r&&[r.id,r.identity,r.name].every(s=>typeof s==='string'&&s.trim().length>0&&s.length<=96)?{id:r.id,identity:r.identity,name:r.name}:undefined;}
export function readInnVisitors(raw:unknown):InnVisitors|undefined{
 const r=raw as InnVisitors;if(!r||!Array.isArray(r.history))return;
 const seen=new Set<InnVisitorKind>(),history=r.history.slice(-4).flatMap(v=>{
  if(!v||!isInnVisitorKind(v.kind)||seen.has(v.kind)||!Number.isSafeInteger(v.at)||v.at<=0||!['bought','declined','expired','cancelled'].includes(v.outcome))return [];
  seen.add(v.kind);const card=visitorCard(v.kind,v.card);return [{kind:v.kind,...(card?{card}:{}),at:v.at,outcome:v.outcome,result:typeof v.result==='string'?v.result.slice(0,160):''}];
 });
 return {nextAt:Number.isSafeInteger(r.nextAt)&&r.nextAt>=0?r.nextAt:0,history};
}
