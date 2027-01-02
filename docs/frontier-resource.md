# Brightstone shared resource frontier

Brightstone on Elderwild is the first contested resource site. It reuses actual mining camps, workers, airship routes, roaming monster attacks, kingdom alliances, shielded frontier sieges and flag occupation. It does not create a separate mining inventory or imaginary deliveries.

## Player loop

Finish the first Brightstone expedition as before. Establish a Tier 2 kingdom, complete a mining camp and Airship Dock, and protect a claimed home frontier district with an intact shield hull pillar. Walk to the quarry marker and press E, or open the frontier chart and choose **Brightstone · Shared deposit**. Securing the unclaimed site costs 50 kingdom gold above protected wages and reserves.

The controller may offer new access at 0, 3 or 6 gold per newly funded mining shift, or pause new offers. Another ruler explicitly accepts the displayed owner, claim epoch and price at the quarry or their own Town Hall. Access lasts 30 minutes. No fee is taken until the existing Steward actually books a crew or supply flight. Both kingdoms save together. The fee is added to the normal travel, meals and wage cost, not taken from personal savings. An accepted rate is honoured through later price changes or closed offers.

Mining still needs real available adult workers, timber, protected home meals, funds and routes. Stone arrives through the ordinary cargo flight and stock system. The panel shows delivered stone, tracked stone installed in ordinary buildings, repeat cottages or Town Hall upgrades, and actual access income. Provenance is an accounting credit only; it never awards stock or instant construction. Other stone expenses are not individually attributed. Dragon-collected cargo is not newly labelled as an airship delivery.

**Trade & protect together** opens the existing targeted alliance screen; invitations and mutual support follow its existing acceptance and dispatch rules. It does not silently create an alliance or grant defenders.

## Challenges and continuity

A challenger needs a Tier 2 kingdom, completed mining camp and its own shielded frontier. From their Town Hall they confirm a challenge against the displayed controller and epoch. This uses the existing five-minute siege warning, combat window, shield breach and actual flag occupation at the controller's home frontier district. The quarry itself is not a new PvP capture arena. Declaration or shield damage alone never transfers control. A successful flag occupation transfers the deposit and opens new offers at 3 gold per shift.

Camps, residents, existing stock and cargo remain with their original kingdom. Paid shifts and in-flight deliveries may finish after access expires or control changes. New shifts need a new controller agreement. Crew recall remains available. Removing the backing defence when no challenge is active releases the claim, preventing an unassailable monopoly. Shared locks protect claims, terms, royalty booking and control changes; failed paired saves do not commit either side.

## Verification

- Focused resource, mining, construction, workforce, town upgrade and siting checks: 56 passed.
- Isolated two prepared kingdom simulation: buyer crew Asha and Bryn travelled, built their camp, mined and delivered 24 stone; 3 gold royalty transferred. Ordinary resident scheduling completed the chosen Stone Workshop with 10 delivered Brightstone installed. Zero manual job assignments or resource grants during the run; personal gold stayed at 77. Final-clock replay was inert.
- Resource tests cover actual invasion and flag occupation before ownership transfer, failed save rollback, claims restored from profiles, stale terms, protected prices, paid cargo after expiry and backing-defence release.
- Isolated Colyseus server: real claim/access/terms messages, rejected stale prices and foreign terms, preserved buyer rate after owner repricing, and reconnect persistence passed. No production profiles changed.
- Isolated functional browser: chart entry, claim, price selection, accepted agreement, results rendering, challenge confirmation and targeted alliance navigation. Fixture state and basic flag geometry; no student-laptop performance claim or live human kingdom battle.
- Full regression: 3949 passed, zero failures, cancellations or skips (366.167 seconds). Production TypeScript/Vite and server builds passed. Compiled-server fresh join/reconnect preserved the seeded island. Publication verified: source commit `d9fb8a9c`; healthy Colyseus build `frontier-resource`. Public client `/assets/index-D1pfB745.js` (6,249,326 bytes) matches the tested bundle byte-for-byte. Cloudflare version `781e689f-47c2-49c9-ac4a-3903c7a535ca`. No production profile was changed for verification.

Evidence is stored locally under `.asset-cache/frontier-resource-*`. Reproducible fixture and simulation scripts are `scripts/frontier-resource-fixture.ts`, `scripts/check-frontier-resource.ts` and `scripts/check-frontier-resource-protocol.ts`.
