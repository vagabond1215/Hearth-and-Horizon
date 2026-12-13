# Execution Pipeline

> Repository scope: `vagabond1215/ffxi-text-rpg` only. Follow [AGENTS.md](../AGENTS.md).

```text
Product:       0.1.4-prealpha
Package:       0.1.4-prealpha
Account Save:  5
Game State:    21
Data:          82
Benchmark:     3
```

## Current assignment
R0 — product rebaseline and maturity roadmap (governance only). R1 COMPLETE; [baseline evidence](R1_BROWSER_RUNTIME_BASELINE.md). R2 scripted baseline PASS; independent acceptance pending; [plan and evidence](R2_FRESH_CHARACTER_JOURNEY.md). R4.1 focused activity repair verified on Thornwall; [repair](R4_1_ACTIVITY_PROGRESSION_REPAIR.md). R4.2 save integrity VERIFIED (E2/E3 Thornwall); [evidence and ledger](R4_2_SAVE_INTEGRITY_AND_CONNECTIVITY.md). R4.3 merchant transactions observed E2/E3, trade persistence verified on aabcc25b; [repair ledger](R4_3_MERCHANT_CONNECTIVITY.md). R4.4a forge reachability VERIFIED; R4.4b glove reachability ACTIVE; [ledger](R4_4_MANUFACTURING_REACHABILITY.md). [Trade/workshop/Builder design](TRADE_AND_WORKSHOP_ARCHITECTURE.md) approved; follow its staged sequence. Do not run future work automatically. See [ROADMAP.md](ROADMAP.md) for R1–R5 and later phase gates. See [THREAD_HANDOFF.md](THREAD_HANDOFF.md) for exact current evidence. First Playable is NOT ACCEPTED.

| Order | Unit | Status |
|---|---|---|
| R0 | Rebaseline, version reconciliation and forward plan | Complete; Check 49027345193 PASS (937/937) |
| R1 | Launch / full validation / browser baseline | Complete; Check 49029706498, browser 49029706551 PASS |
| R2 | Fresh-character journey and blocker ledger | Scripted journeys pass; glove chain and independent play remain |
| R3 | UI reachability and targeted cleanup audit | Queued after R2 |
| R4 | Prioritized blocker repair | R4.2 verified; R4.3 persistence verified; R4.4a verified; R4.4b pilot active |
| R5 | Browser regression, independent play and 0.2 acceptance review | Queued; user approval required |

