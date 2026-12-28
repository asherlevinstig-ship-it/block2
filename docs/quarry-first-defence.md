# First developed-quarry defence

A completed quarry outpost can receive one first monster attack. It is scheduled on the existing encounter service only while a player is nearby, at least ten minutes after construction, and after any current local Guild field assignment or island airship raid ends. Undeveloped starter quarries are unaffected. A full encounter pool delays scheduling rather than promising enemies it cannot spawn.

## Play sequence

1. A 60-second warning appears in the existing kingdom notification card. The quarry marker and Steward/Guild card keep the countdown visible after the short banner expires.
2. Two actual shared wolves gather on a dry reachable approach. They prowl for the first forty seconds, then follow the saved navigation path toward the quarry. Players can intercept them with ordinary combat.
3. Quarry miners shelter. Stone extraction and new depot listings pause; already-owned materials, prior sales and the outpost are retained. Other essential kingdom work continues.
4. Existing paid and equipped guards see these same wolves through the guard patrol system. A Guarded Outpost keeps its local guard close; other purposes rely on normal coverage. Guards walk to melee range, lose real kit health, obey duty/recovery/pay rules and retreat if badly hurt.
5. Guild standing orders can send qualified E-Rank recruits to the same enemy pair, including when exploration is the normal priority. Budget, home food reserve, readiness and rank remain required. Paused orders stay paused; the owner can send a manual patrol from the Guild.
6. Clearing actual enemy health reopens the quarry. A household miner with an interrupted task walks back and completes a new real work cycle. The saved result says work has resumed only after an actual stone delivery.
7. If wolves survive ninety seconds beyond arrival, the quarry is occupied. The surviving pack and its remaining health persist until players or defenders clear it. No elapsed-time victory, destroyed outpost, stolen inventory, spawned replacement guards or automatic reward is invented. This first attack is not repeated.

## Authority and limits

The existing four-encounter/eight-wolf pool is reused. Wolves are ordinary shared combat actors, not a parallel cosmetic fight. Guard strikes, cooldowns and injuries are committed in the profile draft before runtime hit effects apply. Failed saves leave both guard and wolf damage unchanged. Unattended camps unload the pooled actors while retaining their health; returning players restore that same pack. No new repeating timer is added. Unengaged approach positions persist at most every five seconds; combat health persists immediately.

Initial quarry clearance, its totals, outpost purpose, constructed materials and result history are preserved separately from the defence episode. Older saves with no defence remain valid. Defence data, guard cooldowns and paused mining tasks survive serialization.

## Validation

Twelve new tests cover warning eligibility and save round trips; brief notifications; occupied and recovered states; household task pause/restart; visible named-miner shelter; blocked depot exports; physical approach; automatic Guild defence and subsequent delivery; real guard navigation, victory and injury; save-failure rollback; unloaded damaged pack restoration; actual player sword damage; and new-defence cooldown/rank/budget checks.

122 focused regression tests pass across these scenarios, quarry development, initial threats, Guild field combat, guards, kingdom market/contracts, NPC building and onboarding notices/meals. Production client and release server builds and public deployment markers are checked separately. This evidence does not claim a live visual playtest.
