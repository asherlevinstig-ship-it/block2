import {randomUUID} from 'node:crypto';
const tickets=new Map<string,{key:string;destination:'world'|'island';until:number}>();
export function islandAirshipTicket(key:string,destination:'world'|'island',now=Date.now()){for(const [id,t]of tickets)if(t.until<now)tickets.delete(id);const ticket=randomUUID();tickets.set(ticket,{key,destination,until:now+60000});return ticket;}
export function consumeIslandAirshipTicket(key:string,destination:'world'|'island',ticket:unknown,now=Date.now()){if(typeof ticket!=='string')return false;const t=tickets.get(ticket);if(!t||t.key!==key||t.destination!==destination||t.until<now)return false;tickets.delete(ticket);return true;}
