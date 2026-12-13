# Thread Handoff

> Repository scope: `vagabond1215/ffxi-text-rpg` only. Repository evidence beats conversation memory.

```text
Product:       0.1.2-prealpha
Package:       0.1.2-prealpha
Account Save:  5
Game State:    21
Data:          82
Benchmark:     3
```

## Current decision
On 2026-12-12 user approved maturity-based rebaseline from former 0.9.500.2 to 0.1.0-prealpha (Integrated Gameplay Prototype). First Playable unaccepted. Rebaseline changed product labels only; subsequent R4.1 patch repairs gameplay reachability without changing persistence/data contracts. Historical gameplay codename: Ironspine Warden Trust Circuit. Current phase roadmap: [ROADMAP.md](ROADMAP.md). Current queue: [EXECUTION_PIPELINE.md](EXECUTION_PIPELINE.md).

## Evidence and continuity
Pre-rebaseline main: `ef12c76903aab4837d36f44d50aa2270712b88e4`. Hosted Check [34997881890](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/34997881890) and Pages succeeded on that head (2026-09-15). Q1 freeze had 936/936 tests; this is historical, not proof of browser/human acceptance or this rebaseline's validation. First rebaseline commit 099228929aa2a337b01cfde82574b442f040c615: Check 49027188720 passed Repository Audit, failed two stale product-number assumptions (manifest display regex and historical simulation substrate gate); Pages succeeded. Follow-up reconciles display assertions and makes the historical engineering gate depend on identity/schema/system evidence, not product-number ordering. Its exact-head Check 49027345193 and Pages 49027343716 passed (937/937 tests). No production game behavior or authored content changed. Git history and permanent records retained.

## R1 COMPLETE; R2 BLOCKED; R4.2 save integrity ACTIVE
R1 freeze 8c831b9bae03b3651d21702a9c33f51dcab873fd: Check 49029706498 and browser 49029706551 PASS. R4.1 exact runtime 3ac0931919899894a925ce54da5e8666b1bfb8a8: Check 49045632936, R1 49045632922 and Pages 49045632527 PASS; R2 49045632926 FAIL overall (Brasshaven orientation probe), Thornwall regression PASS. Guided Thornwall player verified travel, gathering, commitment delivery, save/reload of delivered commitment, then combat, no-yield skinning, resin gathering, Nessa discovery and glove commitment acceptance. Shop action unresponsive and subsequent save refused. User confirmed disposable account and selected continuation. [R4.2 evidence ledger](R4_2_SAVE_INTEGRITY_AND_CONNECTIVITY.md) records R2-012–033. R2-033 provisional P0, exact console validation unavailable. Added checkpoint regression tests/playerSaveJourneyRegression.test.js; diagnostic head d4fc421fcd1b6862ee559e5a0e00bca887ff413c Check 49069325923 failed both cases at post-victory equipment (deterministic battle cache mismatch). Implemented terminal battle detachment before reward, idempotent finalization, and ordinary EXP preserving HP/MP; repair head 540afaf7cadc62601d439630613b09fbd755d5c4 Check 49069551921 PASS 943/943 (both yield/no-yield checkpoint cases and non-leveling HP regression PASS), R1 49069551960 PASS, Pages 49069550560 PASS. R2 49069552054 Thornwall PASS; Brasshaven FAIL at anonymous guild entrance because probe omitted Enter and Continue Exploring. Extended Thornwall browser probe through combat, equipment swap, skinning, field recovery, resin, Nessa and actual save/reopen; corrected ordinary anonymous-entry discovery in harness. Next: inspect extended browser exact-head results and classify any blocker before opening merchant repair. No runtime changes in harness checkpoint. Confirmed wallet and Nessa catalog defects queued; health repair included with combat finalization. No schema or maturity change. No independent human acceptance. No broader R3 or additional repair started.

## Deferred
Q2 Crownfields allocation (not started), world-edge, combat, production, locality, social depth and census expansion are preserved but not active. See [historical handoff](https://github.com/vagabond1215/ffxi-text-rpg/blob/ef12c76903aab4837d36f44d50aa2270712b88e4/docs/THREAD_HANDOFF.md) and [historical pipeline](https://github.com/vagabond1215/ffxi-text-rpg/blob/ef12c76903aab4837d36f44d50aa2270712b88e4/docs/EXECUTION_PIPELINE.md) for exact detail. No new schema migration or engine rewrite. Maintain deterministic time, single owners, provenance, original world and scope discipline.
