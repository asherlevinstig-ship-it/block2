# Early invasion warning and full-assault proof

The existing visible approaching airship now has a short decision card naming the threatened store and giving a conservative guard-readiness estimate. Go defend marks the actual supply point and switches to the player HUD; it does not teleport, auto-attack or stop the guards. Let guards handle it collapses the card while the normal server defence continues. Review defence reopens it. Scout-to-assault escalation or loss of a previously ready team brings the decision back. Long report rows sit under Details. Readiness only counts currently streamed active guards, requires local patrol coverage, and excludes boarding, off-duty, blocked, unpaid and recovering actors. Stale guard streams expire from the client view.

## Full-assault simulation

A deterministic server integration test stages a three-raider assault and runs ordinary patrol pathfinding, airship travel, combat ticks, paired profile saves, real contract strikes, payment and the return journey. It grants no combat damage or reward and uses standard enemy health and retaliation. The observer never attacks. One local guard and Mara fight together.

Result: all three raiders defeated; 15 total guard strikes, including 9 by Mara; 0 timber lost; 0 stone lost; 24 gold paid from the host escrow exactly once; saved return completed. This is server simulation evidence, not a new live assault or browser visual pass. Existing live d6 scouting evidence remains unchanged.

Validation: 30 warning/defence tests passed, including the full-assault proof, conservative readiness, escalation, uncovered patrols, qualifying rewards, rollback and return. TypeScript and production client/server builds checked before deployment.
