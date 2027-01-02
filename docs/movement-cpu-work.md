# Walking prediction and camera CPU profile

Slow-frame walking prediction previously recomputed movement modifiers on each collision substep. The substep copy also defeated object-keyed reader caches; pure armour and guild-cargo checks could request mutable copies of the entire loot/kingdom book. Walking now computes one motion context from the original actor for the same input and timestamp, then reuses it across collision substeps. Pure armour selection and cargo inspection use viewCombatLoot; within an online client render frame they reuse the immutable presentation snapshot. Gameplay mutations still call fresh mutable readCombatLoot. Outside a readonly render frame, including the server, viewCombatLoot retains the original fresh-reader behavior.

The movement formulas, acceleration, braking, collision substep size, maximum catch-up window, steering, reconciliation and camera-follow solver are unchanged. This is not a change to movement speed or collision rules. The authoritative farming mirror caches parsed XP/serialized farm data until combatLoot or farmState changes, but reapplies authoritative values to the local projection each frame. Early kingdom scene/management updates now run after walking prediction and network reconciliation. They still execute on the main thread, so reordering alone cannot prevent a long complete frame.

Diagnostics now separate input/camera panning, pre-movement state reads, collision prediction, network reconciliation, movement notices, kingdom scene work, local actor drawing and camera follow. The same fine scopes were added to the before snapshot. In the baseline sampled long frames, prediction/collision took roughly 14–27 ms while camera follow was generally below 1 ms. The updated busy-kingdom worst-frame samples recorded prediction around 0.2–0.8 ms. Those are scoped samples, not comprehensive section percentiles or isolated GPU measurements.

## Validation

Twenty-nine targeted tests passed: prediction catch-up matches normal collision-checked walking; sprint/sneaking/armour/cargo and transformation changes refresh modifiers; diagonal speed, acceleration/braking, walls, guest collisions, input heartbeats, reconciliation and camera tracking remain correct. An online-frame test confirms zero mutable loot copies during prediction while action reads still receive independent mutable copies. Farming mirror tests cover current parser equivalence, snapshot/fallback changes, invalid data and restoring locally changed projected fields.

Fresh Edge browsers ran identical isolated Colyseus fixtures with eight named and sixteen household citizens, Low-spec, software rendering and 2x CPU throttling. Each replay tested busy kingdom, controlled island approach, ten seconds on foot, held straight and W+A diagonal walking, held arrow-key panning, and combat beside a real server enemy. Both passed movement and panning assertions with zero page/model errors. Different travel distances under wall-clock sampling are not evidence of changed game speed; the pure movement tests verify the formulas. Arrival is controlled QA traversal rather than a ticketed production ferry. No production profiles were modified.

| Phase | Frame p95 before / after (ms) | Main update p95 before / after (ms) |
|---|---:|---:|
| busy-kingdom | 387 / 316.1 | 261.1 / 201 |
| island-approach-controlled-traversal | 435.7 / 403 | 295.6 / 243.8 |
| first-10-seconds-on-foot | 359.1 / 298.1 | 248.1 / 205.3 |
| straight-walking | 383.7 / 371.8 | 255.5 / 226.4 |
| diagonal-walking | 365.6 / 383.4 | 220.6 / 218.6 |
| camera-panning | 292.1 / 251.5 | 197.2 / 144 |
| combat-with-real-enemy | 332.8 / 326.9 | 202.8 / 194.1 |

Six of seven frame-gap p95 samples improved, with diagonal walking slightly worse. The targeted prediction cost fell, but these artificial runs still have substantial stalls elsewhere. Host load, software rendering and simulation timing affect the complete-frame comparison. This does not certify 30 FPS or a real integrated GPU/4 GB laptop. Wider scene, animation and rendering work remains. The full shared gameplay suite passed all 4,010 tests with zero failures, skips or cancellations. TypeScript, production client build and server bundle build passed. The rebuilt server passed a fresh-player join/reconnect check with its seeded island preserved.

Reproduction: use the low-spec fixture prerequisites, Vite on 5326 and `SKYREACH_BENCH_MODE=low-spec node scripts/check-movement-cpu-browser.mjs`. For before mode use the pre-change src/shared snapshot at `.asset-cache/movement-cpu-before` and set `SKYREACH_CPU_BEFORE=1`; that snapshot includes identical diagnostic laps. Local complete reports are `.asset-cache/movement-cpu-{before,after}-results.json` and `.asset-cache/movement-cpu-comparison.json`. The release worktree does not track root src; its client diff is `scripts/movement-cpu-client.patch`, and the exact source/hash is saved locally under `.asset-cache/movement-cpu-client-source`.

Publication verified: source/review commit `85918afe`, healthy Colyseus build `movement-cpu`, Cloudflare version `84e9a145-7f15-4850-a4e4-688bb1d3ca34`, public client `/assets/index-CBn1oZSY.js` (6,289,840 bytes) matching the tested production bundle byte-for-byte. Both services received the matching release. No production profile was changed by verification.
