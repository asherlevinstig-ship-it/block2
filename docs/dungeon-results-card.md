# Dungeon results card

Owners open Dungeon Gate → Results for a short card showing clears among the latest five finished expeditions, the most recorded combat defeat location, all-time dungeon net gold and one suggestion. Active expeditions are excluded from the clear sample; their real admission income and costs remain part of all-time net. More history stays collapsed. Review design opens Settings & build without changing fees, risk or layout.

The server combat callback captures the actual area before respawn. Bounded per-room counts are held on the private run and copied into the persisted expedition only at authoritative solo or shared settlement. Client leave payloads cannot set defeat metadata. Owner workshops are ignored. Current layouts do not rewrite locations recorded against an expedition’s frozen room plan.

Legacy profiles, simulated NPC outcomes, timeouts and voluntary exits are not assigned fictional combat locations. The UI says no recorded defeats or explains failures with no location. A cleared shared expedition can still contain a real party-member defeat. Ties are deterministic. Only the latest five completed runs contribute locations and suggestions.

Profit is dungeon income minus dungeon costs from the real recorded counters, including entry fees, earned owner share, operating charges, upkeep, repairs and paid bounties. Held bounty escrow is identified separately and is not counted as a paid cost twice. This is all-time dungeon net, not the last-five-run result or total kingdom treasury.

Validation: 70 focused tests passed across settlement, contracts, core and Last Stand, shared expeditions and previews. Additional isolated actual-server checks confirmed capture before respawn, disk persistence, no defeat on voluntary leave, ignored client metadata and actual admission net. Browser checks confirmed cleared sample, recorded trouble spot, real ledger totals, empty/loss states, working Review button, persistent details and 390px layout. No live player or test kingdom data was changed during validation.
