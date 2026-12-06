import {furniture} from './furniture-catalogue';
import {nearFurnitureShop} from './furniture-shop-layout';
import {readFishBook} from './fish-collection';import {readKitchen} from './kitchen-book';
export type TemplateBuyer={x:number;z:number;gold:number;fish:number;fishCollection:string;rideMode:string;castAt:number;woodcutTree:string;health:number};
export function buyFurnitureTemplate(p:TemplateBuyer,payload:unknown):{ok:boolean;message:string;spent?:number;id?:string}{
 if(!payload||typeof payload!=='object')return {ok:false,message:'Choose a furniture template.'};
 const {action,id}=payload as {action?:unknown;id?:unknown},item=furniture.find(f=>f.id===id);
 if(action!=='buy'||!item)return {ok:false,message:'Choose a valid furniture template.'};
 if(!nearFurnitureShop(p))return {ok:false,message:'Visit Rowan’s Workshop in eastern Hearthgate to buy templates.'};
 if(p.rideMode!=='off'||p.castAt||p.woodcutTree||p.health<=0)return {ok:false,message:'Finish your activity and approach Rowan on foot.'};
 const book=readFishBook(p.fishCollection,p.fish),k=readKitchen(book.kitchen);
 if(item.id==='bed'||k.templates.includes(item.id))return {ok:false,message:'You already know this template. Craft it at home with H.'};
 if(item.id==='skyfarer-standard')return {ok:false,message:'Discover this recipe on Stormreach’s summit.'};
 if(item.id==='skykeeper-beacon')return {ok:false,message:'Discover this recipe by completing the Cloudrest expedition.'};
 if(!Number.isFinite(p.gold)||p.gold<item.templatePrice)return {ok:false,message:`You need ${item.templatePrice} gold for the ${item.name} template.`};
 p.gold-=item.templatePrice;k.templates.push(item.id);book.kitchen=k;p.fishCollection=JSON.stringify(book);
 return {ok:true,message:`${item.name} template learned! Craft it at home with H using the recipe materials.`,spent:item.templatePrice,id:item.id};
}
