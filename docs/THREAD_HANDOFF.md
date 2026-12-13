# Thread Handoff

> Repository: `vagabond1215/ffxi-text-rpg` only. Rolling current-state snapshot; follow AGENTS.md and refresh actual main and exact-head CI every pass.

## Checkpoint

Updated 2026-12-13, validated runtime `a4814e78c08f3f9a4ec59d87922fea268e9ac4f7`. This is a documentation-only closeout; refresh actual main and exact-head CI on restart. No open PR observed in this session.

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

**COMPLETE (representative E2/E3): S6 adaptive Scene stabilization. COMPLETE (E2/E3): R4.4b Duskcap schedule reachability. BLOCKED: R4.4b full glove chain at Barkboar combat readiness.** T1 gated; C1 unstarted; S7 authority-dependent.

## Validation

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

- S6 runtime aedcf4b: corrected genuine guild entrance versus outdoor vendor narration/test; removed inactive work/travel map/pad; put narrow omnibox in flow; strengthened actual browser focus/reachability. Validated and manually inspected captures. Documentation closeout 34a9275.
- R4.4b runtime a4814e7: accepted commission exposes authored 18:00–24:00 Duskcap window; offers existing bounded command wait only when schedule is sole blocker and character is alive. Explicit waiting is not recovery. Added E2 test (resin fixture only, real travel/wait/Duskcap harvest) and ordinary rendered browser action checks. No changes to ecology, production, combat or time ownership.
- Actual glove field materials stage passed. New blocker discovered in real combat; not papered over or mistaken for a test-selector issue.

## Open blockers

1. R4.4b Barkboar fight: level-1 Vanguard with Bronze Sword/Leather Vest and repeated real field rest defeated at Day 1 18:40:52, HP 0/48 vs Elderwood Barkboar 94/102. Final events show player cuts 4 damage, enemy hits 12–14. Browser reports “Barkboar hunt not won in ordinary combat.” Exact artifact 16693011980; no direct state injection or material grant. Do not claim the hide chain passed.
2. No verified sufficient ordinary combat preparation route yet. Existing repeatable manageable field encounters award experience; Mara Venn is an authored level-4 companion recruitable at Timbercross Landing (not automatically present in West Elderwood). Both are candidates, not verified solutions. Existing command/action cadence may merit targeted diagnosis without starting a second clock or rewriting C1.
3. Actual two Barkboar hides, tannery practice/production and glove delivery/reopen remain unverified E3. T1 gated. Independent E4 and R5/0.2 acceptance pending.

## Next bounded action

Refresh actual main and exact-head CI. Investigate the observed Barkboar fight and prove an ordinary, adequately prepared hunt route using existing combat/progression/party and travel controls, not enemy stat nerfs or free items. Start with exact artifact, browserJourney.mjs glove Barkboar stage, populationEncounterEngine.js, combat readiness/turn authorities, playerOpportunityEngine.js training, companions.js and actual route to Mara if appropriate. Prefer legal preparation and meaningful readiness information rather than a mandatory quest route; preserve current one-clock architecture. Rerun through actual hide recovery, tannery binding/tanning/stitching and 68 gil delivery/reopen. If blocked, report the next exact blocker and evidence; do not start T1/C1 or speculative S7. No broad rediscovery.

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
