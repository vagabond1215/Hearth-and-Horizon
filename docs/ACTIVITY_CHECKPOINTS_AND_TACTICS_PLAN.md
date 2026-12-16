# Activity checkpoints, tactics and character-directed execution

Status: staged design; A0/A1 verified on 405eab1, B1 pure planner Check/R1/Pages passed; B2 incremental locality execution Check/R1/Pages PASS, R2 pending at inspection. B3 contextual ambient events authored, exact successor validation pending. C1a opt-in benign pause/continue/stop authored; C1b investigation/child lifecycle and later units not implemented. 2026-12-15.
Baseline: main 827ee3a; Product 0.1.4-prealpha / Account 5 / State 23 / Data 96 / Benchmark 3. First Playable not accepted.

## 1. Purpose and boundaries

One continuous character can perform activities through a narrated sequence of actual simulation events, with meaningful player intervention and character-directed tactics. Inspiration: Torn organized-crime sequence presentation (not its crime content, maps or probability model), and Final Fantasy XII prioritized target/action Gambits (not its content, UI assets or combat rules). Original player-facing terminology: Tactics & Behaviour. Do not introduce a parallel simulation, generic success-roll replacement, new world identity or mandatory real-world waiting.

Player intent -> character perception -> eligible decision -> canonical domain action -> world consequence -> narrative. Automation is a decision policy, not a different resolution engine. Manual and automated paths use the same legality, costs, skills, risks and time. Character competence is not player omniscience.

## 2. Experience and defaults

Desktop Area: left majority narrative; middle contextual commands, current activity, discreet radial progress, decision choices and known Places; right full-width knowledge-safe minimap above character data. No map shortcut, numerical familiarity counts, duplicated title or countdown. World retains detailed geography. Portrait refinement deferred. Header region and approximate daylight; calendar/weather only from legitimate authorities. Exact clock requires observed timepiece or carried usable device; a one-time reading is not a live clock. Clock knowledge is a separate bounded unit, not a dependency for the internal simulation.

Modes are per activity, with actor/profile defaults: assisted (recommended default for routine activities), automated (explicit opt-in for consequential actions), manual (default existing combat until parity proven). Assisted auto-resolves routine steps, pauses for material risk/commitment/novel decisions. Manual controls meaningful decisions, not every ambient step. Automated uses allowed rules and conservative fallbacks; cannot bypass hard consent gates. Switch mode at a safe boundary; never reroll, refund or cancel an already committed action. Manual one-shot intent overrides the next eligible rule, not the entire profile. Pause, stop, resume, inspect outcome and optionally skip cosmetic replay; skipping display cannot skip simulated consequences. No offline autonomous play in this plan.

## 3. Existing authorities and integration

| Existing owner | Role retained |
|---|---|
| worldTimeEngine | sole fictional clock |
| timedTaskEngine | task timing, monotonic identity, terminal release |
| simulationInterruptEngine | earliest interrupt, priority ordering, canonical advance |
| characterActivityEngine | hands-on exclusivity and blocking |
| activityAdvanceEngine | existing work/travel/recovery selection and reconciliation |
| localityEngine/localKnowledgeEngine | observations, qualifying visits, independent discovery/memory, identity/route gates |
| combatActionEngine / combatTurnEngine / combatSimulationEngine | legal combat intents, readiness, resolution |
| combatAttentionEngine | attention/enmity, not player tactics |
| workTaskEngine and production/gathering/recovery/travel owners | domain costs, outcome and durable records |
| semanticEventEngine | actual recorded consequences |
| domApp / domRenderer / gameViewModel / scenePresentation | intents, presentation and one existing pacing interval |

Proposed modules: activitySequenceEngine (orchestrates only), activityCheckpointCatalog (original typed content), tacticsEngine (pure rule evaluation), tacticsCatalog (allowlisted condition/selector/action definitions), activityNarrativeProjection (semantic-event prose). Names provisional; inspect architectureDebtGuard and actual ownership before implementation. No direct time advancement by renderer or evaluator; no duplicate task registry, second timer or unbounded event listener. Adapters return canonical intents/results, not mutate unrelated domain state. Prefer owner extensions over broad rewrites.

## 4. Canonical sequence contract

