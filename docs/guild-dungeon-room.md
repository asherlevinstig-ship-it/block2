# First real Guild dungeon room

At the owner's completed Dungeon Gate, select a free Novice (20 XP) Guild adventurer and choose **Enter room**. The owner needs a completed Adventurers Guild, 5 kingdom gold above wages/reserve, 2 expedition meals and 2 meals left at home. Ordinary advertised dungeon expeditions remain unchanged.

## Actual fight
The player changes into a private Colyseus dungeon room with one adventurer and two Rift Hounds. **Start fight** wakes both enemies; waiting enemies are protected. The player can watch, walk, draw their sword and help using the normal combat controls. Both sides hit the same shared enemy bodies. NPC learned abilities and frozen owned rare-weapon powers reuse the actual patrol combat step. Body, weapon, HP and effects render from server state with interpolation and no client reward logic.

This first version is the Entrance Hall only, with a 10-minute deadline and one human plus one adventurer. It is an owner Guild expedition, not an advertised full dungeon clear. Full-dungeon goals and shard rewards do not apply.

## One payout
- Admission consumes 5 spare kingdom gold and 2 meals once.
- Victory settles 18 gold once through the existing 25% adventurer / 75% kingdom split, 1 Guild scrap, 10 XP and one deterministic Delver equipment roll for the adventurer.
- Duplicate rare equipment uses existing salvage. The chosen next weapon follows personality and role.
- Enemy-level drops are suppressed for this encounter. Helping does not create an extra personal loot payout.
- Leaving, disconnecting, timing out or losing the adventurer ends the attempt without clear loot and causes recovery.
- Actual HP, power counters and rewards are draft-saved before applying NPC damage. Failed saves retry; repeat Start/return calls cannot pay again. A completed room does not count as a full dungeon clear or earn a shard/bounty.
- One bounded persisted Guild assignment prevents simultaneous dispatches. After a process restart, an unexpired saved attempt can be resumed from the owner's gate. Expired attempts are closed without loot when revisited.

## Checks
125 focused tests passed, including shared real combat, all three rare powers, assisted sword hits, protected waiting enemies, failed saves, timeout/forged victory and repeat settlement. The isolated real-Colyseus protocol playtest joined the room, watched a victory with Wind Arc, verified one payout after repeated Start and saved the return to the gate. The browser playtest used the real Colyseus room and licensed Synty porter, resident animation bank, dungeon floor/wall and wolf models, confirming Start, fighting, weapon power, result and narrow-screen fit. Production player profiles were not modified for these checks.
