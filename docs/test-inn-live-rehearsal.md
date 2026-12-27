# Test Inn — live validation

Completed on 27 December 2026 using live server snapshots and transaction logs. The Codex browser was unavailable; no rendered-client animation or UI-click result is claimed.

- Test kept **Strength Protects Us**, selecting **Dara, Veteran defender**.
- A valid Inn blueprint was placed beside the Dock at (-40, 702), using the normal placement validator and existing stock.
- Household builders and Iris completed it with **60 timber and 30 stone**. No free supplies or manual job assignments were made. Saved completion: **14:20:55 UTC**.
- The original staffing priorities kept the flexible specialist occupied at the Mill. A tested opening-shift rule now prioritises one first room for a matching cultural visit when surplus meals exist. It requires at least 60 rest, respects manual jobs/shifts and ordinary payroll, and remains below emergency food work. The rule stops once a room is ready/occupied or the introduction is already consumed.
- The Steward assigned **Iris as Innkeeper** automatically. The cook, farmer and both guards retained their roles. First host observed **14:31:46 UTC**; first ready room observed **14:32:42 UTC**.
- Dara’s saved arrival began **14:32:39 UTC**, landed at **14:33:24 UTC**, and her offer opened at **14:33:37 UTC**. The route runs from the Dock (-28, 706.5) to the Inn entrance (-40, 707.5). The observer captured one moving route sample and a stationary arrival at the Inn.
- The explicitly authorised offline server rehearsal accepted the normal validated offer at **14:34:11 UTC**: treasury **83,215 → 83,203**, shared Healing Potions **0 → 2**. This used a headless test actor at the actual visitor position; the player’s location, health, activity and personal gold were not changed.
- A duplicate request was rejected with no second payment or grant.
- Fresh live reconnect at **14:35:28 UTC** retained the completed Inn, successful offer result and two potions. Ordinary paid guests had already booked both rooms.

95 focused regression tests passed after the staffing fix; production client/server builds passed. Additional Test setup and reconciliation checks passed. The setup migration creates a durable backup, is restricted to Test’s exact public ID, and has a two-hour offline-rehearsal limit. Other kingdoms do not receive this test authority.

Runtime commits: fb2e6e5c (Test setup), 865c10a2 (rolling-deployment reconciliation), 6fdf24d5 (automatic opening shift).