Proposed serializable record, not final schema:
- sequenceId, actorId, activityKind, definitionId/revision, originContextRef, targetRef (known/allowed), ownerRef/taskId, status, executionMode, profileId/revision or immutable rule snapshot, seed/correlationId.
- plannedDurationSeconds, startedAtWorldSeconds, consumedSeconds, nextCheckpointIndex, checkpoint plan (stable id, offset, type, eligible event family), pendingDecision (id, allowed intents, observed context, continuation token), suspendedByRef, terminalOutcomeRef.
- committed checkpoint receipts keyed by sequenceId/checkpointId; each records actual time, semantic event refs and result code. Keep minimal in active record; completed history uses existing semantic event retention, not a second unlimited log.
- Persist random duration, seed or draw decisions, selected narrative id and any committed checkpoint outcome. Never reroll from render, reconnect, reload, mode switch or retry. Use domain-separated deterministic streams for timing, candidate selection, memory, prose and combat where relevant. Do not alter existing independent Y encounter/X memory law. Time changes can indirectly change deterministic outcomes: explicitly test them.
- Proposed states: preparing -> running -> awaitingDecision / suspended -> running -> completed / cancelled / failed. Terminal immutable; no recursive resume; a child encounter refers to one suspended parent. Bound nested activities initially to one parent + one child. Exactly one hands-on owner; background projects continue only as existing rules allow.
- No new persisted field in cosmetic phase. Before persistence phase choose clean current schema, validate cross-refs, bump State/Data/Account only where relevant per version protocol; no silent save deletion or automatic compatibility promise. Explicitly document old-save disposition, preserve user saves, validate before loading.

## B1 implemented contract

Pure module activityCheckpointPlanner.js accepts a caller-selected fictional duration and seed, creates immutable JSON-safe checkpoint plans with stable IDs, bounded count (max 64), deterministic independent count/offset streams and strictly ordered positive integer offsets ending at duration. Locality policies Observe 1–2, Wander 2–4, Retrace 2–3; clamp count for very short durations. Intermediate ambient and final locality-resolution are event families only, not selected outcomes. Generic planner supports other families. Validator rejects malformed serialized structure; future B2 must validate activity-specific owner/receipt state separately. No new runtime callers or persistence yet.

## 5. Checkpoint execution

1. Validate actor, context, equipment, access, target knowledge and owner availability before starting.
2. Select bounded fictional duration once; construct strictly ordered offsets within duration, coalesce collisions, final checkpoint exactly at end. Provisional Observe 60±30s, Wander/retrace 120±60s. Observe 1–2 checkpoints, Wander 2–4, retrace 2–3; numbers are tuning hypotheses. No early discovery simply because a bar moves.
3. Advance only to next boundary through advanceSimulationUntilInterrupt. If an earlier canonical interrupt occurs, consume only actual elapsed time, suspend or terminate per owner; never falsely narrate the intended outcome. Resolve simultaneous events with existing priority rules and stable tie order; checkpoint completion cannot outrank critical/combat interrupts.
4. Revalidate eligible events at boundary using current location, perception, schedule, actual state and authored tags. Resolve a single event or no-op; commit state and receipt together before rendering. First pilot ambient checkpoints are non-mutating; final discovery uses existing locality resolution exactly once. Incremental world time changes are a separate verified phase, not a cosmetic trick.
5. If decision required, persist choice token and permitted actions; no clock advancement while waiting except explicitly modeled background behavior. Recheck legality on submission, reject stale/duplicate tokens without side effects. Resolve with canonical domain APIs.
6. Continue, suspend for child encounter, or terminate. Resume from committed cursor and consumed time, not initial duration. Child elapsed time advances world clock but does not silently count toward parent's hands-on effort. Cancellation keeps elapsed time, consumed resources and earned observations; no reroll exploit.
7. Release task only after owner consequence and receipt durable. Retain correlation id in events; task ids never reused. Bound work per tick and no zero-time infinite loops. Reconcile overdue work exactly once after reopen; pause/modal semantics explicit.

## 6. Progress and narrative

Radial progress = consumed fictional action time / selected fictional duration, clamped 0..1; between authoritative checkpoints optionally interpolate presentation-only fraction using current pacing segment, capped at the next unresolved boundary. Do not imply time has advanced if it has not. Initial cosmetic phase can use existing wall pacing fraction multiplied by selected task duration as an explicitly estimated presentation; no numeric countdown, no exact time unless authorized, pause freezes, outcome cannot reveal early. Long tasks use accelerated/batched presentation, not proportional real-time waits. Existing 5/10s locality delay provisional, not a universal mandatory delay. Accessibility: text state, reduced-motion/static ring, keyboard controls, no color-only state. Future checkpoints not shown as spoilers.

Narrative derives from committed events; stable variant choice by context and event identity. Starting prose, intermediate observations, decisions, resolution, approximate elapsed time. Do not repeatedly introduce area on each render; record arrival/context transition once, render current intro as fallback for fresh/reopened session, then chronological events. Never invent occupancy, smells, weather, signs, theft or named NPCs without authored/simulation evidence. Ambient descriptions can use established place features only. No log duplication between Area and Journal; Journal remains durable selected experiences. Bounded retention, stable IDs, newest visibility without stealing scroll/focus. Replay later is read-only recorded events and actual known positions, never reruns simulation.

