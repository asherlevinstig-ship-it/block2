# Wild dragon eggs to first flight

Wild nests replace the fixed Old Watch pickup for new dragon owners. No Rook conversation or quest acceptance is needed to discover or collect an egg. Existing dragons remain rideable and already dispatched legacy Guild rescues may finish.

- Six shared nests are generated from a saved world seed across Cloudrest, Elderwild and Ironreach. Positions are chosen on walkable ground with a clear, gently sloping nest footprint. Nests do not appear on the map before discovery.
- Nearby players receive only nearby nests. Within 18 metres, the nest is discovered and remembered. Land and approach within 3.5 metres; press E or click Fetch dragon egg.
- Collection saves the player's egg and the world's claim together. The egg disappears for everyone. After 45 minutes that nest slot gets a new egg identity and a newly seeded position. Repeated or simultaneous claims cannot give the same egg twice.
- The egg stays in your pack through travel and reconnects. Build a Dragon Roost (Town Hall tier 2; 32 timber, 16 stone). A small carried egg and the Steward card show that it still needs handover.
- The Steward assigns a paid Dragon Keeper when essential meals and wages are covered. Bring the egg to the roost entrance and press E to give it to an available Keeper. Giving it remotely, twice, to an unfinished roost or while no paid Keeper is on duty is rejected. New wild eggs cannot bypass the Keeper using the old Steward unload button.
- Four paid care visits use one spare timber each to hatch the egg. Eight later visits use one surplus meal each to unlock riding. Visits use resident work, rest and payroll and are limited to one per 30 seconds. Nothing incubates before handover.
- Name the hatchling in its orb and optionally let it follow. Airships remain available while it grows. Mature dragons reuse the existing orb, first-flight lesson, bond and evolution systems. This is still the first-dragon loop, with one active egg/dragon per character.

## Validation

139 focused checks include deterministic terrain-safe placement over 100 seeds, discovery and collection rules, shared cooldowns, automatic Keeper assignment, handover, hatching, legacy flight and progression.

Chrome fixtures exercise nearby discovery, fetch, nest removal, visible carried cargo, roost handover prompts, stage cards, actual licensed baby/roost models and narrow-screen layout with no page errors.

scripts/check-wild-dragon-eggs.ts uses two disposable characters in an isolated real Colyseus shared world to check simultaneous pickup, disappearance for both players, durable discovery and one-time Keeper handover. It also forces a save failure and verifies the player and nest stay unchanged, then reloads the seed/claim registry in a fresh process. No production player setup is changed.
