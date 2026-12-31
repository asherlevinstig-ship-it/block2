# Dragon life at the roost

A dragon without an active riding summon rests in its small companion form at the completed Dragon Roost while its owner is home (within 65m), or whenever following is switched off. Resting and following use the same shared presence rule, so there is one representation. Summoned and mounted dragons keep their existing behavior. Resting point is a small mat at the front of the canopy so the model is visible.

The licensed baby dragon asset supplies actual Idle, SleepEnter, Sleep, and SleepExit clips. The shared world clock selects nighttime sleep; recent Keeper care briefly shows a content mood. Nearby owners and visitors see a compact thought bubble. Rendering is culled at 90m with up to eight nearby other players' roost companions; reduced motion freezes animation and removes greeting bobbing.

A welcome-home reaction requires the owner to be over 90m away for at least fifteen seconds and then approach within 18m while the companion is resting. It lasts six seconds, with two minutes between greetings. Initial loading at home, walking past, and discontinuous client clocks do not fabricate a greeting. It turns toward the returning owner and wakes from sleep. This is presentation only: no XP or resource awards.

The Steward can assign a paid Keeper for occasional adult care. One surplus meal is used at most once every twenty minutes. Resident meal reserves, urgent staffing, wages and existing growth/discovery work come first. There is no hunger penalty or manual feeding requirement. Actual care time and Keeper name are saved and shown in the journal. The resident work engine supplies shifts, breaks and payroll.

Validation: 51 focused tests cover presence exclusivity, shifted kingdom coordinates, greeting hysteresis/cooldown, clock-selected moods, reserve/cost/idempotence, automatic Keeper work, and existing growth/bond/profile rules. Chrome runs the actual licensed animated model through rest, greeting, sleep, fed, following, summoned and reduced-motion states. Isolated Colyseus verification confirms automatic routine care persists alongside the exploration and training loop; production player setup is unchanged.
