# Dragon deliveries between kingdoms

At your own Market Board, choose a neighbouring Stone order and **Load & fly delivery**. You need a grown dragon, an enabled Steward and a completed Dock. Existing food/building/export reserves stay protected. The initial scope is stone only, one shipment of at most eight stone, lasting 30 real minutes.

The quoted price comes from the buyer's existing public supply request and import budget. Acceptance atomically removes the supplier's real stone and escrows the buyer's real gold. Up to two gold of that total is the player's delivery fee; the rest is kingdom revenue. The quote shows both. There is no minted reward or charge on top of the buyer's consented price.

Fly at least 35 metres using the server's continuous dragon-flight validation. Land at the buyer's Dock, press E and wait nearby. The destination Steward assigns a Courier through normal staffing, payroll, meals and shifts. A productive resident work cycle records unloading; the server checks the landed carrier and dock again, then atomically gives the buyer stone, credits the source treasury and pays the carrier. Journal receipts show the worker and both earnings. Saddle bags use the existing dragon cargo visuals.

The journal's **Cancel & return stone** button returns stock to the source kingdom and refunds the buyer. The server expires reservations after 30 minutes, including across reconnects/restarts. A reset/deleted carrier's stale escrow is refunded after expiry. Stone already en route offsets automatic import needs, preventing duplicate purchases for that quantity. Save failure publishes neither half of a transaction; replayed unloading cannot pay twice.

Essential food and wages still take priority, so a poorly supplied buyer may need time to free a resident. Paid cargo is not unloaded remotely. Storage/currency overflow pauses completion rather than deleting goods or gold. Existing outpost-to-roost cargo and automatic airship orders continue to work.

Validation: focused shared tests, browser UI at desktop/390px, production builds, and `npx tsx scripts/check-dragon-trade.ts` with two isolated Colyseus clients, actual flight input, automatic Courier assignment and one-time persisted settlement. The protocol test does not modify production characters. It sets controlled departure/landing positions; it is not a full manual visual flight between live player islands.