## 7. Event catalog

Typed event definition: id/revision, applicable activityKinds, place tags/ids, required known facts, eligibility predicates, base weight, cooldown/uniqueness scope, event type, intent options, consequence adapter, prose variants and knowledge disclosure rules. No arbitrary code/eval in authored data. Validate references, variant completeness, nonnegative weights and feasible fallback. Distinguish ambient(no-op), observation, discovery, social, opportunity, hazard and interruption. Authored context market/industry/quay first, generic fallback elsewhere. No event guaranteed every walk. Unknown facts may influence simulation selection but not be exposed to tactics or UI. No synthetic street map geometry; markers only from known route/position authority.

First pilot: 1 ambient observation checkpoint for Observe, 1–2 ambient for Wander/retrace plus existing final outcome. No extra mastery, discovery roll or physical credit at ambient steps. Later add sign/landmark discovery through locality engine; then one benign decision (investigate/continue) with actual consequence. Theft/pickpocket only later with legitimate ecology/social eligibility, actual inventory transfer/provenance, detection and response rules; no invented loss or repeated farmable rewards. Consequential events need specific risk/consent design.

## 8. Tactics & Behaviour rules

Declarative rule: stable ruleId, enabled, priority/order, contexts, actor scope, target selector id + typed parameters, predicate id + typed parameters (later bounded AND/OR), action intent id + validated parameters, optional fallback policy. Profile: id, revision, name, actor ownership, applicable activity types, ordered rules, default mode. First valid applicable rule wins, stable tie-break target by observable criteria then stable id. No eval, scripts, network, arbitrary property access or hidden-state queries. Condition returns true/false/unknown; unknown never treated as known false for negated predicates. Candidate target legality and action availability rechecked before dispatch. Evaluator pure: returns recommendation/reason, no mutation, time, RNG or action execution. Canonical dispatcher executes once. Skip unusable rule, evaluate lower priorities; if none, safe wait/guard only when legal or request input; no busy-loop. Bounded rule count and evaluations per checkpoint; initially 8 rules/profile proposed, tune after profiling. Repeated no-progress choices trigger pause. Log reason without exposing hidden state. Profile edits validated; active sequence uses explicit revision snapshot, changes apply next boundary with explicit switch or next activity.

Initial selectors: self, known ally, current target, observable hostile; predicates: own HP threshold, ally observable condition, ready/usable ability, known status, visible danger, known landmark. Actions: request input, continue, stop, legal existing attack/guard/heal/item/retreat as supported; do not implement fictional abilities merely to populate editor. Exact own resources allowed, enemy HP qualitative unless established observation authority permits more. Unknown weakness never auto-targeted. NPC/companion use same rule evaluator with actor-specific knowledge, permissions and skills. No automated irreversible spending, theft, dangerous commitments, or other material actions without explicit opt-in and a legal rule. Manual override at readiness boundary only. Defaults conservative; existing enemy AI not rewritten until separately selected.

Example profiles (design only): defensive combat self low HP -> request retreat; ally injured -> available heal; current hostile -> basic attack; otherwise await input. Explorer: recognized landmark -> consider investigation; unfamiliar person -> ask player; uneventful -> continue. Traveller: known dangerous conditions -> pause; supplies insufficient -> ask player. Artisan: tool failure -> stop; otherwise follow known recipe. Rules express intention; skill and domain engine decide outcome.

## 9. Staged implementation and exit gates

Each row is one or more bounded user-authorized units; do not automatically run subsequent rows.

