# Full game review — current Skyreach / The Perfect Grind

Review baseline: release `fd7f9116` (`elderwild-roaming`) and the matching client. This is a source, current rules-test and simulation review, informed by existing browser/server evidence. It is not a new uninterrupted human playthrough, child usability study, live-world visual tour, security audit or student-laptop FPS benchmark. No production character or kingdom was reset or granted resources for this review. No gameplay changes were made.

Follow-up: the baseline failures identified here were subsequently repaired and the complete rerun passed 3,901 tests. See [baseline stability](baseline-stability.md). The graphics/hardware and MMO-scale readiness limits in this review remain unverified.

## Overall judgment

**Amber: a substantial playable alpha with a convincing kingdom simulation, but an uneven player experience.** The game has enough systems to establish its identity. The priority should be making them understandable, rewarding and dependable together, rather than adding another parallel feature.

The promise worth protecting is: **Explore a shared fantasy world, become stronger, and use what you discover to grow a kingdom whose people get on with their lives.** Building, citizens/intelligence and the shared economy are the three pillars. Character progression, travel, exploration, dungeons, dragons and familiars should make those pillars more enjoyable and give the owner meaningful things to do while the town works.

Green below means an implemented function with relevant evidence. It does not mean polished, balanced for every seed, tested with children, or proven at MMO scale. Red identifies a readiness gap, not necessarily a broken feature.

## The three pillars

| Pillar | Rating | What is real now | Main remaining gap |
| --- | --- | --- | --- |
| Building and kingdom growth | Green for the functional loop; amber for player experience | Seeded starting islands, placement and construction, autonomous materials/staffing, housing, production services, three Hall tiers, policy-led development, streets and visible upgrades. Current fresh simulation reaches a further household and later export without manually assigning jobs. | Earlier visible payoffs, stronger settlement composition, clear material chains and more distinct building appearances. Long-term town growth should not depend on reading the Steward repeatedly. |
| Citizens and intelligence | Green for the existing bounded simulation; amber for scale/presentation | Persistent identities, needs, savings, wages, routines, personality-weighted decisions, shopping, careers, relationships, migration, families, rare awakenings, individual adventurers and familiar bonds. | Make choices legible in the world; keep routines reliable at larger populations. Eight named specialist slots and the household roster are distinct systems, not eight people total or an unlimited population. |
| World economy and travelling citizens | Amber | Real stock, paid production, treasury/personal savings separation, visitors, funded orders, import/export cargo, reserved purchases, cross-kingdom travel and migration. Past controlled simulations demonstrate actual migration and money conservation. | A compelling human-player market, balance across seeds and large numbers of kingdoms, clear comparative island advantages and measured server capacity remain unproven. Capital/merchant income is also an external source of money, so local profitability is not proof of a self-contained player economy. |

## Current evidence from this review

The fresh-kingdom script ran again against current rules. It uses validated production actions, declared test positions/clock, owner decisions about cards/placement/upgrades and no artificial resource, XP, population or kit grants. Growth uses zero manual job assignments.

| Milestone | Current simulated opening time |
| --- | ---: |
| First named resident | 1.27 minutes |
| First resident delivery | 3 minutes |
| Vegetable Patch completed | 16 minutes |
| Cargo Dock completed | 26 minutes |
| Kitchen completed | 65.5 minutes |
| First additional household | 82.21 minutes |

The continuation then took another **205.46 simulated minutes** to prove the earned Guild expedition → worker equipment → extra timber → later home → new household working → later export loop. That is roughly **287.7 minutes including the opening** in this scenario. The script performs interactions through declared positions, so this is not a stopwatch result for an ordinary player navigating the game.

Final continuation: **21 people, 691 treasury gold, 32 meals, 812 cumulative wages paid and zero named wage arrears**. Worker tools supplied **24 attributable extra timber** to the completed Neighbourhood Cottage. The new residents performed paid work and an export completed after arrival. Treasury is an ending balance, not net profit; wages are cumulative.

This is meaningful proof that the systems connect. It is also clear evidence to review pacing: the first useful citizen is early, while complete shared food service and a new household arrive much later. One seeded passing scenario does not establish universal balance.

Evidence: `.asset-cache/full-game-review-growth/opening/direct.json`, `result.json` and `progress.json`. The growth script exited successfully.

The focused current regression run completed with **247 tests: 246 passed, 1 failed**. The failure is `live and offline work and shopping produce the same household budget evidence` in `shared/household-budget.test.ts`. Its displayed differences concern Tailor reserve/stock check counters and history windows. This needs investigation; it does not by itself prove missing money, duplicate income or a broken Bakery.

