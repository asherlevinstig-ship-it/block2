import type {IslandDevelopment} from './island-development';
const starters=['willow','meadow','sunrise','brook','cedar','fern','oak','starling'];
export const residentLookCount=8;
export function identityAppearance(id:string){let n=2166136261;for(const c of id)n=Math.imul(n^c.charCodeAt(0),16777619);return (n>>>0)%256;}
/** Once recorded, appearance belongs to the person, never their job or destination cottage. */
export function residentAppearanceCode(d:IslandDevelopment,i:number){const w=d.residents[i];if(w.citizen?.appearance!==undefined)return w.citizen.appearance;
 const uid=w.citizen?.uid,origin=uid?.match(/(?:^|\/)(willow|meadow|sunrise|brook|cedar|fern|oak|starling)\/[^/]+$/)?.[1];
 return origin?starters.indexOf(origin):uid?w.career?.appearance??identityAppearance(uid):Math.max(0,starters.indexOf(w.id));
}
