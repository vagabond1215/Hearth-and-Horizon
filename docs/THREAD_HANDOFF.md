# Thread Handoff

> Repository: `vagabond1215/ffxi-text-rpg` only. Follow AGENTS.md. Refresh actual main, active PR and exact CI before work. Do not restart closed audits.

## Checkpoint

```text
Product:       0.1.4-prealpha
Package:       0.1.4-prealpha
Account Save:  5
Game State:    23
Data:          98
Benchmark:     3
```

2026-12-17: inspected and validated baseline 09e9134771131f39b7aa74f122c792186a2e02a7; runtime checkpoint 8d9a655e8fd3383ee9aabe3b8163f4373f4f1e3b. Data97 (new hive source/provenance enum), State23 and Account5 unchanged, product maturity unchanged. No open PRs at startup. This test/doc successor is not its own evidence SHA.

## Current assignment — ACTIVE

Bestiary queue in BESTIARY_EXPANSION_TEMPORARY.md. Burrowmaw and Ridge Crawler authored 057ed5b, Amberwing carcass 588937a and renewable comb 8d9a655. Next neutral Stonewisp then #3–16. Geography, intelligent inventories, husbandry and starter identity deferred.

## Validation

- df578a1 prior Bramble/Miregel Check/R1/R2 PASS.
- 09e9134 exact Check 49982227993, R1 49982228009, R2 49982228148 all PASS; prior T2a missing Grip for the Resin Crews acceptance no longer reproduced; cause unconfirmed.
- 8d9a655 Check 49985283801 repository audit PASS, 1075/1076 tests PASS including new renewable comb timed gathering, capacity, provenance and recovery regression. Sole failure stale Data96 assertion in tests/pipeline.test.js. Successor corrects manifest and three subsystem assertions; adds save/reopen and multi-output production tests. R1 49985283939 and R2 49985283836 running at inspection. Successor CI pending. Census not reached on failed Check; no standalone band/resource audit run. No E3 claim for new creatures, E4 human evidence absent.

## Completed this pass

8d9a655: added explicit hive source/provenance type (not flora or body), canonical Amberwing Surplus Comb in west-elderwood, detached surplus only; capacity3 regen1/14400, timed gather existing work ownership; processed honey (food-safe after inspection) and wax through one shared comb pool, wax/resin alternate recipe to existing pitch, old recipe retained. Raw comb not directly edible. No attack or live nest disturbance required. No full colony simulation or spatial nest-defense mechanics claimed. Data97, regional ecology8/resource items7, production catalog25/items21, ecology pack41/content pack52; system manifest updated including earlier explicit carcass recovery and hunting items. Version contract test corrected and focused save/reopen plus actual production provenance added in successor (not yet executed).

## Open blockers

Verify exact successor CI; natural habitat-specific access and encounter behavior for prior creatures, actual workshop access/trade demand and browser evidence for new hive source remain unverified. Hive detached surplus is a place-scoped authored abstraction, not tied to dynamic colony health. No dedicated commission or equipment modifiers. Standalone coverage diagnostics not yet run. No repository checkout in connector session.

## Next bounded action

Refresh actual main and exact CI. Resolve any real failure or stale contract assertion. Implement neutral Stonewisp in Redstone with canonical family/species/population, no combat seed or defeat payout; explicit non-exceptional elemental residue source/provenance, finite renewable capacity and ordinary timed collection, functional powder recipe, test access/regeneration/save and no hostile activation. Proposed level24 remains noncombat planning label only. Then #3–16 in specification order. Do not restart geography or other deferred tracks.

## Continuity

AGENTS, DEVELOPMENT_DIRECTION, WORLD_IDENTITY_AND_CONTENT_POLICY, ROADMAP, VERSIONING_AND_RELEASE_ROADMAP, BESTIARY_BIOME_PROGRESSION_AUDIT, BESTIARY_EXPANSION_TEMPORARY and EXECUTION_PIPELINE own this work. Historical context below retained for reference only.

## Standard Restart

Continue Hearth & Horizon exclusively in vagabond1215/ffxi-text-rpg. Read AGENTS.md, docs/THREAD_HANDOFF.md, docs/EXECUTION_PIPELINE.md, docs/DEVELOPMENT_DIRECTION.md, docs/WORLD_IDENTITY_AND_CONTENT_POLICY.md, docs/ROADMAP.md, docs/VERSIONING_AND_RELEASE_ROADMAP.md, docs/BESTIARY_BIOME_PROGRESSION_AUDIT.md and docs/BESTIARY_EXPANSION_TEMPORARY.md in order. Refresh actual main, recent commits, open PRs and exact-commit CI. Active assignment bestiary expansion: verify latest Amberwing renewable hive checkpoint 8d9a655 and successor CI, then implement neutral Stonewisp residue and remaining specification in bounded order. Preserve canonical families/items, provenance, deterministic recovery, exactly-once rewards, renewable vs body vs salvage vs residue, ordinary alternatives and safe habitat access. Run focused/full validation, census and diagnostics as available. Commit to main, update temporary specification, pipeline and handoff. No unrelated geography, intelligent inventories, husbandry, starter identity or maturity promotion.
