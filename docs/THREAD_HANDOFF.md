# Thread Handoff

> Applies only to [vagabond1215/Hearth-and-Horizon](https://github.com/vagabond1215/Hearth-and-Horizon). Follow [AGENTS.md](../AGENTS.md), refresh both tips and check the exact evidence targets.

## Checkpoint

2027-01-02 · Published DEV.WG.2e on main. Verified the fast-forward from 17298c3a7519d6d93a65331517ac0cba0a65c080 to 1542b8d31c7edd7a9eb6216dcad6fc24da1f56d9 with `git ls-remote`. The two commits are implementation 395000fa1ab14341e0eac49a8089d9433d32d1f4 and its documentation and assignment successor. No open PRs at intake. This publication record follows the hosted evidence target.

Hosted evidence: 1542b8d31c7edd7a9eb6216dcad6fc24da1f56d9 | Check 53272357538 | Job 164975793475 | success

```text
Product:       0.1.4-prealpha
Package:       0.1.4-prealpha
Account Save:  5
Game State:    25
Data:          104
Benchmark:     3
```

## Current assignment

Assignment: PlayableSlice | PS2.c.1a.3 | active

**DEV.WG.2e COMPLETE locally and published. PS2.c.1a.3 explicitly selected.** Connector preparation only until native execution is authorized. [Operating limits](INTEGRATED_WORLD_GENERATION_PLAN.md#devwg2e-implementation-and-operating-limits) and [queue](EXECUTION_PIPELINE.md#settlement-generation-evidence-through-devwg2e) supersede the old generator-disabled, seven-SVG and DEV.WG.2a–d next-action notes. PS2.c remains unfinished. First Playable remains unaccepted.

## Validation

PS2.c.1a.3 connector checkpoint `ed384eb1af917a1b3a6b3af967527b679f3a4d12`: source edits and regression test published; Check 53341418901 failed before tests on inconsistent assignment metadata; Spatial Preview 53341418973 passed. Assignment authorities synchronized; all five hosted workflows passed on 2d7517c925bcb08c050eaccff941e9b869c9da51, Check 53341686647 job 165197366719 confirmed audit and unknown-versus-zero regression PASS. Native generation NOT RUN. Integrated adapter and regression published through 8f94da97da078110e73d652fc82b13616cb1f962; Check 53346570674 job 165211134440 PASS 1486/1486 on 896882e7; R1, Spatial and Mistmere PASS, R2 running at inspection. Final engineering checkpoint f754851b01f1a875c2596bd7b3df96c5079d0940: Check 53359784250 job 165253617739 PASS 1489/1489 including unknown-population detail stop; R1 53359784823 and Spatial 53359784301 PASS; Mistmere 53359784240 and R2 53359784302 running at inspection. Native artifact export and visual review NOT RUN. Evidence below is retained DEV.WG.2e evidence, not validation of this checkpoint.

E1/E2 PASS for the contracts, integrated fixtures and state probes. E3 PASS for fresh, local Chromium interaction through the login controls. Direct adapter calls and timing probes support engineering evidence only. E4/E5 NOT RUN. No continuous player journey or phase acceptance is inferred.

- Hosted on `1542b8d3` · [Check](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/53272357538/job/164975793475) passed audit, 1,484/1,484 tests with zero skips, census, benchmark and sampled benchmark. [Spatial Preview](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/53272357577) passed desktop and mobile and uploaded [evidence](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/53272357577/artifacts/18454024541). [R1](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/53272357568) and [Pages build and deployment](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/53272356074) passed.
- [R2 fresh character](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/53272357532/job/164975793764), [Mistmere fishing](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/53272357635) and [Mistmere villages](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/53272357604) passed on `1542b8d3`. R2 includes assisted manufacturing and copper checks alongside ordinary journeys. The advanced Barkboar diagnostic passed and remains nonblocking. No hosted regression required a repair.
- Windows, Node 24.14.1. Initial check passed 1,467/1,468. The Markdown comparison failed on CRLF. With LF, all 1,468 passed, including the original comparisons. Focused successor checks passed 108/108. At 395000fa, `npm run check` passed audit, 1,484/1,484 tests with no skips, census, Benchmark 3 and three-sample benchmark. `npm run hardening` passed 2/2 lifecycle tests and sampled benchmarks.
- Protected Broad Bench seed 5905836 passed deep JSON equality and exact SVG equality. Frame 96 × 96 at 10 m, 3 districts, 17 sectors, 125 street edges, 91 addresses, 19 POIs, 10 connections and 5 portals. No changes to pinned data.
- Extended [sweep](../tests/developerSettlementSweep.test.js) passed 15/15 tests. Thirteen fixtures × 16 seeds (0–12, 42, 123456789 and 4294967295) gave 208 deterministic outcomes. 125 met capacity, 52 reached depth limits, 16 reached footprint limits and 13 exhausted terrain. Two coastal road rejections (7, 10) reproduced independently with failed corridor checks. Generation median/p95 8.33/26.55 ms. For 206 results, combined result and building-layer string rendering median/p95 1.32/2.64 ms.
- Separate 128 × 128, seed 42, million-person stress requests replayed. Two reached 33 attempts (urban 1,661 ms, six-feature terrain 546 ms). Excessive plot subdivision and steep road requests failed explicitly. These are local observations without a timing gate.
- Native [Spatial Preview](../scripts/browserSpatialPreview.mjs) passed in Chromium at 1280 × 900 and touch-emulated 390 × 844, QA off. Both exercised login navigation, invalid and infeasible requests, the 27-person village edit, multiple features and biomes, density, architecture, ten layers, overlay, zoom/pan/reset, comparison, JSON download, invalid import, replay, worker cancellation and disposal, database navigation and close. No page or console errors, horizontal page overflow or observed storage writes. Cookies, local/session storage and IndexedDB catalog were unchanged. A separate mounted app also preserved serialized game state, session and character list, rejected a gameplay intent and was destroyed. Separate R1 fresh and returning character baseline passed 15/15 with zero diagnostics.
- Local artifacts in `artifacts/browser-spatial-preview/` include `report.json`, city exports, controls, village, density, biome, building and hydrology captures. Visually inspected representative desktop and mobile screenshots. Baseline, focused, extended sweep, stress and Check logs in `artifacts/browser-baseline/dev-wg-2e/`. Evidence directories are ignored. Local browser commands used the available Playwright 1.62.1 and cached Chromium 159.0.8154.6 via a Node preload. Hosted tooling is separate. No independent human E4, soak or phase acceptance.

| Frame | Generation ms | Markup + parse ms | Submit to two animation frames ms | Result elements |
| --- | --- | --- | --- | --- |
| 8 × 8 | 1.1 / 1.0 | 1.0 / 1.1 | 24.9 / 26.1 | 141 |
| 48 × 48 | 110.5 / 115.7 | 1.8 / 2.3 | 122.8 / 136.2 | 174 |
| 128 × 128 | 410.8 / 441.9 | 5.0 / 5.3 | 500.7 / 493.2 | 163 |

Desktop / mobile. Generation and HTML parsing are separate Chromium reruns of the exported request. Submit timing covers the actual UI, including large-frame worker startup and delivery.

## Completed this pass

- Expansion checkpoint 76b703af: Check 53358277209 job 165248756025 PASS 1488/1488; R1, Spatial, Mistmere PASS, R2 running at inspection. 24 new edges, 34 net frontage cells, 85 additional estimated residents versus 65, 141 attached plots versus 107, one 149-cell road component, zero unattached or protected overlap. Two corridors rejected. Remaining quotas unmet: residential 232, commercial 46, industrial 106, civic 46. Retain optional trial, not canonical adoption. CLI now accepts `--maximum-edges 24` appended to both replay commands; baseline remains default zero. Added positive improvement assertion and unknown-population detail regression through cfc4ab33, hosted successor pending. Native visual review, exact artifact replay, junction/dead-end suitability and unresolved authored requirements remain open. Do not increase road budget without a new physical requirement.

- Corrected baseline df8db661: Check 53355903974 job 165241047732 PASS 1487/1487; R1, Spatial, Mistmere PASS, R2 running at inspection. 65 additional estimated residents, 107 attached plots (65 residential/14 commercial/15 industrial/13 civic), zero unattached or protected overlap, one 125-cell road component; 485/658 requested land cells unmet. Added optional bounded straight local frontage extensions (24-edge trial, default zero), same-district dry terrain and sampled 2m corridor/20% grade screen, positive net frontage gain, road land deducted, deterministic comparison and overlay. Existing road attachment endpoints may be reused; new road cells cannot occupy protected cells. Junction turning and dead-end suitability unresolved. Hosted trial through 046d0aed pending; do not adopt expansion unless actual metrics improve. Native export and detail-mode regression remain outstanding.

- All five hosted workflows PASS on d26b4b07460ea7baac2ccf20041c43e25634eeb5; Check 53350092798 job 165222405039, 1487/1487. Physical candidate NOT accepted: 325 protected cells, zero overlap, one 125-cell road component, 329 residential plots without frontage, zero additional residential capacity, 107 attached nonresidential plots, zero civic cells. Root cause: fixed allocation priority exhausts scarce frontage before residential/civic. Added opt-in frontage-balanced allocation, retaining default independent behavior, explicit unmet quotas and all reservations; pinned adapter opts in. Regression now requires positive additional residential capacity, civic allocation and zero unattached new plots. Successor through b247d6c8 pending hosted execution; no native run. Next inspect actual metrics before considering road expansion or acceptance.

- Evidence checkpoint 71ec4dc1: Check 53348241433 job 165216453912 PASS 1487/1487, including nonempty yield and deterministic overlay; R1, Spatial and Mistmere PASS, R2 running at inspection. Retained explicit scenario `docs/map-pilots/brasshaven-integrated-development-scenario.json` (illustrative only), raster graph component and plot attachment diagnostics, metric plot bounds regression and hosted comparison log through f7c4079e. Successor execution pending. Native replay commands: `node scripts/previewBrasshavenIntegrated.mjs --scenario docs/map-pilots/brasshaven-integrated-development-scenario.json --out-dir artifacts/brasshaven-integrated-a` and same command with `artifacts/brasshaven-integrated-b`; compare all three outputs byte-for-byte, inspect SVG and unresolved requirements. No legal connectivity claim.

- Added deterministic comparison summary, full-frame SVG overlay, nonempty-yield and replay assertions, guarded export CLI (`node scripts/previewBrasshavenIntegrated.mjs --scenario <json> --out-dir artifacts/<new-directory>`). CLI checks exact pinned frontage JSON and SVG before writing new files. Hosted successor and native export/visual inspection pending. Frontage counts are local geometric attachment diagnostics, not proof of legal or global connectivity.

- Added separate pinned Brasshaven integrated candidate adapter and regression. Reuses existing frontage and spatial generation, protects road/infrastructure/access/parcel/address/anchor cells, allocates only remaining eligible land under explicit capacity-only scenario, reports additional estimated residential capacity rather than actual population. No protected asset changes. Test scenario values are illustrative, not authored demographics. Comparison overlay and native inspection remain open.

- Added explicit null population support in capacity, allocation and detail generation; unknown target stops at initial footprint with `population-target-not-evaluated`, not a false success. Added unknown-versus-zero allocation/capacity regression. Numeric behavior unchanged by design, pending tests. No protected reference edits. Independent sandbox rejects pinned identity; reuse pinned spatial projection rather than bypassing sandbox safeguards.

- Published both original commits intact, verified the remote branch and reviewed exact-SHA hosted results. No candidate adoption, runtime integration or phase promotion.

### Retained implementation evidence

- Fixed stale preset submission, unavailable generator choices, reserved default seed, hidden settings validation and rounded 22° terrain accounting. The default city uses two districts to exercise a screened connection. A village starts with one.
- Added bounds, catchment controls, selected states, per-use settings, capacity, climate and allocation diagnostics, a single selected map, comparison and versioned replay. Deferred nonresidential plotting until footprint selection. Added a 50,000-plot limit and [worker ownership](RESOURCE_LIFECYCLE.md#developer-settlement-sandbox) at 4,096 cells.
- Preserved exact renderer assertions by specifying LF for the existing structural Markdown snapshot. Kept its Git blob unchanged. Updated the browser workflow's test driver, fixtures, plan, assignment metadata and handoff.

## Open blockers

None for local DEV.WG.2e acceptance. One district has no road. Two districts can have no feasible connecting corridor. A successful population estimate leaves unmet biome, land-use, frontage or infrastructure targets visible. Flood and wetland screens are provisional. Freshwater, actual occupancy, economy, movement, service eligibility and canonical adoption remain separate. Large requests require module workers. Human visual and gameplay review remain open before dependent adoption.

## Next bounded action

Continue selected PS2.c.1a.3 only. Connector engineering preparation complete; verify outstanding hosted runs and await explicit owner authorization for native execution. Run the baseline and 24-edge expanded exports twice each in fresh artifacts directories, compare candidate.json, comparison.json and overlay.svg byte-for-byte, verify pinned JSON/SVG parity, visually inspect protected geometry, frontage, junctions, dead ends and unresolved authored requirements. Record exact SHA, commands, results and artifact paths. Do not increase road budget or invent population targets. If a concrete defect is found, repair only within this unit; otherwise record candidate-only disposition and stop before dependent adoption. Read [manifest](map-pilots/brasshaven-generation-source-manifest.json), [baseline](map-pilots/PS2_C1A1_GENERATION_BASELINE.md), [plan](INTEGRATED_WORLD_GENERATION_PLAN.md) and [locality sequence](PS2_C_CONTEXTUAL_SPATIAL_LOCALITY.md). Generate and inspect the integrated pinned Brasshaven physical candidate against the reference. Record deterministic diffs, unresolved requirements and visual evidence. Stop on parity drift before modifying protected assets. No promotion or gameplay adoption. DEV.WG.3, later PS2.c work, world/region generation and the Momentum/Stamina lane require their own selection.

## Continuity

Maintain the [owner operating policy](EXECUTION_PIPELINE.md#owner-operating-policy-2026-12-28). No scheduled monitoring. Geography, perception, knowledge, legal movement and actions have distinct owners. Preserve G1–G6, authored constraints, save boundaries, unassisted journey gates and the PS2.c.0 review hold. No automatic 04b/04c or recovery integration.

The [pre-closeout handoff](https://github.com/vagabond1215/Hearth-and-Horizon/blob/17298c3a7519d6d93a65331517ac0cba0a65c080/docs/THREAD_HANDOFF.md) preserves prior evidence and decisions, including [preservation and integration](https://github.com/vagabond1215/Hearth-and-Horizon/blob/17298c3a7519d6d93a65331517ac0cba0a65c080/docs/THREAD_HANDOFF.md#preservation-and-integration), [Momentum and Stamina](https://github.com/vagabond1215/Hearth-and-Horizon/blob/17298c3a7519d6d93a65331517ac0cba0a65c080/docs/THREAD_HANDOFF.md#owner-approved-momentum-and-stamina-direction-2026-12-28) and [generator history](https://github.com/vagabond1215/Hearth-and-Horizon/blob/17298c3a7519d6d93a65331517ac0cba0a65c080/docs/THREAD_HANDOFF.md#devwg2a-extraction-checkpoint-validation-pending). Historical next actions are superseded.

### Owner first-entry UI feedback (2026-12-27)

[Original observations and subsequent interface decisions](https://github.com/vagabond1215/Hearth-and-Horizon/blob/17298c3a7519d6d93a65331517ac0cba0a65c080/docs/THREAD_HANDOFF.md#owner-first-entry-ui-feedback-2026-12-27) remain in force. Separate recipe knowledge from available work. Preserve contextual perception and avoid leaking unknown places or access.

## Standard Restart

Read AGENTS and the current authorities in order. Verify live main, local changes, open PRs and exact checks. DEV.WG.2e is complete-local. PS2.c.1a.3 is active; resume the next bounded action above. Preserve candidate-only authority.
