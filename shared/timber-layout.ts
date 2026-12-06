import {islandTrees} from './personal-island';
export const timberTrees:{id:string;x:number;z:number;kind:string}[]=[

 {id:'oak-1',x:15,z:29,kind:'oak'}, {id:'oak-2',x:22,z:33,kind:'oak'},
 {id:'pine-1',x:33,z:28,kind:'pine'}, {id:'pine-2',x:38,z:23,kind:'pine'},
 {id:'oak-3',x:-12,z:-28,kind:'oak'}, {id:'pine-3',x:-19,z:-30,kind:'pine'},
 ...islandTrees.map((t,i)=>({...t,id:'island-tree-'+i,kind:i%3?'oak' as const:'pine' as const})),
];

export function setKingdomTimberLocations(entries:{id:string;x:number;z:number}[]){const publicTrees=timberTrees.filter(t=>!t.id.includes('/island-tree-')&&!t.id.startsWith('island-tree-'));timberTrees.splice(0,timberTrees.length,...publicTrees,...entries.flatMap(k=>islandTrees.map((t,i)=>({id:k.id+'/island-tree-'+i,x:t.x+k.x,z:t.z+k.z-700,kind:i%3?'oak':'pine'}))));}
