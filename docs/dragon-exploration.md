# Dragon exploration and kingdom upgrades

A grown dragon can discover one specialist find for its owner. The dragon must be on the ground and nearby: mounted on land, following on foot, or summoned within 12 metres. Discoveries are personal expedition finds, not shared egg spawns. Each can be recovered and handed in once. Existing untyped Ember dragons retain their old flight behavior and can discover the Ember ore find.

- Grove: land in Elderwild woodland. Within 38 metres the dragon senses a hidden herb patch. Dismount and approach within 4 metres to recover living roots.
- Ember: land near the Ironreach cliffs to sense rich ore; recover the sample on foot.
- Storm: land on eastern Cloudrest to reveal wind markers toward Ironreach. Fly the route and collect windglass near Ironreach's landing trail. The cache cannot be claimed remotely from Cloudrest.

Prompts use E or a click. The Dragon journal shows the location hint, discovery, cargo, work progress and actual result. Return to the entrance of your completed roost on foot and hand over the find. The Steward assigns a paid Keeper without manual jobs, while protecting urgent food and wages. Three actual resident work visits complete an upgrade; no rewards are granted by a client timer.

- Herb garden: visible planted bed at the roost, plus six actual meals added to kingdom stock.
- Gathering rack: visible tool rack, plus a stone gathering kit equipped on a resident (gatherers preferred). This uses the existing gathering tool bonuses. If all residents already have better tools, the spare is stored as a travel tool kit.
- Wind beacon: visible beacon and two travel tool kits added to kingdom stock for expedition supplies.

Improvements fit within the existing roost footprint. Nearby visitors also see completed upgrades. The UI reports actual recipients and actual resources added, and repeated work, collection or handover does not duplicate rewards. There are three introductory discoveries, not an endlessly renewable resource source or a new island-generation system.

## Validation

Shared-rule tests cover walkable discovery/cargo locations, correct grown dragon, grounded proximity, Storm's distant cache, repeat rejection, one-time rewards, profile persistence and the real automatic resident/payroll work loop. Chrome fixtures check all three collection prompts, actual upgrade geometry, result cards and narrow-screen fit without page/WebGL errors. The isolated Colyseus protocol test checks remote and wrong-dragon rejection, durable discovery and cargo, save failure rollback, one-time handover and automatic Keeper completion. No production player setup is changed.
