# Cleared quarry development

After the E-Rank quarry camp has actually been cleared, the owner can visit their completed Adventurers Guild and choose one purpose. The Steward also links to the Guild from its quarry update. The choice is saved permanently for this first quarry; existing saves without an outpost continue unchanged.

- Mining Camp: +1 stone per completed resident or household extraction, with a cumulative actual extra-stone result. No passive resources or construction bonus before completion. Existing specialist iron rules remain unchanged.
- Guarded Outpost: requires a completed Guard Post and Blacksmith. The first local on-duty equipped guard patrols the quarry; other guards retain their normal patrol. Existing siege and defence contract duties take priority. The normal guard rules still apply: real residents, paid kits, wages, food, shifts, recovery and deployment. This is a patrol destination, not an invulnerability field or a new recurring monster spawn.
- Trade Depot: requires an Airship Dock. Once built, the Steward lists at most four real surplus stone at two gold each on the existing kingdom market. It preserves at least 20 stone and any larger trade/construction reserve. One outstanding depot listing at a time; ordinary player purchases, capital shoppers and kingdom contracts handle actual payment and transport. No buyer means no income. Normal procurement produces toward reserve + four stone when appropriate; food and payroll still take priority.

Every purpose needs 24 timber, eight stone and four assembly efforts. Existing paid named or household builders carry three timber and one stone per effort, then assemble. Existing automatic workforce can gather missing materials and build without manual assignment. A dry reachable site is selected next to the real deposit, respecting planned buildings, cottages, trees and inland boundaries. Later building placement keeps the outpost clear.

The Guild has three short choice cards with visible costs and prerequisites. The Steward and nearby site show construction progress and delivered materials; completed camps use shared tent/crate assets, purpose-specific props and one nearby result label. Rendering is limited to eight nearby outposts with geometry rebuilt only when construction stage changes. No extra citizens, textures, polling timers or per-frame path searches are added.

## Validation

Nine new integration tests cover explicit choice, ownership/location and prerequisites, save validation and chronological bonuses, paid material-carrying and assembly, automatic gathering/building from zero materials, real extraction bonus, paid and idempotent market sales, construction reserves, and an existing guard walking to the quarry then stopping duty when unpaid.

89 focused regression checks pass across quarry threats, live Guild field combat, guard patrols, kingdom market/contracts and NPC builders. Client and release server builds and public deployment markers are verified separately. Live visual playtesting is not claimed by these server tests.
