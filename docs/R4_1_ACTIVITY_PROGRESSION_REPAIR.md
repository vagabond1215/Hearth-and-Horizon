# R2 / R4.1 — Observed timed activity progression repair

## Evidence before repair
R2 base `c0ba7fd681ae186e20d7d2c1397625c67f300969`: Check 49034624729, R1 49034624671, Pages 49034624007 PASS. R2 49034624741 FAIL (field preparation); [artifact](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/49034624741/artifacts/16642985612). Only Journal clicked: harness treated unrelated Field Satchel preparation card as guide-met evidence. Test flaw, not failed starter kit.

Partial guided human play on deployed page (Thornwall, Human Vanguard, Day 1 08:00; read-only browser extension inspected rendered UI, not storage or engine state). Discovery, approach, greeting, knife collection/equip, vest equip, Sweetroot for Southgate acceptance observed. Not an independent/uncoached E4 acceptance run. West Elderwood travel initiated: 30m remaining, only Stop Travel, time unchanged. Player command /wait 1800 arrived at 08:30. Forage Sweetroot Patch started with 90s duration, no finish action; Journal marked commitment blocked by its own work and recommended combat. /wait 90 reached 08:31:30, 0s remaining, activity still active, no material requirement satisfied. Guided play stopped. Do not assume the browser state is saved.

| ID | Severity | Observation / disposition |
|---|---|---|
| R2-001 | P1 | Travel completion inaccessible; expose canonical Finish Journey. |
| R2-002 | P1 | Commitment gathering completion inaccessible; shared Finish control. |
| R2-003 | P2 | Matching gathering falsely blocked; show active and finish. |
| R2-004 | P2 | Unrelated combat recommended while gathering; contextual completion takes precedence, unrelated Journal actions disabled. |
| R2-005 | P3 | 90s shown as 2m; precise duration. |
| R2-006 | P1 | /wait reached boundary without domain resolution; reconcile due work and terminal task with active work. |
| R2-007 | P2 | Internal commitment item/source IDs; translate common missing material blocker. |
| R2-008 | P2 | Advanced home/cultivation projects distract from orientation; deferred for broader R3. |
| R2-009 | P2 | Vest increases max HP, triggers injury recommendation; design review deferred. |
| R2-010 | P2 | Technical route IDs in recent feed; deferred. |
| R2-011 | P3 | Duplicate outbound travel leads; broader Journal review deferred. |

## Bounded repair and tests
Single activity target selector, existing advanceActiveActivityToCompletion and domain reconciliation. No simulation clock duplication, timers, schema changes or content changes. Completion control precedes primary content during supported work/travel; active combat takes priority. Unrelated Journal actions disabled, not an engine-wide action ban. Manual wait reconciles due selected activity only, not future work. Matching commitment reports active gathering. Precise duration. Common commitment requirement presentation uses item name rather than internal IDs. No generalized cancellation or all background task reconciliation claimed.

First implementation `fd4685a11e810c8de0fca08127c3250e5d2e0db0`: Check 49045402056 audit PASS, tests 939/940. All three new focused tests PASS: travel control and arrival; partial wait does not credit resources, exact-boundary wait credits two Sweetroots and proficiency once; already elapsed/reconciled task can finish without more time or duplicate materials. Existing UI architecture test expected only Stop Travel; updated to assert both finish and stop intents. Corrected harness and version patch `79e6ec4982b5a2c2e12fddf85991bafda1d9d01e`; validation pending on final head. Retain existing Brasshaven combat/forge scenario; add targeted Thornwall fresh-profile journey using ordinary controls, without combat in targeted regression. Human acceptance remains open.

## Retest
Verify final-head Check, R1 and both R2 artifacts; classify first remaining failures without bypass. If live character is still active, use Save via menu before refresh; after successful Pages deploy reload and inspect before clicking Finish. No need to clear local storage. If elapsed activity was not saved, repeat normal journey. No change to account/save/data/benchmark contracts (5/21/82/3). Current product/package 0.1.1-prealpha; no promotion. Broader R3, unrelated repairs and independent play remain queued.

Intermediate version/harness commit 79e6ec4982b5a2c2e12fddf85991bafda1d9d01e: audit 49045446023 failed stale version summaries; R1 49045445974 and R2 49045445948 failed on browserJourney.mjs parse before launch (replacement-string interpolation). Regenerated from original script with literal replacements and corrected remaining SYSTEM_CATALOG version summary. This is tooling failure, not game failure. Retest final exact head.
