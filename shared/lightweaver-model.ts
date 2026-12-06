import {inFlightBounds} from './world-extents';
export const lightweaverForms=['blade','shield','construct'] as const;
export type LightweaverForm=typeof lightweaverForms[number];
export type LightweaverManifestation={kind:LightweaverForm;at:number;x:number;z:number;heading:number};
export const lightweaverFormMs=2600,lightweaverLifeMs=8200,lightweaverCooldownMs=9500;
export function readLightweaver(raw:unknown):LightweaverManifestation|undefined{const r=raw as LightweaverManifestation;if(!r||!lightweaverForms.includes(r.kind)||!Number.isSafeInteger(r.at)||r.at<=0||![r.x,r.z,r.heading].every(Number.isFinite)||!inFlightBounds(r.x,r.z))return;return {kind:r.kind,at:r.at,x:r.x,z:r.z,heading:((r.heading%360)+360)%360};}