The attempted full run across **502 shared test files** did not finish. Output stopped after 125 passing cases around the Bakery file; that file also timed out in a separate 15-second check. Its first paid-restocking test passes in isolation. The broad run was stopped rather than reported green. The focused result and full-suite timeout must both remain visible; historical reports of thousands of passes are not a current full-suite result.

## Playability and supporting systems

| Area | Rating | Assessment |
| --- | --- | --- |
| Core identity | Amber | The personal adventurer and autonomous kingdom now reinforce each other in several real loops. Feature breadth still risks making the player unsure whether to build, manage, explore or follow a long sequence of windows. |
| Opening and guidance | Amber, high priority | Home spawn, starter timber, naming, goal progress and first resident are present. The owner needs an early visible win, a clear next choice and the freedom to roam; the advanced growth timing above should not become the tutorial expectation. |
| Everyday player decisions | Amber | There is plenty to do: building, gathering, fishing, trading, exploration, combat, dungeons, dragon care/flight, household life and diplomacy. The weakness is rewarding short-session choices and seeing their consequence, not the raw activity count. |
| Exploration | Amber, improved | Elderwild now has rolling terrain, different woodland/meadow/highland palettes, six new landmarks, 56 roaming resources/stashes and walking-based map reveal. Other island systems and existing frontier rewards provide destinations. This remains authored, bounded content with a fixed shared layout. It is not yet a broadly procedural, editable sandbox world. |
| Personal progression | Amber | Earned skills, character level, gear, combat mastery and powers exist. Older Light/Darkness/pathway panels are deliberately hidden. They should not be counted as a clear, currently accessible hundreds-of-pathways experience. Kingdom growth must visibly strengthen the owner as well as increase counters. |
| Combat | Amber | Real creature attacks, targeting, damage, defence, powers, loot and several cooperative encounters exist. Feel, enemy variety, readable attacks and responsiveness need a current continuous playtest. A rules test cannot certify satisfying combat. |
| Adventurers | Amber | Individuals have levels, ranks, savings, equipment, duties, expeditions and abilities. Real fights exist for local patrols, Brightstone defence and the first dungeon room. Many ordinary expeditions still use coarse outcome resolution; their travel animation is not proof of a fully played-out battle. |
| Owner dungeons | Amber | Owners can edit rooms, corridors, monsters, encounters and finales, with connectivity checks, fees, rewards, pressure/breaks and result reports. The room builder uses five compatible sockets and four links. The live Guild room supports one human plus one adventurer against two hounds; it is not yet a full party clearing every owner-built room in real time. |
| Dragons | Green functionally; amber for depth | Shared discoverable eggs, Keeper handover, paid hatching/growth, breeds, naming, following, flight, races and cargo connect to the world. One active egg/dragon per character and current breed differences are a first loop, not an extensive dragon-collection endgame. |
| Familiars | Green for the first loop; amber for variety | Player and villager bonds, personality/habitat visits, useful help, help XP and overseas findings work. Existing low-poly rigs and one currently active companion keep scope bounded. More bonuses alone will not make them feel like distinct living animals. |
| Alliances, invasions and defence | Amber | Shared kingdoms, support contracts, guards, raids, shield coverage and siege rules exist. Competitive fairness, offline protection outcomes, newcomer safety and player diplomacy need sustained controlled multiplayer testing before being treated as a polished conquest game. |
| World graphics | Amber | Synty assets provide cohesion; new terrain edges, roads, lights, landmarks and activity improve the scene. Kingdoms still rely on a common buildable plateau/template, and several functional buildings reuse model families. Composition, silhouettes, scale and transitions matter more now than acquiring another asset pack. |
| Animation and visible life | Amber/green | Work, carrying, sitting, idles, travel, meals, social contact and companion effects are implemented and have bounded tests. Density, obstruction, seating alignment and continuity across a complete busy town still need a current visual tour. |
| Child-friendly UI | Amber, high priority | Player/Kingdom mode, direct build choices, icons, progress bars, large targets and disclosures are improvements. The Steward can still accumulate defence, economy, nursery, expedition and development cards. The actual next decision must stay prominent as the kingdom grows. No child usability study has validated the result. |
| Performance | Red for release confidence | Laptop mode, resolution/texture budgets, culling, rendering snapshots, movement reconciliation and graphics-loss recovery exist. Earlier live investigation recorded substantial main-thread stalls; later optimisations and the user's better travel report are encouraging, but there is no new representative student-device benchmark here. Neither headless fixture FPS nor a smooth single trip proves a busy kingdom is smooth. |
| MMO scale and persistence | Red for readiness | The shared world has no configured client cap, but this is not evidence of unlimited capacity. Saves are held in one process and every queued save serializes the profile registry to a local JSON file before atomic rename. Useful for the current prototype; a durable multi-process storage design, backup/recovery exercises and concurrent-load evidence are needed before broad MMO claims. Nearby kingdom views are filtered/bounded, so it is inaccurate to say every client always receives every full kingdom. |
| Regression/release confidence | Amber/red | Extensive tests and isolated protocol checks exist, and the last feature release built and joined successfully. The current failed equivalence check and stalled full suite mean the complete regression baseline is not clean. |

