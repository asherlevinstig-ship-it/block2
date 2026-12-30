# Live room-builder test

Completed on 30 December 2026 using Hall Growth Trial, the separate live test character. Test and other player kingdoms were not changed.

The existing east-side Battle Crypt and all placed items were retained. A base route with Entrance, Battle Hall, Boss Chamber and Battle Crypt was saved. Before adding Treasure, continuous normal movement stopped at the actual west wall at approximately (-14.48, 232). After placing the west Treasure Archive and connecting hall-treasure, the character walked through (-22,235) to approximately (-31.74,235), then returned to the Battle Hall. The entrance and boss corridors were also walked both ways.

The Treasure corridor was then disconnected while the room remained placed. A normal live gate-opening request failed with “Connect Treasure Archive to the Entrance.” The gate stayed closed. After reconnecting the route, the same opening request succeeded. The gate was closed again immediately and the connected Treasure branch was left saved.

A fresh connection confirmed all five rooms/four links, the closed gate, unchanged placed-item data and unchanged personal gold (188).

The branch was initially saved through the actual live browser Rooms UI. The complete walk/open/reconnect pass used the live Colyseus client protocol after the browser lost its connection during a retry. All movement and edits were normal authenticated player messages; no positions, completion flags, enemy health or rewards were forced. Corridor walking was in the owner workshop with combat disabled, so this is not a full hostile dungeon-clear test. An initial straight-line automation route met an existing hall pillar; the final route used normal waypoints around it. No product code changes were needed.

Sanitized evidence is stored beside this note. The main workspace also retains the live browser screenshot at .asset-cache/room-builder-live-connected.png and full local test logs.
