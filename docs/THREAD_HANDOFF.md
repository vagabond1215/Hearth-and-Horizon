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

2026-12-17: verified baseline d25b9112674a3325b8484aaf87518ef9d9ed99ea; final authoring runtime f7c955384be26e08bb7c22c600c2510048396f64. Data99/State23/Account5 unchanged. No open PRs, product 0.1.4-prealpha.

## Current assignment — ACTIVE

All 18 expansion candidates authored, 11 integrated including neutral Stonewisp, seven deferred advanced. No claim all gameplay coverage complete. Verify latest CI and reconcile remaining actual biome/band and economy gaps. Geography, intelligent inventories, husbandry and starter identity deferred.

## Validation

- d25b911 Check 49999651978 PASS 1096/1096, R1 49999652217 PASS, R2 49999652047 PASS. Prior T2a failure not reproduced; root cause not established. Deferred diagnostics 3 families/species/populations, zero missing drop IDs. Live diagnostic 139 species/77 families/155 populations/28 linked/111 unassigned incl three deferred,146 sources,481 items/304 processes. Census 483 items/306 recipes. Prior regeneration and persistence tests passed.
- f7c9553 Check 50002808305, R1 50002808302 and R2 50002808324 running at inspection; successor updates Great Mere wildlife test to distinguish deferred Leviathan from ordinary wildlife. Exact newest results pending. Expected (not verified) 143 species/81 families/159 populations/28 linked/115 unassigned incl seven deferred,498 diagnostic items/313 processes. Tests expanded to all seven unseeded templates and exact recovery/source gate, noncash seal, recipe chains. No local checkout.

## Completed this pass

f7c9553: Stormcrest Roc64 XP1260 cap1/43200; flight feather72%/57 Coin pluck, talon42%/48 butcher; feather bundle (2 feathers) and talon+hardwood fitting. Siltglass Leviathan72 XP1550 cap1/86400; scale75%/83 and oil sac55%/65 butcher; scale panel, refined oil and sealed scale assembly. Archive Oathbound84 XP1800 cap1/86400; plate80%/95 and seal35%/0 salvage; studied inscription and noncash Archive Seal Record. Seal revised from proposed110 Coin to zero, no trade sink, quest/collectible designation but no actual narrative investigation or repeatability quest. Whiteout Colossus92 XP2100 cap1/129600; binding stone65%/130 and joint80%/90 salvage; stabilized sample and joint assembly. Four families/species/reserved populations, eight raw/nine processed/nine recipes; specialist final trade/evidence items, no dedicated equipment/commission consumer. Ordinary supply paths unchanged. All deferred combat templates zoneId null, zero auto aggro/coin, not seeded; species encounterTemplateId null, reserved requiresFlag with no grant. Coppergrass Steppe danger2 ordinary route; Reedcrown Isle danger1 nesting island boat-only; Sunken Archive danger3 existing bat spawn, no verified sealed vault; High Meadow danger3 ordinary trail. No geography, flight/aquatic/boss or frost mechanics created. Data99 unchanged, ecology expansion12/Great Mere3/Ironspine3, hunting items12, production catalog29/items25, Great Mere catalog4/items3, Ironspine catalog3/items3, pack ecology49/content60; manifest aligned.

## Open blockers

Latest exact CI and census. All seven advanced habitats and encounter mechanics still gated; no natural acquisition or actual high-level manufacturing proven. Deferred material place IDs are future regional anchors, not accessible sources. No active fletching, specialist equipment, narrative commission, shed supply, abandoned web or tide simulation. Earlier 11 integrated entries still need actual habitat-level access and economic demand evidence. Live coverage remains sparse: no linked 41+; 21–40 only four regions; numerous empty low/mid bands. R2 prior intermittent T2a unresolved despite latest green. No maturity promotion.

## Next bounded action

Refresh actual main/CI and resolve genuine regressions. Run hosted census and live/deferred diagnostics; update audit with verified counts and explicit empty cells. Author next coherent low/mid-band coverage packet based on live gaps, not deferred template count: prioritize zero/low diversity in Coppergrass, Waymeet, Emberwash, Lower Deepvein, Great Mere, Starfen Delta and Gloamwood; choose specific families/materials fitting existing legal habitats and avoid mandatory travel hostility. Connect actual existing manufacturing/repair/contract sinks where possible and test ordinary alternatives. No high-level activation without independently demonstrated isolated geography and mechanics. Do not reopen unrelated tracks. Commit and keep handoff/pipeline/specification current.

## Continuity

AGENTS, DEVELOPMENT_DIRECTION, WORLD_IDENTITY_AND_CONTENT_POLICY, ROADMAP, VERSIONING_AND_RELEASE_ROADMAP, BESTIARY_BIOME_PROGRESSION_AUDIT, BESTIARY_EXPANSION_TEMPORARY and EXECUTION_PIPELINE own this work. Historical checkpoints remain available in Git history.

## Standard Restart

Continue Hearth & Horizon exclusively in vagabond1215/ffxi-text-rpg. Read AGENTS.md, docs/THREAD_HANDOFF.md, docs/EXECUTION_PIPELINE.md, docs/DEVELOPMENT_DIRECTION.md, docs/WORLD_IDENTITY_AND_CONTENT_POLICY.md, docs/ROADMAP.md, docs/VERSIONING_AND_RELEASE_ROADMAP.md, docs/BESTIARY_BIOME_PROGRESSION_AUDIT.md and docs/BESTIARY_EXPANSION_TEMPORARY.md in order. Refresh actual main, recent commits, open PRs and exact-commit CI. Active assignment bestiary expansion follow-through: all 18 candidates authored, 11 integrated and seven deferred; verify final batch f7c9553 and successors, then address actual live biome/band gaps and functional economic sinks using existing lawful geography. Preserve canonical families/items, provenance, deterministic recovery, exactly-once rewards, renewable vs body vs salvage vs residue, ordinary alternatives and safe habitat access. Run focused/full validation, census and diagnostics as available. Commit to main, update temporary specification, pipeline and handoff. No unrelated geography, intelligent inventories, husbandry, starter identity or maturity promotion.