| Unit | Deliverable | Exit evidence |
|---|---|---|
| A0 | Reconcile current R2 assisted manufacturing failure; inspect actual trace/eligibility; restore baseline or record explicit disposition | Exact-head Check/R1/R2, no weakened gameplay assertions; legitimate Barkboar loss remains diagnostic |
| A1 | Restore unobtrusive radial/linear progress for existing locality tasks, preserve selected fictional duration and invisible precise clock | bounds/monotonicity, pause/reopen, no early result, desktop screenshot, no new timers |
| B1 | Pure sequence/checkpoint planner and validators, deterministic fixtures | duration boundaries, ordered offsets, stable seeds, no mutation, invalid records rejected |
| B2 | Integrate Observe/Wander/retrace with authoritative incremental advancement and ambient checkpoint receipts | interrupted/reopened at each boundary, final discovery exactly once, same memory law, real browser ordinary locality |
| B3 | Original context content and single narrative stream | market/industry/quay + generic, no unknown identity, no repeated introduction, bounded log, no invented events |
| C1 | Persist one benign decision, suspend/resume and cancellation | duplicate/stale choice rejected, reload pending choice, no double time/cost, child ownership lifecycle |
| D1 | Pure tactics registry/evaluator, preset rules and mode policy | priority, unknown, unavailable action, fallback, deterministic tie, read-only fixtures |
| D2 | Tactics editor and per-activity defaults, validated persistence | reorder/disable/profile switch/manual override, keyboard, save/reopen |
| E1 | Combat adapter for existing legal intents, assisted/manual parity first | same starting state + same action sequence -> same costs/outcomes; no cooldown bypass, defeat/recovery, no infinite wait |
| E2 | Opt-in automated combat and companions | per-actor readiness/knowledge, independent profile, pause/stop, no illegal target, ordinary hunt browser |
| F1 | Travel checkpoint adapter | route guards, interruption/resume, actual terrain and time, no teleport |
| F2 | Gathering/crafting/recovery/work adapters separately | material reservation/provenance, quality, task release, correct partial work and interruption |
| F3 | Social opportunities and risk encounters | authored eligibility, choices, consequence and cooldown, no exploit |
| G | Read-only minimap movement/replay; coordinated party sequences later | actual known positions, replay no state change, bounded retention, soak |
| H | Separate header/time awareness and eventual weather/calendar integration | exact time hidden without legitimate authority, tests observe canonical clock separately; no invented weather/date |

A1 may precede full A0 repair only if documentation/isolated cosmetic work is explicitly selected and failing R2 is not misreported. Keep phase 0.1, no maturity promotion. No new content breadth packet.

## 10. Validation matrix

E1: planner/evaluator pure tests; min/max duration, seeds independent, unknown predicate, action guards, offset collision, zero duration rejection, priority ties, no valid rule, limits. E2: canonical engine integration, checkpoint world-time conservation, earlier/simultaneous interrupts, reload before/after each commit, duplicate click and stale tokens, failure rollback/receipt reconciliation, suspend/resume/cancel, no premature discovery or multiple same-day physical credit, exact outcome and resource provenance, task release. Include legacy pending locality 30/120s fixtures while current schema supports them; no promise across future schema bump. Combat parity compare manual vs automation with identical actions, actor readiness and RNG; do not compare different tactics as if equivalent.

E3: existing Check, R1, R2; normal fresh-profile browser journeys, no injected state; scripted observation/wander/retrace, real save/reopen, visible pending decision, manual override, ordinary combat, natural production/trade, desktop landscape visual and control reachability. Preserve separate QA assisted evidence. Update selectors when UI changes without replacing actual gameplay assertions with weaker ones. E4: independent human comprehension, choice meaningfulness, narrative monotony, pace, stop/resume discoverability; separate from CI. E5 later: soak, compatibility/release evidence. No phase acceptance from unit tests alone.

Performance/lifecycle: use existing interval and renderer; no timer per checkpoint or actor, no DOM rebuild every progress tick, reduced motion; bounded event history and rule evaluation; repeated 100+ sequences including reload/cancel/interrupt, terminal tasks released, listeners stable, no retained child references; use existing benchmark/performance budget and report actual measurements, not claims. New schema validation and cross-reference audits as appropriate. Content census only where material.

## 11. Risks and unresolved design choices

- Current R2 failed DEV1 assisted manufacturing: expected unique visible Accept · Grip for the Resin Crews card absent/ambiguous; ordinary Barkboar loss also recorded (historically nonblocking diagnostic). Cause not established; inspect trace before attributing to random duration or changing balance.
- Incremental advance may expose day/schedule interrupts formerly encountered only at finish; explicit ownership and stop/resume policy required.
- Exact wall/fictional mapping, interruption consumption, pending decision persistence and profile revision semantics require implementation review.
- Progress ring may look like exact time to players; no numeric label and clearly qualitative.
- Avoid duplicated discovery opportunities, easy reroll farming, omniscient rules, accidental auto-spending, log bloat, timer leakage, forced waiting and combat engine replacement.
- Proposed defaults (Assisted routine, Manual combat until parity), rule limits, counts and durations are provisional; tune after observed gameplay, not arbitrary balance expansion.
- Calendar/timepiece authority, precise clock tests, portrait layout, long-term autonomous/offline play, advanced NPC behaviors and dynamic crime are separately scoped.
- Design inspiration only; no copied copyrighted assets, proprietary maps, dialogue or game-specific world content.

## 12. Restart

Read AGENTS, this plan, pipeline and handoff; refresh actual main and exact CI. Next bounded implementation A0: inspect DEV1 missing card failure and preserve ordinary evidence; then A1 when coherent. Report exact commit, tests actually run, blockers, decisions and next single unit. No autonomous roadmap execution or phase promotion.
