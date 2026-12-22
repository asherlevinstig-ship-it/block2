import {startingCottageReserved} from './starting-cottage';
import {citizenHomeBuilt,citizenHomePlaces} from './citizen-housing';
import {activeFamilyChildren,familyReservedSpaces} from './citizen-families-model';
import type {IslandDevelopment} from './island-development';
export const citizenHomes=['willow','meadow','sunrise','brook','cedar','fern','oak','starling'] as const;
export function residentHomeId(d:IslandDevelopment,i:number){const w=d.residents[i],wanted=w.citizen?.life?.home,site=wanted&&citizenHomeBuilt(d,wanted);return site?wanted!:w.id;}
export function homeOccupants(d:IslandDevelopment,home:string){return d.residents.filter((w,i)=>w.present&&d.cottages[i].builtAt>0&&d.cottages[i].wood>=20&&residentHomeId(d,i)===home).length+(d.population.citizens??[]).filter(c=>c.home===home&&c.mobility?.colonyDuty!=='settled').length+activeFamilyChildren(d).filter(c=>c.home===home).length;}
export function activeHomeMove(d:IslandDevelopment,id:string|undefined){return id?d.population.partnerships?.moves.find(m=>m.person===id):undefined;}
export function reservedHomeSpaces(d:IslandDevelopment,home:string,except?:string){return startingCottageReserved(d,home)+d.residents.filter(w=>w.id===home&&w.incoming&&w.incoming.uid!==except).length+(d.population.worldArrivals?.filter(r=>r.home===home&&r.uid!==except).length??0)+(d.population.partnerships?.moves.filter(m=>m.home===home&&m.person!==except).length??0)+familyReservedSpaces(d,home);}
export function homeHasSpace(d:IslandDevelopment,home:string,person?:string){return citizenHomeBuilt(d,home)&&homeOccupants(d,home)+reservedHomeSpaces(d,home,person)<citizenHomePlaces(d,home);}
