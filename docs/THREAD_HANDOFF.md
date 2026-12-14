# Thread Handoff

> Repository: `vagabond1215/ffxi-text-rpg` only. Rolling current-state snapshot; follow AGENTS.md and refresh actual main and exact-head CI every pass.

## Checkpoint

Updated 2026-12-13 (local date). Inspected exact implementation/harness head `13747cbc6a10030956edbfdc84ef62aa254e03ae`; runtime changes last made on `9c1c13e`. Check 49207446292 PASS 969/969, R1 49207446247 PASS, R2 49207446219 FAIL solely retained natural Barkboar hunt. No open PR. This is a documentation-only evidence closeout; no runtime or version change.

```text
Product:       0.1.4-prealpha
Package:       0.1.4-prealpha
Account Save:  5
Game State:    21
Data:          87
Benchmark:     3
```

First Playable NOT ACCEPTED.

## Current assignment

**T2d COMPLETE (bounded engineering: E2 + separately labeled QA-assisted browser).** T1 and T2a/b/c retained; broader T2 is not complete. No further tranche implemented, no maturity promotion, no new mastery, Builder or combat pilot.

## Validation

Exact `13747cbc6a10030956edbfdc84ef62aa254e03ae`:
- [Check 49207446292](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49207446292), job 151379046262: audit, all 969/969 tests, census, benchmark and sample PASS. Mechanics-scale NOT READY diagnostic retained. Both named T2d tests passed: independent facility capabilities and existing proficiency owners; two separately smelted/salvaged lots with nested ancestry and active-work reopen.
- [R1 49207446247](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49207446247) PASS.
- [R2 49207446219](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49207446219), job 151379046289: ordinary Brasshaven PASS (17/17 including setup, 62 actions, artifact 16715247987); natural Thornwall FAIL (24 PASS, 1 FAIL, 2 NOT RUN, reason “Barkboar hunt not won in ordinary combat”, artifact 16715133522); DEV1 assisted Thornwall PASS (255 actions, both t2bGarments and t2cComposite PASS, artifact 16715536167); ordinary T2a market PASS (179 actions, artifact 16714589760); separate T2d Brasshaven QA PASS (9/9 including setup, 31 actions, [artifact 16715228275](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49207446219/artifacts/16715228275)). All five reports show empty diagnostics.
- Inspected the copper report JSON emitted in hosted job logs, plus artifact metadata (ZIP/screenshot contents not independently opened). Isolated QA storage keys only. Exactly two raw grants (4 Redstone Copper Ore, 2 Starfen Reed Fiber); normal orientation, Look for Selka Aurum, Go to, Enter, actual venue and Market Ring Fine-Metal Studio recipe labels. Seven completed jobs in order: smelt 300s and 295s; clasp 231s and 227s; salvage 120s and 119s; remelt 223s. One-scrap rejection and intermediate counts passed through harness. Reopened Day 1 08:29:15 with 1 ingot, 0 scrap, 0 clasp, 0 ore, 0 fiber. Nested provenance verified in focused E2, not displayed by browser. QA is not E3 natural recycling procurement or E4 human evidence.
- Local `git ls-remote` retried and failed `Could not resolve host: github.com`; no local executable tests or browser. Hosted evidence only.

