export type GuidanceRequest={id:string;priority:number;available:boolean;contextual:boolean;combat?:boolean};
export type GuidanceContext={selected?:string;quiet?:boolean;modal?:boolean;inCombat?:boolean;alive?:boolean};
/** Optional guidance never competes with a modal or urgent combat. A deliberate choice wins only while available. */
export function selectGuidance(requests:readonly GuidanceRequest[],c:GuidanceContext){
 if(c.modal||c.alive===false||c.quiet)return undefined;
 const available=requests.filter(r=>r.available&&(!c.inCombat||r.combat));
 const preferred=available.find(r=>r.id===c.selected);if(preferred)return preferred.id;
 return available.filter(r=>r.contextual).sort((a,b)=>b.priority-a.priority||a.id.localeCompare(b.id))[0]?.id;
}
export type GuidanceMessage={text:string;at:number;count:number};
export function rememberMessage(log:readonly GuidanceMessage[],text:string,now:number):GuidanceMessage[]{text=text.trim().slice(0,900);if(!text)return [...log];const previous=log.at(-1);if(previous?.text===text&&now-previous.at<10000)return [...log.slice(0,-1),{text,at:now,count:previous.count+1}];return [...log,{text,at:now,count:1}].slice(-40);}
