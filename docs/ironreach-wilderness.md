# Ironreach: guarded iron wilderness

Ironreach is a separate shared rocky island east of Elderwild, roughly 380 by 280 metres. A protected landing opens onto an amber trail, ruined arch and guarded iron seam. The terrain rises into a ridgeline; Synty cliffs, ruins, camp props and two animated armoured sentinels reuse the existing asset load. Landscape props are split into nearby sectors, with no new texture atlas or actor timer.

## Player route

At Town Hall Tier 2 the Steward offers Plan iron expedition. The chart shows kingdom mooring -> Hearthgate -> Elderwild -> Ironreach. Each leg uses ordinary explicit ferry boarding; the new Elderwild connection cruises above the ridge and lands on walkable camp ground. Dragon flight, saved summons, dismounting, a return pad and parachute movement support the new island.

At the landing, E opens a short route-and-reward window. Survey marks the guarded seam and return route. Follow the amber trail to the seam and defeat both specifically identified shared sentinels using normal combat. Gathering requires being alive, on foot, near the seam and free of another activity. Missing or living guards reject collection. One personal shipment holds 12 ore; no ore enters kingdom stock while travelling. The seam allows a new haul after twenty minutes, and the ordinary wilderness combat loop respawns its sentinels after two minutes, leaving time to defeat the second guard and collect the ore.

Return to your own Steward and Unload 12 iron. Repeated unloads, early collection, mounted collection and full storage cannot pay twice. Existing one-off Brightstone iron shipments keep their original rules and kit recipe.

## Guild route

Guilds can Survey Ironreach, then dispatch Recover iron. Survey is an E-Rank journey. Ore recovery requires Level 3 / D-Rank eligibility, the kingdom licence, actual discovery, available adventurers, normal supplies and an Adventurous risk ceiling. Both outward and return airships are booked before dispatch. Existing off-island expedition resolution applies; NPC mission resolution does not remove the live player sentinels. Failure gives recovery and no ore. Success delivers 12 ore only after arriving home. Profile saves precede committing cargo and retries cannot duplicate it. The Guild report shows actual ore returned.

## Visible kingdom benefit

Returned ore is normal kingdom iron, with the equipment allocation protected from automatic market sale. The Steward selects gathering workers needing iron tools, gathers spare timber and assigns a real smith. Three paid smith efforts spend six ore and twelve timber per permanent Iron Gathering Kit. Each resident gains the existing visible iron equipment and actual +6 timber / +3 quarry base output before island richness. Construction materials, meals and wages retain priority. Any remaining allocation is released once no gathering worker needs an upgrade. The Steward card reports ore delivered, workers equipped, smith work and maker.

## Validation

Thirteen new tests cover island separation and trail geometry, safe terrain, guard-gated collection, chronological cargo and repeated visits, material costs and reserves, autonomous staffing and equipment, round-trip ferry timetables and boarding, Guild discovery/rank/licence/risk, successful and failed expeditions, save rollback/idempotency, shared sword damage and sentinel respawn, and dragon takeoff/landing/dismount. Existing frontier, ferry, orders, kits, quarry defence, dragon and parachute regressions run alongside them.

A local headless browser renders the actual Synty models and textures at the overview, landing and seam without page errors and verifies that Survey sends one request. This is local visual/test evidence, not a live multiplayer playtest. Production client and release server builds and public deployment markers are verified separately.

The frontier regression now expects the additional Ironreach route. Its older hunting assertion was also corrected to account for the already-live adventurer share: 14 kingdom gold and 4 personal gold from an 18-gold hunt. The old 208-versus-204 treasury failure was independently reproduced against the prior deployed server source before updating that assertion.