Prior T2d: `9c1c13e` Check/R1 PASS; R2 extended QA failed at Crownward district search. `13747cb` isolated copper in fresh Brasshaven and restored Thornwall QA. See [T2d ledger](T2D_INTRODUCTORY_COPPER_RECYCLING.md) and [previous handoff](https://github.com/vagabond1215/ffxi-text-rpg/blob/13747cbc6a10030956edbfdc84ef62aa254e03ae/docs/THREAD_HANDOFF.md) for detailed historical evidence.

## Completed this pass

- Verified actual main, exact hosted CI and logged reports, focused tests, seven-job sequence, persistence and retained regressions. Closed T2d and reconciled pipeline, trade architecture and T2d ledger. No runtime files changed.
- Prior T2d implementation: Data 87, four existing classified recipes, explicit metal recovery at three facilities, actual facility guard and copper referral; no costs, durations, gains, tools or save changes. Test-only separation of copper QA from Thornwall retained garment/composite coverage.
- Earlier completed T1, T2a/b/c evidence remains in [T1 pilot ledger](T1_TRADE_WORKSHOP_PILOT.md), [T2a](T2A_ELDERWOOD_LEATHERWORK.md), [T2b](T2B_LEATHER_GARMENTS.md), [T2c](T2C_ELDERWOOD_COMPOSITE.md) and immutable prior handoff above.

## Open blockers

- Natural Barkboar loss remains legitimate observed gameplay evidence, not a T2d defect. Ordinary glove market acquisition/delivery E3 passed; no independent E4, natural garment/composite/recycling procurement E3, dynamic merchant stock, full trade scale readiness or First Playable acceptance.
- Local DNS unavailable; exact hosted tests and scripted browser evidence suffice for bounded engineering closeout only. No independent screenshot review of new artifact.

## Next bounded action

T2d is closed. On the next explicit continuation, select and document one coherent remaining T2 classification tranche using [trade/workshop architecture](TRADE_AND_WORKSHOP_ARCHITECTURE.md), existing catalog and facility coverage. Candidate: copper wire and its immediate existing metalworking dependencies; confirm source/sink, facility capability/grade, real entry, tools, skill and ordinary acquisition before selecting scope. If that chain is not coherent, record the actual candidate and blocker instead; do not bulk reclassify alloying, iron/steel or specialist recipes. Selection/coverage packet only until the next work order authorizes implementation. T3/T4/C1, broad content expansion and phase promotion remain deferred.

## Continuity and durable design

- [Development direction](DEVELOPMENT_DIRECTION.md), [world identity policy](WORLD_IDENTITY_AND_CONTENT_POLICY.md), [roadmap](ROADMAP.md), [version protocol](VERSIONING_AND_RELEASE_ROADMAP.md) and [execution pipeline](EXECUTION_PIPELINE.md) remain authoritative.
- [Adaptive Scene](ADAPTIVE_SCENE_IMPLEMENTATION_PLAN.md): one focal context, actual known world facts, single map/action bar, optional pursuits, bounded Chronicle. No invented weather, NPC presence or hidden knowledge; no new clock or save family.
- [Journal, recovery and continuous combat](JOURNAL_AND_CONTINUOUS_COMBAT_DIRECTION.md): recovery follows real timed actions/treatment; one canonical simulation clock, individual automatic attack cadence, symmetric initiative, queued actions and eventual learned tactics. C1–C4 not implemented; existing manual Attack/Wait retained until the bounded combat pilot.
- [Trade/workshop/Builder](TRADE_AND_WORKSHOP_ARCHITECTURE.md): broad crafts, branches and focuses, character mastery independent of actual facility capabilities, Builder as project assembly role. T1 bounded pilot complete; T2a–d bounded engineering complete; independent trade/branch/focus mastery and ranks still T3.
- Closed evidence: [R4.2 save integrity](R4_2_SAVE_INTEGRITY_AND_CONNECTIVITY.md), [R4.3 merchant connectivity](R4_3_MERCHANT_CONNECTIVITY.md) and Brasshaven R4.4a forge chain verified E2/E3 for recorded scenarios. Do not restart those audits unless current evidence materially diverges. Original live account not migrated.
- No broad Q2/Crownfields, content census expansion, world-edge or independent roadmap restart. Work directly on main per AGENTS.md, keep original-world naming, deterministic time, single owners, provenance and strict current-schema pre-alpha posture.
- Historical evidence and previous pass detail: [full handoff as of 6df4157](https://github.com/vagabond1215/ffxi-text-rpg/blob/6df4157aafdd3ea1d344332c2f094b35f9e65668/docs/THREAD_HANDOFF.md), [historical engineering checkpoint](https://github.com/vagabond1215/ffxi-text-rpg/tree/ef12c76903aab4837d36f44d50aa2270712b88e4). Consult only for relevant evidence; neither supersedes current status.

## Standard new-thread restart prompt

Continue Hearth & Horizon exclusively in `vagabond1215/ffxi-text-rpg`. Read AGENTS.md, docs/THREAD_HANDOFF.md and docs/EXECUTION_PIPELINE.md, then the remaining required authorities. Refresh actual main and exact-head CI; reconcile any stale evidence. Execute the immediate next bounded action in the handoff, preserving approved design, version and repository scope. Validate what actually ran, record blockers and pending results, and update the rolling handoff and applicable pipeline before concluding every pass. Do not repeat closed discovery or start unrelated deferred work.
