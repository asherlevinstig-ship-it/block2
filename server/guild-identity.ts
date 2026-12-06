import {createHash} from 'node:crypto';
export const guildKey=(key:string)=>createHash('sha256').update('guild:'+key).digest('hex');
