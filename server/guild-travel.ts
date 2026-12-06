import {randomUUID} from 'node:crypto';
const tickets=new Map<string,{key:string;guildId?:string;until:number}>();
export function guildTravelTicket(key:string,guildId?:string){const now=Date.now();for(const [id,t]of tickets)if(t.until<now)tickets.delete(id);const ticket=randomUUID();tickets.set(ticket,{key,guildId,until:now+60000});return {guildId,ticket};}
export function consumeGuildTravel(key:string,guildId:string|undefined,ticket:unknown){if(typeof ticket!=='string')return false;const t=tickets.get(ticket);if(!t||t.key!==key||t.guildId!==guildId||t.until<Date.now())return false;tickets.delete(ticket);return true;}
