# Dungeon design indicators

The owner workshop shows three compact indicators: Danger, Clear loot and Run cost. Danger uses the same dungeonPreview guide as the public entry card: risk, level, actual spawned defenders, traps and finale waves. Clear loot and running cost use the existing authoritative snapshot and payout rules. This pass does not change combat balance, admission restrictions, operating costs or locked expedition terms.

Rooms and finale drafts update the summary before saving and show Draft / Save to apply. Saved changes restore Saved design. Optional finale bonuses, reachable side-room treasure, owner share, entry income minus operating cost and five-minute upkeep are shown separately in an expandable breakdown. Extra enemies do not silently mint extra clear rewards: risk/level set base loot and cost, while successful optional challenges and finales earn their existing bonuses.

Advice detects disconnected routes, traps near arrival, four clustered defenders, full four-monster ambushes or finale waves, and a 45-second core escape combined with traps. Only two tips show initially; additional advice appears in the breakdown. Each tip opens the corresponding room, monster, device, encounter or finale tools. Advice does not replace server placement or opening validation.

Validation: 12 focused tests passed covering payout parity, immutable snapshots, optional-room reachability, stored items, valid clustered placements, risk/cost growth and fixed finale rewards. Browser checks using real editor modules and the Synty room fixture passed draft/save transitions, warning actions, room connections, walkthrough controls and a 390px viewport. Production TypeScript/Vite build passed. No live test character was modified in this pass.
