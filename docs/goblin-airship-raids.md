# Goblin supply raids

New encounters use the [scouting stage and value-based targeting](raid-scouts.md). The assault rules below also apply to older saved raids without a scouting stage.

An established Tier 2 kingdom with three housed residents and surplus timber or stone can attract a goblin airship. The Hall must be at least ten minutes old. Someone must remain within the island for two minutes before the first approach. A completed raid has a one-hour cooldown. New islands, active sieges and unobserved islands do not start raids.

The ship approaches visibly for 45 seconds, marks a safe landing clearing, then spends 12 seconds unloading. Two scavengers and a larger Sackmaster walk to the Lumberyard entrance, or the Town Hall supply point if there is no Lumberyard. They fight nearby players, spend six uninterrupted seconds taking supplies, carry visible sacks and retreat to their ship. The raid lasts at most 150 seconds plus a 30-second withdrawal.

Only surplus above 30 timber and 12 stone can be taken. Each scavenger carries up to two timber and one stone; the leader carries up to four timber and one stone. Cargo is debited once and recorded in the durable raid state. Defeating a carrier returns its cargo once. Cargo loaded aboard remains recoverable by destroying the ship before departure. Raiders stranded when it leaves abandon their carried supplies. Destroying the landed ship returns outstanding carried cargo and repels the raid. Buildings and residents are not destroyed.

The ship is a normal selected combat target: target it with the raid button or target cycling and use F within sword reach. Its hidden ground combat proxy has 180 health and never respawns. The visible hull, ropes, landing ring, goblins, Sackmaster and carried sacks use the existing airship and goblin renderers. Ship flight is interpolated locally from phase timestamps; only phase/cargo changes are streamed in the additional nearby raid message.

Ordinary workers shelter without changing saved jobs or shifts. Household work clocks pause during the alarm and resume afterwards. Existing equipped, paid, rested, on-duty guards pursue raiders and exchange damage. Closed intact shield networks block raider navigation; goblins cannot bypass them by spawning inside. These early scavengers cannot break shield pillars.

At most four encounters (16 reusable combat actors) are active in a world process. Unobserved kingdoms are skipped before profile parsing. Durable transitions use the existing kingdom transaction lock and profile persistence. Raid commits preserve concurrently earned timber and combat loot. When everyone leaves, outstanding carried cargo is returned and the raid is cancelled with a shorter cooldown. Each raid ID includes its kingdom identity.

The authoritative tests cover approach/landing/looting/escape, cargo accounting and repeat recovery, safe reserves, normal sword damage to the ship, ship defeat, no respawn, shelter and shift preservation, shield blocking, failed-save retries, concurrent loot preservation and actual guard pursuit/damage. These are automated server tests, not a claim of a rendered live raid playtest.


## Live server observation

On 25 December 2026, the dedicated Release Check Haven account joined the production kingdom world without resource grants, forced jobs or a clock override. The server sent the approach warning at 01:00:47 UTC, the landing/shelter phase at 01:01:32, and the active raiding phase at 01:01:45. The shared room contained the three goblins at indices 41–43 and the 180-HP ship target at index 44. The observer then disconnected; the normal empty-island cancellation protects outstanding supplies. Cargo, combat, guard response and departure outcomes are covered by automated authoritative tests. A full rendered live raid playtest has not been completed.

The final build also keeps passenger ground proxies inactive until disembarkation and keeps the ship ground target inactive during its approach. This prevents area attacks from farming invisible passengers. The release identifier is compiled from the ecosystem configuration, since PM2 can retain a previous runtime environment value during rolling deployments.


## Compact raid report

New raids persist a bounded report: landing time, residents with an inside-home shelter plan, successful guard strikes, exact timber/stone taken and returned, and the all-clear time. The HUD uses these recorded values and retains the result for two minutes with a Close report button. No guard contact is explicitly shown. Old saved raids remain readable and show unrecorded details instead of invented successes. Normal routines restored means the shelter override has ended; it does not claim every resident is at a workplace, since sleep and meal breaks still apply.

The landing timestamp remains stable during raiding and retreat, preventing the shelter journey from restarting at phase changes. Cargo recovery is counted once for defeated carriers and only for outstanding ship cargo. Authoritative regression checks cover report persistence, old saves, exact accounting, duplicate recovery, guard strikes and shelter plans.

A one-time backed-up Test replay adds/completes a Guard Post, equips two existing residents on opposite shifts and ensures a small surplus. It preserves an active raid and otherwise clears only the previous cooldown, then waits for normal player presence. This is scoped to Test's exact public identity and adds no general-purpose raid command.


## Completed live Test replay

The confirmed `goblin-raid-report` release ran a full raid on Test on 25 December 2026. Approach began at 01:56:18 UTC, landing at 01:57:03, active raiding at 01:57:16, and the encounter finished at 01:58:48. The live persisted report recorded 11 sheltered residents and 14 guard hits. Raiders took 8 timber / 3 stone; defeated carriers returned 6 timber / 2 stone. One survivor escaped with 2 timber / 1 stone. Bram took real return damage and fell back with 36 health. No manual job assignments or player attacks were made during this encounter.

The Laptop-mode game visibly showed the red airship over its landing marker, the shelter count, recovered-cargo updates, Bram falling back and the completed report with its Close report button. The all-clear restores normal schedules; this is not a claim that off-shift residents immediately began working. The previous attempt recorded zero guard hits and exposed a production-only bug: spreading a Colyseus Schema enemy dropped accessor-backed coordinates and health. Explicit field reads fix the threat list. A production-shaped regression reproduces zero threats before the fix and three after it. All 85 raid and streets release checks pass.


## Automatic recovery

The enabled Steward starts recovery from the final net loss, not every item temporarily carried by a raider. Existing guards keep their jobs and recover at the Guard Post. One available kingdom potion per injured guard per episode restores up to 40 health; otherwise normal recovery continues. No medicines, money or materials are granted.

Paid timber and quarry jobs receive a temporary recovery priority below food emergencies. Job locks, essential staffing, breaks, shifts and protected payroll still apply. Only actual named-resident or household extraction credits replacement progress, even if builders immediately consume the output. Construction resumption requires successful work at the watched blueprint; assignment alone does not count. Cancellation clears the watched site without announcing construction success. The Steward gives short updates and explains undiscovered stone deposits or waiting builders through the existing dialogue.


The live Test check on 25 December 2026 recorded the remaining net loss replaced in full (2 timber, 1 stone) by resident extraction. Its recovery episode watched `town:willow`. A legacy one-off owner-watching preview initially prevented finishing work; funded post-raid recovery now allows that already-approved upgrade to resume automatically. The final live ledger recorded `resumedAt` and `completedAt`, with the Steward line “Raid recovery complete. Builders are back at work.” No resources or job assignments were supplied by the observer. Guards had already naturally recovered before this deployment; potion treatment and injured-guard recovery were verified in simulation, not claimed as part of this live run. Seven focused recovery regressions pass, including the full automatic resident loop with a watched Townhouse; 35 related release checks passed before the additional watched-loop test was added.
