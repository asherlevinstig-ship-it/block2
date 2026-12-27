# Automatic local support for allied defence

An accepted defence request that needs local support now wakes the host Steward. The Steward uses the existing Guard Post recruiter to assign an eligible idle resident, or reuse a rested equipped guard on an unlocked shift. Equipment consumes the ordinary 25 treasury gold and 3 iron. No combat strength, resources or kit duplicates are granted.

The host records one short waiting reason when it lacks a Post, covered route, Blacksmith, iron, safe payroll funds, food or an eligible resident. Iron demand feeds the existing local mining and enabled supply-contract systems. Missing buildings require normal placement; this change does not create them automatically.

While iron or funding is pending, the intended idle recruit is reserved from optional jobs. Emergency food work can use the resident. Cooks, farmers, occupied jobs, business operators, assistants, manual job/shift locks, deployed guards and resident activities remain protected. Guard recruitment now includes household-worker payroll in its two-payday funding buffer.

A ready local guard patrols the actual threatened supplies. The shared preparation assessment runs again; only a Ready team can release the allied departure during an eligible warning. Local-support status is saved and mirrored with the normal paired contract save. One client update, “Local guard ready — [name] is on the way”, is eligible only after that departure commits and is deduplicated per kingdom. The Inn and Steward cards identify the local guard or the precise blocker.

## Validation

232 regression tests passed across local support, guards, Steward staffing, contracts, finance, food/night recovery, alliances, raids and Inn workflows. Eight new integration cases verify automatic equipment and departure, exact material costs, no duplicate kit purchase, guard navigation to supplies, missing prerequisites, iron arrival, pending-recruit protection, shift locks, household payroll, expiry, notification deduplication, paired-save failure and emergency food relief.

TypeScript, production client build and server bundle passed. This feature was tested in server simulations and integration checks. No new raid was forced on Test and no rendered live UI check was performed for this release.
