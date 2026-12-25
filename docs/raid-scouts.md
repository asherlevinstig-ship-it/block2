# Scouts and supply raids

New encounters send one 32-health Goblin Scout. Its airship approaches for 45 seconds and lands for 12 seconds. Only the scout disembarks. It walks to the selected stockpile, observes it for six uninterrupted seconds, then physically returns to the ship. It cannot steal supplies. Ordinary citizens keep their routines during reconnaissance; paid, rested guards use their normal patrol range to spot and intercept it.

If the scout reports, its ship departs for 30 seconds and returns on a second 45-second approach with two Scavengers and a Sackmaster (48/48/90 health). Shelter begins at the assault landing, using the existing worker, household and recovery systems. The ship retains damage taken during reconnaissance. There are still only four reusable combat actors per encounter and four encounters per process.

A defeated scout, destroyed scouting ship or failed report delays the next attempt for two hours. A scout that cannot inspect supplies within 90 seconds withdraws. Returning scouts have a further 90-second limit, so blocked paths cannot leave a permanent encounter. Empty or demolished stores provide no intelligence or cargo. Leaving the island cancels an encounter through the existing safe cancellation flow.

Targets are reachable Town Hall, Lumberyard, Stone Workshop and Warehouse entrances. Selection scores actual surplus timber and stone, weighting stone more highly and reducing the attractiveness of a store inside a staffed patrol area. Starting reserves of 30 timber and 12 stone remain protected. Lumberyards yield timber; Stone Workshops yield stone; Hall and Warehouse stores can yield both. Food, gold, equipment and shop stock are outside this first version. Existing cargo limits and exactly-once recovery remain unchanged.

Scout outcome, injury, detection, return intent and event checkpoints persist. Old raids without scouting metadata continue their existing assault. Invalid scouting data is rejected rather than interpreted as a legacy assault. State changes use the existing save lock; failed transitions restore the committed encounter, retaining the bounded actor pool. Unreachable new encounters retry planning no more than once per 30 seconds.

The warning card names the target and switches its action to **Target scout · F to strike** during reconnaissance. The scout has a smaller silhouette, a distinct name and a correct 32-health bar. The existing Defence view shows stores outside the Post's patrol area.

Validation: authoritative simulations cover the complete scout-to-assault journey, guard interception before shelter, failed reconnaissance, saved-state recovery, failed-save retry, target selection, secured supplies, source-specific cargo, legacy raids and existing recovery behaviour. These simulations do not substitute for observing a rendered live encounter.
