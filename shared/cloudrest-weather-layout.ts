export const stormCache={x:510,z:208},stormWindfall={x:514,z:210};
export const stormShelters=[{x:554,z:180,w:6,d:5},{x:558,z:196,w:6,d:6},{x:443.3,z:166.5,w:5.6,d:4.4}];
export const shelteredTrail=[{x:536,z:190},{x:543,z:188},{x:550,z:186.5},{x:554,z:182},{x:553.4,z:180}];
export function cloudrestShelterAt(x:number,z:number){return stormShelters.find(s=>Math.abs(x-s.x)<s.w/2-.2&&Math.abs(z-s.z)<s.d/2-.2);}
export function weatherPropBlocks(x:number,z:number){if(Math.hypot(x-stormWindfall.x,z-stormWindfall.z)<.6)return true;for(const s of stormShelters)for(const dx of [-s.w/2+.2,s.w/2-.2])for(const dz of [-s.d/2+.2,s.d/2-.2])if(Math.hypot(x-s.x-dx,z-s.z-dz)<.24)return true;return false;}
