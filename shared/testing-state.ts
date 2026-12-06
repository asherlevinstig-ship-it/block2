export type TestingOverrides={god:boolean;resources:boolean;cooldowns:boolean};
const cache=new WeakMap<object,{text?:string;flags:TestingOverrides}>();
export function testingFlags(h:{powers?:string}):TestingOverrides{const old=cache.get(h);if(old&&old.text===h.powers)return old.flags;let r:any;try{r=JSON.parse(h.powers??'').testingOverrides;}catch{}const flags={god:r?.god===true,resources:r?.resources===true,cooldowns:r?.cooldowns===true};cache.set(h,{text:h.powers,flags});return flags;}
