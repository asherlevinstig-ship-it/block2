# Baseline stability

Graphics and student-laptop measurements are deferred at the owner’s request. This pass repairs rule/test failures; it makes no new FPS claim and does not reset production profiles.

## Findings and changes

- Tailor audit observations ran at the caller’s update rate. They now run at chronological resident work steps, including offline catch-up. Replays and 10-second, 30-second and coarse update comparisons are covered.
- Bakery second-stop tests supplied no reservable cloak. The fixture now supplies real stock before departure, and explicitly removes it for the sold-out checkout case. Reservation, budget, payment and duplicate-sale assertions remain. The previously stalled file completes.
- An absent job compared equal to an absent demand job and earned a foreign-kingdom attraction bonus. A real job is now required.
- The existing demand-development planner was disconnected from normal Steward review. Review now invokes it before staffing changes, retaining its food, reserve, payroll, current-project and cooldown gates.
- At equal eligible quotes, material-specific delivery history now ranks ahead of unrelated general trade trust. Price and explicit commitments retain higher precedence.
- A pending proposal for a new building could block safe automatic upgrades to existing buildings. Eligible existing-site upgrades now proceed without choosing a new site for the player.
- Legacy belonging histories initialize from the saved simulation cursor. Coarse reviews use an anchored clock and cannot observe an event before it occurred. Saved opinion memories remain valid.
- Reassignment could skip shared housekeeping on the first simulated step. Commerce initialization and initial requests now happen before that early continuation. Direction-project progress is observed after actual work on its event timestamp, rather than only at the final catch-up time.
- Familiar review scheduling uses minute boundaries. This aligns review cursors without awarding offline bond interactions, treats or extra contact.
- Empty population readers omit absent optional records rather than adding undefined-valued keys.

## Test maintenance

Old assertions about manual first-job prompts, UI wording, favourite quiet seats, complete defence runtime fixtures and an idle builder’s delay were updated to current behaviour. Construction-before-delivery is tested using an actual unfinished Kitchen. Apprenticeship fixtures explicitly supply food, timber and an established workshop, with no competing Hall/civic/home construction, so the test measures funded teaching rather than overriding essential priorities. Payment, materials, knowledge persistence, live/offline equality and replay checks remain in place.

The workspace’s npm test command now bounds concurrency to four files and gives each file a 90-second timeout. A stuck file becomes a reported failure rather than an indefinite wait. Timeouts are not treated as passes.

## Evidence

The initial broad run completed: 3,870 passes, 25 failures and one cancelled test (3,896 reported tests). All failures were investigated; final rerun results are recorded below once complete.

Production TypeScript/Vite build passed. The fresh-kingdom production-rules simulation passed without manual job assignments or artificial resource/XP/population/kit grants. It ended with 21 residents, 691 treasury gold, 32 meals, 812 wages paid and zero arrears. Worker tools supplied 24 extra timber to a completed Neighbourhood Cottage; the new household worked and a later export completed. These are simulated rule results, not a human playthrough or a laptop benchmark.

Evidence files: `.asset-cache/baseline-final-full-tests.log`, `.asset-cache/baseline-production-build.log`, `.asset-cache/baseline-growth/result.json`.

Compiled release server smoke test passed: fresh Colyseus join, reconnect and preserved seeded island, using an isolated temporary data directory. No production save was changed. Evidence: `.asset-cache/baseline-build-smoke.json`.

Final suite: **3,901 passed, zero failed, zero cancelled, zero skipped**, in 539.956 seconds. The complete rerun used `node --import tsx --test --test-concurrency=6 --test-timeout=90000 shared/*.test.ts`.
Release verification passed. Source commit: `230dcb60`. The public server reports `baseline-stability`. Cloudflare serves `/assets/index-DBuRfddU.js` (6,210,566 bytes), with a SHA-256 match against the tested build. Cloudflare version: `59cf348f-66ee-4071-a1c9-31eaae2684ff`. Live verification reads public health/static assets only; graphics were not measured and production saves were not edited. Evidence: `.asset-cache/baseline-live-verification.json`.
