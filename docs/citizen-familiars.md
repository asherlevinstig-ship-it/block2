# Player and villager familiars

## Existing foundation

Wildheart already contains Glimmer Stag, Ember Fox, Moonridge Wolf and Mossback Boar. Player ownership, naming, taming, treats, following and gathering/combat perks were implemented but their UI was hidden with legacy pathways. The available animal rendering uses the existing animated low-poly deer, fox/wolf and boar rigs; no new downloaded pack is required.

## Restored player flow

Menu → Familiars is visible again. At Wildheart, claim welcome treats, sheathe the sword, observe an animal, wait, feed it, wait, then bond. The simple menu offers naming, care, dismiss and call. One companion follows at a time and rests while flying. An explicit companion request mode makes ordinary companions available irrespective of dormant Light/Darkness choices. The dormant pathway/trial API remains compatible and its panels stay hidden. The new companion flag permits the existing player species perks.

Familiar messages now save under the existing profile transaction lock. A failed save leaves currency, treats and ownership unchanged. Schema-backed live heroes are copied through explicit action fields rather than object spread.

## Autonomous villagers

Both specialist residents and household citizens can develop a familiar in their saved CitizenLife. Deterministic island seed and lifelong identity determine animal affinity; curiosity/generosity affect interest. Eligible adults meet a locally appropriate animal during quiet outdoor free time. Woodland offers fox/boar, highland wolf/stag, meadow stag/fox, dryland boar/fox. Not every citizen automatically receives a pet.

Three paid interactions at least a minute apart build trust. Treats cost one personal gold each, transferred to the local economy; the resident keeps eight gold for essentials. Household meals, current work, fatigue, care obligations, travel and shelter take priority. Encounters are checked at most once per minute per eligible citizen. Long absences cannot backfill bonding. Bonded animals can receive further paid care every five minutes. No extra workers, currency, guaranteed magical awakening or combat pet damage is generated.

A profile shows the animal’s name, species, trust and care. The client follows existing visible NPC bodies with up to twelve nearby animated companions per scene and one nearby label. Curious animals appear during free time; bonded companions accompany their villager’s normal local routine. No per-frame network messages or collision bodies are added. Adventurer expedition familiar powers are a later extension; this pass establishes ownership, care and visible companionship.

## Validation

69 focused checks cover separate encounters, personal/kingdom balance conservation, food/savings/work/rest protection, household and specialist bonding, no offline catch-up, naming, save round-trip, schema identity, player companion mode, failed-save rollback and legacy trial compatibility. Old resident-jobs.test.ts has pre-existing obsolete fixture expectations (also fails against the previous release); no production code was changed to satisfy those unrelated expectations.

An isolated real Colyseus room advanced the leisure clock through a villager’s boar bond (Bramble, trust 3, three gold spent, savings 27). The ordinary player protocol observed/fed/bonded a stag, named it Clover, dismissed and recalled it, and verified saved ownership. Production profiles were untouched.

Browser fixture checks four villager animal species, profile text, restored menu, the ordinary taming buttons, care, naming, dismiss/call and 390px fit with no page errors. The scene fixture uses placeholder people to isolate companion appearance. Results and screenshots are under `.asset-cache/citizen-familiar-*` and `.asset-cache/familiar-menu-*`.
