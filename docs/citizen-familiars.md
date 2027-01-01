# Player and villager familiars

## Existing foundation

Wildheart already contains Glimmer Stag, Ember Fox, Moonridge Wolf and Mossback Boar. Player ownership, naming, taming, treats, following and gathering/combat perks were implemented but their UI was hidden with legacy pathways. The available animal rendering uses the existing animated low-poly deer, fox/wolf and boar rigs; no new downloaded pack is required.

## Restored player flow

Menu → Familiars is visible again. At Wildheart, claim welcome treats, sheathe the sword, observe an animal, wait, feed it, wait, then bond. The simple menu offers naming, care, dismiss and call. One companion follows at a time and rests while flying. An explicit companion request mode makes ordinary companions available irrespective of dormant Light/Darkness choices. The dormant pathway/trial API remains compatible and its panels stay hidden. The new companion flag permits the existing player species perks.

Familiar messages now save under the existing profile transaction lock. A failed save leaves currency, treats and ownership unchanged. Schema-backed live heroes are copied through explicit action fields rather than object spread.

## Autonomous villagers

Both specialist residents and household citizens can develop a familiar in their saved CitizenLife. Deterministic island seed and lifelong identity determine animal affinity for a minority of adults. Personality, work and real habitats guide the species. Woodcutters can visit boars at living trees; farmers can meet stags near tended crops or fertile meadows; curious villagers can meet foxes at resource trails; brave guards can meet wolves near a finished Guard Post or rocky highland ridge. These are competing leisure opportunities, so a curious woodcutter can prefer a fox and friends, meals or other needs can win instead. Not every citizen automatically receives a pet.

Three paid interactions at least a minute apart build trust. Treats cost one personal gold each, transferred to the local economy; the resident keeps eight gold for essentials. Household meals, current work, fatigue, care obligations, travel and shelter take priority. Encounters are checked at most once per minute per eligible citizen. Long absences cannot backfill bonding. Bonded animals can receive further paid care every five minutes. No extra workers, currency, guaranteed magical awakening or combat pet damage is generated.

A profile shows the animal’s name, species, trust and care. The client follows existing visible NPC bodies with up to twelve nearby animated companions per scene and one nearby label. Curious animals appear during free time; bonded companions accompany their villager’s normal local routine. No per-frame network messages or collision bodies are added. Bonded wolves also protect adventurers in the existing real creature fights; companions are visible alongside the adventurer bodies while walking or fighting.

## Validation

69 focused checks cover separate encounters, personal/kingdom balance conservation, food/savings/work/rest protection, household and specialist bonding, no offline catch-up, naming, save round-trip, schema identity, player companion mode, failed-save rollback and legacy trial compatibility. Old resident-jobs.test.ts has pre-existing obsolete fixture expectations (also fails against the previous release); no production code was changed to satisfy those unrelated expectations.

An isolated real Colyseus room advanced the leisure clock through a villager’s boar bond (Bramble, trust 3, three gold spent, savings 27). The ordinary player protocol observed/fed/bonded a stag, named it Clover, dismissed and recalled it, and verified saved ownership. Production profiles were untouched.

Browser fixture checks four villager animal species, profile text, restored menu, the ordinary taming buttons, care, naming, dismiss/call and 390px fit with no page errors. The scene fixture uses placeholder people to isolate companion appearance. Results and screenshots are under `.asset-cache/citizen-familiar-*` and `.asset-cache/familiar-menu-*`.

## Useful help and development

Player and citizen companions now help after actual successful actions:

| Companion | Actual contribution | Cooldown | Stronger levels |
| --- | --- | --- | --- |
| Mossback Boar | Extra timber when its owner completes a tree | 30 seconds | 1 / 2 / 3 timber |
| Glimmer Stag | Extra crops on a completed harvest, including resident vegetables and farmhouse grain | 60 seconds | 1 / 2 / 3 crops |
| Ember Fox | Reveals a real nearby undiscovered home-island deposit | 30 seconds (NPC checks at most once per minute) | 12 / 14 / 16 metre search radius |
| Moonridge Wolf | Blocks part of a real creature hit against its owner | 8 seconds | 2 / 3 / 4 damage |

One successful help grants one saved help XP to that particular familiar. Level 2 requires 25 XP; level 3 requires 100. Player help also increments the existing overall Bonding stat. NPC progress belongs to its CitizenLife companion. Care and older Bonding progression are separate from successful-help XP. The existing player stag Farming XP, fox crop-sale gold and wolf outgoing creature-damage perks remain; boar timber is now the tracked help action.

No help XP is awarded for a full store, repeated completed action, readiness simulation, self damage, PvP, travelling on a mount, or searching without discovering a deposit. A boar's output is excluded from Lumberyard/tool improvement proof to avoid attributing its contribution to another system. Normal work, meals, payroll and availability still govern citizen tasks. Fox discovery uses the authoritative local routine point and cannot reveal the home island while its player is visiting another island. Online player discovery checks once a second under the existing save lock; failed saves publish neither discovery nor progress.

Short animal motions, player companion motes and a brief contribution label show what happened. Menu → Familiars and the citizen life profile show per-companion level/XP. The four existing low-poly animal rigs are reused, with no new AI model or assets.

Validation for this extension: 76 focused tests passed, including real gathering output, caps, cooldowns, save failure, no duplicate output, actual combat reduction and a read-only readiness rehearsal. A browser fixture checked level-2 help feedback, mobile layout and companion menus without page errors. An isolated real Colyseus room automatically discovered a deposit with a fox, switched to a stag, harvested three crops (one extra), and verified both help records persisted. This server test changed no production profiles. Production deployment smoke checks verify the release and multiplayer join; they do not claim a visual playtest of villagers in the live world.

## Personality-led friendship visits

Familiar opportunities now use the existing NPC utility engine for both specialists and household citizens. A minority of eligible adults choose a real safe meeting place. Traits influence species preference; a relevant job adds interest without forcing the animal or changing the job. A saved pending friendship retains its animal, name and meeting site. Completed friendships remain intact when jobs or personality change.

The resident walks to the chosen habitat during free time. Only arrival at a reachable destination permits the first encounter or another trust interaction. Named residents use the existing walk/emergence time; household citizens use their route arrival time. Unbonded animals are shown near that meeting place rather than following villagers around unrelated work. No care is purchased during work, travel, emergencies, hunger, fatigue or child care, and no long absence counts as repeated contact. Existing bonded animals and their action-based help remain compatible.

A live local friendship adds one short Steward report, using the actual citizen and animal names: “Rae has befriended Ember!” Existing bonds do not replay when joining, returning to the island or refreshing saved records. The report reuses the existing bounded, non-blocking Steward queue; no additional modal or player decision is required.

Validation: focused and resident-routine regression tests exercise species choice, tended fields, route arrival, protected work/needs, persistent identities and notification deduplication. An isolated real Colyseus session advanced the leisure clock while a curious resident visited a resource trail, bonded with Copper the fox through three paid interactions, and saved the friendship. A browser fixture checked animal visibility near its meeting point, following after bonding, actual-name Steward reports and mobile fit without page errors. The visual fixture uses a placeholder person to isolate these effects; it is not a visual playtest of a live kingdom.
