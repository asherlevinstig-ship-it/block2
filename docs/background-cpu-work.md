# Background visual reads and hidden kingdom summaries

The treasury renderer now evaluates its financial panel only while the treasury dialog or its overview is visible. Explicit opening and action results still paint current state; payroll warnings and sale feedback continue independently. It no longer reverses/copies the entire ledger every frame to find the last resident sale. Visitor actor movement, shuttle motion and sale/booking feedback remain per frame; visitor demand and overview rendering stop when both the overview and visitor report are hidden. Travel being open explicitly keeps the dock summary refreshed.

Hunting effects, hunting-kit feedback, the dragon orb and baby/personal dragon visuals share a small immutable collection cache. Repeated raw collection text plus identical legacy fish/catch inputs returns the same frozen visual book. At most sixteen snapshots are retained using least-recently-used eviction. A changed snapshot is decoded immediately. Double kitchen normalization was removed from tracker/hunting visual readers. Gameplay actions still use fresh mutable readFishBook/readCompanion and are not switched to the visual cache. Optional performance report laps now separate combat/law, gathering, Light manifestations, kingdom visitors/dragons and expedition guides. The same extra scopes were used on both comparison sides.

## Validation

Thirty targeted tests passed for immutable visual reuse, action isolation, input changes, legacy counters, bounded eviction, immediate dragon rename/summon/dismiss, existing dragon acquisition/mounting, fish collection, kitchen and hunting-kit behavior. TypeScript and production client build passed. Dedicated browser fixtures confirmed zero closed finance-panel DOM writes, current finance values on opening, payroll-warning visibility, and ledger refresh; the visitor fixture confirmed hidden overview rendering stays idle while Travel dock summaries and the visitor report still open and update.

Full before/after replays used fresh Edge browsers, identical local Colyseus fixtures with eight named/sixteen household citizens, Low-spec, software rendering and 2x CPU throttling. Both completed with zero page/model errors, actual-enemy proximity and held-key movement checks. Controlled island approach uses QA traversal, not a ticketed production ferry. The final Travel visibility exception was checked separately in the visitor browser fixture. Neither these artificial samples nor JS heap figures establish integrated GPU, total 4 GB RAM or 30 FPS support.

| Phase | Frame p95 before / after (ms) | Main update p95 before / after (ms) |
|---|---:|---:|
| busy-kingdom | 108.5 / 352.7 | 56.3 / 214.6 |
| island-approach-controlled-traversal | 331.8 / 413.8 | 188.9 / 265.2 |
| first-10-seconds-on-foot | 379.8 / 311.6 | 213.3 / 199.2 |
| combat-with-real-enemy | 486.7 / 360.5 | 221.4 / 176.3 |

The comparison does not establish a consistent FPS improvement. Busy-kingdom timing worsened sharply between these samples while later phases varied; host load and software rendering make attribution uncertain. Closed-panel and cached-read correctness checks establish reduced repeated work, not a promise of smoother gameplay on every machine. Movement/actor UI, kingdom controls, broader scene work and rendering still contribute stalls. No production profile was modified and no server gameplay change/restart was required.

Reproduction: use the existing low-spec local fixture prerequisites, Vite on 5326, and `SKYREACH_BENCH_MODE=low-spec node scripts/check-background-cpu-browser.mjs`. Before mode reads pre-change src/shared under `.asset-cache/background-cpu-before` with `SKYREACH_CPU_BEFORE=1`; it includes the same fine diagnostic laps. Final reports are `.asset-cache/background-cpu-{before,after}-results.json`, comparison `.asset-cache/background-cpu-comparison.json`. Local frontend source copies and SHA-256 manifest are `.asset-cache/background-cpu-client-source` and `.asset-cache/background-cpu-client-source.json`. `scripts/background-cpu-client.patch` preserves the frontend diff because root src is absent in the deployment worktree. The visual cache and tests are tracked under shared.

Publication verified: source/review commit `e5050567`, Cloudflare version `6e0fbe15-9e09-45b3-8c68-db5649b63574`. Public client `/assets/index-GnYaTWjq.js` (6,289,395 bytes) matches the tested production bundle byte-for-byte. Existing Colyseus `low-spec-baseline` remained healthy; no server restart or production profile modification.
