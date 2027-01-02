# Visible kingdom invasion forces

## Player loop

At your Town Hall, open **Frontier sieges**. Declare an attack against another kingdom's claimed frontier with an intact exposed shield pillar, then choose **Send ready guards**. One or two actual paid, equipped, fed, rested guards walk to your dock, board an airship, fly to a validated landing outside the enemy shield and fight at the declared frontier. Sending them removes those same residents from home defence and other deployment eligibility. The first implementation is a small guard force, not a new mass-army roster.

The force fights defending guards and opposing players within the declared frontier, then attacks an accessible boundary pillar. Household workers shelter while the invading force is fighting. Defender players can draw a sword and use F against nearby invaders. Shield crossings, the protected heartland, siege warning and expiry still apply. A breach opens the existing player flag hold; troops do not automatically capture or demolish a kingdom.

The **Assemble / Fly / Fight / Return** panel is visible to attacker and defender. It includes names, current saved health, damage dealt and damage taken, a destination marker, and an owner-only recall at the home Town Hall. Nearby clients see the existing animated guard models, health bars, red invasion transport banner and guard passengers. Fresh phases produce short messages. Initial/reconnected snapshots do not replay old phase notices.

## Persistence and bounded work

Only the mirrored siege stores the mission; there is no second roster or reinforcement request. A revision prevents an in-flight combat save overwriting a recall. Existing equipment, job assignment identity, shared profile locks and paired save rollback own deployment and damage. Actual injuries survive return. There is no invasion loot payout or free equipment. Normal resident wages continue under the existing economy.

Movement is server-owned with bounded route recalculation. At most four active forces and two units per force are accepted. Runtime movement streams separately; saved checkpoints occur every ten seconds, on phase changes or actual damage. No offline battle is fast-forwarded into instant damage: an interrupted server resumes from a saved checkpoint and advances the next ordinary tick. Troops walk back to the transport; a blocked departure is reported, and a clustered stranded force can have its airship collect it at its actual position. A mid-flight recall reverses from its current flight position and height.

## Verification

- Focused siege, guard, allied deployment, occupation and schedule regressions: 69 passed.
- Isolated production-rules simulation, two prepared kingdoms: the unopposed force breached a pillar (400 shield damage), while the defended attack was repelled with 96 shield damage, 120 guard damage and 120 HP damage taken. Both flew home; surviving attacker health was 36 and 84 in the defended run. Neither ruler gained free gold or loot. Restore and final-clock replay were checked.
- Real isolated Colyseus protocol: declaration, paired launch save, duplicate and foreign recall rejection, streamed assembling actors, reconnect and recall all passed. Production profiles were not touched.
- Isolated functional browser: launch controls, journey step highlight, airship and guard presenters, defender-only restrictions and return all passed with zero page errors. Basic fixture bodies were used; the production presenters use the existing character assets.
- The older constructor-free allied-defence test fixture was updated to supply the new invasion service. Its affected defence/navigation/invasion group passed all 39 checks.
- Final full regression run: **3,939 passed; zero failures, cancellations or skips** (550.802 seconds). Production TypeScript/Vite and server builds passed. Compiled-server fresh join/reconnect retained the seeded island. The defender strike recheck also covered post-knockout immunity.
- Publication verified: source commit `ce9031fc`; healthy Colyseus build `kingdom-invasion`. Public client `/assets/index-qBcuef6m.js` (6,237,889 bytes) matches the tested local bundle byte-for-byte. Cloudflare version `ff31dbb2-8b8d-4863-96f0-fc68cf2804be`. Evidence: `.asset-cache/kingdom-invasion-live-verification.json`. No live kingdom was attacked for validation.

Test fixtures prepare troops and buildings explicitly; these are functional checks, not a student-laptop benchmark or a claim that a fresh kingdom already has an army. Evidence: `.asset-cache/kingdom-invasion-focused.log`, `.asset-cache/kingdom-invasion-simulation.json`, `.asset-cache/kingdom-invasion-protocol.json`.
