import type {InventoryItem} from './inventory';
export class InventoryNotices{
 private counts:Record<string,number>={};private unread=new Set<string>();private primed=false;
 constructor(saved?:unknown){const s=saved as any;if(s&&s.version===1&&s.counts&&typeof s.counts==='object'&&!Array.isArray(s.counts)){for(const [id,n] of Object.entries(s.counts).slice(0,150))if(id.length<=60&&typeof n==='number'&&Number.isFinite(n)&&n>=0)this.counts[id]=n;if(Array.isArray(s.unread))for(const id of s.unread.slice(0,150))if(typeof id==='string'&&id in this.counts)this.unread.add(id);this.primed=true;}}
 update(items:InventoryItem[]){const gains:{id:string;name:string;icon:string;count:number}[]=[],next:Record<string,number>={};for(const item of items){next[item.id]=item.count;if(this.primed&&item.id!=='armour:none'&&item.rarity!=='Loadout choice'&&item.count>(this.counts[item.id]??0)){this.unread.add(item.id);gains.push({id:item.id,name:item.name,icon:item.icon,count:item.count-(this.counts[item.id]??0)});}}for(const id of this.unread)if(!next[id])this.unread.delete(id);this.counts=next;this.primed=true;return gains;}
 read(id:string){this.unread.delete(id);}isNew(id:string){return this.unread.has(id);}get size(){return this.unread.size;}save(){return {version:1,counts:this.counts,unread:[...this.unread]};}
}
