Current default: the Steward now chooses safe sites automatically. The owner-placement workflow below remains available in manual mode. See [automatic Steward siting](steward-siting.md) for current controls and verification.

# Philosophy shapes development

An enabled Steward now uses the existing named philosophy cards to select real
optional building blueprints. It does not replace those beliefs with three new
kingdom types or overwrite daily staffing focus, personalities or resource yields.

## Choices

| Card | Favoured buildings, in order |
| --- | --- |
| Everyone Has a Home | Lumberyard, Granary |
| No One Left Behind | Tavern, School, Granary |
| Our Island, Our Future | Farmhouse, Herb Beds, Granary |
| Trade Builds Bridges | Tailor, Tavern, Inn, Trading House |
| Fortune Favours the Bold | Adventurers' Guild, Blacksmith, Warehouse |
| Earn Your Place | Blacksmith, Tailor, Lumberyard |
| Strength Protects Us | Guard Post, Blacksmith, Stone Workshop |
| Knowledge Is Wealth | School, Potion Shop, Herb Beds |

Only unlocked, unbuilt, uncancelled candidates are ranked. Mixed cards add their
construction preferences once per card. The strongest contributing card explains
the result; ties are deterministic. Existing public-work preferences still guide
squares, benches, gardens and lamps, whose short starting reports now also name
a supporting card when one contributed to the choice.

## Safeguards and persistence

Essentials and housing run first. A new optional plan requires three settled
residents, completed essential services, no prior construction task, healthy/rested
workers and food for the next break plus a newcomer, preferably two breaks within
pantry capacity. Treasury reserves, accrued pay and arrears are protected, with a
further six current paydays and startup margin; at least 120 uncommitted gold is
required. Plans are spaced by at least 15 minutes, use ordinary placement checks,
avoid public furniture, stay on owned land and queue normal access paths.

Blueprints grant no materials, buildings, workers or personal gold. Ordinary paid
workers must gather and install the stock. Existing sponsor escrow is handled by
the same funding hook as manual placement. Guard Posts make the existing defensive
jobs available; this pass does not recruit guards, equip an army, place shield
pillars or declare a war automatically. Hall upgrades remain the owner's choice.

The saved `steward.philosophyDevelopment` records the cooldown, bounded canonical
plan history and declined building IDs. Cancelling an untouched blueprint is
remembered, including a manually placed optional building. Changing cards keeps
committed work and its original explanation intact. There is no demolition or
refund merely because the player changes beliefs. Manual replacement remains
available in Construction. Old saves without this optional state are compatible.

If a planned policy project needs undiscovered stone, its paid worker may inspect
the quarry through the existing construction survey effort. That effort grants no
stone and does not discover other resources.

Moving an unfinished blueprint now retains its newly queued road task; a previous
branch incorrectly deleted that task immediately after re-queuing it.

## UI

The existing short Steward report and conversation show one line, for example:
`Next: Tailor Store · Trade Builds Bridges`. Joining a kingdom does not replay old
construction notifications. Card benefit text describes the new building effects.
No new decision modal or mandatory approval step is introduced.
Conversation artwork is constrained to 28px badges; the values area has a bounded
height and opening focus preserves the visible plan instead of scrolling past it.
Actual Chrome tests cover desktop and a 390px screen with all six card slots,
visible plan text, compact artwork, focus navigation and unchanged saved state.

## Verification

`node --import tsx scripts/simulate-philosophy-development.ts`

Three identical, funded Tier 2 towns run for four hours with different single
cards and no player actions/top-ups. Each starts with three named residents,
the essential services, no loose timber or stone and 1,000 treasury gold. Further
cottage expansion is deliberately cancelled in this fixture to isolate policy
development. Production schedules, personalities, visitors and households run.

| Card | Completed optional buildings | Final treasury |
| --- | --- | ---: |
| Trade Builds Bridges | Tailor, Tavern, Inn | 1,579 |
| No One Left Behind | Tavern, School, Granary | 1,837 |
| Strength Protects Us | Guard Post, Blacksmith, Stone Workshop | 1,696 |

All three retain named hunger and household food scores of 100, pay wages without
arrears and preserve personal gold. Canonical kingdom states and timber exactly
match offline catch-up. These are controlled seeds, not a guarantee for every
layout, resource profile or mixed card set. Results and saved snapshots are in
the workspace `outputs/philosophy-development` directory.

Regression coverage includes all eight cards, mixed/duplicate cards, food and
wage protection, manual locks, prerequisites, construction cooldown, card changes,
cancel/save-load, real material gathering/build completion and online/offline
equivalence. Existing philosophy, dialogue, essential construction, layout and
public-work tests also pass.
