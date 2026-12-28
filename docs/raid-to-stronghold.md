# Raid aftermath to stronghold expedition

Extends the existing Crownroot Keep/Elderwild expedition rather than creating a second stronghold system.

## Player flow

A completed, non-cancelled raid now reveals raider orders, including after a defeated scout or a repelled full attack. A scout that withdrew without a report does not reveal the route. The finished raid card has Follow the raiders for the owning kingdom, opening a focused Steward expedition page. Go myself keeps the existing player route and captain/sentry chest checks. Send adventurer is an explicit one-off commission carried out by the existing world clock.

The Steward selects a free recruited Guild adventurer and uses the normal rank/licence, household commitments, treasury, meals and ferry checks. The mission costs 5 real kingdom gold and 2 meals and needs booked outward/return transport. Missing requirements appear as a short saved status. This does not enable or change standing orders. Failure pauses the commission until an explicit retry; it cannot repeatedly drain gold.

## Cargo and result

Only net timber/stone that actually escaped the raid is added to the stronghold's pending cargo. An ordered raid-start watermark prevents replay across reloads. Aborted encounters and withdrawn scouts do not create cargo. Pending cargo is sealed when the stronghold is cleared. The player unloads at home; a successful Guild mission unloads after its scheduled return.

Existing rewards remain 75 kingdom gold, 9 iron, the Watchtower blueprint and six hours of raid suppression. Recovered timber and stone are added to that real homecoming. Storage limits and draft saves prevent partial rewards; failed saves credit nothing, and successful delivery cannot replay. Watchtower construction still uses real materials and resident builders.

## Validation

Raid/stronghold/Guild/standing-order/holding/defence regression suites passed. New cases cover discovery, net-cargo recording, replay after reload, cancelled encounters, player storage overflow, automatic one-off dispatch, scheduled homecoming, rollback, once-only credit, failure pause, and the complete raid-to-expedition-to-suppression loop. This is deterministic server-test evidence, not a newly staged live stronghold battle. TypeScript and production builds are checked before deployment.
