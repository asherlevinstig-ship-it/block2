/** The same seed builds the shared landscape for every visitor. Personal maps and finds persist separately. */
export const elderwildRoamingSeed=62026;
export const roamingLandmarks=[
 {id:'hollow',name:'Mushroom Hollow',x:1138,z:-80,kind:'mushrooms',hint:'Bright caps grow beneath the old woodland.'},
 {id:'arch',name:'Windworn Arch',x:1285,z:-135,kind:'arch',hint:'A natural arch frames the distant sky.'},
 {id:'spires',name:'Crystal Rise',x:1410,z:-163,kind:'crystals',hint:'Blue seams show through the pale rock.'},
 {id:'pine',name:'The Elder Pine',x:1260,z:100,kind:'pine',hint:'A lone giant rises above the meadow.'},
 {id:'stones',name:'Forgotten Stones',x:1450,z:112,kind:'ruins',hint:'Broken stones hide an old supply chest.'},
 {id:'overlook',name:'Skyglass Overlook',x:1530,z:15,kind:'overlook',hint:'A rocky lookout above the clouds.'}
] as const;
export type RoamingKind='timber'|'ore'|'berries'|'cache';
export type RoamingNode={id:string;kind:RoamingKind;x:number;z:number};
export type RoamingBook={cells:number[];landmarks:string[];gathered:Record<string,number>;work?:{id:string;hits:number;at:number}};
export const roamingRegrowMs=900000,roamingGatherGap=800;
export const roamingGrid={x:1020,z:-240,step:50,cols:12,rows:9};
export function roamingCell(x:number,z:number){const g=roamingGrid,c=Math.floor((x-g.x)/g.step),r=Math.floor((z-g.z)/g.step);return c>=0&&c<g.cols&&r>=0&&r<g.rows?r*g.cols+c:undefined;}
export function readRoamingBook(r:any):RoamingBook{const n=(v:any)=>Number.isSafeInteger(v)&&v>0;return {cells:Array.isArray(r?.cells)?[...new Set<number>(r.cells.filter((v:any)=>Number.isInteger(v)&&v>=0&&v<108))].slice(0,108):[],landmarks:roamingLandmarks.filter(s=>r?.landmarks?.includes(s.id)).map(s=>s.id),gathered:Object.fromEntries(Object.entries(r?.gathered??{}).filter(([id,t])=>/^wild-(timber|ore|berries|cache)-[0-9]{1,2}$/.test(id)&&n(t)).slice(0,80).map(([id,t])=>[id,Number(t)])),...(r?.work&&/^wild-(timber|ore)-[0-9]{1,2}$/.test(r.work.id)&&[1,2].includes(r.work.hits)&&n(r.work.at)?{work:{id:r.work.id,hits:r.work.hits,at:r.work.at}}:{})};}
export function roamingNodeReady(b:RoamingBook,node:RoamingNode,at:number){const taken=b.gathered[node.id];return !taken||node.kind!=='cache'&&at>=taken+roamingRegrowMs;}
export const roamingBiomes=[{name:'Mosswood',x:1160,z:-75,rx:105,rz:100,colour:[.29,.46,.31]},{name:'Sungrass Meadow',x:1255,z:110,rx:130,rz:85,colour:[.52,.61,.31]},{name:'Pale Highlands',x:1420,z:-120,rx:125,rz:95,colour:[.51,.54,.49]}] as const;
