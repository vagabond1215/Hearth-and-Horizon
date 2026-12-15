# Thread Handoff

> Repository: `vagabond1215/ffxi-text-rpg` only. Follow AGENTS.md and refresh actual main/exact CI.

## Checkpoint

2026-12-15. Inspected exact main `a652fe24faf13e5248485de11bd697b640779eb7`; user-selected first R4 locality repair implemented, exact validation pending. [Previous handoff](https://github.com/vagabond1215/ffxi-text-rpg/blob/a652fe24faf13e5248485de11bd697b640779eb7/docs/THREAD_HANDOFF.md).

```text
Product:       0.1.4-prealpha
Package:       0.1.4-prealpha
Account Save:  5
Game State:    23
Data:          96
Benchmark:     3
```

First Playable NOT ACCEPTED.

## Current assignment

**R4 remembered locality navigation IMPLEMENTED, exact CI pending.** [Human observation and repair ledger](R2_HUMAN_LOCALITY_OBSERVATION.md), [locality design](PLAYER_INFORMATION_AND_LOCALITY_DISCOVERY.md). User reported Bram load refusal, repeated Look/Explore loops, sparse options, Enter NPC and Greet marker. First bounded repair targets route agency only. Typed place/person/actions, narrative, save refusal remain next separate tasks.

## Validation

- Exact parent a652fe24faf13e5248485de11bd697b640779eb7 Check49458874062 job152250670703 PASS995/995, audit/census/benchmark/sample PASS; R1 49458874050 PASS; R2 49458874139 job152250670724 required steps PASS, advanced Barkboar actual loss retained in report. Prior 7f4a100 dedicated hare E3 PASS with one hide, population8->7, zero wildlife cash, two reopen checks.
- Added two focused locality tests and required browser:locality fresh ordinary Market Ring -> Delvers’ Ward -> Market Ring -> known guild -> remembered Foundry crossing, before/after crossing reopen. No runtime execution claimed on new successor, local checkout previously DNS blocked. Exact successor Check/R1/R2 pending.
- Natural economic evidence: prior T2a wallet17+25=42 minus40=2, T2e wire0->16. Data96 cash and intro hunt validated. No independent completed E4 protocol, no acceptance. 80 valuation records29 live/51 candidate, 17 metal/fuel and12 staple quote pairs,147 offers,143/252/54 source/production/chain,14 method candidates, census254 unchanged.

## Completed

- World now projects all previously sighted/recognized local POIs and district crossings (never unknown or merely referred). Remembered nonfamiliar entries expose Find again, timed 120s via existing interruptible explore authority; connector target must be already sighted and valid here, POI leads preserve existing targeted Journal behavior. No crossing/entry/service until separate normal action; familiar direct routes retain existing guards. While engaged/inside, remembered options stay visible but external travel actions are unavailable until Leave. Context reserves Leave/Known Places, prioritizes the immediate anchor, and allows Look from a sighted entrance. No-op Look preserves anchor and costs no time. Generic Explore selects only meaningful nonfamiliar candidates with existing deterministic weighted roll, no empty ambient result; when exhausted, no time/event/sequence advance and generic Explore hidden. Shorter discovery feedback, no person/venue semantic changes. No new persistent state, authored data or migration; State23/Data96 unchanged. System revisions localityNavigation0.5.2 and playerInformation0.3.3.
- Shared existing explore UI dispatch now forwards POI and connector target payloads on both dispatch paths; engine rejects unknown connector and ambiguous targets; no direct travel bypass. World headings distinguish known, reached, remembered, familiar; inside list remains visible but blocked. Context always reserves leave/known places, even when other actions compete.
- New tests for unknown target rejection, no identity leak, remembered crossing/contact, explicit entry and move, exact fictional time, no-op anchor preservation, high-roll progress and finite exhaustion. Browser regression requires normal actions only, distinct from E4.

## Open blockers

- New repair exact CI pending. Weighted pool change may alter deterministic scripted discovery order; inspect actual failure rather than weaken tests, diagnose directly related issues only. New UI has not been human retested.
- Typed venue/person/action labels and narrative still incomplete (Selka entry wording, generic talk on markers, actual guide retention). Save refusal remains generic; Bram exact cause unverified. No migration or deletion.
- Advanced Barkboar actual loss diagnostic only; not First Playable acceptance.
- Iron/steel/flux/hardware and linked wood/fiber/adhesive/gear valuation outstanding; deferred while locality repaired. No recipe expansion.

## Next bounded action

Refresh actual main and exact successor Check/R1/R2 (especially browser:locality and existing routes). Fix related test/harness/runtime regressions only. If clean, next bounded typed venue/person/action presentation repair across localityEngine, localKnowledgeEngine, pointsOfInterest, poiEngine, gameViewModel, playerInformationEngine, Scene/World/Journal and existing browser expectations; distinguish actual physical venue from contact, do not greet inanimate marker, retain guide/travel desk and all service guards. Then save refusal feedback and human retest, no metallurgy until reprioritized or usability repaired.

## Continuity

Preserve AGENTS, [development direction](DEVELOPMENT_DIRECTION.md), [world policy](WORLD_IDENTITY_AND_CONTENT_POLICY.md), [roadmap](ROADMAP.md), [version protocol](VERSIONING_AND_RELEASE_ROADMAP.md), [pipeline](EXECUTION_PIPELINE.md), [trade architecture](TRADE_AND_WORKSHOP_ARCHITECTURE.md), [monetary authority](MONETARY_SYSTEM.md). T3 0–200 independent mastery, conventional <=100, flexible examinations40–60/90–110/165–185, formal apprenticeship, independent rank/registration/facility, reflected logarithmic clamp and performance saturation, Mythic accomplishment. Lodestone receptive/conductive but weaker than forge steel; Enchanting independent. Prior detailed evidence retained in Git history.

## Standard restart

Continue Hearth & Horizon exclusively in `vagabond1215/ffxi-text-rpg`. Read AGENTS and handoff/pipeline/required authorities, refresh actual main/exact CI, execute next bounded task, record actual evidence and blockers. No deferred recipe expansion, no repeated closed audits.

## R4b user-directed locality UI and memory follow-up (2026-12-15, latest checkpoint)

- User asks for gradual remembered navigation, failed retraces falling back to local exploration, distinct-day familiarity, story-driven action/venue text, hidden graph edges, local-only discovery and anti-spam pacing.
- Repaired the previous exact c6791d93 browser script duplicate/regex syntax failure and transport contextual action truncation. First schematic in World is local hub and sighted adjacent crossings/POIs only; current node, faint dashed remembered paths, title tooltip, map node links to existing known info card (not movement). Removed mechanical World card and search badges, changed Find again to Retrace your steps toward. Semantic IDs and guards unchanged. Added focused map rendering/no-identity-leak/no-travel test, updated locality browser expectation. No new persistent state or data.
- Exact runtime/test head b2ef1140f44da45d524616548ca7d4f7a03e351b Check49476161981 job152308151335 PASS998/998 including schematic test; audit/census/benchmark/sample PASS. R1 49476162141 and R2 49476162080 were still running at inspection. Documentation successor may cancel those runs; reconcile exact current main runs before claiming browser acceptance. Local checkout remains DNS-blocked.
- User-directed next rules and test matrix recorded in [R4b design](PLAYER_INFORMATION_AND_LOCALITY_DISCOVERY.md#r4b-character-earned-locality-memory-and-schematic-map-user-direction-2026-12-15). Not yet implemented: 7/10 distinct visit-day mastery, probabilistic target re-find/fallback, real pacing, typed venue/person labels/knock/marker rules, multi-district map. Need protect State23 saves and existing legitimate familiarity; no arbitrary reset, no extra clock. Browser journeys currently grind same-day enter/leave; refactor naturally, do not use QA grants to claim ordinary acceptance. Save refusal still separate. First Playable not accepted; metallurgy remains deferred.


## R4d validation and remembered service follow-up (2026-12-15)

- Main last inspected design head 8a9299b75f9b285ec1d0e92c4dd6d2ec46727ebd: Check 49479327023 PASS, R1 49479326987 PASS, R2 49479327076 FAIL. Implementation remains isolated for now in [draft PR 415](https://github.com/vagabond1215/ffxi-text-rpg/pull/415), branch r4d-independent-locality-memory. Product/package 0.1.4-prealpha, Account Save5/State23/Data96/Benchmark3 unchanged; optional routeMemory fields are under validation, final persisted contract/version decision before merge. No maturity promotion.
- Exact branch 90a82427ce0fd0e46042958ecb43914db32a6b38 Check49480334346 job152324299200 PASS1003/1003 including five R4d tests, audit/census/benchmark/sample PASS; R1 49480334362 PASS. First branch 74abd3e had 17 obsolete guaranteed-exposure/target-search fixtures fail; corrected using deterministic lawful encounter selection in unrelated mechanics fixtures, preserving approach/entry/production guards. No ordinary player mastery via grants.
- Successor 8aa0d946398f2f7ebb0e6a7ab4346901125e4a78 includes actual account save/reopen test for optional memory fields and same-day credit, remembered workshop and shop projection with retrace/approach/entry intents, focused no-remote-production test, bounded ordinary browser retrace retries with missed-attempt counts and separate-crossing/time assertions. Removed same-day greet/entry grinding from assisted composite browser journey; retained ordinary return and all production assertions. Browser scripts updated, not yet proof of E3. Exact Check49481467743 and R1 49481467920 running at inspection; dedicated R2/locality browser journey not yet executed on branch. Local checkout previously DNS-blocked.
- Current X starts 1–50% by profile, minimum qualifying days and accelerating 1.6 exponent, provisional guaranteed cap. Y normalized weighted encounter selection with 4x directed search bias and ambient weight2. POI exploration physical arrival credits once per world day; Look observation does not credit until approach/entry; directed crossing credits actual traverse, not reverse sighting. Crowd density >=6 shops/vendors is provisional. Prior familiar routes retained. 30/120 fictional second Look/Explore costs; actual wall-clock anti-spam and activity/command parity still not implemented.
- Next bounded action: reconcile exact successor CI; diagnose any actual regressions, verify real save/reopen and targeted ordinary browser locality path including failures. Review durable state schema and seed uniqueness, authored profile/access overrides, other discovery/transport callers and stale R2 selectors. Once coherent, merge and continue from main per AGENTS (do not leave a permanent parallel implementation). Then implement paced exploration using existing activity/timing owner, preventing re-entry/reload bypass and preserving interruptibility, no unnecessary second clock. Typed story actions and multi-district learned graph remain subsequent bounded passes. No human acceptance, metallurgy expansion or First Playable promotion.


## R4d paced locality activity follow-up (2026-12-15)

- Starting exact draft head da0f8abe097a3bce0764a025318a73bd7eb7a88f Check49481590074 PASS1005/1005 (including actual account save/reopen memory and remembered workshop access), R1 49481590584 PASS. Main still 8a9299b75f9b285ec1d0e92c4dd6d2ec46727ebd design-only; PR415 remains draft. Product/package0.1.4-prealpha, Account Save5/State23/Data96/Benchmark3 remain unchanged.
- Implemented pending locality.search task in the existing timed-task registry with explicit localityEngine release ownership. Provisional real-input pacing 5s Look, 10s Explore/retrace; fictional 30/120 seconds unchanged. No discovery, anchor mutation or clock advance before resolution; one interrupt-aware canonical advance at eligibility, one lawful outcome, terminal release; earlier interrupt cancels without discovery. Pending task remains blocking if externally marked completed. Browser DOM reuses existing 250ms interval, updates meter/countdown without rerender until completion, blocks gameplay and command input during search (ordinary Save and view/menu/settings available). Shared UI intent dispatcher uses same start authority. Saved pending tasks preserve deadline and target; unsaved progress follows normal save semantics. Deadline is not an offline simulation clock. See RESOURCE_LIFECYCLE.md and routeMemory tests.
- Exact d7fd71cc2419bd5ad89f835ad1b563ea96d58109 Check49483793270 job152333546242: 1006/1007 pass; both new paced action and actual pending-save tests PASS. Sole failure explicit direct task owner allowlist (expected old seven owners); registered localityEngine in 5a71c645, maintaining terminal-release assertion. Added earlier-interrupt/no-Finish test in 58ee57e, and a real browser checkpoint in d7fd71c verifying pending panel, no active context/Finish controls, unchanged clock until resolution, then normal scene. Browser journeys await ordinary paced completion, no timer bypass. Prior successor browser runs cancelled by subsequent commits; do not claim new browser checkpoint passed. Exact 35e521d692a227919970bad9930767272b602f53 Check49483977603 pending at inspection.
- Next: refresh exact final draft Check/R1, fix only actual related regressions, run dedicated ordinary R2/locality browser journey (not yet run on this branch), review pacing via human play, optional persisted contract/version and character seed uniqueness, and merge once coherent per AGENTS. Then typed narrative actions and learned graph expansion. 5/10 real-second values are deliberately provisional, not user-selected exact durations. No maturity promotion or unrelated metallurgy work.

## R4d narrative locality follow-up (2026-12-15)

- Starting draft head 8da33269509d9b20537e0962f3405ce5c709f0b2: Check49484071178 PASS1008/1008, R1 49484071312 PASS including actual paced locality search checkpoint (job152334541523). Pending-save, interruption and early-completion tests PASS. Main unchanged, draft PR415.
- Shared localityNarrative.js distinguishes public district crossings, guild/shop/storage entry, person approaches, conversation, trade and other service labels; consumes player-facing names and known type/tags, does not invent a door or private access. Scene/World/Search, Craft/Trade and relevant Journal access actions share these labels; existing intents and IDs preserved. Journal supplier referral now retraces rather than offering invalid direct movement when known but not mastered. Landmark/gate inspection separates scenery from social greeting, learns label without interaction count or travel; ordinary text talk path handles scenery. Named landmark hosts with NPC schedules remain conversational. Existing schedule and entry guards retained. Private residence/knock and separate authored venue entities not introduced; wider wilderness action wording not yet unified.
- Added three locality tests (guild/unknown identity, district crossing, gate inspection) and revised ordinary browser journey label selectors. Exact runtime/test head 04eb5e5456ee717f6a2121aedd57cc136fc54bff Check49489462863 in progress, R1 49489462658 queued at inspection. Dedicated R2/locality journey still not verified on draft. No state/data version changes in narrative pass.
- Next: verify exact successor Check/R1, repair regressions, verify dedicated ordinary locality journey; review seed/version and merge coherent branch per AGENTS. Then expand schematic to learned multi-district graph with directional discovered edges, no inferred unseen connections, click/hover known info, no movement bypass. No maturity promotion or unrelated metallurgy work.
