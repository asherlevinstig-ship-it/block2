# Brightstone resource airship raids

## Play loop

Established mining camps that participate in Brightstone control or access now attract a small goblin raiding airship. This replaces that camp's existing wolf encounter for the same paid-production trigger: two completed stone deliveries and at least twelve stone extracted in the next paid batch. A new camp is not attacked immediately. Other camps and saved wolf raids retain their existing behaviour.

There is a sixty-second approach and twelve-second landing. The shared enemies are created only after disembarkation, at a validated nearby landing. One raider captain and one goblin use existing models, shared sword combat and the existing eight-encounter enemy pool. They walk toward the camp; after another twenty seconds the existing raid clock can take at most six stone from the camp's waiting stock. Treasury, resources already at home and cargo in flight are not stolen. The alert counts down the landing, offers **Defend camp** and existing Guild guidance, and then shows shared enemy health. Nearby clients see the raider airship and landing marker; it departs after the attackers are defeated.

Miners shelter through the warning and fight. The existing Steward/Guild dispatcher automatically selects a qualified, available defender or team, protects food and payroll, books real outward/return transport and fights these same enemies. Players can join. This uses adventurers who are actually eligible for the existing outpost defence mission; it does not create free guards or silently remove home defence workers. A missing Guild, insufficient readiness, unavailable routes or inadequate supplies leaves an explicit waiting status and the option to defend personally. Defenders may lose, leaving the camp sheltered until help succeeds.

## Recovery and repairs

Only defeat of the matching shared enemies clears the encounter. The existing saved raid returns the exact stolen stone once and retains its one-time salvage reward (two scrap and stable rare weapon roll). It does not invent additional victory gold.

If attackers reached and damaged the camp, mining remains paused for repairs. The Steward uses three real timber and books a repair supply journey, paying the normal two-person crew six treasury gold and two travel meals, with household meals and wages protected. One-person crews use their normal smaller crew cost. Repair trips do not count as new mining shifts and incur no access royalty. Arrival is saved; the on-site crew then performs two timed work efforts, with scaffold dressing, repair animations and a progress bar. The existing paid mining batch resumes and its next cargo uses the normal homebound airship. No manual worker reassignment is required. Insufficient supplies or routes reports the reason without spending. Recalled crews can be replaced when the outpost and access are resumed. Defeating raiders before they reach the camp prevents repair damage.

## Verification

- Focused convoy, legacy pack, outpost battle/defence, mining and shared-access regressions: 50 passed.
- Isolated prepared camp/defender simulation: the automatic dispatcher sent Cora, who dealt 275 actual shared enemy damage. Six stone was recovered; three timber travelled on a real repair route; the crew completed two work efforts and delivered another 24 stone home. Zero manual job assignments and no resource grants during the run. Personal ruler gold stayed unchanged; salvage paid once.
- Isolated Colyseus protocol: two shared goblin enemies, 17 real sword messages, 180 player damage, six stolen/recovered stone, one-time salvage, saved reload and automatic repair booking passed. Production profiles were not modified. Setup positions and the final repair check use explicit QA control; this is not a human production raid playthrough.
- Isolated functional browser: visible airship, landing warning, defend/Guild pins, stolen-stock display, repair card, recovery message and 390px layout passed with zero page errors. Neutral fixture lighting/basic airship geometry; production uses the existing airship asset. No laptop benchmark claimed.
- Full regression: 3,956 passed, zero failures, cancellations or skips (554.766 seconds). Final TypeScript/Vite production and server builds passed. Compiled-server fresh join and reconnect preserved the seeded island. Publication verified: source commit `c5293f89`, healthy Colyseus build `brightstone-convoy`, public client `/assets/index-BkAOuu29.js` (6,253,560 bytes) matching the tested local bundle byte-for-byte. Cloudflare version `7dc5387a-7f73-4b5d-9959-55f3a03a0b64`. No production profile was changed for this verification.

Evidence: `.asset-cache/brightstone-convoy-*`. Reproduce with `scripts/check-brightstone-convoy.ts` and `scripts/check-brightstone-convoy-protocol.ts`.
