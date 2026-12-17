# Thread Handoff

> Repository: `vagabond1215/ffxi-text-rpg` only. Follow AGENTS.md. Refresh actual main, active PR and exact CI before work. Do not restart closed audits.

## Checkpoint

```text
Product:       0.1.4-prealpha
Package:       0.1.4-prealpha
Account Save:  5
Game State:    23
Data:          97
Benchmark:     3
```

2026-12-17: inspected baseline e720df694f4c37fa690940be208b251336be4f54; runtime checkpoint 588937a0a372bf26d367c6a6aa3047b2280c3e32. Product/package 0.1.4-prealpha; Account Save 5, Game State 23, Data 97, Benchmark 3. No persisted shape change or maturity promotion. No open PRs at startup. This documentation/test successor is not the runtime evidence SHA.

## Current assignment — ACTIVE

Implement the 18-entry bestiary queue in BESTIARY_EXPANSION_TEMPORARY.md. Burrowmaw and Ridge Crawler authored at 057ed5b; Amberwing carcass/production partial at 588937a; finish renewable hive before Stonewisp. Geography, intelligent creature inventories, husbandry and starter identity explicitly deferred.

## Validation

- df578a1: Check 49961894771, R1 49961894726, R2 49961894689 all success.
- 8230629: Check 49971262931 and R1 49971262907 success; R2 49971262966 T2a failed (missing/ambiguous Accept · Grip for the Resin Crews). Natural introductory hunt/recovery passed. Retry requested successfully; subsequently reported cancelled. T2a cause unproven, not a bestiary gate.
- 057ed5b: Check 49980996877 and R1 49980996903 success; R2 49980997126 cancelled.
- e720df6: Check 49981291108 failed repository audit (missing Product and Game State handoff labels); restored full contract block at 588937a. R1 49981291235 success, R2 49981291070 running.
- 588937a: Check 49981983977 queued, R1 49981984065 running, R2 49981984073 pending at inspection. Focused regression tests committed, execution not yet confirmed. No local checkout, census or standalone diagnostics. No E3 claim for new creatures or E4 human evidence.

## Completed this pass

057ed5b adds Hedgebank Burrowmaw level4 Crownfields, capacity5 regen2/3600, and Slateback Ridge Crawler level9 Slatewater, capacity4 regen1/7200. Existing family-burrower and family-glass-shell reused; regional validator accepts canonical base families and shared pack dependencies preserve ownership. Both territorial vibration, all automatic aggro flags false, explicit coin0. Four body materials (extract/butcher), six recipes incl ordinary material alternatives and four processed items. Existing sealed board and tanned hide inputs reused; final goods trade-only, no equipment effects or dedicated commission. Regional ecology version6, hunting items4, production catalog23/items19, ecology pack39/content pack50. Global contracts unchanged because no persisted shape change; verify version audit. Focused regression checks seed, level, coin, population capacity, body provenance, persisted rolls, duplicate prevention and recipe links in this successor.

588937a: authored Amberwing Giant Bee level8, XP165, capacity4 regen1/7200, territorial vibration/sight metadata with no automatic aggro. Explicit body recovery actions on loot records prevent legacy wing substring misclassification; construct/carried-inventory authority unchanged. Chitin butcher72%, gland extract42%, zero Coin, no honey/wax carcass. Four recipes and three processed trade items, ordinary flax/resin alternative, existing flax thread, cider vinegar and tanned hide; nominal values reflect input costs. No poison effect, active sheath benefit, dedicated buyer/commission or renewable hive authority claimed. Added focused regression for split recovery and duplicate prevention. Bumped regional ecology7, hunting items5, production catalog24/items20, ecology pack40/content pack51; no persisted shape change. Restored version audit labels.

## Open blockers

Natural encounter visibility/access and habitat placement not verified; existing place spawnRules empty, inspect production population callers and verify no forced hostility or crop damage. Test execution, full Check, census, band audit, resource audit, workshop availability and real trade demand remain outstanding. Exact-count failures may require explicit review. T2a retry cancelled, do not disable test. New trade goods not claimed to protect equipment or satisfy commissions. No local shell checkout in this connector session.

## Next bounded action

Refresh exact main and CI on 588937a and this successor. Fix actual failures. Implement Amberwing renewable hive source with explicit provenance/source type, safe approach, persisted capacity/regeneration and exactly-once gathering; no fake flora or carcass honey/wax. Inspect gathering runtime, source registry, action dispatch, UI and version contracts; add focused tests and real honey/wax sinks. If unsupported, leave unactivated and document exact blocker. Stonewisp neutral residue follows. Verify earlier natural encounters/production/trade and remaining #3–16 in bounded order.

## Continuity

AGENTS, DEVELOPMENT_DIRECTION, WORLD_IDENTITY_AND_CONTENT_POLICY, ROADMAP, VERSIONING_AND_RELEASE_ROADMAP, BESTIARY_BIOME_PROGRESSION_AUDIT, BESTIARY_EXPANSION_TEMPORARY and EXECUTION_PIPELINE own this work. Historical context below retained for reference only.

## Standard Restart

Continue Hearth & Horizon exclusively in vagabond1215/ffxi-text-rpg. Read AGENTS.md, docs/THREAD_HANDOFF.md, docs/EXECUTION_PIPELINE.md, docs/DEVELOPMENT_DIRECTION.md, docs/WORLD_IDENTITY_AND_CONTENT_POLICY.md, docs/ROADMAP.md, docs/VERSIONING_AND_RELEASE_ROADMAP.md, docs/BESTIARY_BIOME_PROGRESSION_AUDIT.md and docs/BESTIARY_EXPANSION_TEMPORARY.md in order. Refresh actual main, recent commits, open PRs and exact-commit CI. Active assignment bestiary expansion: validate Burrowmaw and Ridge Crawler authored at 057ed5b, validate Amberwing carcass/production at 588937a, finish separate renewable hive authority, then neutral Stonewisp and remaining specification in bounded order. Preserve canonical families/items, provenance, deterministic recovery, exactly-once rewards, renewable vs body vs salvage vs residue, ordinary alternatives and safe habitat access. Run focused/full validation, census and diagnostics as available. Commit to main, update temporary specification, pipeline and handoff. No unrelated geography, intelligent inventories, husbandry, starter identity or maturity promotion.



**Validation reconciliation:** 588937a Check 49981983977 passed repository audit and executed 1075 tests: 1074 passed, 1 failed. Both new recovery regressions passed. The sole failure was the exact dependency list in playerElderwoodHuntTimberFlow.test.js; new ingredient/luxury pack dependency is intentional for canonical flax thread and cider vinegar. Updated expected dependency in this successor, keeping all other assertions. Full Check/census after correction pending. No standalone biome/resource audit or natural encounter acceptance claimed.
