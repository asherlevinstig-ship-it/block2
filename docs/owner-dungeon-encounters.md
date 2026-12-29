# Owner-designed dungeon encounters

In your closed dungeon workshop, open Dungeon Build Mode and choose Encounters.

1. Place monsters using Mobs. Place an optional side gate using Devices.
2. Mark an entry circle in Sentinel Hall or the Crypt. Choose its size.
3. Select one to four placed monsters in the same room.
4. Optionally link a side gate. Gate-opening encounters must start in Sentinel Hall so their trigger is reachable before that gate opens.
5. Save the encounter. Blue lines show the selected links. Edit or remove it from Your encounters.

The owner can create up to six encounters. Wiring costs no resources. Main bosses cannot be linked. A monster or gate can belong to only one encounter. Unlink pieces before moving or storing them.

During a human expedition, linked monsters remain dormant until a living, grounded player enters the circle. A visible 1.2-second warning precedes activation. Defeating all linked monsters opens the linked gate. Its lever cannot bypass the encounter. Each encounter runs once per expedition; completed linked monsters do not respawn after retreat. New expeditions reset encounters.

The server validates ownership, workshop state, revision, floor geometry, room membership and links. Each expedition freezes a copy of the owner design. Invalid legacy rules are ignored and leave ordinary lever behaviour available. Guild simulation does not simulate these spatial triggers. Existing rewards, optional chambers and the Guardian core escape remain unchanged.

Validation: 207 focused regression tests passed; an actual local Colyseus room protocol check verified authenticated authoring, stale revisions, persistent owner design, immutable visitor runs, grounded triggering, dormant monsters, lever protection and physical gate opening. A browser harness exercised actual builder controls, floor picking, saving, editing, a 390px layout and runtime feedback without script errors. These isolated checks did not alter live kingdoms and are not a full live visual dungeon playthrough.

A subsequent live playtest completed the full owner editor -> entry circle -> two sword defeats -> opened gate -> physical crossing loop on a separate Hall Growth Trial character. See [live playtest](live-owner-ambush-playtest.md) for evidence and limits.
