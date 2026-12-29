# Guardian core escape

Kingdom dungeon runs now pause after the Guardian falls instead of returning players immediately. Leave safely pays the normal clear reward, completed side-room treasure and any eligible funded bounty. Taking the core offers 50 extra gold before the locked host percentage, 6 extra scrap and an improved single equipment roll. The existing clear treasure is at risk until the entrance portal is reached.

## Choice and escape

The victory card states the risk before commitment. Show core provides a route to the accessible approach point beside its solid pedestal. Taking it requires an alive, grounded member within four metres. Both present members of a shared run must agree; either can instead leave safely. An unanswered choice defaults to safe after 45 seconds.

Taking the core starts a server-owned 60-second countdown. Four fixed falling-stone zones alternate readable warning circles and impacts, while a gold route leads to the entrance portal. Each impact can deal 18 raw damage once per hazard cycle; armour, dodges and testing overrides still apply. Guardian-only wards do not absorb collapse damage. The post-victory phase pauses ordinary dungeon combat and recovery. Markers, a carried core pattern, licensed rubble models when available and existing impact sound effects communicate the collapse. Reduced motion keeps warning circles and the clock, without falling-rock movement. The effect uses reused materials, bounded geometry and no added lights.

Actual grounded arrival at the entrance portal records an escape. Surviving players wait safely there; pressing Return cannot turn an already-recorded escape into a forfeit. Escaped shared players can disconnect while waiting and still receive their earned share. Participation is frozen at Guardian victory, and the server retains at most two escaped heroes until settlement. A player who dies, abandons before reaching the portal or misses the deadline loses their unbanked clear/side/core loot; previously owned inventory is preserved. One surviving ally can still finish, with the failed member's share withheld rather than duplicated or reassigned. A failed visiting member cannot collect the funded bounty.

## Reward and persistence rules

A successful core escape adds its treasure to one pool. Side-room bonuses and the original host percentage still apply. The one equipment check moves Delver to Veteran and Veteran to Rift; at the existing highest table a scaled roll improves odds without adding another drop. NPC Guild result simulations do not fabricate core escapes.

Core state, votes, deadlines, positions and result are authoritative. Public room state contains counts and display names, never private profile keys. A bounded two-minute maintenance grace lets a Guardian defeated just before the original 15-minute cutoff finish its full choice/escape, using the actual victory timestamp for settlement. It does not permit a late Guardian clear. Host bounty refunds cannot cancel a reservation during this grace period.

Settled run and shared-party receipts record core success or failure. Existing paired-save rollback, capacity checks, locks and replay protection cover all rewards. Full bags block payment before mutation and expose an inventory action for retry. A lost escape cannot reuse an earlier clear timestamp to obtain loot.

## Validation

The 18 core tests cover safe defaults, proximity, unanimous consent, real portal positions, death/disconnect, deadlines, hazards, reachable routes, public-state privacy, every loot tier, one-time rewards, failed escapes, protected bounty grace, shared split/withholding, full wallets, failed-save retry and a late valid victory. The wider 195-check suite covers previous dungeon devices, side rooms, bosses, pressure, contracts and Guild behaviour.

The browser harness checks the actual choice buttons, pickup guidance, countdown, falling-stone warning, 390-pixel layout, reduced motion and safe versus core payouts. The isolated Colyseus protocol smoke uses controlled Guardian victory fixtures with real authenticated clients and production room handlers for safe, escaped, timed-out, shared survivor and escaped-disconnect outcomes. Run it from the project root with `npx tsx scripts/check-dungeon-core-room.ts`; it creates fresh storage under `.asset-cache` and does not touch live profiles. This is local server/browser evidence, not a claim of a visual production dungeon playthrough.
