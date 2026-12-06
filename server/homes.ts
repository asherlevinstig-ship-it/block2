import {dataDirectory} from './data-directory';
import {readFile} from 'node:fs/promises';
import {mkdir,writeFile,rename} from 'node:fs/promises';
import {resolve} from 'node:path';
const directory=dataDirectory,file=resolve(directory,'player-homes.json');
const homes=new Map<string,string>();
try{const saved=JSON.parse(await readFile(file,'utf8'));for(const [key,value] of Object.entries(saved))if(typeof value==='string')homes.set(key,value);}catch(error){if((error as NodeJS.ErrnoException).code!=='ENOENT')throw error;}
let writes=Promise.resolve();
export function loadHome(key:string){return homes.get(key)??'[]';}
export function saveHome(key:string,items:string){
 homes.set(key,items);const snapshot=JSON.stringify(Object.fromEntries(homes));
 const pending=writes.then(async()=>{await mkdir(directory,{recursive:true});await writeFile(file+'.tmp',snapshot,'utf8');await rename(file+'.tmp',file);});
 writes=pending.catch(()=>{});return pending;
}
