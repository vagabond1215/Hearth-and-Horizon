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

2026-12-17: inspected 547b4891d9125ee7e6c70078129fdbdef43f9f35; L2a successor pending.

## Current assignment — ACTIVE

L2a canonical address projection.

## Validation

L2a canonical address projection implemented in spatialKnowledgeProjection.js and consumed by live grid minimapModel.js. Uses existing atlas visits and actual current position; filters invalid numeric addresses; does not expose internal address keys in minimap presentation. No new persistent owner or schema change. Topology/level behavior unchanged. Two regression tests authored; hosted successor pending. Stable address references are not sector IDs: sector registry, street and occupation knowledge remain future work requiring reviewed mapping. Prior 547b489 Check, Spatial Preview Browser (desktop/mobile), R1, Mistmere and Pages PASS; R2 pending at inspection. Screenshot human review unavailable.

## Completed this pass

Live grid minimap consumes read-only canonical address projection; two regression tests.

## Open blockers

Exact successor CI, human map review, stable sector registry and independent street/occupation facts pending. No local checkout.

## Next bounded action

Next L2b: verify exact successor CI; establish independently reviewed stable sector/address registry and explicit street/occupation evidence contract within existing localKnowledge, with deliberate versioning and save/load tests before live sector navigation. No generated geometry adoption or ecology expansion.

## Deferred ecology

Further creatures, husbandry, capture-kit journey, Archive locality, pearl processing and economy/pacing remain deferred. Seven advanced activation gates intact.

## Continuity

AGENTS, DEVELOPMENT_DIRECTION, WORLD_IDENTITY_AND_CONTENT_POLICY, ROADMAP, VERSIONING_AND_RELEASE_ROADMAP, GEOGRAPHY_AND_STARTING_WORLD_PLAN, SETTLEMENT_SECTOR_PLAN, WORLD_MACRO_TOPOLOGY, PROCEDURAL_GEOGRAPHY_REFERENCES and EXECUTION_PIPELINE govern. Existing canonical data and service snapshots remain constraints, not new runtime owners. Map must present known facts only; no implicit travel from touching geometry.

## Standard Restart

Read AGENTS and current authorities. Next L2b: verify exact successor CI; establish independently reviewed stable sector/address registry and explicit street/occupation evidence contract within existing localKnowledge, with deliberate versioning and save/load tests before live sector navigation. No generated geometry adoption or ecology expansion.
