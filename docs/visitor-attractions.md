# Visitors drawn by real kingdom quality

The existing capital visit engine already handles shelf reservations, visitor
budgets, shop checkout, stock consumption, money routing, reviews and return
walks. This pass adds reasons to choose different destinations and makes the
arrival/departure cycle visible without another population or finance simulator.

## Who comes and why

- Shoppers choose among stocked destinations, retaining earned craft-speciality
  and public-identity preferences.
- Guests become eligible when the kingdom has at least two completed public
  amenities, household happiness of at least 65, safety of at least 70 and a
  Kitchen, Tavern or Inn. They choose an actual offered food shop. A completed
  village square can provide a real leisure seat after a successful purchase.
- Adventurers become eligible at safety 85 or above with a completed Guard Post
  and Blacksmith. They choose an actual offered tools or potion destination.
  This is a supply visit; they do not silently join the Guild or clear dungeons.

The existing demand rules still require a Dock, sufficient reputation and appeal,
and stock to reserve. Specialty/identity choices select the shop within a visitor's
eligible destinations. Selected policy cards alone do not attract an adventurer
to an unequipped island. Future and unfinished facilities do not qualify.
The bounded selection mixes two shopper choices with each eligible guest and
adventurer choice; the existing visit/actor caps remain unchanged.

An optional canonical `purpose` is saved with each active visit and receipt.
New motives explain welcoming amenities or safety/equipment in the existing guest
report. Nearby labels show Shopper, Guest or Adventurer and the current physical
stage. Names already visiting cannot also start a second simultaneous visit.
Legacy records without a purpose retain their existing captions.

## Visible journey

One small airship uses the existing model/material assembly and shared visit
clock. It approaches before an eligible scheduled wave, waits alongside the Dock
while visitors are present, allows a short boarding period after departure, then
flies away. It grants no travel, stock or gold and requires no extra network
messages. It is a capital visitor carrier, not a new player ferry route.

Visitors follow their ordinary paths to specific shops, browse, check out and
return with bags only after a successful purchase. Food is eaten only after a
successful food purchase. Square seating excludes named residents' reserved
places. Existing Inn stays remain possible within the visitor's remaining budget.
Seated bodies now apply the same compatible-rig offset as other residents.

## Short Steward report

The authoritative end-of-visit handler increments optional lifetime
`visitors.completed` counters for departed visitors and their actual shop prices
paid. Failed visits add zero gold. Local households, players, market exports and
unrelated receipts never increment those counters. Counters and purposes are
validated by the normal save reader; end-event replay is inert.

The existing Steward report batches departures after a 15-second quiet period,
with at most one new summary every two minutes: `3 visitors · 24 gold in sales`.
It anchors counters when joining/changing kingdoms and does not replay historical
income. Offline saved completion still uses the ordinary authoritative clock.
Sales are gross shop revenue, including privately owned shops, not a claim that
all of the money reached the treasury. Room fees are separate from these retail
totals. Needs warnings retain precedence over visitor reports.

## Validation

`node --import tsx scripts/simulate-visitor-attractions.ts`

Three four-hour controlled shop, welcoming and equipped-kingdom cases begin with
20 stocked units, no restocking and 100 treasury gold. All sell exactly 20 units
for 190 gold and stop when shelves are empty. The plain shop case gets shoppers;
the welcoming case records five guests; the equipped case five adventurers. All
finish at 290 treasury gold with personal gold unchanged. Online and offline
canonical state match, including completed counters. This demonstrates different
visitor motives, not free extra income or universal kingdom balance.

Regression tests cover prerequisites, destination stock, real checkout, failed
sales, wave reports, historical/duplicate suppression, name uniqueness, square
leisure, airship motion, save/load and offline equivalence. Existing capital shop,
itinerary, Inn, retail reliability and guest-report tests pass. One old household
inspection test was updated to recognize its already-existing priority-tour
timings; household behaviour was not changed.

Results and snapshots: workspace `outputs/visitor-attractions`.
