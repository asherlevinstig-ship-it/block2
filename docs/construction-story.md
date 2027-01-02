# Visible Steward construction

The Steward now records a bounded explanation when it places a housing, essential-service, demand, card or direction blueprint. The last 16 choices survive saves and reconnects; older saves remain compatible. This record creates no resources, jobs or residents.

## In the game

In Kingdom mode, a freshly witnessed site receives a cyan ground outline for eight seconds. Up to three nearby, non-overlapping site cards show saved material progress and the current crew. Click a card to inspect why the site was chosen, who is assigned and what it is waiting for. Material shortages, wages and crew breaks are distinguished. Manual contributions and worker changes stay inside collapsed controls; approach the entrance to use them. Player mode hides the cards.

Existing builders continue carrying and installing actual materials using the established work, route, meal and wage systems. A witnessed completion uses the existing celebration. Completed homes show real prospective visitors, movers and confirmed names from the existing ferry/airship and unpacking sequence. A finished home does not promise an automatic population grant: settlement conditions still apply. Historical choices do not flash again on login, realm changes or catch-up.

## Verification

- Focused construction, siting, housing, settlement and feedback regression checks: 83 passed.
- An isolated production-rules simulation starts with an explicitly prepared two-resident kingdom and two existing households, zero timber and funded wages. Without manual placement, job assignments or grants during the run, the Steward sites Sunrise Cottage, Mara delivers timber and completes it, then Mira and Ellis arrive, inspect services, accept the home and finish moving in. Saved work pays 16 gold wages with no arrears. Replaying the final clock is inert.
- Functional isolated browser: fresh card, click-to-inspect, reason and material blocker, collapsed manual controls, remote action restrictions, Player-mode hiding and 100% completion all passed with no page errors. It is a UI fixture, not a full asset-scene or laptop graphics benchmark.
- Isolated real Colyseus protocol: the ordinary work clock placed a School; its saved reason replicated correctly after reconnect. Compiled-server smoke checks passed fresh join, reconnect and seeded-island preservation.
- Full regression run: 3,929 passed, zero failures, cancellations or skips (521.528 seconds). Production TypeScript/Vite and server builds passed.
- Publication verified: source `434cca68`; healthy Colyseus build `construction-story`. Public client `/assets/index-L-2Q_tcE.js` (6,229,836 bytes) matches the tested local bundle byte-for-byte. Cloudflare version `f26a63c9-ecfc-474e-b9f7-3048974bebc8`. Evidence: `.asset-cache/construction-story-live-verification.json`.

Evidence: `.asset-cache/construction-story-focused.log`, `.asset-cache/construction-story-loop.json`, `.asset-cache/construction-story-browser.json`.
