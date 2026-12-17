# Thread Handoff

> Repository: `vagabond1215/ffxi-text-rpg` only. Follow AGENTS.md. Refresh actual main, active PR and exact CI before work. Do not restart closed audits.

## Checkpoint

```text
Product:       0.1.4-prealpha
Package:       0.1.4-prealpha
Account Save:  5
Game State:    23
Data:          101
Benchmark:     3
```

2026-12-17: baseline 9dfb87c8b8a391438bdb1fd06ee5955d849386ee; runtime fdf4d73a5d4335a8a9be241e1710d953d783d5c1 and successor fe87a3e86b95b5aefb553465905a1a63c96048d6. Data101/State23/Account5, no open PRs at startup, product0.1.4-prealpha.

## Current assignment — ACTIVE

Bestiary and ordinary harvestable fauna; HARVESTABLE_FAUNA_EXPANSION.md governs. Prior 18 authored (11 integrated incl neutral Stonewisp, seven advanced deferred). 11 consumptive and two detached sources authored. Selective larger variants, no mandatory combat or unrelated geography, intelligent inventories, husbandry or starter identity.

## Validation

- 9dfb87c Check 50096828217 PASS, R1 50096828306 PASS, R2 50096828243 running at inspection. 9841dc3 tests1104/1104, census144 creatures/517 items/328 processes; exact Check cancelled after test/census.
- fdf4d73 Check 50098252216 audit PASS, 1105/1106 tests; detached provenance, no-debit, regeneration and production regression PASS; sole small-game fixture attempted raw-resource lookup of processed cord. R1 50098252204 PASS, R2 50098252217 running. WILDLIFE_HARVEST_EVIDENCE 11 consumptive and 2 detached population-associated sources.
- fe87a3e changes fixture to actual cord production and distinct scute toggle/creel recipe. Check 50098693490/R1 50098693615 running, R2 50098693640 pending. Exact latest results and census pending. No local checkout. Do not claim kit acquisition fully proven until test passes.

## Completed this pass

Data101 explicit wildlifeShed source/provenance, same-place population association, gather only, detached quota independent of living population count and activity, no population debit. Detached stock can be collected when animals inactive; regeneration is abstract rather than actual shedding simulation. Headwater turtle scute quota2 regen1/21600, raw9 Coin, gathering1, nonfood -> distinct scute toggle23 -> existing willow creel alternate (antler identity preserved). Lower Deepvein abandoned Pale Threadspider silk quota3 regen1/10800, raw8 Coin, gathering1, nonfood -> silk cord20 -> carrying panel with clay. Bellfrog/Rootback Newt/Glass Salamander observation-only, no invented food or extraction. No giant additions.

Emberwash Dust Hare pop7, quota3 regen1/5400, activity5–20 gathering2, raw18; Washrunner Quail pop8 quota4 regen1/3600 activity5–18 gathering1 raw12. Both wildlifeCapture trap action 240s base/unit, equipped crafted Small-Game Capture Kit (2 cinderbrush cord+fiber, crafting1 workshop, mainHand trapping capability, value38), not fishing gear. Whole fresh nonpet processRequired/pathogenRisk. Hare -> 2 cooked portions12 each + pelt9, pelt+salt -> fur patch16; quail -> cooked14 + feathers4, 3 feather bundles or fur patch + cord + sage -> existing Dustwrap Repair Kit. Ordinary paths retained. Four raw/eight processed items including tool/ten recipes, no new species. Manifest aligned, content pack64, ecology pack52; no persisted shape change or maturity promotion.

## Open blockers

Newest exact CI, test kit equip and natural browser access; actual downstream production, market demand, save/reopen for detached and kit. Place-scoped habitat and independent detached replenishment, no dynamic living-animal shedding/egg/colony effects. Timed trapping not actual trap placement, soak, bait or retrieval. All seven advanced templates gated. Previous R2 intermittent T2a root cause unresolved.

## Next bounded action

Refresh exact main/CI and correct actual failures. Read HARVESTABLE_FAUNA_EXPANSION.md; review remaining ordinary fish/eel population linkage (Headwater Coldstream Trout, Great Mere fish, Starfen eels) and separate pearl extraction from whole mussel harvesting. Review Windscar Tarn Duck/Fen Duck ordinary small game or detached feathers, archive/cave insects and spiders nonlethal sources. Add genuine source-to-sink, tool access, persistence and natural browser acquisition evidence; selective larger variants in empty low/mid bands only where justified. Preserve seven advanced gates, no unrelated tracks. Commit and update fauna spec, audit, pipeline and handoff.

## Continuity

AGENTS, DEVELOPMENT_DIRECTION, WORLD_IDENTITY_AND_CONTENT_POLICY, ROADMAP, VERSIONING_AND_RELEASE_ROADMAP, BESTIARY_BIOME_PROGRESSION_AUDIT, BESTIARY_EXPANSION_TEMPORARY and EXECUTION_PIPELINE own this work. Historical checkpoints remain available in Git history.

## Standard Restart

Continue Hearth & Horizon exclusively in vagabond1215/ffxi-text-rpg. Read AGENTS.md, docs/THREAD_HANDOFF.md, docs/EXECUTION_PIPELINE.md, docs/DEVELOPMENT_DIRECTION.md, docs/WORLD_IDENTITY_AND_CONTENT_POLICY.md, docs/ROADMAP.md, docs/VERSIONING_AND_RELEASE_ROADMAP.md, docs/BESTIARY_BIOME_PROGRESSION_AUDIT.md and docs/BESTIARY_EXPANSION_TEMPORARY.md and docs/HARVESTABLE_FAUNA_EXPANSION.md in order. Refresh actual main, recent commits, open PRs and exact-commit CI. Active assignment bestiary and ordinary harvestable fauna: verify Data101 wildlifeShed and small-game checkpoints fdf4d73/fe87a3e and successor CI; expand noncombat supply and selectively justified larger variants using HARVESTABLE_FAUNA_EXPANSION.md, preserving seven advanced gates and functional ordinary alternatives. Preserve canonical families/items, provenance, deterministic recovery, exactly-once rewards, renewable vs body vs salvage vs residue, ordinary alternatives and safe habitat access. Run focused/full validation, census and diagnostics as available. Commit to main, update temporary specification, pipeline and handoff. No unrelated geography, intelligent inventories, husbandry, starter identity or maturity promotion.
