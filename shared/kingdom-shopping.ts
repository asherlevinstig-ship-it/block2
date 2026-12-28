import {ferryStops,ferryDeparture,findFerry,ferryAt,type FerryNetwork} from './kingdom-ferries';
import type {PublicKingdomDetails} from './kingdom-map';
export type ShoppingGoal={returning?:true;returnTo?:string;kingdom:string;kind:'shop'|'market'|'dungeon';id:string;label:string;point:{x:number;z:number}};
export function readShoppingGoal(raw:unknown):ShoppingGoal|undefined{const v=raw as any;if(!v||typeof v.kingdom!=='string'||!v.kingdom||v.kingdom.length>80||!['shop','market','dungeon'].includes(v.kind)||typeof v.id!=='string'||!v.id||v.id.length>40||typeof v.label!=='string'||!v.label||v.label.length>80||!Number.isFinite(v.point?.x)||!Number.isFinite(v.point?.z)||Math.abs(v.point.x)>84||Math.abs(v.point.z-700)>74)return;return {...(v.returning===true&&typeof v.returnTo==='string'&&v.returnTo.length>0&&v.returnTo.length<=80?{returning:true as const,returnTo:v.returnTo}:{}),kingdom:v.kingdom,kind:v.kind,id:v.id,label:v.label,point:{x:v.point.x,z:v.point.z}};}
type Island={id:string;name:string;x:number;z:number};
export function shoppingOffer(goal:ShoppingGoal,details:PublicKingdomDetails){
 if(goal.returning||goal.kingdom!==details.id)return undefined;
 if(goal.kind==='dungeon')return details.dungeon?{available:true,point:details.dungeon.point}:{available:false};
 if(goal.kind==='shop'){const s=details.shops.find(s=>s.id===goal.id);return s?{available:s.stock>0,point:{x:s.x,z:s.z}}:{available:false};}
 const offer=details.offers.find(o=>String(o.id)===goal.id);return offer&&details.market?{available:offer.quantity>0,point:details.market}:{available:false};
}
/** Local guidance only. Purchasing and boarding still use their authoritative server actions. */
export function shoppingGuide(goal:ShoppingGoal,islands:Island[],hero:{x:number;z:number;rideMode:string},network:FerryNetwork,now:number):{stage:string;text:string;point?:{x:number;z:number}}{
 if(goal.returning&&goal.returnTo){const home=islands.find(k=>k.id===goal.returnTo);if(!home)return {stage:'missing',text:'Home is not on the chart. Open M to refresh.'};const point={x:home.x+8,z:home.z+4};if(hero.rideMode==='off'&&!network.passengers[network.selfId??'']&&Math.hypot(hero.x-point.x,hero.z-point.z)<5)return {stage:'home',point,text:'Back home. Your supplies are available for kingdom building.'};const guide=shoppingGuide({...goal,returning:undefined,returnTo:undefined,kingdom:goal.returnTo,kind:'market',label:'Home supplies',point:{x:8,z:704}},islands,hero,network,now);return {...guide,text:['arrival','shop'].includes(guide.stage)?'Back on your island. Follow the marker to your Town Hall.':'Return home: '+guide.text};}
 const dungeon=goal.kind==='dungeon';const target=islands.find(k=>k.id===goal.kingdom);if(!target)return {stage:'missing',text:'This kingdom is not on the current chart. Open M to choose another seller.'};
 const here=Math.abs(hero.x-target.x)<84&&Math.abs(hero.z-target.z)<74;
 const point={x:target.x+goal.point.x,z:target.z+goal.point.z-700},aboard=network.passengers[network.selfId??''];
 if(aboard){const f=findFerry(network.routes,aboard.vesselId),p=f&&ferryAt(f.route,f.variant,now);return {stage:'aboard',text:p?.to.id===goal.kingdom?'Get off at '+target.name+', then follow the gold '+(dungeon?'gate':'shop')+' marker.':'Change ferries at '+(p?.to.name??'the next stop')+' toward '+target.name+'.'};}
 if(here){const distance=Math.hypot(point.x-hero.x,point.z-hero.z);return {stage:distance<=5?'shop':'arrival',point,text:hero.rideMode!=='off'?'Land and dismount, then follow the gold marker.':distance<=5?(dungeon?'E · Review dungeon terms at the gate':goal.kind==='shop'?'E · Buy at the shop':'E · Open the Market Board to collect'):'Follow the gold marker to '+(dungeon?'the Dungeon Gate':goal.kind==='shop'?goal.label+' shop':'the Market Board')+'.'};}
 const stops=ferryStops(network.routes),nearest=stops.reduce<(typeof stops)[number]|undefined>((a,b)=>!a||Math.hypot(b.x-hero.x,b.z-hero.z)<Math.hypot(a.x-hero.x,a.z-hero.z)?b:a,undefined),destination=stops.find(s=>s.id===goal.kingdom);
 if(hero.rideMode!=='off')return {stage:'travel',point:destination??point,text:'Fly to '+target.name+' and land at its blue mooring flag.'};
 if(!nearest)return {stage:'travel',point,text:'Reach '+target.name+' by flight. Ferry connections are not reported.'};
 if(Math.hypot(nearest.x-hero.x,nearest.z-hero.z)>6)return {stage:'mooring',point:nearest,text:'Follow the blue flag to '+nearest.name+' public mooring · E for ferries.'};
 const dep=ferryDeparture(network.routes,nearest.id,goal.kingdom,now),next=stops.find(s=>s.id===dep?.to);
 return {stage:'transfer',point:nearest,text:dep?'E · Open timetable and board toward '+(next?.name??target.name)+(dep.transfers?' · Change ferries en route.':'.'):'Open M for a route to '+target.name+'.'};
}

export function shoppingReturn(goal:ShoppingGoal,home:string|undefined){return home&&home!==goal.kingdom&&goal.kind!=='dungeon'?{...goal,returning:true as const,returnTo:home}:undefined;}
