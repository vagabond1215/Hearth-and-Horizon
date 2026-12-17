# Thread Handoff

> Repository: `vagabond1215/ffxi-text-rpg` only. Follow AGENTS.md. Refresh actual main, active PR and exact CI before work. Do not restart closed audits.

## Checkpoint

```text
Product:       0.1.4-prealpha
Package:       0.1.4-prealpha
Account Save:  5
Game State:    23
Data:          96
Benchmark:     3
```

2026-12-16: inspected baseline 82306290e137b15310bfd656bca56091156841cc; runtime checkpoint 057ed5b84fe6e77c4a2e23bf7fdc3ef60387f62f. Product/package 0.1.4-prealpha; Account Save 5, Game State 23, Data 96, Benchmark 3. No schema change or maturity promotion. No open PRs at startup. This documentation/test successor is not the runtime evidence SHA.

## Current assignment — ACTIVE

Implement the 18-entry bestiary queue in BESTIARY_EXPANSION_TEMPORARY.md. Burrowmaw and Ridge Crawler authored at 057ed5b; next Amberwing and Stonewisp. Geography, intelligent creature inventories, husbandry and starter identity explicitly deferred.

## Validation

- df578a1: Check 49961894771, R1 49961894726, R2 49961894689 all success.
- 8230629: Check 49971262931 and R1 49971262907 success; R2 49971262966 T2a failed (missing/ambiguous Accept · Grip for the Resin Crews). Natural introductory hunt/recovery passed. Retry requested successfully; subsequently reported cancelled. T2a cause unproven, not a bestiary gate.
- 057ed5b: Check 49980996877, R1 49980996903, R2 49980997126 in progress at inspection. No local runtime execution; focused seed recovery/recipe registry test added in this successor but not executed. Census and band/resource diagnostics not executed separately. Inspect CI logs, distinguish stale counts from regressions. No E3 claim for new creatures or E4 human evidence.

## Completed this pass

057ed5b adds Hedgebank Burrowmaw level4 Crownfields, capacity5 regen2/3600, and Slateback Ridge Crawler level9 Slatewater, capacity4 regen1/7200. Existing family-burrower and family-glass-shell reused; regional validator accepts canonical base families and shared pack dependencies preserve ownership. Both territorial vibration, all automatic aggro flags false, explicit coin0. Four body materials (extract/butcher), six recipes incl ordinary material alternatives and four processed items. Existing sealed board and tanned hide inputs reused; final goods trade-only, no equipment effects or dedicated commission. Regional ecology version6, hunting items4, production catalog23/items19, ecology pack39/content pack50. Global contracts unchanged because no persisted shape change; verify version audit. Focused regression checks seed, level, coin, population capacity, body provenance, persisted rolls, duplicate prevention and recipe links in this successor.

## Open blockers

Natural encounter visibility/access and habitat placement not verified; existing place spawnRules empty, inspect production population callers and verify no forced hostility or crop damage. Test execution, full Check, census, band audit, resource audit, workshop availability and real trade demand remain outstanding. Exact-count failures may require explicit review. T2a retry cancelled, do not disable test. New trade goods not claimed to protect equipment or satisfy commissions. No local shell checkout in this connector session.

## Next bounded action

Refresh main, exact CI on 057ed5b and successor; fix genuine failures or stale count assertions with evidence. Verify new encounter access and actual production/trade. Then implement Amberwing (level8 Elderwood) with separate renewable hive authority and explicit venom extract; do not misrepresent hive as flora or wax/honey as carcass loot. Stonewisp neutral residue follows, not forced combat. Remaining #3–16 follow specification and bounded protocol.

## Continuity

AGENTS, DEVELOPMENT_DIRECTION, WORLD_IDENTITY_AND_CONTENT_POLICY, ROADMAP, VERSIONING_AND_RELEASE_ROADMAP, BESTIARY_BIOME_PROGRESSION_AUDIT, BESTIARY_EXPANSION_TEMPORARY and EXECUTION_PIPELINE own this work. Historical context below retained for reference only.

## Standard Restart

Continue Hearth & Horizon exclusively in vagabond1215/ffxi-text-rpg. Read AGENTS.md, docs/THREAD_HANDOFF.md, docs/EXECUTION_PIPELINE.md, docs/DEVELOPMENT_DIRECTION.md, docs/WORLD_IDENTITY_AND_CONTENT_POLICY.md, docs/ROADMAP.md, docs/VERSIONING_AND_RELEASE_ROADMAP.md, docs/BESTIARY_BIOME_PROGRESSION_AUDIT.md and docs/BESTIARY_EXPANSION_TEMPORARY.md in order. Refresh actual main, recent commits, open PRs and exact-commit CI. Active assignment bestiary expansion: validate Burrowmaw and Ridge Crawler authored at 057ed5b, then implement Amberwing Giant Bee, neutral Stonewisp and remaining specification in bounded order. Preserve canonical families/items, provenance, deterministic recovery, exactly-once rewards, renewable vs body vs salvage vs residue, ordinary alternatives and safe habitat access. Run focused/full validation, census and diagnostics as available. Commit to main, update temporary specification, pipeline and handoff. No unrelated geography, intelligent inventories, husbandry, starter identity or maturity promotion.

