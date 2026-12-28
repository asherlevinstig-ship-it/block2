# Guard Post coverage and live Mara retest

Kingdom build mode shows the existing terrain-following patrol boundary by default. Covered stores have cyan icons; uncovered stores have amber name labels. The Defence toggle can hide the overlay. Player mode and interiors hide it. Moving a Guard Post previews the new boundary, store markers and covered/exposed totals before confirmation; normal geometry, collision, ownership and stale-layout validation remain enforced.

The Steward shows a short uncovered-store warning on the home and Guard watch pages. Show location marks that store and switches to Kingdom mode. Move Guard Post starts the normal relocation preview, preserving resources, upgrades and residents.

## Live server evidence (not a visual browser pass)

On 28 December 2026 the Hall Growth Trial test post was legally relocated to (24,687), rotation 1, covering the Town Hall, Lumberyard and Stone Workshop. No jobs, combat damage or rewards were forced. Test accepted contract d6 and automatically sent Mara on mission r4.

- 03:00:30 UTC: Mara dispatched automatically, boarding before airship travel.
- The host local guard landed three real hits and defeated the scout before Mara arrived. The scout never called the full invasion.
- Supplies: 0 timber and 0 stone stolen or lost.
- Reward: 0 to Mara because she made 0 qualifying allied combat hits. The host's actual 24-gold escrow was refunded; no reward was minted.
- 03:03:57 UTC: scheduled return arrival. Saved returned state and Mara home notification observed by 03:04:04 UTC.

This validates the coverage correction, automatic departure, no-loss scout defence, refund and saved return. It does not validate a paid full-assault victory in this live run. Existing automated defence tests separately exercise qualifying hits, payment once, failed saves and return.

The run exposed stale stored health in the injury summary: a passively recovered guard could be labelled with an old injury. Result capture now uses the same recovery calculation as the guard actor. Fresh injuries remain unchanged; historical settled reports are not rewritten.

Temporary rehearsal and observation hooks were removed after the return. The relocated post remains in the test kingdom.
