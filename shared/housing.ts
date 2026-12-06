import {tabletopDecoration} from './home-decoration';
import {homePlacementReason} from './home-placement';
import {readStormreach} from './stormreach-model';
import {readCombatLoot} from './combat-loot';
import {readCloudrest} from './cloudrest-model';
import {homeCellPosition,homeDoorwayReserved} from './home-navigation';
import {readFishBook} from './fish-collection';
import {readKitchen} from './kitchen-book';
import {inHome,home} from './world';
import {furniture} from './furniture-catalogue';
export {furniture} from './furniture-catalogue';
export type HomeItem={id:number;kind:string;cell:number;rotation:number};
export type HomeOwner={x:number;z:number;gold:number;wood:number;fish:number;fishCollection:string;homeItems:string;combatLoot?:string};
export function readHome(value:string):HomeItem[]{try{const items=JSON.parse(value);return Array.isArray(items)?items:[];}catch{return [];}}
export function homeAction(owner:HomeOwner,payload:unknown):string{
 if(!inHome(owner.x,owner.z))return 'Visit your home to craft or arrange furniture.';
 const resting=readKitchen(readFishBook(owner.fishCollection,owner.fish).kitchen).rest;if(resting)return resting.kind==='chair'?'Stand up before crafting or arranging furniture.':'Get out of bed before crafting or arranging furniture.';
 if(!payload||typeof payload!=='object')return 'Choose a furniture action.';
 const data=payload as {action?:unknown;kind?:unknown;id?:unknown;cell?:unknown;rotation?:unknown};
 const items=readHome(owner.homeItems);
 if(data.action==='craft'){
  const item=furniture.find(item=>item.id===data.kind);
  if(!item)return 'Choose a furniture recipe.';
  if(item.id==='skyfarer-standard'&&!knowsFurniture(owner,item.id))return 'Discover Stormreach’s summit to learn this recipe.';
  if(!knowsFurniture(owner,item.id))return 'Buy the '+item.name+' template at Rowan’s Workshop in eastern Hearthgate first.';
  if(items.length>=40)return 'Your home storage is full (40 items).';
  const stock=furnitureMaterials(owner);
  if(stock.wood<item.wood||stock.hide<item.hide||stock.glass<('glass' in item?item.glass:0)||stock.stormglass<('stormglass' in item?item.stormglass:0))return 'Not enough materials. Needs '+recipeText(item)+'.';
  const book=readFishBook(owner.fishCollection,owner.fish),kitchen=readKitchen(book.kitchen);
  if('glass' in item){const loot=readCombatLoot(owner.combatLoot);loot.cloudrest=readCloudrest(loot.cloudrest);loot.cloudrest.glass-=item.glass;owner.combatLoot=JSON.stringify(loot);}
  if('stormglass' in item){const loot=readCombatLoot(owner.combatLoot);loot.stormreach=readStormreach(loot.stormreach);loot.stormreach.stormglass-=item.stormglass;owner.combatLoot=JSON.stringify(loot);}
  if(item.wood)owner.wood-=item.wood;
  if(item.hide)kitchen.hide-=item.hide;
  if(item.id==='bed'&&kitchen.homeSetup==='craft')kitchen.homeSetup='place';
  book.kitchen=kitchen;owner.fishCollection=JSON.stringify(book);
  items.push({id:Math.max(0,...items.map(i=>i.id))+1,kind:item.id,cell:-1,rotation:0});
  owner.homeItems=JSON.stringify(items);return `${item.name} crafted. Select it in your furniture, then choose a floor space.`;
 }
 if(data.action==='buy')return 'Furniture is crafted with materials. Choose Craft.';

 const item=items.find(item=>item.id===data.id);if(!item)return 'Select an item you own.';
 if(data.action==='store'){if(item.kind==='table'&&item.cell>=0&&items.some(other=>other.cell===item.cell&&tabletopDecoration(other.kind)))return 'Store the tabletop decoration before storing this table.';item.cell=-1;owner.homeItems=JSON.stringify(items);return 'Item returned to storage.';}
 if(data.action!=='place'||!Number.isInteger(data.cell)||Number(data.cell)<0||Number(data.cell)>=16)return 'Choose a floor space.';
 const reason=homePlacementReason(owner,item,Number(data.cell));if(reason)return reason;
 item.cell=Number(data.cell);item.rotation=typeof data.rotation==='number'&&Number.isInteger(data.rotation)?((data.rotation%4)+4)%4:0;
 if(item.kind==='bed'){const book=readFishBook(owner.fishCollection,owner.fish),kitchen=readKitchen(book.kitchen);if(kitchen.homeSetup==='place'||kitchen.homeSetup==='craft'){kitchen.homeSetup='done';book.kitchen=kitchen;owner.fishCollection=JSON.stringify(book);}}
 owner.homeItems=JSON.stringify(items);return 'Furniture placed.';
}
export const cellPosition=homeCellPosition;

export const furnitureMaterials=(owner:Pick<HomeOwner,'wood'|'fish'|'fishCollection'|'combatLoot'>)=>({stormglass:readStormreach(readCombatLoot(owner.combatLoot).stormreach).stormglass,glass:readCloudrest(readCombatLoot(owner.combatLoot).cloudrest).glass,wood:Number.isFinite(owner.wood)?Math.max(0,Math.floor(owner.wood)):0,hide:readKitchen(readFishBook(owner.fishCollection,owner.fish).kitchen).hide});
export const recipeText=(item:{wood:number;hide:number;glass?:number;stormglass?:number})=>[item.stormglass?`${item.stormglass} Stormglass`:'',item.glass?`${item.glass} Windglass`:'',item.wood?`${item.wood} wood`:'',item.hide?`${item.hide} ${item.hide===1?'hide':'hides'}`:''].filter(Boolean).join(' + ');

export const knowsFurniture=(owner:Pick<HomeOwner,'fish'|'fishCollection'|'combatLoot'>,id:string)=>id==='skyfarer-standard'?readStormreach(readCombatLoot(owner.combatLoot).stormreach).summits>0:id==='skykeeper-beacon'?readCloudrest(readCombatLoot(owner.combatLoot).cloudrest).claims>0:id==='bed'||readKitchen(readFishBook(owner.fishCollection,owner.fish).kitchen).templates.includes(id);

export const homeSetupStep=(owner:Pick<HomeOwner,'fish'|'fishCollection'>)=>readKitchen(readFishBook(owner.fishCollection,owner.fish).kitchen).homeSetup;
