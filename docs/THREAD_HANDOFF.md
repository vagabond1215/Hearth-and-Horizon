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

2026-12-17: inspected 7960c849b54732c1a962dfe38685d0e1ff826361; persistence correction Check PASS. Local gathering UI and handoff share successor checkpoint; resolve actual main.

## Current assignment — ACTIVE

Bestiary and ordinary harvestable fauna; HARVESTABLE_FAUNA_EXPANSION.md governs. All 18 original candidates authored (11 integrated incl neutral Stonewisp, seven advanced deferred). Selective larger variants only, no mandatory combat or unrelated geography, intelligent inventories, husbandry or starter identity.

## Validation

d144609 exact baseline Check 50143835196 job154623016739 PASS 1112/1112, audit/census/benchmarks PASS; R1 50143835336 PASS, R2 50143835402 PASS, Pages 50143833921 PASS. Census145 creatures/541 canonical items/347 processes; diagnostics82 families/162 populations/29 encounter-linked/116 unassigned/159 sources, 24 consumptive and 4 detached, zero noncanonical drop species. Canonical independent fishing-source assertion PASS (zero). No open PRs.

c5801f6 Check 50148228913 job154638546781: 1112/1115, all three new tests refused save due to fixture startingPlaceId setting player.identity.startingCity to wilderness instead of the nation's canonical city. No harvest persistence assertion beyond the refused save was reached; no runtime defect demonstrated. Corrective successor explicitly restores canonical origin in the test-only relocation fixture, asserts current schema before work, retains all work, equipment, pool, cancellation, provenance and exact timing assertions. R1 50148228878 PASS, Pages 50148226657 PASS. R2 50148228927 job154638547081 FAIL in T2a unassisted Thornwall trade post-save combat victory; advanced Barkboar diagnostic also failed its ordinary win (nonblocking); introductory hunt, R4, Brasshaven, DEV1 and wire lanes passed. No production runtime changes in c5801f6; cause of combat outcome not established, do not weaken combat tests. Exact successor CI pending. No local executable checkout available.

## Completed this pass

Eighth ordinary-fauna packet: inspected save.js current-schema account serialization/revival, ecologyEngine paired/independent pool authority, gatheringWorkEngine final storage-before-debit and workTaskEngine/timedTaskEngine owner/release behavior. Existing Sunscale paired stock, hive and elemental-residue persistence tests retained. Extended tests/currentSchemaEcologyRegistry.test.js with three E2 regressions: all four detached sources (Headwater scutes, Lower Deepvein silk, Archive silk, Glasswing casings) partial save/reopen with exact task/work identity, blocked duplicate start, no premature rewards, full depletion without population loss, provenance, pre-boundary reopen and precise one-unit replenishment; actual Small-Game Capture Kit production from seeded fiber via cord recipes, equip (not merely carried), save/reopen, quail capture with completed timer but unresolved work saved/reopened, exactly-once storage/debit/proficiency, terminal release, independent regeneration boundaries; Silverfin partial reopen and cancelled retry persisted, no duplicate or cancelled rewards, paired stock regeneration and exact provenance. Real account saveGame/loadCharacter on MemoryStorage, seeded locations, contextual station tags and contextual fishing tool for Silverfin; quail uses actual equipped kit with no tool override. No runtime changes, version bumps, new content, migration or compatibility guarantee. Expected three additional tests (1115 total) pending exact CI.

## Natural acquisition audit

Static natural acquisition audit: Mistmere newcomer field kit is Reed Sickle, Marrowleaf for the Ward pays24 Coin; Pelu Senn's Canal Ward Regional Goods (poi-waters-baehu-faehu) stocks Marsh Fishing Rod105 Coin, Tavi Meren culinary guild at Canal Ward provides kitchen. West Fen Causeway connects Reedport to West Starfen; Silverfin and Bluekelp share existing West Starfen place, Bluekelp requires cutting and gathering proficiency as authored. The player opportunity model currently exposes origin livelihood (Reedbed) and commitment-specific Marrowleaf, not generic local Silverfin/Bluekelp gathering actions. domApp supports gathering.start but only through actual player action surface; commandRouter has no ordinary fish/gather command. This is a concrete player-facing access gap, not proof of an economic impossibility; no natural browser run yet. Next bounded implementation should expose local Silverfin and Bluekelp through the existing Journal opportunity machinery, keep tool/time/stock requirements authoritative, and run an unassisted Mistmere journey funded by ordinary gathering/sales (not free grants or contextual tool overrides).



