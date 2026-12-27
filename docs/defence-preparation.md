# Automatic defence preparation

Defence offers now show one verdict: Ready, Risky or Need support, with a short reason, raider count, local guard count and estimated time to reach supplies. The accepted contract card appears in the Inn and Steward conversation. Risky offers say Accept · Wait for support; accepting reserves the existing request without sending a guard.

The Steward reassesses before departure and holds Risky / Need support contracts. A Ready contract can dispatch during a fresh approach, landing or rallying warning. A ready local guard, improved health, a clear route or a suitable shift can let a held contract proceed automatically. Reward, damage, payroll, return and expiry/refund rules remain unchanged.

## Assessment

- Selects an available equipped guard, keeping another equipped guard home. Prefers recovered health and requires the selected guard's normal shift to cover travel and the expected fighting window.
- Uses actual boarding paths, normal airship travel time and the walk from the ally Dock to supplies. Blocked routes, late arrivals and already-active fighting require support or a fresh warning.
- Counts only ready, paid, equipped local guards whose patrol covers the target, with a usable path and a shift covering arrival and the fighting window. Away, off-duty and uncovered guards are excluded.
- Estimates remaining enemy hits from the same exported raider health and guard damage / retaliation values used by real raid combat. Future healing and unobserved combat power are not assumed.
- Uses a conservative stand-down margin. Full-health solo Mara has an estimated 14 hits of capacity against a standard 15-hit three-raider group: Risky. One healthy local guard raises team capacity to 28: Ready when travel timing is adequate.
- Estimates do not guarantee victory. Only actual saved raid results can pay the funded reward.

## Persistence and UI

Preparation is an optional validated save field. Stale saved Ready values are recalculated before dispatch. Unchanged waiting checks do not repeatedly save both profiles; meaningful state changes use existing paired locks and durable saves. Waiting contracts still expire and refund normally.

The UI uses a compact green / amber / orange verdict with text and a symbol, one sentence explaining it and a short factual line. Accepted unsafe contracts show Waiting for support. Departed contracts label the badge as a departure estimate; completed contracts retain their actual outcome instead of a stale readiness claim.

## Validation

186 relevant tests passed, including 26 defence cases. Coverage includes Mara-type solo strength, automatic release when local support becomes ready, strongest suitable guard selection, shifts, equipment, late arrivals, uncovered supplies, stale estimates, no repeated saves, paired-save rollback, expiry refunds and existing real combat / return integration.

TypeScript, production client and server builds passed. Readiness decisions were checked in simulations; no new live raid or job assignments were forced for this change. Rendered UI has not been visually verified.
