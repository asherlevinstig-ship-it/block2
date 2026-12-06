export const furnitureShop={x:38,z:3.6,radius:2.35};
export const carpenterCounter={x:38,z:1.45,w:2.4,d:1.1};
export const nearFurnitureShop=(p:{x:number;z:number})=>Math.hypot(p.x-furnitureShop.x,p.z-furnitureShop.z)<=furnitureShop.radius;
