# Automatic adventurer equipment purchases

A returning Guild adventurer can now place an affordable made-to-order iron-blade request before a Smith is assigned. The Steward sees that actual personal order and supplies a Smith automatically when the kingdom can afford staffing and essential needs are covered. This uses the existing Blacksmith service: 15 personal gold, 2 real kingdom iron and a staffed, working Smith. No player gold is used and no weapon is invented from an empty stockpile.

The buyer retains their existing personal savings buffer: normally 5 gold, with the larger unfinished home-ambition buffer preserved. Meals still take priority when available. An adventurer with an iron blade or an earned rare sword does not buy a weaker replacement. Existing tool orders take priority over the new blade request.

The adventurer walks from the Guild to the Blacksmith. An unstaffed order waits for a bounded period with a clear reason; no payment or ore is taken while waiting. Checkout rechecks staffing, current shop location, route, savings, buffer, ore and existing equipment. A successful purchase transfers exactly 15 gold from the adventurer's savings into kingdom shop income, consumes 2 iron, equips the actual iron blade and records the sale in the kingdom ledger and the adventurer's shopping history. Failed or expired purchases keep the buyer's money and create no equipment.

Shopping finishes before another automatic assignment can take that adventurer. Town errands now run before shared-team matching in the existing thirty-second Guild update, so a new shared trip does not repeatedly preempt personal equipment shopping. No extra timer or client polling is added.

## Equipment used on expeditions

Guild missions now save a validated departure loadout for each member. Weapon names and equipment bonuses are derived from known owned equipment rather than trusting saved arbitrary names or bonus numbers. Dungeon resolution uses the saved equipment contribution; the ordinary learned-ability contribution remains separate. Existing missions without a departure loadout keep their previous fallback behaviour.

The Guild window shows **Carrying Iron blade** while travelling, and its actual return card shows **Used Iron blade**. The saved report retains the precise equipment bonus as metadata. A weapon found at the end of a run cannot be presented as the weapon used to complete that same run.

## Automatic test evidence

The test starts with a trained, unarmed Guild adventurer, 11 personal savings, completed Guild and Blacksmith, stocked materials and healthy residents at Rest. Automatic Guild orders, the resident simulation, the Steward and town errands perform all subsequent decisions. There are no calls to assign resident jobs.

1. Wren departs without an issued weapon.
2. The first E-rank dungeon returns 36 gold: 9 personal earnings and 27 kingdom earnings. Personal savings rise from 11 to 20.
3. Wren places an affordable Blacksmith order. The Steward assigns a Smith.
4. Wren pays 15 personal gold, keeps 5, and receives an iron blade. Shared iron decreases from 4 to 2. The kingdom ledger records the 15-gold sale.
5. The next automatic expedition departs carrying the bought iron blade, with its 0.02 equipment contribution captured in the loadout.
6. That expedition resolves successfully; the saved return report records the iron blade and its 0.02 contribution.

The ruler's personal gold remains unchanged. The test also checks payroll reserve protection and released transaction locks. Regressions cover failed shopping saves, expired/unserved orders, rare-weapon downgrade prevention, existing meals/cloaks/Inn errands, ambitions, Guild orders, shared teams and Steward priorities. A browser harness renders the actual simulation's departure and return snapshots in the real Guild window and checks the carried/used weapon text and narrow layout.

This is automated local simulation and browser evidence, not a visual live-server playtest on Test. Both source and production server variants are validated before deployment.
