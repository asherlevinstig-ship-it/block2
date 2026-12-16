# Four-hour kingdom sustainability check

Run `node --import tsx scripts/simulate-kingdom-sustainability.ts`. Set
`SKYREACH_SUSTAIN_OUTPUT` to keep a separate comparison directory and
`SKYREACH_SUSTAIN_HOURS` to change duration. The script uses the production
initializers and chronological resident simulation, with no player actions or
resource top-ups after initialization. JSON includes initial/final saves and
ten-minute samples. These are isolated test fixtures, not changes to live saves.

## Findings and fixes

- Tier 2 previously stopped at three homes: all eight preferred Brook Cottage
  sites were obstructed even though other legal land remained. Automatic housing
  now falls back to a bounded inland grid, using ordinary placement validation
  and additional clearance around public furniture. It still queues one real
  blueprint and requires paid workers and actual harvested construction supplies.
- Four homes then hit an impossible food reserve requirement: two meal breaks
  required 16 meals in a 12-meal pantry. Prefer two breaks up to pantry capacity,
  while always protecting one current break plus a newcomer's portion. Hunger,
  rest, debt, reserve, vacancies, manual locks and Hall unlock checks remain.

## Seeded four-hour results

The established-town fixture starts with three named residents, Tier 2 Hall,
Kitchen, Vegetable Patch and Dock; 1,000 treasury gold, 30 stone and zero timber.
The configured 50 starter meals normalize to the actual initial pantry capacity
of 12 through the production save reader. No resources are added afterwards.

| Measure | Before | After |
| --- | --- | --- |
| Final population, including households | 9 | 15 |
| Completed named cottages | 3 | 5 |
| Final treasury | 2,139 | 1,652 |
| Lowest treasury | 980 | 967 |
| Named resident hunger at/below 35, resident-minutes | 0 | 0 |
| Time with named wage arrears | 0 | 0 |
| Time with neither meals nor bread in stock | 2.5 min | 2.5 min |

Additional construction and staffing spend real wages; faster growth is not free
income. Brief empty-stock intervals did not produce a named hunger breach.
These are seeded cases, not proof for every biome, layout or population size.
Tier 1 correctly stops at its three-cottage unlock limit. Without a Kitchen,
current game rules do not activate hunger; that opening fixture is not evidence
of a functioning food economy. Infrastructure and Hall upgrades are still
separate progression choices, not silently supplied by this patch.

Results: `outputs/kingdom-sustainability/baseline` and `final` in the workspace
outputs directory. Focused regression coverage includes blocked later plots,
pantry limits, unsafe water, financial/food gates, real construction and online
versus offline outcomes.
