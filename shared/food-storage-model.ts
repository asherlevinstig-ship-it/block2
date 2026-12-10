/** Both production and save validation use the same physical pantry limits. */
export function foodStorageCapacity(legacyHomes:number,additionalHomes:number,granary:boolean,cookhouse=false){
 const homes=Math.max(0,Math.min(8,Math.floor(legacyHomes))),extra=Math.max(0,Math.min(32,Math.floor(additionalHomes)));
 return {vegetables:(cookhouse?48:0)+Math.max((granary?60:30)+extra*6,(homes+extra)*6),meals:(cookhouse?24:0)+Math.max((granary?24:12)+extra*3,(homes+extra)*3)};
}
