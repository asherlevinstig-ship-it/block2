# Client CPU work scheduling

Household visual planning now uses a coalescing FIFO queue. Low-spec evaluates at most one citizen plan per frame; other tiers evaluate at most two, with a soft 3 ms time budget. A single slow calculation can exceed that budget. Updated requests retain their queue position, avoiding starvation when saved state changes often. Only the nearest representative candidates (twice the actor budget) are planned. Previous results remain until replaced; world changes clear queued work and results. Every-frame absolute-time path movement and authoritative population, employment, work and combat simulation remain unchanged.

The closed power journal skips navigation/detail rendering while live offers, hotbar updates and awakening feedback continue. Explicit open/refresh requests still paint before opening. Tracker effects cache the parsed power book, skip inactive ring projections and animal sorting, and stop outdoor trail calculations indoors. Ordinary nearby footprints remain visible without the power. The Warden helper already cached parsing, so no duplicate cache was added. Diagnostic island timings reset every frame instead of showing stale work when an island is inactive.

## Validation

Nine targeted queue/performance tests and TypeScript passed. Tests cover coalescing, FIFO fairness, retaining previous results, removed citizens/world resets and a single slow task exhausting the soft budget. A browser DOM fixture confirmed no closed-journal navigation writes and current details on forced open. Production client build passed.

The full game ran before/after in separate fresh Edge browsers against disposable local Colyseus servers with the same eight named residents and sixteen household citizens, Low-spec settings, software rendering and 2x CPU throttling. Samples covered busy kingdom, controlled island approach, ten seconds on foot and combat beside an actual server enemy. Both completed with no page errors or model failures. This is controlled QA traversal, not a production ferry journey, and does not emulate 4 GB RAM or prove student hardware support.

| Phase | Frame p95 before / after (ms) | Main update p95 before / after (ms) |
|---|---:|---:|
| busy-kingdom | 114.1 / 101.8 | 58.7 / 58.8 |
| island-approach-controlled-traversal | 132.7 / 128 | 80.7 / 80.1 |
| first-10-seconds-on-foot | 102.2 / 104.5 | 57.6 / 55.1 |
| combat-with-real-enemy | 106.7 / 105.2 | 54.9 / 49.8 |

Results are mixed, rather than a general FPS improvement. Named-resident scene work and the broad ability/UI update group still take CPU time; geometry/render cost also remains. No 30 FPS or old-laptop certification is claimed. Local reports are `.asset-cache/cpu-{before,after}-results.json` and `.asset-cache/cpu-visual-comparison.json`.

`shared/visual-plan-queue.ts` contains the scheduler; `scripts/cpu-visual-client.patch` preserves the client diff for review because the deployment worktree does not track its root src directory. Local client source copies and SHA-256 hashes are under `.asset-cache/cpu-visual-client-source`. The benchmark script is `scripts/check-cpu-visual-browser.mjs`; it uses the existing low-spec isolated fixture. For before comparisons, copy the pre-change src and shared directories to `.asset-cache/cpu-stalls-before`, then set SKYREACH_CPU_BEFORE=1 and SKYREACH_BENCH_MODE=low-spec. Run Vite on 5326. After runs omit SKYREACH_CPU_BEFORE. No production profile is modified. Server gameplay code did not change and requires no restart.

Final functional replay (separate from timing comparison) passed held W movement using live player coordinates, connected local gameplay, actual-enemy proximity, and zero page errors. The initial shortened replay was discarded because its half-second samples were shorter than the report refresh interval; the final replay used 1.5-second samples. Timing comparisons above use the original full-duration runs.

Publication: source/review commit `b08db2df`; Cloudflare version `072ef38c-a4cd-4e72-87fb-88b822e87921`. Public client `/assets/index-DaBxJR6A.js` (6,286,449 bytes) matches the tested production bundle byte-for-byte. Colyseus remains healthy on `low-spec-baseline`; no server gameplay change or restart was needed. No production profile was modified.
