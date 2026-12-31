# Dragon bond adventure training

Completed dragon discovery deliveries now award 45 bond XP once for each of Grove, Ember and Storm. This award and the cargo handover are saved in the same transaction. Opening the Dragon journal reconciles older delivered discoveries once, using a saved list of credited discovery IDs. Merely sensing, collecting, hovering or repeating delivery gives no XP. Existing completed-race (+25 XP) and first-landing (+30 XP) rules remain unchanged.

At 90 XP a grown dragon offers one permanent, explicitly chosen focus:

- Swift Wings: 10% faster actual airborne movement, stacking with breed and existing Wing Burst.
- Keen Senses: dragon discovery sensing radius rises from 38m to 60m; the player still approaches on foot to collect.
- Landing Ward: after a continuous, validated flight covering at least 35m and a grounded landing, a ten-second ward absorbs up to 12 damage from the next hit. Sixty-second recharge. Walking, teleporting and reconnecting do not arm it; the active ward clears on save/reconnect while its cooldown persists. It works through the ordinary combat damage pipeline and existing shield feedback.

The Dragon journal and orb show actual XP, progress toward the choice, three short option cards, and the chosen training. Players must dismount to choose. No focus is selected automatically, and another cannot replace an already chosen focus. Choice errors and confirmations appear in the journal; bond milestone feedback points players toward available training.

Validation: 52 focused regression tests cover adventure XP deduplication and saves, explicit choice requirements and permanence, real flight and sensing changes, combat absorption, expiry/reconnect/cooldown, old bond/race/evolution behavior and profile/world events. Chrome fixture checks locked/available/chosen cards for all three options and narrow-screen fit. The isolated Colyseus exploration test confirms one-time delivery XP, rejection below 90 XP and durable choice before acknowledgement; production saves are not modified.
