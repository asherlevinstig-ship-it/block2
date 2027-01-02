# Named-resident scene and HUD CPU work

Named cottages now share a visual context for each saved-island snapshot: cottage sites, actual resident home addresses, first unfinished plot, village squares and route geometry signature. The context refreshes when the parsed snapshot or raw save changes. It never modifies authoritative state. This removes repeated layout maps, home lookups and geometry serialization from the per-resident loop. Visible player coordinates are converted to local coordinates once each frame, and the population budget is captured once for the component.

Named leisure/personality decisions and need-badge assessments now share the existing coalescing FIFO visual queue. Low-spec runs at most one queued calculation per frame; other tiers at most two, with a soft 3 ms limit. A single calculation can exceed the time budget. Repeated requests keep their queue position; they evaluate using the current frame's island, clock and players. Existing decisions remain until refreshed, except invalid job/phase transitions. A kingdom identity, resource seed or clock reset clears old decisions and need badges. Movement, route interpolation, animation, combat warnings, actual citizen jobs and production continue as before. Under heavy load cosmetic decisions/need badges may refresh later than their nominal 250/500 ms intervals; population and server intelligence are not reduced.

HUD resource numbers and accessible labels write only when their value, account or Player/Kingdom mode changes. Health quick text, kingdom name/stat text and health-loss trail width also avoid unchanged writes. Resource deltas and mode/identity refreshes remain active. Closed-panel gameplay logic was not disabled.

## Validation

Initial targeted tests covered: visual context equivalence and save immutability, layout refresh, actual family home/fallback, queue fairness and cancellation, client performance policies, resident jobs, schedules and life plans. TypeScript and production client build passed. A browser HUD fixture observed zero DOM mutations during twenty unchanged resource/profile updates, then verified personal-gold changes and deltas, health quick text, treasury mode, and account refresh.

Two fresh Edge browser replays used the same isolated Colyseus fixture, eight named residents and sixteen household citizens, Low-spec, software rendering and 2x CPU throttling. Both completed the busy kingdom, controlled island approach, first ten seconds on foot, and combat beside a real server enemy, followed by a held-W movement check. Zero page errors and model failures. The first baseline attempt was discarded because development hot reload interrupted it; the final harness mocks only the Vite hot-reload websocket to keep samples stable. It does not intercept game networking.

Visual model instantiation is also queued at one named resident per frame. Vacant cottages create no character bodies. Only present residents and active arrivals qualify, and existing models remain until their replacements are ready. Personality/need calculations yield while a model is created. Visual routes share memoized cell walkability for the same geometry; changes to terrain/resources, cottages, household homes, projects, paths or shield pillars rebuild the navigation input. Server/default residentPath calls still use fresh uncached checks. Optional detailed diagnostics separate model, home, target, status, decision and pathfinding timings.

Thirty-six targeted tests passed after the navigation and appearance changes, including cached-versus-original route equality, repeated-cell reuse, geometry invalidation and rejecting vacant/expired arrival actors.

| Phase | Frame p95 before / after (ms) | Main update p95 before / after (ms) |
|---|---:|---:|
| busy-kingdom | 234 / 258.6 | 133.6 / 136.2 |
| island-approach-controlled-traversal | 284.2 / 279.8 | 161.7 / 160.8 |
| first-10-seconds-on-foot | 261.4 / 270.8 | 170.3 / 166.3 |
| combat-with-real-enemy | 333.4 / 287.9 | 167.6 / 142.3 |

Final paired results are mixed: busy kingdom and on-foot frame p95 worsened, approach was close, and combat improved. No general FPS gain is established. Both final runs passed held-key movement and actual-enemy checks with zero page/model errors. Earlier intermediate timing runs were superseded as model instantiation and pathfinding were investigated. The detailed final worst busy frames no longer attribute hundreds of milliseconds to named cottages, but other costs remain and the exact contribution is not isolated. Host load, software rendering and simulation time affect results. These measurements do not establish 30 FPS or integrated GPU/4 GB laptop support. Approach uses QA traversal, not a production ferry. No production profile was changed. The optional navigation argument preserves default server route behavior; no server restart is required.

Reproduction: run the existing low-spec fixture prerequisites, run local Vite on 5326, and use `SKYREACH_BENCH_MODE=low-spec node scripts/check-resident-cpu-browser.mjs`. For before mode, first copy the pre-change src and shared directories under `.asset-cache/resident-cpu-before` and set `SKYREACH_CPU_BEFORE=1`. Full results and comparison are in `.asset-cache/resident-cpu-{before,after}-results.json` and `.asset-cache/resident-cpu-comparison.json`. Local client copies/hashes are under `.asset-cache/resident-cpu-client-source`; the reviewable client diff is `scripts/resident-cpu-client.patch` because the release worktree does not track root src.

Publication verified: source/review commit `e8fb9704`, Cloudflare version `111702b4-1941-4b90-9fb5-99653c1e6556`, public client `/assets/index-CvjTcfUg.js` (6,288,533 bytes) matching the tested production bundle byte-for-byte. Existing Colyseus `low-spec-baseline` remained healthy; rebuilt-server fresh join/reconnect preserved the seeded island. No server restart or production profile modification.
