/** Flight and persistence share the same archipelago bounds. Mainland mesh stays local. */
export const flightBounds={minX:-118,maxX:760,minZ:-160,maxZ:270};
export const inFlightBounds=(x:number,z:number)=>x>=flightBounds.minX&&x<=flightBounds.maxX&&z>=flightBounds.minZ&&z<=flightBounds.maxZ;
export const worldMapView={x:315,z:55,width:930,depth:500};
