# Live Town Hall upgrade validation

**PASS — Hall Growth Trial, Tier 1 → Tier 2.** Completion: 2026-12-26 14:21:15 UTC. Reconnect verification: 2026-12-26 14:23:10 UTC.

## What actually happened

- The isolated trial started with zero timber/stone, three completed named homes, a Kitchen, Vegetable Patch, Lumberyard, Stone Workshop, Dock, level 3 character and protected upgrade funds. Residents began resting; no jobs were assigned by the controller. This is a prepared functional trial, not a fresh-player onboarding test.
- Its actual seeded terrain was dryland, with timber richness 68 and stone richness 21. The Steward automatically organised timber gathering, paid quarry inspection and mining. Six confirmed timber harvests produced 66 timber; quarry records account for 14 stone before approval. The inspection itself granted no stone.
- To exercise trade, a separate finite-stock test seller was prepared: 110 stone, 64 escrowed through the normal market listing operation at 2 gold each, 46 retained. No stone was added directly to the trial. Normal contracts bought two eight-stone loads for 32 treasury gold, then credited goods only on arrival. Seller receipts independently match all 16 units and 32 gold; the seller snapshot conserves its entire 110-stone fixture across remaining stock, listings and all recorded sales.
- Only after the full cost was available, the controller sent one normal owner approval at the Hall board. The server charged exactly 250 treasury gold and reserved 60 timber / 30 stone once. No builder assignment commands were sent.
- The Steward assigned Bram to building. Household residents Ada and Mira also received autonomous Hall tasks. It later moved Bram to cooking and Mara to building; progress survived that handoff and a normal two-minute rest break.
- Deliveries reached 60/60 timber and 30/30 stone. Six finishing efforts completed the Hall. Tier 1 remained active until completion. The construction phase took approximately 16.0 minutes, including normal work/break timing; this exposes slow pacing and is not an instant-build test.
- The full run spans day and night and includes fixing blockers during observation; it is not a clean timing benchmark. Gathering was paused by normal day shifts overnight.

## Card rewards and actual server checks

Active cards: **Trade Builds Bridges** and **Knowledge Is Wealth**.

| Check | Result |
| --- | --- |
| Completed Hall tier | 2, saved |
| School blueprint | Server accepted at (-36, 690) |
| Inn blueprint | Server accepted at (-16, 722) |
| Adventurers Guild blueprint | Server rejected: matching kingdom card required |
| Permanent earned blueprints | school, inn |
| Fresh reconnect | Completion, cards and both accepted blueprints persisted |
| Manual resident job commands | 0 |

The School and Inn were placed as unlocked blueprints for this permission check; this report does not claim they were fully constructed.

## Fixes discovered and deployed

1. Hall preparation now requests a paid quarry inspection on an unsurveyed island, rather than silently lacking a stone task.
2. Small crews prioritise current daytime work before reserving most workers for a future night shift. Ready, unlocked managed workers can hand off Hall gathering/building and food work across shifts; manual locks, food, wages and rest remain protected. Larger-kingdom overnight food checks pass.
3. Reserved Hall deliveries and finishing now count as productive resident work. Live records show builder experience increasing after the fix (Bram reached construction experience 8 before handing over).

Final runtime commit: **4511ba67**, server marker `town-hall-work-receipts`. Published client `/assets/index-ZGTQyYQl.js` verified HTTP 200. The 199 targeted regression checks and production builds passed. No Test or Levin Town reset was performed.

## Evidence and limits

- `hall-growth-live-audit.json`: command history, assignments, deliveries, completion and rewards.
- `hall-trade-seller-verification.json`: independent seller escrow and receipts.
- `hall-growth-reconnect-verification.json`: saved completion and blueprint persistence.
- Raw sample archive: `.asset-cache/hall-growth-live-observations.json` (625 snapshots).

This is direct live-server evidence. It does not verify the rendered scaffolding, animations, lighting or screen placement visually. Initial fixtures and the finite test seller are explicitly disclosed above; they were not organic economic production.
