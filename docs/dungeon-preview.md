# Dungeon entry preview

The gate, Adventurer Board and shared player expedition use one reusable visual preview: difficulty badge, encounter counts, entry price, clear gold/scrap, finale bonus, three short finale steps, failure rule and owner income. Loot odds, operating costs, share explanations and guide limitations are collapsed under Loot & cost details. The original admission buttons and server validation still control entry.

Difficulty is a guide rather than a personal power match. It uses the actual validated encounter spawns, damage risk tier, dungeon level, placed traps, and wave load. Stored pieces are excluded. Counts include optional enemies; two main bosses are retained when owner bosses replace defaults.

Clear and finale gold are shown after the configured kingdom share. The bonus share is calculated from the full reward cut, including integer rounding. Last Stand adds one fixed bonus pool regardless of wave count. Core escape is labelled optional. Shared entry explicitly labels one clear pool and excludes NPC missions from the finale bonus. Owner entry and clear income are separated from operating costs, upkeep and repairs; income is not labelled profit.

The server attaches a public preview to adverts, derived from the same snapshot as gate terms. It contains no layout, profile key, treasury or resident data. Existing adverts during rolling deployment fall back to standard terms. Current gate revision/payment behavior is unchanged. Preview updates preserve an open details dropdown.

Validation: 30 focused tests pass. Preview reward values were compared against actual solo settlement for all three finales and 0%, 17%, 30% owner shares. Browser checks exercise the actual gate, board and shared screens, the 390px layout, details refresh, share changes and a single entry request. These browser tests are isolated UI fixtures, not new live dungeon clears.
