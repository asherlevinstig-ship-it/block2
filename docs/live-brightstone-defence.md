# Live Brightstone defence

New mining-raid Guild missions store a bounded live battle alongside their booked outward and return airships. Adventurers disembark at Elderwild Landing and follow the meadow trail to their actual camp. On arrival, the existing local-combat engine handles movement, sword attacks, earned Fieldcraft/magic and rare-weapon powers against the camp’s existing two shared wolves. No second monster encounter is spawned.

The existing one-second world encounter clock steps at most eight outpost fights. The wolf controller chooses a nearby living defender unless an eligible grounded player is closer; players continue using ordinary attacks, movement and damage. NPC attacks are saved before shared damage. Persisted enemy health and power cooldowns survive restart. No offline catch-up strikes occur.

Victory requires the shared wolves to be defeated. It restores only that pack’s actual stolen stone, resumes existing paid mining and retains the existing one-time camp salvage. Personal defence pay remains funded escrow settled at homecoming. A knockout causes recovery; a missed encounter refunds held pay without inventing injuries. Legacy missions without a recorded live fight return without a probability-based victory. Existing unrelated frontier hunts keep their current rules.

The Steward chooses ready individuals or teams using a bounded, read-only practice estimate with the same attacks and full-health pack. Personality caution affects the required safety margin. This estimate does not decide the actual fight. Manual dispatch remains available when the player intends to assist a weaker adventurer.

Nearby visitors receive all defending party members (up to three) through the existing lightweight frontier projection. The client uses the same Synty walking/attack/casting animations, live health and weapon effects. Combat health labels include names; duplicate nearby nameplates are hidden during fighting. Shield effects are translucent. The alert offers Join battle and shows the live defender/wolf counts. Battle reports identify real weapon use rather than describing a simulated trip.

## Validation

107 focused checks cover live victory/defeat, player assistance, save-failure rollback, restart, power cooldowns, actual ferries/walking poses, remote party visibility, missed deadlines, protected supplies, one-time recovery/pay and existing local/dungeon combat regressions.

The isolated real Colyseus protocol test uses the production room and ordinary sword messages: two shared wolves, 25 NPC damage before player assistance, ten player swings, Stone Ward activation and eight damage blocked, six stolen stone recovered and one ten-gold personal payment. It uses a test-only clock offset to skip travel; combat runs on real timers. Production saves are untouched.

A browser component fixture loads the actual porter, resident-motions and wolf assets and verifies walking, combat motion, health labels, Join battle, 390px fit and no page errors. This is a scene fixture, not a claim of a manually watched full production voyage. Results/screenshots/build logs are stored under `.asset-cache/live-brightstone-*`.
