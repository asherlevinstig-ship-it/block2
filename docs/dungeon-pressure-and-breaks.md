# Dungeon pressure and breaks

The existing instability score now drives one named threat meter: Safe (below 40), Restless (40–74), Breaking (75–100, failed containment, or a warned/active break). A completed gate displays its nearby meter, pressure colour and warning countdown. The dungeon overview and Steward conversation show the same state. A direct Repair gate button avoids searching through settings.

Successful clears remove their locked entry pressure plus six existing pressure. Failed/expired attempts and open-gate upkeep still add pressure; high-risk operation and unpaid upkeep build it faster. Changing risk does not erase the score. Closing a gate below the limit stops its open-gate pressure, but a gate already at 100 or with zero containment requires repair.

## Steward invitations

An enabled Steward advertises an open Restless dungeon if its rank fits the kingdom licence. At most once per 30 minutes it can fund a 20-gold visiting clear contract using actual kingdom treasury, preserving the configured reserve and owed wages. An existing open/reserved offer is reused. Insufficient funds leave only the ordinary advert; the Steward explains why no bounty was funded. Risk, fees, owner closure and valid in-progress contracts are preserved. Paused automation does not spend or advertise.

## Break encounter

A nearby player at an unsafe gate starts a persisted two-minute warning. Repairs that move pressure below 75 and restore positive containment prevent the break. On return after an absent warning, a fresh two minutes are granted; no offline monster combat is simulated.

An unchecked warning releases two 40-health Rift Goblins and a 60-health Rift Brute at the gate. These are ordinary server combat enemies using existing monster assets and attacks, with a bounded gate leash. Nearby players receive state-change notifications. Residents shelter, work/construction pauses under the existing raid pause paths, and equipped local guards receive the threats through their normal navigation and duty rules. Repairs cannot despawn an active encounter.

Defeating all three records Repelled and lowers pressure to 30. If everyone leaves or five minutes elapse, surviving monsters withdraw and pressure becomes 60. Containment is left at least 25 and the gate stays closed for the owner to reopen. No supplies are silently stolen and no invented clear bounty is awarded for a break. Ordinary monster combat rewards retain existing rules.

Four reusable encounters/twelve enemies bound server work. Only nearby gates and active encounters enter the loop. State changes are committed under the kingdom profile lock; guard damage and retaliation are applied only after a successful save. Persisted monster health supports restart recovery; ordinary combat damage since the most recent save is captured on the next encounter tick.

## Validation

Authoritative tests cover stage thresholds, locked-risk clear reduction, neglect, protected funding, countdowns, prevention, active repairs, offline safety, save failure/retry, bounded reuse, worker shelter and real combat. A real guard navigation simulation repels all three without new job assignments. Wider regressions include dungeon contract payouts, shared/Guild missions, raids, resident routines and Market Day. A headless browser checks the countdown, projected gate meter, Steward gate button, actual repair actions and a 390-pixel viewport. This is local authoritative/browser evidence, not a visual live-game raid claim.
