# Island-sized arrival guidance

Human kingdom visitors get a small Island guide and cosmetic direction signs. The usable heartland is 110 by 86 metres; currently claimed parcels determine expansion width and depth (up to 162 by 140). Hall tier and population do not increase sign density.

A compact island has one welcome sign near its public mooring, when a clear position is available. An occupied, claimed district over 45 metres from the mooring can get one additional sign. Empty expansions do not add signs. The total is capped at three. Positions avoid water, buildings, trees, pillars and public decor. Signs have no collision or lights.

The guide shows up to three destinations on compact islands and five on expanded islands, with the remaining places accessible on the selected kingdom map. Only current public listings, stocked shops, completed Inns/Guilds and a valid advertised dungeon are listed. It displays the kingdom name and two selected values. Store directions identify the building, with its product and price in the tooltip.

On-foot proximity opens a brief guide once per visit; it collapses after twelve seconds or when walking away. Hysteresis prevents boundary flicker. Manual closing is respected. Mounted, airborne, defeated and ferry passengers receive no guide. Modal windows hide it. Choosing a destination marks one entrance through existing shopping or local-site guidance; it does not board, buy or assign NPC work.

Only the current foreign human island is evaluated, at most once per 1.5 seconds. UI distances refresh at most eight times per second with immediate safety changes. Up to three small canvas textures are reused and explicitly disposed; no extra network messages are sent.

Validation: 45 arrival, directory, market and shopping-trip rules tests passed. A Chromium WebGL check renders the physical sign, selects the exact Tailor destination, checks boarding/mount suppression, desktop/laptop/phone bounds and cleanup without page errors. The production client build passed. This is automated local evidence, not an observed live multiplayer arrival.
