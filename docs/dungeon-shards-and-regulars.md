# Returning adventurers and dungeon shards

## Recognisable returning visitors

The existing visitor loop now has up to six persistent regulars. Three start with named bold, cautious and sociable personalities. They keep their own wallet, visits, clears/failures, experience, level/rank, bought gear, found weapons, preferred shop, cooldown and dungeon-bound shard count. No new starting wallet is minted on each return.

Eligibility considers dungeon risk and level, placed defenders/traps, personal level, purchased gear and personality. Cautious visitors avoid harder trips and recover for 30 minutes after failure; others wait 15 minutes. Successful visits wait 10 minutes before returning. Clear XP advances level/rank. Gear purchased from the actual Blacksmith and rare weapons from the existing equipment table improve future simulated success chance, bounded to a modest bonus. A successful clear followed by an actual shop purchase can recommend one new visitor, still within the six-person cap. Shop memories bias later shopping choices. Old visits without a regular ID retain safe legacy behaviour.

Dungeon Results → Returning adventurers shows personalities, levels/ranks, visits, equipment, shards and a short memory. The world label includes the level/rank. The underlying NPC combat remains the established result simulation, not offscreen physical monster AI.

## Dungeon-bound shards

A successful authoritative player clear awards one personal shard bound to the host kingdom's persistent dungeon identity. Eligible shared-run contributors and returning guild adventurers also earn their own shard; visible NPC regulars keep their shards on their persistent record. Old unidentified runs are not retroactively guessed or awarded. Personal inventory holds up to 32 dungeon stacks and 99 shards per stack.

At the matching Dungeon Gate, the default remains normal entry. An explicit Use 1 shard → Empowered solo run choice shows the rules and equipment odds before committing. Empowered increases actual enemy damage by 25% and sets a 10-minute reservation deadline. The equipment table advances one existing tier; at the highest table its Rare/Epic weapon weights increase by 20%. There is still exactly one mutually exclusive equipment roll per run, no guaranteed Rare/Epic and no extra client roll. Core finale reward transformations preserve the shard modifier. Both the bound identity and conditions survive saved-run reading.

One matching shard is consumed with the existing entry save transaction. Wrong-dungeon shards and concurrent locked transactions reject without spending. Save failure uses the established rollback. Leaving, failing or timing out loses the spent shard; a successful clear earns one again. Solo finale handling respects the 10-minute deadline rather than using the old Guardian timestamp to accept a late finale. Existing expeditions and owner layouts are not rewritten.

Shared player runs can earn shards but keep normal admission in this first version. The opt-in challenge is solo. Qualified bold regulars can consume their own shard for a harder simulated expedition. Regular weapon rolls use the same deterministic equipment table and retain unique gear; duplicate weapons become the existing scrap salvage.

Validation: 66 focused tests passed across shard bounds/binding, reward idempotency, real snapshot damage/time, exact table improvement, timeout/failure, regular persistence, shop memories, cooldowns, recommendations, NPC shard use, existing loot, solo/shared settlement and core rules. A further 43 guild/cooperation tests passed. Isolated real entry/settlement services confirmed wrong-source rejection, one clear reward, lock protection, atomic consumption, preserved other stacks, loss on failure, saved snapshot conditions and rejection of a late finale. Browser checks verified default normal entry, explicit conditions/odds, source switching and empty stacks, returning visitor level/rank/memories, and 390px layouts. The existing Synty visitor rendering check also passed. Client production and server builds passed. No production kingdom was modified for these tests.
