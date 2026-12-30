# Adventurer rare-weapon powers

Adventurers keep existing dungeon loot tables. No free rare gear or new reward roll is added.

## Automatic equipment
- Cautious/generous adventurers and Druids prefer Stonecleaver.
- Curious adventurers and Artificers prefer Galeedge.
- Other adventurers prefer Riftblade. They can only choose gear they own.
- Regular dungeon visitors use cautious/protective, sociable/swift and bold/finisher preferences.
- Selection happens after loot and before departures; a patrol keeps its entry weapon.

## Real local patrol combat
All powers require a landed sword hit and have separate eight-second cooldowns.
- Galeedge / Wind Arc: 6 real damage to a second living enemy within 4 metres of the target.
- Stonecleaver / Stone Ward: up to 8 shield, total shield capped at 18. Report counts actual absorbed damage.
- Riftblade / Rift Finish: up to 10 extra damage below 35% enemy health, only when the base blow would not finish it already.

Distinct cyan, amber and violet effects reuse bounded pooled scene entities and the existing Synty model and rare sword meshes. Profiles show one short power description, expandable rules and automatic preference. Nearby health indicators briefly name a triggered power.

## Results
Patrol reports and personal memories store actual activations, extra HP removed, absorbed damage and enemies finished by the power. No guessed kill counts. Ordinary and cooperative dungeon expeditions remain simulated; their reports name the carried power and clearly describe equipment odds. Returning visitors visibly carry owned rare swords.

## Validation
- 100 focused tests passed, including real damage, cooldowns, ownership, role/personality selection, snapshot persistence, repeat settlement and failed authoritative save/retry.
- Browser check used the actual Synty porter.glb, actor renderer and real combat functions for all three powers. Visible hand swords, effects, profile cards, report output and 390px fit passed with no page errors.
- Production client build passed. Server build and release verification recorded separately.

The isolated combat/browser tests do not claim a live human-controlled dungeon playthrough. Existing live player inventories and kingdoms were not modified to test powers.
