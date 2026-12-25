# The kingdom takes shape

The Steward's existing public-works queue now considers completed cottages, household homes, workshops and the public mooring as well as shops. Recent completions get the first safe dirt connection to the road network. Existing two-metre grid, obstacle, water, territorial edge and path-limit rules remain authoritative. Automatic connections remain bounded nearby routes; unreachable sites are left alone, not forced across terrain. Turning off Auto-connect still leaves roads under player control.

Housing foundations, pending building work, food distress, reserves and household payroll take precedence over optional decoration. Only one affordable civic project is funded at a time; materials and treasury gold are reserved once. A moved destination or invalid site returns its escrow through the existing refund path. Household citizens can now finish the same funded civic projects as named builders, with ordinary wages, shifts and food priorities.

New buildings and homes are neighbourhood anchors for gardens, benches and lamps. Existing policy biases select a greener caring neighbourhood or commercial street. Sustained paid customer traffic can earn a lamp beside an already paved shop route. No shopping activity is invented, and lamps stay clear of roads, homes, doors and deposits. Existing seating and garden systems provide the actual resident leisure opportunities.

The Steward has one compact street card showing the current work, policy character and counts of lamps, gathering places and gardens. Existing in-world work sites and Steward updates show construction and its result.

At night, placed lamps have warm nearby illumination. The own-island renderer reuses at most two non-shadow lights in Laptop mode or four in Balanced mode, updating at the existing 300 ms decor cadence. It does not allocate a light per lamp or raise population/render budgets.

Checks cover workshop/home/dock destinations, protected housing construction, household-only automatic builders, real paid commerce on paved streets, caring gardens, food and payroll protection, public-works persistence/refunds, live versus catch-up simulation, existing navigation and neighbour construction. Desktop/mobile card fixtures exercise the actual UI component. These checks are simulations and component tests; they do not claim a live rendered before/after tour.


## Live construction verification — 24–25 December 2026

Release Check Haven started with 25 path tiles and no civic decorations. The authoritative live save subsequently contained 62 dirt path tiles, six paved tiles, four lanterns, a village square, three public benches and three gardens. All used the ordinary Steward queue and resident workers. The test placed a Vegetable Patch blueprint, enabled the food trade and selected Trade Builds Bridges; it did not assign jobs, grant materials or advance the live clock. A temporary night shift used during food recovery was restored to day and automatic scheduling before the final observation.

Reading the final live snapshot through the same household movement planner selected the same completed public bench for Oren and Sera, with separate seated targets and an arrival time already elapsed. This verifies the actual saved decoration is usable by their current routines; it is not a visual animation recording.

Steward civic notifications now use short completion messages (for example, “Your village has a new meeting place.”). The detailed paid-work reasons remain in the saved public-works journal. Existing receipt deduplication, local-island checks and quiet periods remain intact.

Focused checks verify automatic quarrying/building followed by usable seats, seat capacity and food/work safeguards, plus day/night lamp selection, distance fading and Laptop's two-light budget. The deployed client was checked against the built entry and the server health marker. A complete rendered nighttime lamp tour is still unverified; do not treat the automated lighting checks as a visual pass.
