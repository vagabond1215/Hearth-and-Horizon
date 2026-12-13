# Thread Handoff

> Repository: `vagabond1215/ffxi-text-rpg` only. Rolling current-state snapshot; follow AGENTS.md and refresh actual main and exact-head CI every pass.

## Checkpoint

Updated 2026-12-13, S6 stabilization pass.

```text
Product:       0.1.4-prealpha
Package:       0.1.4-prealpha
Account Save:  5
Game State:    21
Data:          82
Benchmark:     3
```

- Starting runtime main: `6df4157aafdd3ea1d344332c2f094b35f9e65668`; during inspection governance-only main advanced to `141ee122b3eb437c194e38393e1c8fe758af4eb3`. No open PRs observed. Governance added mandatory rolling handoff; retained it. This implementation checkpoint uses that parent, and cannot cite its own resulting SHA. Resolve actual main on restart.
- Last fully green Check runtime: `a3d471050a68b37267e85c76e0d62477ca4a95ac`. No product, package, state, data or benchmark contract change. First Playable NOT ACCEPTED.

## Current assignment

**ACTIVE: S6 adaptive Scene stabilization.** S1–S5 implemented. Direct regression and visual corrections implemented this pass, exact-head validation pending. R4.4b glove journey BLOCKED at Duskcap schedule, then T1 gated. C1 and S7 unstarted.

## Validation

| Evidence | Observed |
|---|---|
| a3d4710 Check 49151620816 | PASS 952/952, audit/census/benchmarks; mechanics-scale NOT READY diagnostic |
| 6df4157 Check [49151922529](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49151922529) | FAIL 953/954; audit PASS, census/benchmarks skipped |
| 6df4157 R1 [49151922509](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49151922509) | PASS |
| 6df4157 R2 [49151922526](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49151922526) | Brasshaven PASS, Thornwall Duskcap FAIL; both all six Scene modes PASS at 1440×900 and 390×844, zero horizontal overflow; reopened commission Chronicle verified |
| 141ee12 Check [49153942608](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49153942608) | FAIL audit: missing literal Product and Game State lines in governance handoff; tests/census/benchmarks skipped. Restored contract lines here. |
| 141ee12 R1 49153942691, R2 49153942562 | In progress when inspected |
| This implementation | Exact-head Check/R1/R2 pending; local Git/Node browser execution unavailable (GitHub DNS); no latest Pages or independent E4 |

Manually inspected twelve Brasshaven Scene screenshots in R2 artifact 16691793491, not simply overflow metrics. Narrow fixed omnibox overlapped gameplay content/actions in full-page captures; work still displayed a secondary inactive movement/map panel. Desktop scene focal hierarchy and text generally coherent, no duplicate wilderness map. New visual evidence required after correction. Thornwall artifact 16691764036 available; its report confirms actual rest/HP increase, combat and other Scene transitions, merchant continuity. E3 not human acceptance.

## Completed this pass

- Fixed wrong entrance test fixture: Edrin Bale is GUILD, Nessa Woodmere is outdoor VENDOR (no separate entry). Tested actual entry/leave and outdoor approach/leave; presentation no longer calls an outdoor anchor an entrance. No locality-engine change.
- Removed inactive side exploration map/pad during Scene work/travel only; other views unchanged. Narrow command box now in document flow to avoid covering actions.
- Extended R2 Scene assertions for no idle movement during activity, trial-click reachability and actual focus of contextual controls at both viewport sizes, no fixed narrow command overlay. Not yet executed on this implementation.
- Restored exact handoff audit contract literals; kept the new rolling template. Updated adaptive Scene authority and pipeline evidence.

## Open blockers

1. Verify exact-head full Check/R1/R2 for this implementation, including guild fixture and real browser focus/reachability; inspect new screenshots before declaring S6 complete. No local test claim.
2. R4.4b: Duskcap Ring inactive at Day 1 10:46:57 after resin collection; preserve actual source schedule and provenance. Diagnose canonical gathering schedule and legitimate time/activity controls, then prove Barkboar hide recovery, tannery recipe/practice, delivery/reopen. No material grants or direct state injection.
3. Independent uncoached E4 and R5/0.2 acceptance remain outstanding.

## Next bounded action

Refresh actual main and exact-head Check/R1/R2. If new failure is directly related, repair it, rerun, inspect screenshot evidence and close S6 only when coherent. Then R4.4b is the selected next packet: actual Duskcap schedule/time reachability, then full glove E3. If blocked, record exact reason and stop; no T1/C1 or broad rediscovery. Relevant files: scenePresentation.js, domRenderer.js, css/style.css, tests/adaptiveScene.test.js, scripts/browserJourney.mjs; for manufacturing see R4_4_MANUFACTURING_REACHABILITY.md, playerContinuityEngine.js, resourceOpportunityEngine.js and gatheringWorkEngine.js.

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
