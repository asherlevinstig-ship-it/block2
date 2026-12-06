export const furniture=[
 {id:'bed',templatePrice:0,name:'Oak bed',wood:6,hide:1,description:'An oak frame, ivory pillows and a midnight-blue quilt.'},
 {id:'chest',templatePrice:20,name:'House Storage Chest',wood:8,hide:0,description:'A lock-banded wooden chest. Place it at home to store stackable inventory items.'},
 {id:'wall-lantern',templatePrice:15,name:'Amber Wall Lantern',wood:2,hide:0,description:'A warm Synty lantern for the side and back walls. Leaves your floor clear.'},
 {id:'table-candle',templatePrice:8,name:'Candle & Tray',wood:1,hide:0,description:'A brass tray and gently flickering candle. Place on an oak table.'},
 {id:'table-books',templatePrice:10,name:'Scholar’s Table Books',wood:2,hide:0,description:'A colourful Synty book collection. Place on an oak table.'},
 {id:'table-fern',templatePrice:8,name:'Tabletop Fern',wood:1,hide:0,description:'A small Synty fern in a terracotta pot. Place on an oak table.'},
 {id:'table',templatePrice:15,name:'Oak table',wood:4,hide:0,description:'A sturdy table for your new home.'},
 {id:'chair',templatePrice:10,name:'Oak chair',wood:2,hide:0,description:'A comfortable timber chair.'},
 {id:'rug',templatePrice:20,name:'Royal rug',wood:0,hide:2,description:'A soft hide rug with blue-and-gold trim.'},
 {id:'plant',templatePrice:10,name:'Potted fern',wood:2,hide:0,description:'A small fern in a handcrafted wooden planter.'},
 {id:'bookcase',templatePrice:30,name:'Bookcase',wood:8,hide:0,description:'Dark oak shelves filled with colourful books.'},
 {id:'skykeeper-beacon',templatePrice:0,name:'Skykeeper Beacon',wood:4,hide:0,glass:1,description:'Windglass recovered from Cloudrest, glowing above a carved skykeeper plinth.'},
 {id:'skyfarer-standard',templatePrice:0,name:'Skyfarer Dragon Standard',wood:4,hide:0,stormglass:2,description:'A bronze dragon-wing crest and blue banner, crowned with Stormreach crystal.'}
] as const;
export type FurnitureId=typeof furniture[number]['id'];
