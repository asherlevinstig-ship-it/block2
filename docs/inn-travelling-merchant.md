# Inn travelling merchant

The visitor catalogue is now extended by [card-led Inn visitors](card-led-inn-visitors.md). The finite Sable trade described here remains unchanged.

The first optional Inn encounter is Sable, carrying one finite lot of six iron ore for 18 kingdom gold. No free ore enters kingdom stock when the ship arrives. An owner purchase transfers the six ore, records the cost, empties the cargo and retains the merchant’s 18 gold in saved state. Declining or missing the offer transfers nothing. The first visit does not repeat after reconnect or expiry.

A completed Inn and Airship Dock, a prepared room, an available innkeeper and reachable streets are required. The shared-world server permits a new visit only while the owner is connected near their island. Historical resident catch-up cannot start an unseen first visit. Existing visits expire normally. This is a forecourt trading visit, not an overnight booking; no room income or Inn stay is invented.

The ship approaches for 45 seconds, holds while Sable walks an actual saved street route to the Inn, waits up to ten minutes, then allows the return walk and boarding before departure. Accepting or declining shortens the waiting period but retains the return walk. Construction or moved entrances are revalidated before a purchase.

Players see a nearby world label and an E prompt. A compact blue/cyan dialogue has one offer, Buy and No thanks, with a stated kingdom-treasury cost. The Inn reception also reports the visit. Personal gold is never charged. Server validation checks the visit ID, time, proximity, activity, route, storage and funds above the treasury reserve, accrued wages, debts and two further paydays. Double-clicks and reconnects cannot replay the purchase. Regular contracts, captains, room preparation and Steward stocking are unchanged.

Rendering uses existing Synty porter and airship assets. Nearby selection updates twice per second, actors animate each frame, at most three visits render, and distant entities are destroyed. No additional models or textures are downloaded.

Validation: focused tests cover eligibility, route phases, finite transfers, shop dispatch, replay/restore, distance, mounted/dead/busy state, stale IDs, timing, storage, reserve/debts, decline, expiry, cancellation, malformed saves and online-only first scheduling. Existing Inn, cargo captain, policy, construction and hospitality suites are rerun with both builds. Live visual arrival has not been verified in this pass.