## Preserved engineering backlog
Historical engineering checkpoint: `0.9.500.2` (Data 82), preserved at [ef12c769](https://github.com/vagabond1215/ffxi-text-rpg/tree/ef12c76903aab4837d36f44d50aa2270712b88e4). Earlier phase labels refer to engineering packets, not achieved product maturity.
Q0 and Q1 completed as engineering integrations; Crownfields Q2 is deferred, not selected. The earlier social, combat, material culture, ecology, geography, locality, release hardening and content breadth queues remain in [the historical pipeline](https://github.com/vagabond1215/ffxi-text-rpg/blob/ef12c76903aab4837d36f44d50aa2270712b88e4/docs/EXECUTION_PIPELINE.md) and individual implementation records. No previously closed packet is reopened by default. No automatic broad content expansion or arbitrary census targets. First unblock actual play; then select only relevant work.

## Restart
Read AGENTS, this pipeline, current handoff, roadmap and relevant design/architecture. Verify exact main and Check. R4.2 save integrity verified for Thornwall. R4.4a and merchant E3 verified on 5c6b520. Pilot Check 945/945, R1 PASS; corrected stale R2 acceptance assertion and added ordinary glove stages. Verify exact new head and resolve directly related journey blockers before T1. No automatic broad expansion or later T packets. If no repository-capable browser/runtime or human tester is available, report the corresponding evidence BLOCKED/NOT RUN; do not infer execution from engine tests.

## User-directed Journal and combat revision
J1 responsive notices and optional guide tips implemented (exact validation pending). [Journal and continuous combat direction](JOURNAL_AND_CONTINUOUS_COMBAT_DIRECTION.md) defines J2 and C1–C4. Starting R1/R2 failed browserJourney syntax, corrected. R4.4b still requires actual glove E3; T1 gated on reachability. Select bounded C1 continuous combat pilot after stabilization rather than starting all combat packets; preserve existing clock/readiness/cadence.

J1 initial Check 945/946; stale Journal eyebrow test corrected to preserve finish-first structural assertion. Verify final-head Check and actual R1/R2; no claim of glove or combat completion.

Compact Journal section follow-up implemented; Starting main f044e874dba322537db1b39e770df45304b3dfe1: Check 49142753165 PASS 946/946 (census/benchmarks executed; mechanics-scale NOT READY diagnostic); R1 49142753180 PASS; R2 49142753159 FAIL Thornwall glove field materials: Duskcap Ring inactive at the observed time. Brasshaven scripted step passed. Duskcap time-of-day reachability remains R4.4b, not repaired in this layout packet. User-directed compact Journal follow-up: remove duplicate title/eyebrow and idle activity filler; horizontal wrapping All / Commissions / Work & Training / Travel & Contacts / Projects / Personal / History section filters, counts, retained guide switch. All default preserves existing probe route; same canonical entries and actions; topic filters and completed/day-review History, no state/schema change. Added focused render/filter test and desktop/narrow browser controls check. Final-head CI pending. No combat change, T1 unstarted, no maturity promotion.

Primary view density audit/compact presentation: Starting main 50bf842d290ba7cf86857ac33187758d410ffd89: Check 49143223670 PASS 947/947; R1 49143223621 FAIL at unregistered journal sections checkpoint (harness undefined status; primary navigation PASS); R2 49143223802 Brasshaven PASS, Thornwall glove Duskcap time-of-day blocked as before. Compact primary views pass: remove redundant page titles, explanatory filler and navigation links, reduce idle panel height, add session section controls for Character/Craft/Codex; Shop opens Trade; Spellbook count, compact Scene danger and single World map with movement controls; preserve essential fields/actions and no new schema. Added focused test and registered Journal and compact browser checkpoints. Latest-head CI pending, no actual new visual measurements yet. Further inventory rows, spell filtering and catalog pagination deferred. R4.4b still blocked; no combat or T1 work.

Action-based recovery correction: Starting main 06bdc753a5bb89bb0c2108a63589b7ab4bd43085: Check 49143657353 FAIL 945/948; three tests expected retired Craft header/POV tutorial copy; corrected to actual section and compact value/known-world assertions. R1 49143657328 PASS; R2 49143657332 Brasshaven PASS, Thornwall still blocked at inactive Duskcap Ring. User-directed recovery pass: removed generic Craft Recovery tab/card and settlement service recovery action; retained read-only condition summary for existing board consumers. Rest remains a real selected timed action via Journal and ordinary context (outside active venue), validated selected kind; no fictitious bandage/drink consumption. Existing durations, outcomes, task/party/defeat ownership preserved; no sleep/camping/item/healer runtime expansion, no schema or product change. Added focused explicit-rest/no-craft/no-healing-before-completion test. Follow-up action-based camping, sleeping, consumable treatment, paid healer and received healing design documented. Exact new-head Check/R1/R2 pending; no local runtime tests, no independent E4, R4.4b remains blocked, T1 and C1 unstarted.

Adaptive Scene user-selected S1–S5 foundations, S6 verification active: Starting main 63e2bc5d9cc8e070aaea2848aaf8b38ea0f4438f: Check 49148626785 PASS 949/949, audit/census/benchmarks (mechanics-scale NOT READY diagnostic); R1 49148626758 PASS; R2 49148626834 Brasshaven PASS, Thornwall inactive Duskcap Ring FAIL. User approved [adaptive Scene](ADAPTIVE_SCENE_IMPLEMENTATION_PLAN.md); S1–S5 foundation implemented: real context priority, time-of-day and separate guide tip, venue/known observations, one central wilderness map or activity progress, actual battle participants/party readiness, bounded semantic Chronicle and optional session-only max-three known pursuits. S6 focused tests and registered ordinary browser pin/section/settlement/narrow checks; exact-head CI pending. No weather, camping, continuous attacks, new persistence or maturity claim. Next verify final head and repair directly related failures, then ordinary contextual journey screenshots/transition evidence and further supported chronicle/observation breadth. R4.4b Duskcap/glove blocker separate; T1 gated, C1 not started.
