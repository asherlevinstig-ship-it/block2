import {readFishBook} from './fish-collection';import {readKitchen} from './kitchen-book';import {readSmith,type SmithBook} from './smith-model';
export type SmithOwner={fishCollection?:string};
export const smithState=(h:SmithOwner)=>readSmith(readFishBook(h.fishCollection).kitchen?.smith);
export function setSmith(h:SmithOwner,s:SmithBook){const b=readFishBook(h.fishCollection);b.kitchen??=readKitchen();b.kitchen.smith=s;h.fishCollection=JSON.stringify(b);}
const cache=new WeakMap<SmithOwner,{text?:string;book:SmithBook}>();
export function smithView(h:SmithOwner){const old=cache.get(h);if(old&&old.text===h.fishCollection)return old.book;const book=smithState(h);cache.set(h,{text:h.fishCollection,book});return book;}
