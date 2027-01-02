# Diagonal movement: hidden-panel forced layout

Walking across a kingdom could stall because the closed visitor and finance summaries called getClientRects to decide whether to render. That geometry read could force a document-wide layout after other HUD updates, even though the summary was inside a closed dialog. Detailed local tracing found capital overview visibility checks taking 101.3 and 114.9 ms in two long frames, while visitor routing itself took at most 0.4 ms in those samples.

panelVisible now checks for hidden ancestors and closed dialog ancestors before making any layout read. Visible or CSS-hidden panels still use their actual client rectangles, preserving prior visibility behavior. Explicit opens, Travel dock summaries, visitor reports, payroll warnings and sale feedback still update. This corrects the costly hidden-summary visibility checks introduced during the earlier background-work pass. No visitor-route or gameplay pathfinding change was needed for this cause.

The shuttle prompt also searched the entire application entity tree each frame. The island planner now exposes its existing project-root map through projectRoot(id), and the shuttle receives that direct getter. It caches the ship and propeller children only when the root changes, preserving per-frame bobbing/propeller motion and handling removal or model replacement. Hidden boarding buttons short-circuit their unavailable-action checks. No automatic boarding or teleport was added.

## Validation

TypeScript and the production client build passed. Four repeatable browser fixtures (`node scripts/check-diagonal-ui.mjs`, Vite on port 5326) passed: closed dialogs/hidden ancestors make zero geometry reads; CSS-hidden, visible and reopened panels remain correct; shuttle child searches happen once per root while animation continues; replacement/removal, boarding debounce, return travel and modal guards work; finance reopening, payroll warnings and ledger updates work; Travel dock summaries and visitor reports remain live. Fixtures use isolated state and preserve current action validation. Set SKYREACH_PLAYWRIGHT_PACKAGE to a package.json with Playwright if the workspace fallback is unavailable.

Fresh isolated Edge/Colyseus replays used Low-spec, software rendering and 2x CPU throttling, the prepared eight named/sixteen household-citizen fixture, held straight and W+A diagonal controls, and arrow-key camera panning. Both completed with zero page/model errors and successful movement/panning assertions. No production profiles were changed. Additional fine tracing separated the visitor actors from the hidden overview visibility calculation. The repeated visitor update scope in sampled long frames dropped from roughly 38–87 ms to 0–0.8 ms after the fixes.

| Phase | Frame p95 before / after (ms) | Main update p95 before / after (ms) |
|---|---:|---:|
| busy-kingdom | 407.6 / 269.1 | 208 / 148.8 |
| straight-walking | 275.7 / 352.9 | 166.5 / 168.4 |
| diagonal-walking | 290.5 / 329.8 | 153.8 / 147.5 |
| camera-panning | 228.4 / 284.8 | 114.7 / 138.4 |

The targeted forced-layout cost is removed, but overall results remain mixed: busy kingdom improved while walking/panning frame p95 worsened in this pair. Diagonal main-update p95 improved slightly. Software rendering, host load, simulation/arrival timing and remaining scene/rendering costs affect complete frames; these measurements do not certify a general FPS gain, 30 FPS, or old integrated GPU/4 GB hardware support. The earlier 4,010-test shared gameplay baseline remains unchanged; this pass changes frontend code only, so no server restart is required. The outstanding long frames must not be labelled resolved.

Reproduction: use the existing isolated low-spec fixture prerequisites, Vite on 5326, then SKYREACH_BENCH_MODE=low-spec node scripts/check-diagonal-cpu-browser.mjs. Before mode loads the previous src/shared snapshot at .asset-cache/diagonal-cpu-before with SKYREACH_CPU_BEFORE=1. Local evidence is .asset-cache/diagonal-cpu-{before,after}-results.json, diagonal-cpu-comparison.json and capital-visibility-profile.json. Client sources/hashes are preserved under .asset-cache/diagonal-cpu-client-source. The release worktree lacks root src, so scripts/diagonal-cpu-client.patch preserves its reviewable client changes. Browser UI fixtures are committed under scripts/diagonal-fixtures.

Publication verified: source/review commit `4d2a7906`, Cloudflare version `8119d872-a655-41d7-9b0b-15d3547f81e1`. Public client `/assets/index-DqIOJtRc.js` (6,290,320 bytes) matches the tested production bundle byte-for-byte. Colyseus remains healthy on `movement-cpu`; no server restart or production profile change was needed.
