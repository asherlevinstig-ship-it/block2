export const smithCounter={x:22,z:5.85,radius:2.8};
export const quarry={x:46,z:37};
export const oreSeams=[{id:'ember-1',x:44,z:35},{id:'ember-2',x:48,z:37},{id:'ember-3',x:45,z:40}];
export const smithCache={x:-69,z:-24};
export const smithRecipe={wood:4,ore:3};
export const miningDuration=1900,forgingDuration=2600;
export const smithSouthRoad=[{x:22,z:7},{x:13,z:7},{x:2,z:7},{x:2,z:19},{x:15,z:25},{x:30,z:34},{x:43,z:37}];
export const smithHuntRoad=[{x:22,z:7},{x:13,z:7},{x:2,z:7},{x:2,z:0},{x:2,z:-11},{x:6,z:-13},{x:3,z:-19},{x:2.5,z:-24},{x:-10,z:-27},{x:-12,z:-31},{x:-22,z:-32},{x:-33,z:-42},{x:-48,z:-34},{x:-61,z:-28},{x:-69,z:-24}];

export const quarryClearing=(x:number,z:number)=>((x-quarry.x)/15)**2+((z-quarry.z)/18)**2<1;

export const smithTraining={x:28,z:11};
export const smithPracticeRoad=[{x:22,z:8},{x:24,z:10},{x:28,z:9}];
