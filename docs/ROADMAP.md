# Hearth & Horizon — Product maturity roadmap

Acceptance: 0.1 | first-playable | unaccepted

**Adopted 2026-12-12. Current stage: 0.1 Integrated Gameplay Prototype (pre-alpha).** First Playable is not yet accepted. This is the sole forward product milestone authority; the execution pipeline selects bounded work, and the handoff reports actual evidence. Historical engineering packets remain intact and reusable.

```text
Product:       0.1.4-prealpha
Package:       0.1.4-prealpha
Account Save:  5
Game State:    25
Data:          103
Benchmark:     3
```

Historical engineering checkpoint: `0.9.500.2` (Data 82), preserved at [ef12c769](https://github.com/vagabond1215/Hearth-and-Horizon/tree/ef12c76903aab4837d36f44d50aa2270712b88e4). Earlier phase labels refer to engineering packets, not achieved product maturity.

## Product promise and milestone law

One persistent person builds a life in an original connected fantasy world. Effort leads to mastery, efficiency, capability and greater ambition; adventuring, livelihood, social life, home and discovery reinforce one another. Fictional time, not needless real-world waiting, determines consequences. Preserve canonical state ownership, original content, provenance, and deterministic simulation.

A milestone is earned through a player-facing outcome, not file count, test count, census target, elapsed time or completion of an isolated subsystem. A completed technical packet is not a completed gameplay phase. No percentage-complete estimates from version numbers. Existing implemented capabilities are assets, not proof of maturity. No phase promotion without a written evidence review and explicit user approval; no automatic implementation of later packets.

## Evidence ladder and acceptance record

- E0: design only. E1: unit/contract proof. E2: integrated engine flow (including seeded fixtures). E3: real browser, ordinary controls, fresh profile, no injected state. E4: independent human play with observed comprehension, meaningful choices, engagement and recovery. E5: repeated release-like operation, compatibility, accessibility and soak evidence.
- Report evidence per criterion: PASS / FAIL / NOT RUN / BLOCKED, exact commit/build, environment, origin, scenario, steps, observed outcome, screenshots/logs if relevant, reproducible defects and retest results. Never promote from E1/E2 alone. E3 tests supplement rather than replace E4. A test helper may isolate mechanics but may not satisfy a player journey gate.
- Severity: P0 crash, loss/corruption, security exposure, irreversible softlock; P1 core journey blocked or unexplained essential action; P2 significant friction/balance; P3 polish. P0/P1 affecting the candidate experience block exit; lower issues require explicit disposition. Record both scripted and uncoached results. No developer hints, console commands, known-POI injection, direct travel/engine calls, seeded equipment or modified storage in acceptance.
- First-play sessions use a throwaway browser profile and local-only credentials (prototype authentication is not secure); never reuse real passwords. Preserve real saves. Record actual active play duration, fictional days, steps, backtracks, dead ends, decisions, and durable gains. Proposed session lengths below are minimum study scopes, not estimates of development time. Reassess if evidence warrants; do not weaken gates to match current behavior.

## Phase map

| Product phase | Player-facing outcome | Exit evidence |
|---|---|---|
| 0.0 Genesis | Vision and technical feasibility | Historical engineering evidence; no retroactive claim of original acceptance |
| **0.1 Integrated Prototype** | Establish honest baseline and repair one ordinary journey | Baseline and blocker ledger; first-play path verified for 0.2 entry |
| 0.2 First Playable | Complete accessible fresh-character adventure and livelihood loop | E3 + E4, one origin, 60–120 minute study, save/reload and follow-on goal |
| 0.3 Vertical Slice | Representative polished regional experience | E3 + E4, replay with two meaningful paths, 2–4 hour study |
| 0.4 Connected Gameplay | Multiple viable paths and regional continuity | E3 + E4, two or more connected routes, multi-day persistence |
| 0.5 Early Alpha | Sustained character development with meaningful goals | E3 + E4, multiple sessions/players, initial balance |
| 0.6 Expanded Alpha | Broader world/livelihoods and longer-horizon ambitions | E3 + E4, cross-region economy and extended sessions |
| 0.7 Feature Complete Alpha | All release-critical promises present end to end | E3 + E4, scope closure, cross-system acceptance |
| 0.8 Beta | Usable, balanced, supported saves and content-complete scope | E3–E5, compatibility, accessibility, security, playtest evidence |
| 0.9 Release Candidate | Frozen release scope, reliable deployment and recovery | E5, release rehearsal, zero blockers, rollback evidence |
| 1.0 Release | Supported coherent game | Release approval, operational support and known-issues record |

## Dependencies and open decisions

The [system inventory](SYSTEM_CATALOG.md#technical-maturity-inventory) records engineering coverage. This roadmap owns acceptance. The [pipeline](EXECUTION_PIPELINE.md) and [handoff](THREAD_HANDOFF.md) identify authorized work and tested revisions. A target in the inventory identifies a useful review point, without making every optional feature a phase prerequisite.

### Modernization and publication

| Order | Dependency and status | Evidence needed to close |
|---|---|---|
| 1. Preserve the baseline | M0–M2 reconciled locally. B0 verified the checkout, recovery evidence and three LF-sensitive map snapshots. | Keep exact evidence for each revision. Recheck retained materials before relocation. The LF fix must preserve generated bytes, geometry and tests. |
| 2. Establish coverage | M3 traces owners to consumers and tests. M4 maps gaps to the existing phases and reconciles Data 101 descriptions. | Check manifest revisions, source links and local gates. Keep historical results separate from the unpublished tree. |
| 3. Validate governance | M5 and M6 closed locally. The offline audit checks current contracts, source references and evidence structure. | [Decisions and debt](EXECUTION_PIPELINE.md#decisions-and-debt) remain separately gated. Local checks establish no hosted or human acceptance. |
| 4. Reconcile publication | Independently gated. A local pass cannot establish remote integration. The former Pages path returns 404. | Compare current tips, account for every unpublished commit, confirm the intended URL, external references, recovery procedure and publication permission. If authorized later, check the exact published SHA, project workflows, deployment and assets. Hold on drift or missing authority. |

Local evidence review can continue while publication is held. Geography recovery has its own dependencies. Preserve the R3a design and 18 synthetic cases for independent review before any separately selected CP-02/R3b evaluation. Resolve coordination conflicts without overwriting current work. Physical map review and movement permission remain distinct decisions. No recovery integration, ecology activation, gameplay changes or deployment follows from this plan.

### From the prototype to First Playable

1. **Choose the study build and origin.** Record SHA, contracts, browser and device. Use original [world identities and provenance](WORLD_IDENTITY_AND_CONTENT_POLICY.md). Preserve one continuous character and learned skills. Respect actual equipment, resources, local knowledge and service availability.
2. **Trace one continuous journey.** R1 baseline and FJ-06 engineering evidence inform the study. R2 must connect orientation, first contact, travel, gathering or trade, useful work, danger, recovery, a resolved commitment and durable progress on one ordinary profile. Record the player's reason for the next action. Separate sessions and assisted copper or manufacturing fixtures cannot establish continuity.
3. **Triage observed gaps.** R3 compares visible actions with the underlying owners. Separate an unavailable action from a misunderstood choice and a legitimate defeat. If a P0/P1 blocks the path, stop acceptance, preserve reproduction steps and select only the necessary R4 repair separately. Retest the failed step and its downstream consequences on the repaired build.
4. **Review the whole experience.** R5 requires the fresh-profile regression, keyboard and narrow-screen checks, save/close/reopen comparison and independent uncoached study below. Record P2/P3 dispositions, observed choices and follow-on ambition. Bring the evidence to the owner for a phase decision. First Playable remains unaccepted.

### Owner-selected conclusive First Playable goal (2026-12-27)

After the current E.6C research pilot, prioritize a functional, connected adventure and livelihood experience over additional subsystem breadth. One ordinary fresh character must be able to create a profile/character, enter and resume play, navigate town, discover and interact with NPCs and services, accept and complete quests, buy and sell, equip supplies, travel and explore, fight, recover, personally hunt and harvest, gather resources, craft useful goods and retain progress across close/reopen. These activities must be reachable through ordinary controls, with meaningful choices and understandable feedback. A continuous journey must demonstrate the links between activities, not just isolated fixtures. The existing E3/E4, 60–120 minute study, no P0/P1 and explicit owner acceptance gates remain in force.

Use Brasshaven/Redstone Reach as provisional first circuit; confirm actual reachability and select existing content before authoring more. Hunting/leatherworking, mining/metalworking and fishing/cooking are candidate linked loops, not mandatory new content quotas. Demonstrate at least one connected journey and verify all named basic capabilities; alternate viable playstyles and polished regional breadth are 0.3 goals. No mandatory combat for every livelihood or mandatory crafting for every adventurer.

Close manufacturing at the minimum useful boundary: finish and validate E.6C, then assess recipe comprehension/reference execution and ordinary crafting access; implement only necessary bounded fixes. Do not make comprehensive knowledge effects, remembered recipe attempts, advanced mastery, general knowledge, magic/religion expansion, industrial production, workforce, procedural geography or large content expansion prerequisites. Preserve deferred designs.

Sequence: (1) reconcile native E.6C result and exact validation; (2) minimum viable crafting closure; (3) fresh-character continuous browser journey and blocker ledger; (4) targeted combat/hunt/gather/recovery, NPC/quest/trade, navigation and opening UI repairs as observed; (5) initial time/risk/reward/economy balance and regression; (6) independent human session, save/reopen, failure recovery and owner acceptance review. Each unit remains separately bounded under AGENTS.md. Green CI alone is not acceptance. No version promotion by this direction.

### Dependencies beyond the first journey

| Accepted foundation | Next question | Evidence to carry forward |
|---|---|---|
| First Playable → representative slice | Do two approaches change what the player can do next? | Compare cost, time, risk and remembered consequences. Repeat navigation, load and combat cycles under the [lifecycle policy](RESOURCE_LIFECYCLE.md). Compare like-for-like [benchmarks](PERFORMANCE_BUDGET.md) and observed input responsiveness before setting thresholds. |
| Slice → connected gameplay | Does a second region remain useful after returning home? | Demonstrate two-way travel, interrupted work, multi-day continuity and a recovery route. Include home, crop and companion checks where the selected paths use them. |
| Connected gameplay → Alpha stages | Which goals, starts and cross-system interactions remain viable over repeated sessions? | Establish a device baseline, test progression and supply constraints, and close release-critical gaps before expanding scope. Census shortfalls remain diagnostics. |
| Feature Complete Alpha → Beta → RC → release | Can the supported build be used, recovered and maintained? | Decide the supported-save boundary explicitly. Require the accessibility, security, compatibility, soak, deployment and rollback evidence in the phase gates below. Preserve separate release approval. |

## 0.1 — Integrated Prototype (CURRENT)

**Goal:** establish what is really playable and remove only blockers that prevent a representative first journey. Current implementation is a large reusable engineering foundation; ordinary browser segments have passed, while the continuous independent experience remains unverified.

| Unit | Work | Deliverable / exit |
|---|---|---|
| R0 | Rebaseline product, preserve prior engineering IDs and schema contracts, reconcile governance | Adopted version and roadmap; repository Check at exact commit or explicitly pending |
| R1 | Clean environment, start via npm run serve (Node 24+), open actual DOM build; run npm run check, capture browser console and device baseline; inspect local profiles without real credentials | Reproducible launch/build record; exact runtime/CI evidence; no gameplay edits |
| R2 | Fresh Brasshaven character (provisional first origin due to existing copper/Redstone path); uncoached introduction, discover guide/shops/routes, starter kit, inspect journal, travel, gather, process, deliver, combat/recovery, save/reopen | Journey transcript and blocker ledger; record alternate paths and unavailable steps; no bypass to claim success |
| R3 | Audit actual reachable UI intents and state transitions vs domain features; classify unused legacy, Canvas shared helpers, data references, oversized portraits and stale docs; triage local account design | Dependency map, player-visible feature matrix, repair queue; no wholesale deletion |
| R4 | Implement bounded blocker repairs in priority order: launch/profile safety, orientation, locality discovery, action feedback, travel/work/combat recovery, continuity and saves | Each repair proves ordinary UI path and focused engine tests; only scope justified by R2/R3 |
| R5 | Build real-browser smoke and journey regression with fresh storage; manual keyboard and narrow viewport smoke; uncoached player retest | E3 + E4 evidence; no P0/P1; gate review with user before product promotion |

### First Playable entry/exit contract (0.1 -> 0.2)

All criteria must pass through the active browser UI: create character; understand opening and available goals; find first contact and services using observation/exploration; choose and complete useful livelihood; prepare, travel and face danger; make a legible combat decision and recover; acquire/process/use or deliver real materials with consequence; resolve a commitment; observe persistent skill/equipment/reputation gain and an actionable next ambition; save, close, reopen, verify identity/inventory/world-time/commitment continuity; complete a proposed 60–120 minute uncoached session with meaningful choices. Test normal mistakes (wrong tool, closed shop, failed action, interruption, insufficient funds, defeat) and ensure recoverable feedback. One origin may be accepted provisionally; other origins remain marked unvalidated. No requirement to create new content if existing content suffices.

## 0.2 — First Playable

- F1: make the accepted opening journey repeatable and resilient to novice mistakes, with explicit next-step cues but no mandatory walkthrough.
- F2: evaluate resource costs, travel time, encounter danger, recovery, income and rewards; provide at least one meaningful tradeoff and a second session goal. Tune with actual session observations.
- F3: prove one alternate starting choice or route, preserve durable progress and avoid content dead ends; address local profile handling (remove password pretense or implement an appropriate security design).
- F4: capture fresh browser regression and uncoached session evidence; define exact regional vertical-slice scope for 0.3.
- Exit: stable repeatable 60–120 minute journey, no P0/P1, documented feedback and one viable alternative, agreed 0.3 scope. No broad new geography or advanced combat unless required by the slice.

## 0.3 — Representative Vertical Slice

- V1: select a compact hub/wilderness/service circuit (Brasshaven/Redstone first candidate, not mandatory); define narrative motivation, route, economy, risk, progression and exit goal.
- V2: integrate existing field tools, combat training, quests, shops, production, recovery and optional companion via ordinary navigation; eliminate inaccessible or redundant UI.
- V3: make two genuinely different solutions viable (trade/craft/preparation vs adventure/training, for example), with consequences, scheduling and resource choices. Crownfields Q2 may be pulled in only if it serves the chosen experience.
- V4: polish information hierarchy, pacing, feedback, readable maps, keyboard and responsive layouts; playtest 2–4 hours with replay/alternate choices and compare retention of goals.
- Exit: representative feel and quality, two viable paths, no required debugging or artificial state, meaningful consequences and persistent progress after multiple fictional days. Record what remains outside slice.

## 0.4 — Connected Gameplay

- C1: connect accepted slice to a second existing region via earned knowledge and real transport/travel; ensure both return and forward trips are supported.
- C2: exercise differing regional resources, local relationships and trade; player choices affect subsequent opportunities, not merely quantities.
- C3: prove sustained day-boundary cycle, interrupted work, home/storage/workshop investment, companion continuity and recovery through natural progression where relevant.
- C4: test cross-region travel, supply gaps, alternate goals, save/reload mid-activity and failure recovery. Fix bottlenecks before expanding.
- Exit: multiple viable livelihoods/adventures, meaningful regional links, coherent multi-day progression and repeatable cross-system browser journeys. No forced introduction of optional life systems.

## 0.5 — Early Alpha

- A1: freeze essential alpha scope and identify unvalidated origins; accept all advertised starts or clearly mark unavailable starts.
- A2: support multi-session character growth, meaningful upgrades, earned efficiency, trade and relationships; avoid mandatory grind. Use player logs to tune time/reward curves.
- A3: invite independent testers with consent, collect friction and defect reports, test save recovery and performance over longer sessions; establish baseline hardware/browser matrix.
- A4: address blockers and verify regression; measure whether players independently identify and pursue goals over several sessions.
- Exit: multiple testers or explicit agreed evidence exception, sustained multi-session play, no P0/P1, tested balance ranges and alpha scope evidence. Experimental saves clearly labeled; no promise of production compatibility.

## 0.6 — Expanded Alpha

- B1: expand only where play reveals a gap: viable regional routes, accessible abilities/training, companions and quests with distinct purpose. Reuse 43 existing packs and provenance rules.
- B2: introduce additional social choice, ecology, craft, combat positioning or home depth only from tested needs; prioritize emergent combinations over counts.
- B3: prove regional economy resilience, long-range travel logistics, extended character progression, recovery and long-session lifecycle/resource retention.
- B4: tune content distribution, resource sinks and opportunity variety; document underserved paths and avoid filler.
- Exit: longer-horizon ambitions genuinely attainable, multiple connected regions with differentiated choices, measured performance and sustained play with no blockers.

## 0.7 — Feature Complete Alpha

- FC1: decide explicit 1.0 scope, including intended platform, game modes, origins, progression horizon and mandatory/optional mechanics; assign deferred features beyond 1.0.
- FC2: close only release-critical gaps; accept every advertised system and origin in ordinary UI, including adverse states and cross-system interactions.
- FC3: complete accessibility/input baseline, save policy design, account threat model, content originality review, asset/dependency cleanup and performance budgets.
- FC4: scope freeze, full journey matrix and known-issues review. No feature-complete claim based only on catalog entries.
- Exit: complete agreed feature scope, no P0/P1, reliable end-to-end evidence; planned release support obligations recorded.

## 0.8 — Beta

- BT1: deliver supported persistence strategy with export/import or migration as explicitly selected, backups and corruption recovery; test upgrades from supported snapshots.
- BT2: local profiles or genuine authentication per approved deployment model; verify security/privacy, no reversible password storage, and user-data boundaries.
- BT3: balance and content completion within frozen scope using diverse testers and feedback; test accessibility (keyboard, focus, labels, contrast, reduced motion as applicable), responsive browsers and error states.
- BT4: stress and soak on real runtime, measure load/latency/memory, review asset delivery and verify deterministic and exactly-once behavior.
- Exit: content and UX stable within scope, supported save compatibility proven, security and accessibility acceptance recorded, no release-blocking defects.

## 0.9 — Release Candidate

- RC1: freeze feature/content scope; protect main and require review/Check under release posture.
- RC2: validate signed-off build and supported browser/device matrix, fresh install and upgrade, backups/recovery, regression and long-session soak.
- RC3: rehearse deployment, rollback, versioning and support/known-issues documentation; verify release assets and licensing.
- RC4: independently review final evidence and approve release candidate; only release blockers and narrowly justified fixes after freeze.
- Exit: exact release SHA validated, no P0/P1, accepted residual P2/P3, rollback/recovery rehearsed and user release authorization.

## 1.0 — Release and maintenance

Publish only approved build with clear scope, support policy, compatibility, known issues, release notes, rollback path and feedback intake. Fix regressions via patch releases; new scoped features via minor/major as appropriate. Monitor real evidence rather than expanding indefinitely.

## Deferred engineering queue and priority rules

Crownfields Q2 (allocation and consequence), Waymeet inner marches, Coppergrass extensions, Drowned Vaults, richer locality dialogue/events, additional companions/abilities, combat LOS/flee/reactions/resonance, quality/durability/repair, husbandry, worker automation, romance and other depth remain preserved in [the historical pipeline](https://github.com/vagabond1215/Hearth-and-Horizon/blob/ef12c76903aab4837d36f44d50aa2270712b88e4/docs/EXECUTION_PIPELINE.md). They are **not** current assignments. Bring a candidate forward only when an accepted phase explicitly needs it and evidence justifies the cost. Content census is diagnostic; historical mechanics/alpha targets are not promotion thresholds. No engine rewrite, schema bump, mass content pass or asset removal just for rebaseline.
