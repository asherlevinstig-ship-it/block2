# Test: live allied defence validation

Test and Hall Growth Trial are now allies. The setup used normal invitation/acceptance and funded contract actions, with backups of both saved profiles. No jobs, resources, guard damage or rewards were granted. The first late contract and the second ready-before-warning contract both finished and returned their guard.

## Confirmed on the live server

- Mara walked from 16.39 metres from Test’s Dock to 1.12 metres before boarding. Eight movement samples were recorded.
- The real airship message carried Mara’s name and appearance through boarding and outbound flight; no shore copy remained during flight.
- Mara arrived at Hall Growth Trial’s Dock, walked toward the supplies and landed two real hits. Both kingdom contract records saved the contribution.
- The raid lost 8 timber and 3 stone. No reward was earned. The ledger records two 24-gold escrow debits and two exact 24-gold refunds, one for each attempt.
- The return flight completed, the saved mission became returned, and Mara appeared at Test’s Dock and walked away from it. The first home movement sample was within a metre of the arrival point.
- Reconnecting confirmed Guard home, two allied hits, the losses and 114/120 HP at raid end. Current recovered health at home was 120; the result explicitly labels the recorded raid-end health.
- The return-message condition produces “Mara home · No reward” and suppresses a repeated acknowledgement. It fires only after the return save commits.

## Fixes found through this live test

- Contracts accepted during active fighting now wait for a fresh warning instead of dispatching too late.
- Read-only deployed guard navigation now continues while either kingdom saves. Previously, the mission was skipped while locked, deleting the guard actor and recreating it at the destination Dock. A regression test exercises the actual SharedKingdomWorld guard update with both locks held.
- The short return notification leaves raid-end health in the labelled Steward result, avoiding presenting it as current health after the return trip.
- Temporary setup and background observation hooks are removed from the runtime after the test.

## Validation limits

79 relevant tests passed, and production client and server builds passed. These live observations come from the actual server, durable profiles and network messages. The rendered airship, notification and Steward dialogue were not visually verified: browser automatic approval review hit a usage limit, and the screenshot capture had shown another Edge window.
