# Card-led Inn visitors

Special visitor introductions now follow the kingdom’s active philosophy cards. A single saved visitor/ship is active at a time. Existing Sable visits are preserved. No accepted cargo, payment or outcome is replaced when cards change.

| Cards | Visitor | Optional outcome |
| --- | --- | --- |
| Trade Builds Bridges / Earn Your Place | Sable | Six iron ore for 18 kingdom gold |
| Knowledge Is Wealth | Luma | Four Innkeeping XP and education XP for the named available host, for 12 kingdom gold |
| Strength Protects Us | Dara | Two Healing Potions for shared stock, for 12 kingdom gold; the existing Steward raid-recovery routine can treat injured guards |
| Everyone Has a Home / No One Left Behind | Iris | Free invitation for Iris and Moss to inspect a cottage; normal settlement checks still decide whether they join |

Scholar coaching uses existing saved Innkeeping mastery and education. It does not increment School class results or change jobs. The veteran uses real medicine because Guard duty XP is not currently persisted or used in combat; no cosmetic combat reward is invented. Guard medicine remains shared stock, subject to existing guard reserves and recovery rules.

The family invitation creates an ordinary saved household visit, starting after the representative boards and departs (at least one minute later) and deciding after its real inspection. It does not instantly add residents, evict occupants, overlap another tour, or waive food, price, route, home or kingdom-quality checks. Conditions are checked again at the settlement decision. The ordinary settler actors and airship show both new neighbours.

For mixed cards, distinct supporting cards add weight, with seeded deterministic ties. Already introduced visitor kinds are excluded. This first catalogue offers one introduction of each supported kind per kingdom, including declined or missed introductions. Normal capital visitors continue independently. Later introductions require one in-game day (40 minutes) after the previous departure, current usable prerequisites, and the owner connected near their island. Background simulation can archive a finished visit but cannot start an unseen new one.

UI: one compact blue/cyan dialogue, visitor icon and name, the card that attracted them, the actual beneficiary where relevant, and Accept/No thanks. Costs explicitly use the kingdom treasury and protect its reserve, accrued wages, debts and two upcoming paydays. A nearby E prompt, the arrival notification and Inn reception use the correct visitor identity. Recent results stay in a collapsed reception history.

Server confirmation checks the saved visit ID, time, on-foot proximity, current route, target identity/availability, capacity and protected funds. Client payloads cannot choose the offer, beneficiary, price or amount. Effects and payment share the existing atomic profile-save path. Replays and reloads cannot grant the effect again. Culture changes affect future arrivals, not visitors already travelling.

Nearby render selection remains throttled and capped at three; actors animate each frame using existing assets. Role coat colours and icon labels distinguish visitors. Cloned coat materials are disposed when actors leave range. The client does not run street pathfinding every dialogue refresh; the server performs full confirmation checks.

Validation includes each card mapping, mixed-card choice, saved coaching, real guard treatment using delivered medicine, ordinary family settlement and rejection, storage, money, target replacement, card changes, cooldown, no offline scheduling, replay safety and legacy saves. Existing Inn, construction, school, household, trade, guard and recovery suites are rerun. No live visual flight or family-arrival claim is made in this pass.