## Main design problems

1. **The simulation is ahead of the experience.** Residents can grow the economy correctly while the owner waits or reads. Show a useful delivery, a finished improvement and a new choice frequently enough that playing feels different from supervising an automated test.
2. **Pacing is uneven.** The first resident is quick; a complete food-and-household payoff is slow in the current opening scenario. Preserve meaningful long-term development while shortening and clarifying the first complete cycle.
3. **The game has accumulated parallel systems.** Dormant personal pathways, kingdom policy direction, Guild rank, Hall tier, character level, dragon progression and familiar XP can each be valid, but players need one understandable current goal and optional deeper information.
4. **Exploration needs consequences worth returning with.** The new roaming layer gives freedom and useful small rewards. Repeated personal stashes and fixed nodes alone do not create a lasting adventure sandbox. Important discoveries should open meaningful options back home.
5. **Scale and performance are evidence gaps.** One shared room, unlimited admission and many simulation tests are not a capacity plan. Current JSON persistence and broad shared-state books deserve attention before adding large populations or inviting many simultaneous kingdoms.

## Recommended order of work

**First: stabilise the baseline.** Investigate the household-budget evidence mismatch and locate the Bakery test-file stall. Keep the full suite reliably runnable with per-file timing. Re-run the actual Laptop route, a crowded working kingdom, night lighting, travel arrival and combat on representative student hardware. Choose explicit frame-time and input-response targets before declaring performance green.

**Second: polish one complete first-session experience.** Start a genuinely fresh character, name the island, establish the Hall/home, see a resident deliver useful material, finish a small service, choose village values and take a short outing. Every owner decision needs an obvious visible result and one next action. Set a short-session pacing target; do not require the iron-tools continuation to prove the first session is rewarding.

**Third: strengthen one explore → return → kingdom-change loop.** Existing Elderwild and the familiar shipment are sufficient to test it. Let one discovery provide a meaningful choice, show the return cargo, and let residents build the result while the player is free to leave again. Then test whether another human wants to repeat the outing. The proposed crystal cave belongs after the first two priorities, not ahead of them.

**Fourth: prove the shared-world promise.** Run several human kingdoms together, measure saves/network/frame time, verify trade and contested play, and test restart/reconnect recovery. Broaden buildings, islands and high-rank content after that evidence.

## Key implementation references

- `shared/character-start.ts`, `shared/island-resources.ts`: home spawn, initial materials and seeded nature.
- `shared/kingdom-steward.ts`, `shared/resident-jobs.ts`, `shared/citizen-workforce.ts`: automatic staffing and real work.
- `shared/household-citizens-model.ts`: bounded 256-person household roster; `shared/citizen-families-model.ts`: bounded family records.
- `shared/npc-decisions.ts`, `shared/resident-life.ts`, `shared/citizen-public-life.ts`: utility decisions and routines.
- `shared/kingdom-focus-model.ts`, `shared/hall-growth-model.ts`: six purpose slots and card-led development.
- `shared/frontier-expeditions.ts`, `shared/guild-dungeon-room-model.ts`: coarse expedition outcomes versus the bounded real dungeon room.
- `shared/elderwild-roaming-model.ts`, `shared/elderwild-roaming.ts`: latest exploration scope.
- `src/steward-dialogue.ts`, `src/child-friendly-modals.ts`: UI simplification and remaining card accumulation.
- `src/graphics-settings.ts`, `src/graphics-recovery.ts`, `src/game.ts`: graphics budgets, recovery and broad client update orchestration.
- `server/profiles.ts`, `server/shared-kingdom-world.ts`, `server/index.ts`: current persistence, spatial publishing and unbounded shared-room admission.

Prior implementation reports under `docs/` provide useful controlled evidence, especially `complete-kingdom-loop.md`, `shared-world-simulation.md`, `airship-arrival-investigation.md`, `dungeon-room-builder.md`, `guild-dungeon-room.md` and `elderwild-roaming.md`. Older findings have been checked against later follow-ups rather than treated as current defects automatically.
