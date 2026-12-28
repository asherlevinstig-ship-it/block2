# Fresh kingdom loop playtest

Run from the ESM game source workspace: `npx tsx scripts/playtest-complete-kingdom-loop.ts`.

The scenario creates a genuinely new character with normal starter supplies, a reproducible generated Woodland island (seed 101), home crafting, actual chopping and the earned founding timber order. It continues the same saved character through real kingdom building, Hall construction, territorial purchase, settlement, Guild recruitment, training, ferry journeys, Ironreach ore recovery, paid smithing, tool output, another home, household work and subsequent export. It never injects treasury/material/ore/kit/population/XP rewards, forces expedition success, or manually assigns resident jobs. Identity/world slot and the fixed test clock are declared test context. The routes are the production shared-world frontier timetable.

The owner makes normal high-level choices: name the island, furnish the starter home, supply the first Hall/cottage and founding order, earn character level through chopping, choose cards, approve the Hall/territory purchase, place buildings and homes, recruit an available volunteer and enable card-led Guild orders. These are real player decisions; the test does not claim zero player intervention. All subsequent gathering, staffing, building, recruiting household arrivals, Guild training/dispatch and production use normal rules. No live player save was modified.

## Blockers found and fixed

- The first resident required a manual woodcutting assignment before any founding delivery, leaving the requested automatic start stuck. An enabled Steward now arranges exactly one temporary founding delivery for the first settled, rested, unlocked resident. The saved marker hands back to ordinary payroll-limited staffing after the real delivery. This creates no gold or materials, cannot override manual locks, does not start while automation/the guide is paused, and does not repeat once delivered. Normal wages still accrue; the earned founding order funds subsequent staffing. The existing guide now tells the player to watch rather than assign that job.
- Tool impact credited named resident builders but omitted actual paid household construction. The household construction commit now records its real stock use and building delivery through the same attribution ledger. Failed/blocked work and replayed endpoints cannot credit another contribution. This repairs the result card; it does not increase harvests or construction allowances.

## Result

The full simulated run passed with zero manual job assignments and zero artificial resource top-ups. Ironreach ore returned through its normal ferry mission; one real worker received an iron kit. Its bonus supplied **24 extra timber** to the next Neighbourhood Cottage. The cottage finished, two new neighbours moved into that exact home, they completed paid work automatically, and a later export paid the kingdom. Final population: **21**; treasury: **687 gold**; meals: **32**; wages paid: **812 gold**; overdue named wages: **0**; manual job locks: **0**.

The new-home result is not inferred from general population growth: assertions require citizens in that precise home, completed work, a later export after arrival, committed tool-attributed materials and a finished building. The complete scenario spans about **288 simulated minutes**, including the founding/economy bootstrap. This is a later progression loop rather than a five-minute onboarding experience.

## Progression limits

Ironreach recovery currently requires a Tier 2 Hall, D-Rank adventurer and 12 people. A first household therefore arrives before iron tools; the tools support a subsequent household. The Guild blueprint requires the exploration card (`fortune-favours-bold`); the test equips it legitimately. It then chooses the Welcoming Village card for the final home, rather than silently overriding policy-slot priority.

78 focused regression checks passed across founding, paid household work, settlement, tool attribution, Guild decisions and Ironreach, plus production TypeScript checking. Evidence: `../../outputs/kingdom-complete-loop/proof-summary.json`, `result.json`, opening `direct.json` and incremental `progress.json`. This is an authoritative headless rules simulation, not a live multiplayer, browser-motion, frame-rate or multi-seed balance test.
