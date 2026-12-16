# Fresh kingdom: automatic essentials

The owner still establishes the first Hall and home, completes the first timber
delivery and acknowledges the tutorial. The existing one-time capital order
exchanges 30 real timber for 90 treasury gold. Thereafter an enabled Steward can
prepare the essential food/trade chain without approval windows or manual jobs.

## Behaviour

- Prepare one safe Vegetable Patch blueprint, followed by a cargo Dock. Workers
  gather real timber and stone, lay access paths and construct the actual models.
- When construction needs an undiscovered quarry, an unlocked paid stone worker
  spends a normal work effort inspecting its real location. Inspection grants no
  materials; subsequent efforts extract normally. Other deposits remain unknown.
- After the acknowledged opening, the single founder can prepare a second home
  without requiring food from a Kitchen that does not exist yet. Existing housing
  vacancy, unlock, cancellation, budget, needs and job-lock checks still apply.
- Open the Kitchen after two residents settle. Grow a starting vegetable buffer
  before its construction finishes, then use ordinary farmer/cook staffing.
- Continue affordable housing growth using the previous safe-site planner.
  Cosmetic public works wait behind essential infrastructure.
- Short existing Steward reports announce new blueprints and completed buildings.
  The player can relocate a blueprint normally. Cancelling an untouched essential
  is saved, so the Steward does not repeatedly replace it. Manual replacement is
  available through Construction. The save reader accepts only the three known
  essential IDs and deduplicates them.
- Plans require a started kingdom, initialized enterprise/economy clocks, an
  enabled Steward, a settled unlocked non-guard worker, no prior building task,
  no arrears and protected operating funds. All treasury reserves, payroll,
  material contributions, sponsorship escrow and trade reserves remain real.
  No automatic Hall upgrades, free supplies or treasury grants were added.

## Food corrections

Kitchen opening previously counted hunger from an older saved food timestamp,
including hours when no food service existed. The food clock now starts no
earlier than the Kitchen, completed home and current arrival. Later missed meals
still cause hunger; replaying the same break cannot consume another meal.

A town whose full pantry exactly equals overnight demand now receives overnight
food coverage. Previously it relied on entering every night perfectly stocked.

## Eight-hour verification

`node --import tsx scripts/simulate-fresh-kingdom.ts`

`node --import tsx scripts/check-fresh-kingdom.ts`

Each seed starts after the first Hall/home/tutorial, with one resident, no spare
timber, stone, food, services or discovered deposits. Starting funds come from
calling the actual founding-order exchange, leaving zero personal gold. There
are no player actions or resource top-ups during the eight-hour run. Production
enterprise, economy, household, visitor, personality and schedule initializers
are used. Results include initial/final saves, construction milestones and
ten-minute snapshots in `outputs/fresh-kingdom/final` in the workspace outputs.

| Seeded biome | Final population | Lowest treasury | Final treasury | Wages unpaid | Named hunger breaches |
| --- | ---: | ---: | ---: | ---: | ---: |
| Meadow, seed 1 | 9 | 29 | 1,154 | 0 | 0 |
| Dryland, seed 4 | 9 | 42 | 1,030 | 0 | 0 |
| Woodland, seed 7 | 9 | 62 | 1,768 | 0 | 0 |
| Highland, seed 12 | 9 | 37 | 1,401 | 0 | 0 |

All four complete three cottages, a Vegetable Patch, Dock and Kitchen. Their
recorded household food score stays at 100. Canonical kingdom state, timber and
personal gold match one eight-hour offline catch-up; a repeated final timestamp
does not duplicate output. Regression tests cover food activation, overnight
coverage, blueprint validation, operating funds, locks, cancellation/save-load,
quarry inspection and existing construction/trade/public works.

These are four seeds, not every island layout or multiplayer load. First food
plots complete in roughly 15–19 minutes; personality, shifts and resource quality
produce different later completion times. Tier 1 stops at its existing three-home
limit. The player still chooses Hall upgrades and broader kingdom development.
