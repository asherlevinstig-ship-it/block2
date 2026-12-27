# Visible allied defence journeys

## Player-facing changes

- The guard walks from the Guard Post to the Airship Dock. Boarding time now accounts for the actual path length with time to board. A transport is visible while boarding, with the same resident appearance aboard when boarding completes and throughout flight.
- Contract guards display a shield and the protected kingdom name. The transport label identifies its destination.
- Return transports are visible while boarding. Returning guards stay deployed until the paired return save succeeds, then appear at the home dock and walk back to their duties. Stale foreign-mission tags are cleared.
- The Inn board and Steward conversation show the same compact journey card: current phase, guard names, actual funded reward, supplies lost/recovered and recorded guard health after duty. Raid results survive later raids.
- One short notification is shown after a committed home arrival. A per-kingdom saved acknowledgement prevents repeats after reopening. Storage failures are tolerated; old arrivals remain quiet.

## Verification

177 tests passed across defence contracts, reinforcements, guards, raids, raid recovery, Inn visitors, finance, mutual support, alliances, night staffing, food recovery and Steward dialogue.

Two-kingdom simulation checks cover: a guard moving from its existing Post position to the Dock, reaching the Dock before boarding, the boarding transport and passenger appearance, no shore duplicate after boarding, flight, real raid-manager hit and donor injury saving, reward settlement, return flight, failed return-save rollback, saved home arrival at the Dock, walking home, persisted outcome snapshots and return-notification deduplication after profile reload.

The TypeScript check, production client build and server bundle passed. Tests are server simulations and integration checks, not a rendered live visual playtest. No raids or new alliances were forced on Test for this release.