## Ninth packet: local Silverfin and Bluekelp Journal access (Data101)

7960c84 exact Check 50152485566 job154653560370 PASS 1115/1115, R1 50152485656 PASS, Pages 50152483404 PASS; R2 50152485590 pending at inspection. All eight-packet persistence assertions passed without weakening schema validation. Added two local-only West Starfen Journal livelihood cards, using checkGatheringWorkRequirements, ordinary gathering.start and activity.advanceToCompletion, one unit per task. Equipped tools, time, work conflicts and stock remain canonical; no remote access, grants, recipe/economy edits or save/data changes. E2 regression covers natural origin travel in engine, local visibility, carried/equipped rod distinction, mutually exclusive tool gates, ordinary start/finish and exact stock debit. Player opportunity internal version4/manifest0.3.0. Exact successor CI pending. Full fresh browser acquisition still unproven; next bounded unit is actual Mistmere journey including earning purchase money, buying and equipping rod, obtaining Silverfin and Bluekelp, cooking at culinary guild and save/reopen, no injection. Existing T2a combat issue separate if recurrent. Seven advanced gates unchanged.

## Open blockers

New exact CI/census; natural browser fishing/route/market access and acquisition of capture equipment, safe Archive collection locality, actual market demand and recipe margins, pearl recovery direct consumptive abstraction rather than separate opening/sorting. No supported-save promise, E4 acceptance or maturity promotion.

## Next bounded action

Next bounded unit: verify the local Journal access successor, then implement a natural fresh-character Mistmere browser acquisition journey from ordinary tool purchase through travel, collection, cooking and save/reopen. Diagnose existing T2a combat failure separately if it recurs. Keep this bounded to one practical journey; record any access blockers rather than falsely claiming E3. Separate later Archive safe locality, capture-kit natural acquisition, actual market demand, pearl opening/sorting abstraction, and further family/biome coverage. All seven advanced activation gates remain unchanged.

## Continuity

AGENTS, DEVELOPMENT_DIRECTION, WORLD_IDENTITY_AND_CONTENT_POLICY, ROADMAP, VERSIONING_AND_RELEASE_ROADMAP, BESTIARY_BIOME_PROGRESSION_AUDIT, BESTIARY_EXPANSION_TEMPORARY, HARVESTABLE_FAUNA_EXPANSION and EXECUTION_PIPELINE own this work. Historical checkpoints remain available in Git history.

## Standard Restart

Continue Hearth & Horizon exclusively in vagabond1215/ffxi-text-rpg. Read AGENTS.md, docs/THREAD_HANDOFF.md, docs/EXECUTION_PIPELINE.md, docs/DEVELOPMENT_DIRECTION.md, docs/WORLD_IDENTITY_AND_CONTENT_POLICY.md, docs/ROADMAP.md, docs/VERSIONING_AND_RELEASE_ROADMAP.md, docs/BESTIARY_BIOME_PROGRESSION_AUDIT.md, docs/BESTIARY_EXPANSION_TEMPORARY.md and docs/HARVESTABLE_FAUNA_EXPANSION.md. Refresh actual main, recent commits, open PRs and exact-commit CI. Active assignment: verify eighth-packet harvest persistence, fix genuine failures, then bounded fresh-character natural Silverfin acquisition browser journey with no injected state, ordinary controls, tool, travel, collection, cooking and save/reopen. Preserve existing fishing linkage, deterministic provenance and exactly-once rewards. Run focused/full validation and census. Commit to main and update specification, pipeline and handoff. Seven advanced gates remain intact; no unrelated geography, intelligent inventories, husbandry, starter identity or maturity promotion.
