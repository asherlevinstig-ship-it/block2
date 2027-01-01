# Automatic Brightstone defence

While the Steward and founded outpost are enabled, an active roaming pack takes priority over optional Guild trips and egg rescue. No new setting or per-trip approval is required. Pausing the Steward, pausing the outpost or recalling miners stops new automatic defence departures. Existing paid missions still finish and return.

The planner considers up to four existing recruits and at most fourteen solo/party combinations. It checks real availability, training, rank, equipment bonus, personality caution, recovery, family care, current work, Guild occupancy and scheduled round-trip airships. Higher success chance, useful equipment and willing personalities affect selection. A founded camp establishes knowledge of its own landing/quarry only.

Dispatch rechecks that the current pack is active. Per member it reserves 5 travel gold, 10 personal defence pay and 2 meals. The kingdom keeps its configured gold reserve, accrued/unpaid wages, two future payrolls, and at least the next household meal break. In-flight missions are not recreated after reload. Blocked decisions retry once a minute and show the reason.

The existing Guild mission handles outward travel, pack resolution, homecoming, XP, injury recovery and the existing personal-pay settlement. A successful defence restores only the current pack’s actual stolen stone. Ordinary paid mining resumes through its existing clock. Failure refunds the held personal pay and respects recovery before retrying; no guaranteed wins or free gear.

The Steward’s Brightstone card shows the chosen defenders or waiting reason, then the actual raid, recovered stone and personal pay on return. Existing alert notifications report departure and return once per connected observation; opening a saved game does not replay old notices.

## Validation

82 focused shared checks passed, including the existing scheduler with no standing orders, real mission dispatch/resolve/return, six stolen stone recovered, mining progressing to 18 stone, ten personal gold paid once, save failures, missing ferries, equipment/personality selection, protected payroll/meals, failed defence recovery and no repeated in-flight writes. These use seeded outcomes and an advanced simulation clock, not a watched production journey. A browser component fixture checks defender text, departure/return notices, mobile fit and existing tracking controls. Release verification checks the deployed build and live multiplayer join without changing production test setup.
