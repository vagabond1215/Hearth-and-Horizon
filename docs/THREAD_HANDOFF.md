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

2026-12-17: baseline bd19bdca6e619063a76d8741f281b689289f20d0; Windfang runtime checkpoint 51b3deaef8b57a6a53b6046af5b40b521e58abf3. Data98/State23/Account5 unchanged. No open PRs. Product 0.1.4-prealpha.

## Current assignment — ACTIVE

Bestiary queue: Burrowmaw/Ridge Crawler 057ed5b, Amberwing carcass 588937a and renewable comb 8d9a655, Stonewisp neutral residue 12e5cb4, Coppergrass Windfang 51b3dea. Next #4 Mereplate Crayback, then #5 Coldstream Reedstalker, #6–16. No geography, intelligent inventories, husbandry or starter identity work authorized.

## Validation

- bd19bdc Check 49986535659 PASS (1081/1081), R1 49986535658 PASS, R2 49986535646 FAIL (missing/ambiguous Grip for the Resin Crews acceptance, recurrent T2a issue; root cause unresolved). Prior 09e9134 all three passed. Hive/residue save/reopen passed without validator relaxation. Runtime diagnostics: 129 species/72 families/145 populations/21 encounter-linked/108 unassigned/0 noncanonical drop species, 145 sources. Census 442 items,274 recipes; diagnostic registry 440/272. No linked level21+, several regions zero-linked, including Coppergrass/Great Mere. Catalog evidence not natural access proof.
- 51b3dea Check 49991882972, R1 49991883076 and R2 49991883073 running at inspection. Successor adds focused material/recipe regression; not yet run. No local runtime checkout.

## Completed this pass

51b3dea: Windfang level14 XP260, existing steppe-wolf family, capacity4 regen1/10800, hostile pack/sight/sound ecology. Explicit deliberateHunt authoring flag permits named hostile tracking only, ordinary default hunt still excludes hostile. Seed all automatic aggro false; existing Coppergrass spawnRules empty. No new geography or forced roadside attack. Location remains place-scoped; no demonstrated off-road coordinates or pack AI. Pelt skin80%/24 Coin, fang butcher52%/11 Coin, zero automatic currency. Duskcap tannery leather, leather+fang grip, ordinary flax/resin grip alternative. Shared ingredient/luxury pack owns processed goods; no active tool effects, final trade-only grip, no dedicated downstream equipment assembly yet. Runtime diagnostic extends to Windfang. Regional ecology10/hunting items6/production catalog27/items23/ecology pack43/content pack54, populationEncounter2; manifest system revisions and exact tests aligned. Data98 and persisted schemas unchanged.

## Open blockers

Verify latest exact Check/census/diagnostics and browser status. Recurring T2a commission failure is unresolved; do not disable assertion. Actual habitat-level placement, ordinary workshop access, real demand and tool assembly consumers remain unverified. No local checkout. No maturity promotion.

## Next bounded action

Refresh exact main/CI, fix genuine failures. Implement Mereplate Crayback level17 in Great Mere with shallow shore access only, shell butcher82%, raw meat butcher76% with processRequired food safety, cooked portion and shell laminate with ordinary alternative and functional sink. Verify place and population encounter authority, no swimming assumption. Follow with Coldstream Reedstalker, then #6–16 in queue. Preserve deterministic recovery, canonical items/provenance and safe optional encounters. Record evidence and update handoff.

## Continuity

AGENTS, DEVELOPMENT_DIRECTION, WORLD_IDENTITY_AND_CONTENT_POLICY, ROADMAP, VERSIONING_AND_RELEASE_ROADMAP, BESTIARY_BIOME_PROGRESSION_AUDIT, BESTIARY_EXPANSION_TEMPORARY and EXECUTION_PIPELINE own this work. Historical context below retained for reference only.

## Standard Restart

Continue Hearth & Horizon exclusively in vagabond1215/ffxi-text-rpg. Read AGENTS.md, docs/THREAD_HANDOFF.md, docs/EXECUTION_PIPELINE.md, docs/DEVELOPMENT_DIRECTION.md, docs/WORLD_IDENTITY_AND_CONTENT_POLICY.md, docs/ROADMAP.md, docs/VERSIONING_AND_RELEASE_ROADMAP.md, docs/BESTIARY_BIOME_PROGRESSION_AUDIT.md and docs/BESTIARY_EXPANSION_TEMPORARY.md in order. Refresh actual main, recent commits, open PRs and exact-commit CI. Active assignment bestiary expansion: verify latest Windfang checkpoint 51b3dea and successor CI, then implement Mereplate Crayback and remaining specification in bounded order. Preserve canonical families/items, provenance, deterministic recovery, exactly-once rewards, renewable vs body vs salvage vs residue, ordinary alternatives and safe habitat access. Run focused/full validation, census and diagnostics as available. Commit to main, update temporary specification, pipeline and handoff. No unrelated geography, intelligent inventories, husbandry, starter identity or maturity promotion.
