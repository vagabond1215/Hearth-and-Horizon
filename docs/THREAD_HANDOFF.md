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
