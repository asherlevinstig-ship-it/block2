export type GuildChatEntry={mine?:boolean;id:number;at:number;kind:'chat'|'notice'|'invite';name:string;text:string};
export type GuildChatState={guild?:{id:string;name:string;tag:string};entries:GuildChatEntry[];hall:string[]};
export function cleanGuildMessage(raw:unknown){if(typeof raw!=='string')return;const text=raw.normalize('NFKC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f]/g,' ').replace(/\s+/g,' ').trim();return text.length>0&&text.length<=240?text:undefined;}
