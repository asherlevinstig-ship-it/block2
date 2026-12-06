export type RideMode='off'|'ground'|'air'|'airship'|'parachute';
export type FlightStage='ground'|'takeoff'|'flight'|'landing';
export const dragonDefaults={rideMode:'off' as const,flightY:0,verticalSpeed:0,velocityX:0,velocityZ:0,flightStage:'ground' as FlightStage,flightPhaseTime:0,flightBank:0,flightPitch:0};
