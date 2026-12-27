# Mara live defence retest after the dock-reset fix

Completed on Test against the funded Hall Growth Trial contract d3, mission r3, on 27 December 2026. The test waited for Mara’s normal day shift at 16:05 UTC. No jobs, shifts, health, damage or rewards were granted or changed to force an outcome.

## Actual result

- Mara walked to Test’s Dock, boarded and arrived at the allied Dock at 16:07:13 UTC.
- Seven outbound walking samples ended 1.12 metres from the Dock.
- Seventy-five deployed guard samples showed zero abnormal resets back to the allied Dock. Her patrol continued during kingdom saves.
- Mara landed 14 real allied hits and defeated two of three raiders. The previous run recorded two hits.
- She recovered 4 timber and 1 stone. One raider escaped with 2 timber and 1 stone, reduced from 8 timber and 3 stone lost previously.
- Nine residents sheltered. Mara’s saved raid-end health was 36/120 HP.
- The strict clean-defence reward was not earned because supplies escaped. The ledger contains exactly one 24-gold escrow debit and one 24-gold refund for d3; no reward was paid to Test.
- Her saved return completed at approximately 16:12:33 UTC. She appeared at Test’s Dock and walked back toward her normal patrol. Recovered runtime health was 120 on arrival; the Steward correctly retains the labelled 36/120 HP raid-end result.
- Reconnecting confirmed the same returned mission and recorded outcomes. The notification condition produces “Mara home · No reward” and suppresses repeats using its saved acknowledgement key.

## Verification and cleanup

The scoped setup and defence tests passed (21 tests), and TypeScript and server builds passed. The temporary setup and background observation hooks were removed after completion; the allies, ordinary saved contract result and guard recovery remain.

Evidence is from actual live server state, network messages, durable profile data and recorded actor positions. Rendered client visuals were not checked in this retest. No combat balance or reward rules were changed to turn the partial defence into a success.
