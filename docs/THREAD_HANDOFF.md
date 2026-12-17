# Thread Handoff

> Repository: `vagabond1215/ffxi-text-rpg` only. Follow AGENTS.md. Refresh actual main, active PR and exact CI before work. Do not restart closed audits.

## Checkpoint

```text
Product:       0.1.4-prealpha
Package:       0.1.4-prealpha
Account Save:  5
Game State:    23
Data:          100
Benchmark:     3
```

2026-12-17: previous final authoring d9aa3fa47aa5879442047c32e58ac83fd438b09e, harvestable fauna core c657ce011a678c682f4938ea076863c1aff6d39d corrected 938c19817e874284ff4da6d4c6c62b02bf83d0e1, extra shellfish links d1bef023f7fd3b1b5f2d70dd1fd5aafdf569cbeb. Data100/State23/Account5; product 0.1.4-prealpha, no open PRs.

## Current assignment — ACTIVE

Bestiary expansion and ordinary harvestable fauna, per user explicit direction. All 18 prior candidates authored, 11 integrated including neutral Stonewisp, 7 deferred advanced. Add ordinary noncombat animal capture/collection and selective larger variants where environment/risk/reward fit, not universal giant copies. Read docs/HARVESTABLE_FAUNA_EXPANSION.md for contract and next queue. Geography, intelligent inventories, husbandry and starter identity deferred.

## Validation

- d9aa3fa Check 50003090215 PASS 1097/1097, R1 50003090164 PASS, R2 50003090179 running at startup. Census 143 creatures/500 items/315 processes. Prior d25b911 Check/R1/R2 green.
- c657ce0 Check 50004771135 audit PASS, tests 1096/1101; missing handcatch source caused four failures and outdated demand list one, restored 938c198. R1 50004771109 PASS.
- 938c198 Check 50005075140 PASS 1101/1101, R1 50005075119 PASS, R2 50005075034 running at inspection. Timed ordinary crayfish/crab/lizard collection, limits and exactly-once, ordinary cooked output provenance, giant optional hunt, canonical diagnostics passed. Diagnostics 144 species/81 families/160 populations/29 linked/115 unassigned incl 7 deferred,147 sources,504 diagnostic items/318 recipes,0 noncanonical drop species. Emberwash first level6–10.
- d1bef02 Check 50005337596/R1 50005337683 running, R2 50005337594 pending at inspection. Added ordinary shellfish/cave crab links and failed-storage regression, larger meat cook yield2; exact latest validation pending. No local checkout.

## Completed this pass

Data100: wildlifeCapture source/provenance type; optional canonical gathering source populationId, validator place/behavior/no encounter/template/capacity, active source and population, snapshot min of quota/stock, storage succeeds before both debit; provenance source, place, species, population, action, time. Existing aquatic trap retains fishing provenance/tools. Blueclaw Crayfish and Saltflat Mud Crab linked, ordinary Copperback handcatch source cap4 regen1/3600 from population7 regen2/3600 daylight7–19 gathering min1, whole fresh nonpet processRequired/pathogenRisk. Optional named level8 Copperback Ridge Lizard (same family separate population3 regen1/7200 daylight) XP150 zero Coin no auto aggro/spawn, skin80%/18 Coin meat85%/15 x2. Ordinary whole -> cooked portion and skin; two small skins + salt -> patch; giant hide+salt -> two patches, giant meat -> two cooked portions per unit (d1bef02). Patch feeds existing dustwrap repair kit, original recipes retained. d1bef02 also links Cloudwater Mussel, Tideglass Oyster and Blind Sump Crab, no giant duplicates. Six linked ordinary sources; all seven deferred advanced templates remain unavailable. Manifest and profile updated; no persisted shape change. Full fauna contract and review queue in HARVESTABLE_FAUNA_EXPANSION.md.

## Open blockers

Exact successor CI, fresh census, actual browser acquisition and source visibility, current-schema save/reopen linked pool tests and genuine demand beyond recipes. Existing gathering quota and population independently regenerate; only new catches debit living stocks, no retroactive reconstruction of prior catches. Place-scoped not coordinates; generic fishing capability still represents aquatic trap, not trap object/setting/soak simulation. Whole capture represented as fresh material, no pet/husbandry. Pearl extraction, shed/molt collection, ordinary other fish links and candidate protected/observation-only animals require separate review. All seven advanced habitat/mechanics gates remain. Previous intermittent R2 T2a root cause unresolved. No maturity promotion.

## Next bounded action

Refresh actual main and exact CI; correct genuine failures. Read HARVESTABLE_FAUNA_EXPANSION.md. Extend existing ordinary capture supply first: Redstone Sunscale Lizard, Starfen Reed Crab, Gloamwood Moss-Shell Land Snail where habitat/food/recipe safety justified; review ordinary frog/newt, turtle observation or shed sources, small game and insects. Audit actual population-linked vs independent stocks, nonlethal vs consumptive, real sinks and region/family/level diversity. Add selectively justified larger variants only, ordinary alternatives and optional hunts; no forced hostility or high-level activation. Add save/reopen and actual browser acquisition regressions using legal routes. Commit coherent units and update handoff, pipeline and audit.

## Continuity

AGENTS, DEVELOPMENT_DIRECTION, WORLD_IDENTITY_AND_CONTENT_POLICY, ROADMAP, VERSIONING_AND_RELEASE_ROADMAP, BESTIARY_BIOME_PROGRESSION_AUDIT, BESTIARY_EXPANSION_TEMPORARY and EXECUTION_PIPELINE own this work. Historical checkpoints remain available in Git history.

## Standard Restart

Continue Hearth & Horizon exclusively in vagabond1215/ffxi-text-rpg. Read AGENTS.md, docs/THREAD_HANDOFF.md, docs/EXECUTION_PIPELINE.md, docs/DEVELOPMENT_DIRECTION.md, docs/WORLD_IDENTITY_AND_CONTENT_POLICY.md, docs/ROADMAP.md, docs/VERSIONING_AND_RELEASE_ROADMAP.md, docs/BESTIARY_BIOME_PROGRESSION_AUDIT.md and docs/BESTIARY_EXPANSION_TEMPORARY.md and docs/HARVESTABLE_FAUNA_EXPANSION.md in order. Refresh actual main, recent commits, open PRs and exact-commit CI. Active assignment bestiary and ordinary harvestable fauna: verify Data100 population-linked capture checkpoints 938c198/d1bef02 and successor CI; expand noncombat supply and selectively justified larger variants using HARVESTABLE_FAUNA_EXPANSION.md, preserving seven advanced gates and functional ordinary alternatives. Preserve canonical families/items, provenance, deterministic recovery, exactly-once rewards, renewable vs body vs salvage vs residue, ordinary alternatives and safe habitat access. Run focused/full validation, census and diagnostics as available. Commit to main, update temporary specification, pipeline and handoff. No unrelated geography, intelligent inventories, husbandry, starter identity or maturity promotion.
