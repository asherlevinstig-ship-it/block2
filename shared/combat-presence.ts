/** Grounded riders are present in the fight; flight keeps the existing ground-combat exclusion. */
export const groundCombatTarget=(h:{rideMode?:string})=>!h.rideMode||h.rideMode==='off'||h.rideMode==='ground';
