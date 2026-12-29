# Shared E-rank expeditions

An advertised E-rank kingdom dungeon now offers two choices: two human rulers fight together, or a visiting ruler sends their existing Guild recruit/team. Open **Shared E-rank expedition** from the dungeon advert or its gate window.

## Human party

The host and one visiting kingdom meet safely at the same gate and join a free, two-minute waiting group. Current terms, safe positions, separate identities, funds and existing expeditions are checked again before both entry fees save together. Disconnected waiting players cannot trigger admission. The party receives one shared combat room with two places; unrelated characters cannot join it.

The dungeon charges two personal entry fees and incurs one operating cost. A successful clear produces one locked loot pool after the host's configured cut. Gold and scrap have fixed equal shares, with remainder units assigned in party order. A player must contribute to authoritative enemy combat and remain in the run to receive their share. AFK or departed shares are withheld, rather than reassigned or duplicated. The rare reward is rolled once. Leaving does not end the remaining ally's attempt. The 15-minute run has a bounded one-minute settlement grace period for an already-earned clear.

Admission and settlement use isolated profile drafts, transaction locks and a paired save before applying changes to live characters. Accessor-backed server characters are explicitly snapshotted so equipment, identity and personal progress survive these transactions. A failed save does not partially charge or reward a party. The host's personal loot and kingdom dungeon income are merged without overwriting either.

## Guild alternative

At their own Adventurers Guild, visitors can send an available trained recruit or saved team through the existing ferry expedition system. Existing risk, licence, rank, budget, staffing, supplies and standing-order rules still apply. These are simulated Guild expeditions, not NPC companions inside the human combat room. Actual returned member XP, level/rank, personal earnings, kingdom gold and scrap are copied into the host's shared receipt only when the adventurers return. A successful shared clear adds bilateral kingdom trust under the existing help rate limit; it does not create an alliance automatically.

## Results and scope

The shared window shows waiting participants, per-player terms, the visitor's own available Guild roster, and the latest completed shared receipt. Gate activity history also records the participants and financial split. Viewing the window polls only while open and does not broadcast a new world snapshot.

The first implementation is deliberately limited to a host plus one visiting human kingdom, or one visiting Guild expedition to an E-rank advert. It adds no matchmaking queue, mixed human/NPC party, automatic alliance, dungeon editor changes or new loot tier. Active human party handles follow the existing process-local dungeon architecture; they are not restart-resumable.

## Verification

- Rules tests cover admission, money conservation, replay prevention, stale terms, unsafe entry, AFK/forfeit shares, inventory capacity, failed saves, expiry retries, live epoch receipt restoration, real sword contributors and accessor-backed profile preservation.
- Guild regression test follows real ferry arrival, resolution and return, comparing the receipt against actual member XP and the conserved personal/kingdom reward split.
- Browser harness checks the actual shared modal, current-revision actions, waiting names, own roster dispatch, result text, gate guidance, close behaviour and a 390px viewport.
- Isolated two-client server test confirms both rulers join the same room, outsiders are rejected, an ally can remain after one departure and the final departure settles the failed attempt. This is local server evidence, not a live visual combat playtest.
