# Owner-configured dungeon finales

Close the kingdom Dungeon Gate, enter owner Build Mode, and choose Finale.

- Boss victory: defeating the Guardian banks normal clear loot and returns the party. No core bonus or collapse is started.
- Core escape: after defeating the Guardian, players can leave safely or approach and take the core. Owners choose 45, 60 or 75 seconds. Existing shared expeditions still require both players to agree. Reaching the entrance portal before the deadline secures the bonus; death, timeout or abandonment loses unbanked clear loot.

Save finale costs no materials. Owner-only workshop access, closed gate and current revision are enforced by the existing server editing handler. Monster placement and dungeon risk remain the existing tools. Core bonus remains fixed at +50 gold, +6 scrap and improved odds on one existing equipment roll; there is no arbitrary owner loot minting or separate reward-budget system in this release. Last Stand is now available: see [Last Stand](dungeon-last-stand.md) for wave authoring, its fixed bonus and failure rules.

The ending is shown in dungeon adverts, shared expedition terms and the entry dialog before players pay or enter. Every expedition freezes its own finale. Reopening, editing or restoring the owner design does not change an active expedition. Missing or malformed legacy configuration preserves the existing optional sixty-second core escape. Old core sessions without an escapeMs field also keep sixty seconds. NPC/Guild simulation retains its existing success and loot model and does not claim to simulate spatial escape gameplay.

Boss victory uses the existing durable clear settlement, preserving optional chamber rewards, bounty eligibility, shared contributions, escrow and inventory-capacity handling. Core timings use the server clock; the public countdown includes the locked duration. The longest choice-plus-escape sequence fits the existing 120-second settlement grace.

Validation: eight new model tests cover legacy reads, bounded owner edits, rejected stale/open/invalid edits, immutable run snapshots, all three actual deadlines, boss bonus protection fixed bonuses and public recruiting terms. The owner-room protocol script saves and broadcasts a 75-second finale through the authenticated production handler. The finale-room script tests normal safe exit, core success, timeout, immediate boss settlement, 75-second success and both shared-party outcomes using controlled local boss-victory fixtures and real durable storage. An isolated browser exercises actual builder cards and save handlers, a 390px layout, the visitor preview and the 75-second countdown bar. Local checks do not constitute a full live Guardian playthrough.
