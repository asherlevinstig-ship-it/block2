export const courierWarehouse={x:2,z:8.5},courierTownShore={x:78,z:14},courierCloudShore={x:437.5,z:170},courierUnload={x:443.6,z:166.8},courierStack={x:444.7,z:166.7},courierRest={x:442.5,z:171};
export const courierTownRoute=[courierWarehouse,{x:2,z:20.3},{x:20,z:22},{x:64,z:22},{x:72,z:12},{x:78,z:12},courierTownShore];
export const courierCampRoute=[courierCloudShore,{x:441,z:170},{x:443.6,z:169.5},courierUnload];
export const courierRestRoute=[courierUnload,{x:443.6,z:169.5},courierRest];
export const courierReturnRoute=[courierRest,{x:440,z:171},courierCloudShore];
