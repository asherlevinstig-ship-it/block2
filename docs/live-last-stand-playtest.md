# Live Last Stand playtest

Character: Hall Growth Trial, a separate live test kingdom. Test was not modified.

The first live Guardian clear exposed a synchronization defect: Last Stand added its pooled monsters to CrownwoodCombat but not Valley.goblins. The wave status became active, but clients had no corresponding enemy to display or target. The server now registers the same Goblin schema instance in both lists. No client release is needed.

Regression: the real local room smoke test now waits for a living wave monster on its connected Colyseus client and checks that the client enemy count matches the combat list. Solo success/failure and both shared survival cases pass, as do 10 focused Last Stand tests, TypeScript and the server build. Local room fixtures are not live playthrough evidence.

Live server fix: dungeon-last-stand-sync, release commit 0ad54be2.

The live retry uses normal authenticated movement, sword and dodge messages. It does not set enemy health, completion flags, rewards or player health. The helper synchronizes its clock through world-clock; the measured server clock offset was about 1.28 seconds. Earlier test controls overshot the wardstone and hit the chest collision area; those helper problems are distinct from the synchronization defect.

Post-fix live result: PASS on 29 December 2026 at 21:19 UTC. Run 63ead8d2-4ed2-4e87-a339-d2505bff7027 completed all three waves: Sentinel, Channeler, Sentinel. The same synchronized pool slot was reused and its kind changed correctly. The character finished at 27 health. Each wave's early chest request was rejected; the chest phase began only after wave 3 reached zero remaining monsters.

Three consecutive chest requests produced one payout: personal gold 120 -> 188 and scrap 0 -> 6. This is 28 gold / 2 scrap normal clear plus the fixed 40 gold / 4 scrap Last Stand bonus. Balances remained unchanged after four more seconds. A separate reconnect confirmed the same balances, exactly one cleared Last Stand receipt, and the test gate closed. No reward or health was forced.

Evidence: .asset-cache/stand-live-result.json, .asset-cache/stand-live-reconnect.json and .asset-cache/stand-live-sdk.log in the main workspace. The successful pass used a live Colyseus protocol client with normal player messages. It confirms live server behavior and synchronized enemy state. It does not constitute a completed visual browser check of the chest, animations or effects.
