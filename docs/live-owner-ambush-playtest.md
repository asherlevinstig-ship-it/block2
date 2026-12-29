# Live owner ambush playtest

Completed on 29 December 2026 against the public Cloudflare client and Colyseus server, in Laptop graphics mode. The user requested a separate live test character; Hall Growth Trial was used. The Test kingdom was not changed.

## Preparation

Used existing kingdom supplies and withdrew 300 gold from the test kingdom treasury. Placed and completed a Dungeon Gate at local 40,700 through normal building and material-contribution messages. Bought an Iron Sword for 55 gold. Placed two Sentinels at 7,246 and -7,246, a lever at 8,224, and a side gate at 26,235. The ambush cost 70 gold for its pieces; encounter wiring was free. Saved the entry circle through the actual production owner editor at 0,244, radius 3, linking both Sentinels and gate #4. The design persisted across reconnects.

## Results

- Linked monsters remained dormant before entry. Cleared the Gatekeeper and ordinary hall defenders with normal sword attacks.
- Approached the circle from 0,250: encounter was waiting, two monsters remaining, gate closed.
- Walked into the circle. Server recorded waiting -> warning -> active, with 1,200 ms between warning and active observations.
- Defeated linked Sentinel #5 with sword swings: remaining count became one and the gate stayed closed.
- Defeated linked Sentinel #6: remaining count became zero, encounter cleared and gate #4 entered the opened list.
- Walked from 20,235 through the gate to 27.5,235, verifying server collision allowed passage.
- Character survived with 20 health. No browser page errors were recorded.
- Returned to the kingdom and closed the test dungeon gate. No health, enemy health or completion flags were forced.

The first attempt ended in defeat while screenshots were being captured. The successful retry ran combat continuously and captured the gate after combat. Automated browser gameplay sent normal input and sword messages to the live session; the client was inspected through its browser debugger. This was not a manual human keyboard playthrough. Dodge attempts in the final controller were not issued because it checked the generic windup phase instead of the vault's tell phase; the successful fight used sword attacks and movement.

## Fixes discovered and deployed

1. The island build hotbar covered the dungeon floor. Hide it during the dungeon workshop, with specificity sufficient for the blue HUD theme. Restore it outside the workshop. Increase the workshop panel height to use the freed space. Verified against compiled production CSS in a browser.
2. Synchronise saved workshop revision on initial room state and return the current revision after edit results. Publish saved encounter definitions with workshop edits. Added a real local-room regression using an existing design at revision 7, including stale rejection and successful save to revision 8.

Typecheck and production builds passed; 62 focused release tests and the local-room protocol check passed. Server release commit d7a005fa, build dungeon-workshop-fix. Verified public client /assets/index-DxFo8CHh.js and matching live CSS; asset returned HTTP 200. Cloudflare version 42d06f59-7cc4-4415-b430-7dd6d16c1b24.

Evidence: .asset-cache/dungeon-live-ambush-result.json, .asset-cache/dungeon-live-combat.log, .asset-cache/dungeon-live-circle-debug.png, .asset-cache/dungeon-live-open-gate.png and .asset-cache/dungeon-workshop-fix-live-verification.json.
