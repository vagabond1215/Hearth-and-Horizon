# Thread Handoff

> Repository: `vagabond1215/ffxi-text-rpg` only. Follow AGENTS.md; refresh actual main, recent changes, PRs and exact CI.

## Checkpoint

```text
Product:       0.1.4-prealpha
Package:       0.1.4-prealpha
Account Save:  5
Game State:    23
Data:          101
Benchmark:     3
```

2026-12-17: inspected 3c3651b21aeffe5356ddd0e90754c25c52204130; R2 failed stale activity selector.

## Current assignment — ACTIVE

L4c journey selector correction.

## Validation

L4c exact 3c3651b Check 50206760740, R1 50206760808, Spatial 50206760806, Mistmere 50206760763, Pages 50206759802 PASS. R2 50206760738 job 154841187197 FAIL repeated Scene lacks expected focal element: activity. Inspected shared browserJourney assertScene: activity selector still scoped to area-command-column after L4a moved activity panel to current-situation. Corrected selector only; retained focal presence, single activity panel, no inactive movement and ordinary journey assertions. No runtime changes. Successor CI pending; no local execution.

## Completed this pass

Updated activity focal selector in shared journey harness.

## Open blockers

Successor R2 validation, visual review, immediate location and reviewed sector mapping.

## Next bounded action

Next: verify exact successor Check and R2 (all journey lanes), correct further failures if any, then implement immediate location readout and knowledge-safe schematic minimap. Physical sector mapping unapproved; ecology deferred.

## Deferred ecology

Further creatures, husbandry, capture-kit journey, Archive locality, pearl processing and economy/pacing remain deferred. Seven advanced activation gates intact.

## Continuity

AGENTS, DEVELOPMENT_DIRECTION, WORLD_IDENTITY_AND_CONTENT_POLICY, ROADMAP, VERSIONING_AND_RELEASE_ROADMAP, GEOGRAPHY_AND_STARTING_WORLD_PLAN, SETTLEMENT_SECTOR_PLAN, WORLD_MACRO_TOPOLOGY, PROCEDURAL_GEOGRAPHY_REFERENCES and EXECUTION_PIPELINE govern. Existing canonical data and service snapshots remain constraints, not new runtime owners. Map must present known facts only; no implicit travel from touching geometry.

## Standard Restart

Read AGENTS and current authorities. Next: verify exact successor Check and R2 (all journey lanes), correct further failures if any, then implement immediate location readout and knowledge-safe schematic minimap. Physical sector mapping unapproved; ecology deferred.
