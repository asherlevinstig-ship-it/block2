# Automatic Steward building sites

For the site highlights, crew inspection and real household arrival feedback, see [Visible Steward construction](construction-story.md).

Automatic placement is the default for existing and new kingdoms once Steward help is enabled. Cards choose the kingdom’s priorities; ordinary card-led and direction projects no longer require a location approval. The initial founding Hall/home and deliberate player builds retain their existing controls.

## Placement and ownership

- Automatic sites use the real building validator: owned inland ground, water/resource clearance, building spacing, shared seating, shield access and reachable entrances.
- New card/direction sites rank near the road network and require a safe nearby access connection when auto-connect paths is enabled. Existing housing, essential and demand planners share the same reservation/connection checks.
- Placement creates an unfunded blueprint and queues the ordinary builder road work. It does not create materials, complete construction, unlock tiers, grant population or bypass payroll/food/reserve rules.
- The owner can still place manually, move buildings, cancel untouched blueprints and switch to manual siting. Existing buildings and committed construction are preserved when changing the setting.
- If no safe site exists, the Steward waits and reports the blocked project. It never forces a placement across protected land or a blocked entrance. Coarse retries avoid continuously searching.

## Keep-clear controls

In the Construction window, open **Kingdom tools & reports**. “Steward chooses building sites” switches automatic/manual placement. Choose **Keep an area clear**, click two ground corners, then press **Keep clear** or Enter. Esc/Done exits the tool. Saved areas have cyan outlines in Kingdom mode and individual removal buttons in the tools panel.

Up to 12 areas, each at most 40 metres wide/deep, are saved with the kingdom. Automatic buildings, access roads, paving and civic decoration respect them. These are reservations for future automated placement, not demolition commands; existing structures remain. The owner may intentionally build or lay a path in a reserved area manually.

Settings and reservations use the existing owner-authorized planning messages, save locks and rollback path in both shared and private island rooms. Invalid geometry, stale removals and mounted/outside-island requests fail without spending resources. Solo play uses the same rules and existing save rollback.

A new automatic card/direction site produces one short existing-style notification and can use the existing construction progress card. Historical placements do not announce again at login. Player mode hides protected outlines and cancels placement controls.

## Verification

- Full regression run: **3,917 passed; zero failures, cancellations or skips** (503.151 seconds).
- Production TypeScript/Vite build passed.
- Isolated real Colyseus protocol: keep-clear save, reconnect, invalid removal, mode switch and a School placed by the ordinary server clock, without manual location or job assignment. Its starting kingdom/positions were explicit test fixtures; production saves were not touched.
- Functional browser check: automatic default, manual switch, two-corner area creation, save/reload, removal, one notification, manual relocation and cancellation on Player mode; zero page errors. This was not a graphics or student-laptop performance benchmark.
- Fresh production-rules growth scenario passed with no manual job assignments or resource/XP/population/kit grants: 21 residents, 605 treasury gold, 30 meals, 981 wages paid and no arrears. Owner founding/upgrade/card/expedition choices remain in that broader scenario; this is not a claim that every action was automated.

Evidence: `.asset-cache/steward-siting-full-tests.log`, `.asset-cache/steward-siting-protocol.json`, `.asset-cache/steward-siting-browser.json`, `.asset-cache/steward-siting-build.log`, `.asset-cache/steward-siting-growth/result.json`.

Publication verified: source commit `5b80dadf`; public Colyseus health reports `steward-siting`. The public client `/assets/index-B2gauxSt.js` (6,222,779 bytes) matches the tested local build byte-for-byte. Cloudflare version: `1ce30556-3c69-4e4c-a920-837afd7ab0af`. Verification did not modify production profiles or measure graphics performance. Evidence: `.asset-cache/steward-siting-live-verification.json`.
