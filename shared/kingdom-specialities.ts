import type {IslandResources} from './island-resources';
export const kingdomSpecialities={woodland:{name:'Woodcraft',exports:['Heartwood','Medicinal leaves'],imports:['Iron ore','Meadow grain','Sun glass'],description:'Fine timber, furniture and woodland medicine.'},highland:{name:'Forgecraft',exports:['Iron ore'],imports:['Heartwood','Medicinal leaves','Meadow grain'],description:'Ore-rich highlands supplying tools and metalwork.'},meadow:{name:'Hearthcraft',exports:['Meadow grain'],imports:['Heartwood','Iron ore','Sun glass'],description:'Fertile land supplying food and ingredients for advanced crafts.'},dryland:{name:'Glasscraft',exports:['Sun glass'],imports:['Heartwood','Meadow grain','Medicinal leaves'],description:'Dryland quarries supplying rare glass for advanced tools and tonics.'}} as const;
export function kingdomSpeciality(r:IslandResources|undefined){return r?kingdomSpecialities[r.biome]:{name:'Frontier craft',exports:[] as string[],imports:[] as string[],description:'Survey pending. Basic building, food and healing stay available.'};}
export const specialitySummary=(r:IslandResources|undefined)=>{const s=kingdomSpeciality(r);return s.name+(s.exports.length?' · Local exports: '+s.exports.join(', '):'');};
export const heartwoodYield=(r:IslandResources|undefined,base=6)=>r&&(r.biome==='woodland'||r.timber>=90)?Math.max(1,Math.floor(base/8)):0;
export const sunGlassYield=(r:IslandResources|undefined,base=2)=>r?.biome==='dryland'?Math.max(1,Math.floor(base/3)):0;
/** A local source must actually yield this material; buildings alone do not create it. */
export function localSpecialistJob(r:IslandResources|undefined,good:string){
 if(!r)return;
 if(good==='heartwood'&&(r.biome==='woodland'||r.timber>=90))return 'wood' as const;
 if(good==='ironOre'&&(r.biome==='highland'||r.stone>=75)||good==='sunGlass'&&r.biome==='dryland')return 'stone' as const;
 if(good==='grain'&&(r.biome==='meadow'||r.fertility>=75))return 'farmer' as const;
 if(good==='medicinal'&&(r.biome==='woodland'||r.herbs>=75))return 'gardener' as const;
}
