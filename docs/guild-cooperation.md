# Adventurer teams across kingdoms

At each participating Adventurers Guild, enable **Let the Guildmaster manage expeditions** and **Team up with other kingdoms**, then save standing orders. Shared trips run under **Earn gold**, or **Follow kingdom cards** when the cards favour earning. Both kingdoms must permit the trip, its risk and spending; recruitment stays explicit. Existing solo and local party options remain available.

The first version pairs one host Guild adventurer with one visiting kingdom's adventurer at the host's advertised E-rank dungeon. Both need an E-rank licence, qualified housed adult recruits, available gold above the treasury reserve and wages, and expedition meals plus the home meal reserve. Recovery, family care, manually assigned jobs, existing expeditions, local patrols and allied defence take priority. The visitor requires real scheduled outward and return ferry connections.

Guildmasters compare suitable candidates using experience, existing equipment and learned powers, personality, expected return and remembered teammates. Different learned magical powers provide a small complementary-role bonus. No magical class or power is granted by matching. Successful teammates gain a persistent cross-kingdom bond, shown in their adventurer profiles and used by later matching. Friendship does not bypass rank, risk, supplies or owner permissions.

## Journey and rewards

Dispatch costs each kingdom 5 gold and 2 stocked meals. Each hourly budget also commits the advertised entry fee. The host walks to its gate; the visitor follows the existing ferry presentation, steps ashore and walks to join. Both are reserved for the shared assignment, so ordinary Guild dispatchers cannot give them another job.

The gate rechecks its rank, revision, fee, risk, capacity, containment and current funds at entry. Each kingdom pays the entry fee once. The host receives both fees and pays one operating cost; the host's own fee is an internal transfer. Changed terms or inadequate funds turn the team back without entry charges and release the unused fee allowance in its original budget window.

One saved Guild simulation resolves the dungeon using the actual team, existing learned abilities and locked dungeon terms. It is the existing type of simulated NPC expedition, rather than physical NPC combat in a human dungeon room. A clear produces one reward pool after the host cut. Half of that pool belongs to each kingdom's adventurer; the normal personal/kingdom earnings rule then divides each half. Scrap is split into the two Guild stores. Each successful adventurer receives 15 XP. A failed attempted run grants 2 practice XP, injury recovery and no loot or new friendship.

Rewards, XP, personal savings, team memories, both Guild reports and the host's dungeon receipt commit together after the visitor's scheduled return. Each return card names both adventurers and shows their individual progress, while its kingdom cargo line shows only that kingdom's share. Viewing a report never awards anything. Pause stops new matching; an already-booked trip finishes. A missing/reset partner or lost citizen safely releases the remaining assignment without inventing rewards.

## Persistence and scale

Both linked assignments, timetables and outcomes are saved in the kingdom profiles and survive a server restart. Paired transaction locks and atomic profile saves precede changes to live characters; failed admission, resolution or return saves can retry without partial payment. Accessor-backed live characters are explicitly snapshotted to retain unrelated personal progress and equipment.

The existing thirty-second Guild task advances at most four shared operations, examines at most eight host candidates and twenty-four possible guest kingdoms per pass, and uses the existing rotating kingdom order. Optional state is skipped before parsing where possible. No new timer, movement stream or client polling is added. The first version supports two kingdoms and an E-rank host dungeon; third-party hosts, larger cross-kingdom parties and player/NPC mixed combat are future work.

## Verification

- 99 focused regression checks passed across shared teams, standing orders, Guild dispatch, individual abilities/ambitions, local combat and shared human dungeon rules.
- Tests follow the real ferry timetable through departure, entry, resolution and return without manual job assignments. They check conserved rewards, separate XP and savings, remembered partners, permissions, risk and budget limits, failed saves, stale gate terms, missing/reset partners, lost citizens, failed expeditions and preserved equipment/progress.
- A browser harness uses the real Guild window and rules: saves the shared-team permission, runs the two-kingdom trip, checks committed budget, both participants' return text, XP, local kingdom cargo and the saved teammate bond. Desktop and narrow viewport checks passed.
- Evidence is local simulation and browser evidence. No claim is made of a live visual ferry/combat playtest on Test.
