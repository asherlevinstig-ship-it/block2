export const fishingSpots=[
 {id:'dock',name:'Main Dock',x:-27,z:32,radius:5,previewRadius:7,uncommonBonus:0,rareBonus:0,bitePenalty:0,target:{x:-30,z:36.9},color:'#91d5d1',description:'Steady catches and the full reel window. A good place to learn.'},
 {id:'reeds',name:'Reed Beds',x:-26,z:12,radius:2.4,previewRadius:7,uncommonBonus:.08,rareBonus:0,bitePenalty:0,target:{x:-30.6,z:12},color:'#b9cf79',description:'More Reed Perch among the reeds. The reel window stays the same.'},
 {id:'deep',name:'Deep-water Jetty',x:-46,z:-2,radius:2.7,previewRadius:8,uncommonBonus:0,rareBonus:.015,bitePenalty:400,target:{x:-46,z:3.6},color:'#c5a5ec',description:'A little more chance of Moonscale, with 0.4 seconds less to reel in.'}
] as const;
export type FishingSpot=typeof fishingSpots[number];
export const fishingSpotAt=(x:number,z:number):FishingSpot|undefined=>fishingSpots.find(s=>Math.hypot(x-s.x,z-s.z)<=s.radius);
export const fishingSpotPreview=(x:number,z:number):FishingSpot|undefined=>fishingSpots.filter(s=>Math.hypot(x-s.x,z-s.z)<=s.previewRadius).sort((a,b)=>Math.hypot(x-a.x,z-a.z)-Math.hypot(x-b.x,z-b.z))[0];
export const fishingDecks=[
 {id:'reeds-shorewalk',x1:-21,x2:-18.5,z1:12,z2:30,axis:'z'},
 {id:'reeds-walk',x1:-23,x2:-16,z1:10.55,z2:12.25,axis:'x'},
 {id:'reeds-platform',x1:-29,x2:-23,z1:9.5,z2:14.5,axis:'x'},
 {id:'deep-walk',x1:-47.25,x2:-44.75,z1:-16,z2:-4,axis:'z'},
 {id:'deep-platform',x1:-49.5,x2:-42.5,z1:-5.5,z2:1,axis:'z'}
] as const;
export const extraFishingDeck=(x:number,z:number)=>fishingDecks.some(d=>x>=d.x1&&x<=d.x2&&z>=d.z1&&z<=d.z2);
