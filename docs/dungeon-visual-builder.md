# Visual dungeon builder

The owner workshop starts on Rooms. Battle, Treasure and Boss cards use lightweight original SVG room diagrams. Selecting a card highlights its compatible empty socket and doorway on the route diagram. Placing a room links it to existing neighbours automatically. Manual disconnection and legacy reset are available under Edit connections.

Room tiles show actual default/custom defender counts, the built-in Treasure challenge and disconnected status. Selecting a saved room offers a shortcut to monster, boss or finale tools. These indicators describe the existing fixed sockets and built-in encounters; this does not add free-positioned rooms or new loot rules.

Save route and Walk through remain visible while scrolling. Walk through is disabled for unsaved or disconnected routes. It uses the existing authenticated owner tour to return to Entrance and hides build tools. Back to building or Escape restores them. It is explicitly a safe preview with no combat or rewards; owners return to the gate to admit visitors. No public gate opens automatically.

Validation: production TypeScript/Vite build passed. An isolated browser scene using the actual builder, edit handler and licensed Synty floor/wall/pillar assets passed the checks in dungeon-visual-builder-evidence.json, including a 390-pixel viewport. This pass did not change any live kingdom layouts or claim a live combat playthrough.
