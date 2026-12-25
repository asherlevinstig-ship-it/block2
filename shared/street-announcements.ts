/** Keep automatic civic notices short; the Steward journal retains the full reason. */
export function streetAnnouncement(text:string){
 if(text.startsWith('Village square finished.'))return 'Your village has a new meeting place.';
 if(text.startsWith('Public bench finished.'))return 'A new bench is ready for your neighbours.';
 if(text.startsWith('Flower garden finished.'))return 'Your village has a new garden.';
 if(text.startsWith('Street lantern finished.'))return 'A new street lamp is ready for nightfall.';
 if(text.startsWith('Village path finished.'))return 'Your builders finished a new village path.';
 if(text.startsWith('Stone walkway finished.'))return 'Your shopping street has a new stone path.';
 if(text.startsWith('Builders are starting '))return 'Your builders are improving the village.';
 return text;
}
