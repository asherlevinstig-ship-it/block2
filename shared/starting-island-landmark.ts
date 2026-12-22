import {hallBuilt,type IslandDevelopment} from './island-development';
import {islandBuildingTypes} from './island-building-types';
import type {IslandResources} from './island-resources';
import {islandStoneNodes,islandTrees} from './personal-island';

export function startingIslandLandmark(resources:IslandResources){
 switch(resources.biome){
  case 'woodland':
   return {kind:'grove',name:'Oldgrowth Grove',point:islandTrees[0],building:'lumberyard',
    advice:'A Lumberyard helps your woodcutters bring back more timber from this grove.'} as const;
  case 'highland':
   return {kind:'ore',name:'Iron Ridge',point:islandStoneNodes[0],building:'stoneworks',
    advice:'A Stone Workshop helps your quarry crew bring back more stone. Survey Iron Ridge to find the ore.'} as const;
  case 'meadow': {
   const water=resources.water;
   if(water.kind!=='none'){
    return {kind:'water',name:water.kind==='spring'?'Meadow Spring':'Meadow Pond',point:water,building:'vegetable-patch',
     advice:'This fresh water helps vegetables grow. Start with a Vegetable Patch to feed your village.'} as const;
   }
   return {kind:'meadow',name:'Golden Meadow',point:islandStoneNodes[2],building:'vegetable-patch',
    advice:'This soil is good for growing food. Start with a Vegetable Patch for your first harvest.'} as const;
  }
  case 'dryland':
   return {kind:'glass',name:'Sunglass Bluffs',point:islandStoneNodes[0],building:'stoneworks',
    advice:'Start with a Stone Workshop. Your quarry can also yield sun glass for specialist crafts.'} as const;
 }
}

export function startingIslandProject(d:IslandDevelopment){
 if(!d.resources||!hallBuilt(d)||d.hall.tier>2)return;
 const landmark=startingIslandLandmark(d.resources);
 if(d.projects.some(p=>p.id===landmark.building))return;
 const building=islandBuildingTypes.find(type=>type.id===landmark.building)!;
 return {landmark,building};
}
