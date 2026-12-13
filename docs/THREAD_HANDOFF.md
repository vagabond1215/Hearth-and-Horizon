# Thread Handoff

> Repository scope: `vagabond1215/ffxi-text-rpg` only. Repository evidence beats conversation memory.

```text
Product:       0.1.1-prealpha
Package:       0.1.1-prealpha
Account Save:  5
Game State:    21
Data:          82
Benchmark:     3
```

## Current decision
On 2026-12-12 user approved maturity-based rebaseline from former 0.9.500.2 to 0.1.0-prealpha (Integrated Gameplay Prototype). First Playable unaccepted. Rebaseline changed product labels only; subsequent R4.1 patch repairs gameplay reachability without changing persistence/data contracts. Historical gameplay codename: Ironspine Warden Trust Circuit. Current phase roadmap: [ROADMAP.md](ROADMAP.md). Current queue: [EXECUTION_PIPELINE.md](EXECUTION_PIPELINE.md).

## Evidence and continuity
Pre-rebaseline main: `ef12c76903aab4837d36f44d50aa2270712b88e4`. Hosted Check [34997881890](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/34997881890) and Pages succeeded on that head (2026-09-15). Q1 freeze had 936/936 tests; this is historical, not proof of browser/human acceptance or this rebaseline's validation. First rebaseline commit 099228929aa2a337b01cfde82574b442f040c615: Check 49027188720 passed Repository Audit, failed two stale product-number assumptions (manifest display regex and historical simulation substrate gate); Pages succeeded. Follow-up reconciles display assertions and makes the historical engineering gate depend on identity/schema/system evidence, not product-number ordering. Its exact-head Check 49027345193 and Pages 49027343716 passed (937/937 tests). No production game behavior or authored content changed. Git history and permanent records retained.

## R1 COMPLETE; R2 BLOCKED; R4.1 focused repair ACTIVE
R1 freeze 8c831b9bae03b3651d21702a9c33f51dcab873fd: Check 49029706498 (937/937) and browser 49029706551 PASS. R2 base c0ba7fd681ae186e20d7d2c1397625c67f300969: Check 49034624729, R1 49034624671, Pages 49034624007 PASS; R2 49034624741 FAIL due to false orientation test. Guided Thornwall player reached Sweetroot gathering at 08:31:30 with 0s remaining but unresolved work. User continuation selected bounded R4.1 repair before broader R3. [Evidence and repair](R4_1_ACTIVITY_PROGRESSION_REPAIR.md), [R2 plan](R2_FRESH_CHARACTER_JOURNEY.md). First repair fd4685a11e810c8de0fca08127c3250e5d2e0db0: Check 49045402056 939/940, three new regression tests PASS; prior Stop-only UI assertion updated. Runtime version/harness 79e6ec4982b5a2c2e12fddf85991bafda1d9d01e; Intermediate Check 49045446023 failed on version summaries; browser 49045445974 and R2 49045445948 failed before launch because journey script had malformed generated source. Corrected harness from original source and synchronized final system catalog; final exact-head results pending. Next inspect Check/R1/R2 and Thornwall artifact; classify failures; save live character before reload if preserving elapsed work. No independent human play or First Playable acceptance. No further repair or broad audit started.

## Deferred
Q2 Crownfields allocation (not started), world-edge, combat, production, locality, social depth and census expansion are preserved but not active. See [historical handoff](https://github.com/vagabond1215/ffxi-text-rpg/blob/ef12c76903aab4837d36f44d50aa2270712b88e4/docs/THREAD_HANDOFF.md) and [historical pipeline](https://github.com/vagabond1215/ffxi-text-rpg/blob/ef12c76903aab4837d36f44d50aa2270712b88e4/docs/EXECUTION_PIPELINE.md) for exact detail. No new schema migration or engine rewrite. Maintain deterministic time, single owners, provenance, original world and scope discipline.
