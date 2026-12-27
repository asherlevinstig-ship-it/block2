# Inn defence contracts

Players can open Dara’s defence board from Inn reception. A kingdom with an Inn, Dock and enabled Steward may reserve 24 treasury gold for help during its next goblin raid. An allied kingdom using Strength Protects Us can accept; it needs a ready, paid, equipped guard and another equipped guard at home.

The Steward waits for a real raid, then uses existing airship boarding, travel, deployed guard patrols and return transport. Real allied hits count toward the contract. Injuries are stored on the sending kingdom; ordinary payroll continues. A completed raid with no stolen wood or stone and at least one actual allied hit pays the funded reward once and records mutual aid trust. Failed, cancelled, expired or non-contributing jobs refund the host. An earned payout waits safely if the receiving treasury is full.

Acceptance, dispatch and settlement use paired profile saves and existing kingdom locks. Failed saves do not commit money or mission changes. Active return travel blocks replacement contracts. Existing PvP siege reinforcements remain supported. Background processing is bounded and rotated across kingdoms.

## Validation

- 169 relevant regression tests passed, including 14 initial contract cases.
- Final contract suite: 15 passed, including an additional settlement-save rollback and duplicate-payment check.
- Real KingdomAirshipRaids / CrownwoodCombat integration: allied guard damages a real enemy; donor injury and host strike credit save together; payment occurs only after raid completion.
- Tests cover access, alliance/card requirements, home defence, payroll buffer, stale offers, paired-save failure, airship travel, no home duplicate, refunds, treasury overflow, malformed saves and idempotency.
- Client production build and server bundle passed.

This release was tested through server integration and simulations. Rendered live guard travel and the new dialogue were not visually verified. No raids were forced or alliances changed on Test to demonstrate this feature.
