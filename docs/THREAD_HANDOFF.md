# Thread Handoff

> Repository: `vagabond1215/ffxi-text-rpg` only. Rolling current-state snapshot; follow AGENTS.md and refresh actual main and exact-head CI every pass.

## Checkpoint

Updated 2026-12-13, inspected main 2e84c010; DEV1 implementation checkpoint (exact CI pending). Prior validated runtime `a4814e78c08f3f9a4ec59d87922fea268e9ac4f7`. Refresh actual main and exact-head CI on restart. No open PR observed in this session.

```text
Product:       0.1.4-prealpha
Package:       0.1.4-prealpha
Account Save:  5
Game State:    21
Data:          82
Benchmark:     3
```

First Playable NOT ACCEPTED. No schema, authored-data, benchmark or product change.

## Current assignment

**ACTIVE: DEV1 QA toolkit and assisted R4.4b manufacturing validation.** S6 and Duskcap E2/E3 complete. User explicitly accepts Barkboar defeat as legitimate, not a combat defect. Natural hide acquisition remains unverified; T1 gated pending assisted evidence and gate disposition; C1 unstarted.

## Validation

Starting head 2e84c010: Check 49154940754 PASS, R1 49154940731 PASS, R2 49154940784 FAIL. DEV1 new Check/R1/R2 (including separately labeled QA probe) pending; no local execution or E4.

| Exact runtime | Evidence |
|---|---|
| aedcf4b Check [49154107876](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49154107876) | PASS 954/954; audit/census/benchmarks |
| aedcf4b R1 [49154107966](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49154107966) | PASS |
| aedcf4b R2 [49154107929](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49154107929) | Brasshaven PASS; Thornwall all Scene modes PASS, Duskcap blocked |
| a4814e7 Check [49154576132](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49154576132) | PASS 955/955 incl focused Duskcap test; audit, census, benchmark/sample PASS; mechanics-scale NOT READY diagnostic |
| a4814e7 R1 [49154576153](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49154576153) | PASS |
| a4814e7 R2 [49154576170](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49154576170) | Brasshaven PASS; Thornwall 17/20 journey stages PASS, Barkboar hunt FAIL; tannery and delivery NOT RUN |

Manually inspected S6 Brasshaven artifacts 16691793491 and 16693271269: narrow overlay gone, work no inactive map/pad. Both journeys on a4814e7 retained all six Scene modes PASS; desktop 1440×900 and narrow 390×844, zero horizontal overflow, trial-click and actual focus PASS. Thornwall artifact 16693011980 report: seven 1h waits and 13m11s from 10:46:49 to 18:00:00; Duskcap gathering completed at 18:00:44; visible ingredients verified; no diagnostics. All prior merchant, save/reopen and real timed recovery stages passed. No local execution (GitHub DNS unavailable), independent E4 or current Pages verification.

## Completed this pass

- DEV1: explicit loopback server opt-in, isolated QA account/session storage, visible banner, bounded diagnostic log, canonical atomic item grant, idle heal, active encounter victory via existing finalization, help/log. New focused tests and separate assisted Thornwall probe using two hides through rendered command, then ordinary downstream controls. Static default disabled. See [DEV1 toolkit](DEV1_QA_TOOLKIT.md).

- S6 runtime aedcf4b: corrected genuine guild entrance versus outdoor vendor narration/test; removed inactive work/travel map/pad; put narrow omnibox in flow; strengthened actual browser focus/reachability. Validated and manually inspected captures. Documentation closeout 34a9275.
- R4.4b runtime a4814e7: accepted commission exposes authored 18:00–24:00 Duskcap window; offers existing bounded command wait only when schedule is sole blocker and character is alive. Explicit waiting is not recovery. Added E2 test (resin fixture only, real travel/wait/Duskcap harvest) and ordinary rendered browser action checks. No changes to ecology, production, combat or time ownership.
- Actual glove field materials stage passed. New blocker discovered in real combat; not papered over or mistaken for a test-selector issue.

## Open blockers

- Natural Barkboar hunt remains failed (artifact 16693011980; 0/48 HP vs 94/102). Not a defect on loss alone, no balance adjustment or forced natural progression. Natural economic hide access not established.
- DEV1 assisted browser downstream result pending; no claim of tannery or delivery success until exact evidence. No independent E4 or maturity acceptance.

## Next bounded action

Refresh exact main and CI; inspect DEV1 focused tests and assisted artifact dev1-thornwall-qa, fix only directly observed issues in QA command boundary or ordinary downstream controls. Verify real tannery work, commission credit, 68 gil and reopen. Keep unassisted evidence separate. Do not launch T1/C1 or alter enemy stats in this packet.

## Continuity and durable design

- [Development direction](DEVELOPMENT_DIRECTION.md), [world identity policy](WORLD_IDENTITY_AND_CONTENT_POLICY.md), [roadmap](ROADMAP.md), [version protocol](VERSIONING_AND_RELEASE_ROADMAP.md) and [execution pipeline](EXECUTION_PIPELINE.md) remain authoritative.
- [Adaptive Scene](ADAPTIVE_SCENE_IMPLEMENTATION_PLAN.md): one focal context, actual known world facts, single map/action bar, optional pursuits, bounded Chronicle. No invented weather, NPC presence or hidden knowledge; no new clock or save family.
- [Journal, recovery and continuous combat](JOURNAL_AND_CONTINUOUS_COMBAT_DIRECTION.md): recovery follows real timed actions/treatment; one canonical simulation clock, individual automatic attack cadence, symmetric initiative, queued actions and eventual learned tactics. C1–C4 not implemented; existing manual Attack/Wait retained until the bounded combat pilot.
- [Trade/workshop/Builder](TRADE_AND_WORKSHOP_ARCHITECTURE.md): broad crafts, branches and focuses, character mastery independent of actual facility capabilities, Builder as project assembly role. T1 unstarted.
- Closed evidence: [R4.2 save integrity](R4_2_SAVE_INTEGRITY_AND_CONNECTIVITY.md), [R4.3 merchant connectivity](R4_3_MERCHANT_CONNECTIVITY.md) and Brasshaven R4.4a forge chain verified E2/E3 for recorded scenarios. Do not restart those audits unless current evidence materially diverges. Original live account not migrated.
- No broad Q2/Crownfields, content census expansion, world-edge or independent roadmap restart. Work directly on main per AGENTS.md, keep original-world naming, deterministic time, single owners, provenance and strict current-schema pre-alpha posture.
- Historical evidence and previous pass detail: [full handoff as of 6df4157](https://github.com/vagabond1215/ffxi-text-rpg/blob/6df4157aafdd3ea1d344332c2f094b35f9e65668/docs/THREAD_HANDOFF.md), [historical engineering checkpoint](https://github.com/vagabond1215/ffxi-text-rpg/tree/ef12c76903aab4837d36f44d50aa2270712b88e4). Consult only for relevant evidence; neither supersedes current status.

## Standard new-thread restart prompt

Continue Hearth & Horizon exclusively in `vagabond1215/ffxi-text-rpg`. Read AGENTS.md, docs/THREAD_HANDOFF.md and docs/EXECUTION_PIPELINE.md, then the remaining required authorities. Refresh actual main and exact-head CI; reconcile any stale evidence. Execute the immediate next bounded action in the handoff, preserving approved design, version and repository scope. Validate what actually ran, record blockers and pending results, and update the rolling handoff and applicable pipeline before concluding every pass. Do not repeat closed discovery or start unrelated deferred work.
