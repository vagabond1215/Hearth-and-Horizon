# Thread Handoff

> Repository: `vagabond1215/ffxi-text-rpg` only. This is the rolling current-state snapshot, not a historical progress log. Follow [AGENTS.md](../AGENTS.md) and refresh main and exact-head CI at every pass.

## Checkpoint

Updated 2026-12-13, documentation/governance pass.

| Contract | Current |
|---|---|
| Product / package | 0.1.4-prealpha |
| Account Save | 5 |
| Game State | 21 |
| Data | 82 |
| Benchmark | 3 |

- Last inspected runtime main: [6df4157aafdd3ea1d344332c2f094b35f9e65668](https://github.com/vagabond1215/ffxi-text-rpg/commit/6df4157aafdd3ea1d344332c2f094b35f9e65668). No open PRs observed.
- Last full green Check runtime: [a3d471050a68b37267e85c76e0d62477ca4a95ac](https://github.com/vagabond1215/ffxi-text-rpg/commit/a3d471050a68b37267e85c76e0d62477ca4a95ac).
- This handoff update is documentation-only; it does not repair the observed failing test or change runtime, schema, product version or maturity. Resolve actual main and its validation at restart; the documentation commit cannot cite its own resulting SHA.
- First Playable is **not accepted**. No independent E4 evidence or phase promotion. Historical 0.9 engineering labels are not current product maturity.

## Current assignment

**ACTIVE: S6 adaptive Scene stabilization.** The user approved the contextual main page. S1–S5 foundation is implemented. S6 has representative ordinary browser evidence but one failed automated entrance/venue test. Finish this bounded stabilization before returning to R4.4b. See [Adaptive Scene plan](ADAPTIVE_SCENE_IMPLEMENTATION_PLAN.md).

**BLOCKED: R4.4b Thornwall Forester Grip Gloves manufacturing reachability.** The journey reaches merchant trade and save/reopen, then stops because Duskcap Ring is inactive at the observed fictional time. Do not bypass schedules or grant materials to claim browser completion. See [manufacturing ledger](R4_4_MANUFACTURING_REACHABILITY.md).

## Validation

All results below are for the explicitly named runtime SHA, not for the later documentation update.

| Evidence | a3d4710 | 6df4157 (latest inspected runtime) |
|---|---|---|
| Check | [49151620816](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49151620816) PASS 952/952, audit/census/benchmarks | [49151922529](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49151922529) FAIL 953/954, one entrance/venue test; no full green Check |
| R1 | [49151620798](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49151620798) PASS | [49151922509](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49151922509) PASS; desktop/narrow zero horizontal overflow |
| R2 | [49151620778](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49151620778) Brasshaven PASS; Thornwall Duskcap FAIL | [49151922526](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49151922526) Brasshaven PASS; Thornwall Duskcap FAIL |

Latest R2 logs report all six Scene contexts (settlement, venue, wilderness, travel, activity, combat) PASS at desktop and 390px narrow width in both journeys, with zero horizontal overflow. Brasshaven completed its scripted journey; Thornwall stopped at glove field materials after merchant continuity. Screenshot artifacts were uploaded by R2; they were not manually inspected in this documentation pass. These are scripted E3 observations, not independent human acceptance. Latest complete census on a3d4710 reported mechanics-scale NOT READY (diagnostic only). Local runtime tests, latest Pages deployment verification and E4 not run here.

## Completed this pass

- Consolidated the existing handoff into a concise rolling snapshot with exact current CI evidence, blockers, dependency order and restart prompt.
- Made per-pass handoff maintenance mandatory in AGENTS.md; aligned pipeline restart instructions.
- No gameplay or test code edits. Preserved prior detailed handoff as an immutable Git history reference rather than duplicating it.

Recent implementation continuity: J1 landscape Journal cards, optional guide tips and compact section navigation; compact primary views; removal of generic Craft recovery in favor of actual timed rest actions; S1–S5 adaptive Scene, discovery-safe maps, canonical activity progress, actual combatants, event-derived Chronicle, up to three optional session-only pursuits; S6 browser transition probes and stale pursuit capacity correction.

## Open blockers

1. **S6 Check failure:** `tests/adaptiveScene.test.js:102`, "A reached entrance and an entered venue are distinct Scene observations": after `reachPoi(state, 'poi-sandoria-s-corua')` expected `settlement`, actual `venue`. Inspect `tests/helpers/localKnowledgeTestSupport.js`, `visitLocalityPoi` in `js/text/systems/localityEngine.js`, `requiresPoiEntryTransition` and the Nessa POI definition. Hypothesis: the chosen fixture is an open vendor with no separate entrance; confirm actual authority before correcting the test or runtime. Keep the entrance-vs-entered invariant for a real interior and avoid adding fake transitions to vendors.
2. **R4.4b R2:** Thornwall glove field materials step expects `Forage · Duskcap Ring`; card is blocked with "Duskcap Ring is not currently active." Inspect actual gathering schedule, current fictional time and available legal time/activity controls, then prove the ordinary material/hunt/tannery/delivery/reopen chain. Preserve source timing and provenance.
3. **Product acceptance:** independent uncoached play and broader R5/0.2 evidence remain outstanding; no maturity promotion.

## Next bounded action

1. Refresh main and exact-head Check/R1/R2. Reproduce and resolve the S6 entrance/venue failure using actual locality/knowledge authority. Verify all existing Scene tests and applicable browser regression, including screenshot readability, keyboard/focus and save/reopen where evidence permits.
2. End this pass with an updated handoff and exact evidence. Completion means a coherent S6 checkpoint with no directly related unresolved automated failure, not blanket R2 success.
3. Subsequent bounded work: R4.4b Duskcap and full glove journey. T1 remains gated on verified manufacturing reachability. C1 remains a separate approved combat packet, unstarted; select only when authorized. Broader S2/S4 narrative depth and S7 weather/camps/continuous-combat integration remain dependent on real gameplay owners. No automatic follow-on execution.

Relevant files: `js/text/ui/scenePresentation.js`, `gameViewModel.js`, `domRenderer.js`, `domApp.js`, `uiState.js` in that UI directory; `tests/adaptiveScene.test.js`, `scripts/browserBaseline.mjs`, `scripts/browserJourney.mjs`, `css/style.css`. For R4.4b see the manufacturing ledger and `js/text/systems/playerContinuityEngine.js`. Follow quality gates, performance budget and resource lifecycle authorities when applicable.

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
