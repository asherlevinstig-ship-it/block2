import {readFishBook,type FishBook} from './fish-collection';
/** Small immutable visual cache. Gameplay actions keep using fresh mutable readFishBook. */
function freeze<T>(v:T):T{if(v&&typeof v==='object'&&!Object.isFrozen(v)){for(const child of Object.values(v))freeze(child);Object.freeze(v);}return v;}
export function makeVisualCollectionRead(limit=16){
 const entries:{raw:string|undefined;fish:number;catches:number;book:FishBook}[]=[];
 return {get size(){return entries.length;},read(raw?:string,fish=0,catches=fish){const index=entries.findIndex(e=>e.raw===raw&&e.fish===fish&&e.catches===catches);if(index>=0){const [entry]=entries.splice(index,1);entries.push(entry);return entry.book;}const book=freeze(readFishBook(raw,fish,catches));entries.push({raw,fish,catches,book});if(entries.length>Math.max(1,limit))entries.shift();return book;}};
}
const collections=makeVisualCollectionRead();
export const viewFishBook=collections.read;
export const viewCompanion=(h:{fishCollection?:string})=>viewFishBook(h.fishCollection).kitchen?.dragon;
