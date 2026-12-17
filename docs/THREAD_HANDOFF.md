# Thread Handoff

> Repository: `vagabond1215/ffxi-text-rpg` only. Follow AGENTS.md; refresh actual main, recent changes, open PRs and exact CI.

## Checkpoint

```text
Product:       0.1.4-prealpha
Package:       0.1.4-prealpha
Account Save:  5
Game State:    23
Data:          101
Benchmark:     3
```

2026-12-17: inspected 976165e99fc1a653e02ff37f43e6b58567e3e64e; last all-green 9a4c54b356f1da5adb80234ce8e87a6a84956024. G5c4a implementation, export correction and handoff share successor checkpoint; resolve actual main.

## Current assignment — ACTIVE

Geography-first UI/map/road update, G5c4a provisional shared spatial projection. Further ecology expansion deferred. Broad Bench working development layout only, no canonical or runtime adoption.

## Validation

976165e Check 50169983119 job154715124734: 1119/1120; both road/crossing tests PASS, one artifact exact comparison FAIL from last-bit floating-point differences (20.233535626694 vs 20.233535626693996). Census/benchmark skipped by Check on test failure; prior fully green 9a4c54b 1117/1117 with census/benchmark PASS. R1 50169983129 PASS, R2 50169983269 PASS, Mistmere 50169983267 PASS, Pages 50169980855 PASS. No open PRs. Fixed export precision only: JSON numeric values six decimals, SVG coordinates four decimals; original full precision road solver and exact same-process deterministic and corridor checks retained; regenerated both comparison artifacts.

G5c4a Broad Bench provisional spatial projection implemented in scripts/brasshavenSpatialPilot.mjs, docs/map-pilots/brasshaven-spatial-projection.json/.svg. Reuses screened continuous terrain routes; raster index samples use dry four-neighbor connectors for ownership/sector topology, not physical replacement road centerlines or walk permission. Original curves retained for geometry. Three exclusive connected outdoor district envelopes (Market Ring 223 cells/5 sectors; Delvers Ward 268/5; Iron Quay 379/7), 17 connected sectors total, 125 explicit street-index edges and 16 sector portals incl exactly two district crossings, five authored portal relationships with Foundry, mine and North Redstone thresholds separate. 91 authored grid addresses, 19 canonical POIs (15 outdoor, 4 interior), 10 directional links, three regional stops (two unlocated). Facility/shop/guild associations from existing canonical/service snapshots; current source POI IDs/names and directional connection coordinates re-inspected and match. Canonical address projection may map several addresses to one candidate approach, not a building placement. Market (2,4) remains shared Delvers departure and South Quarry stop; regional corridor separately references market anchor, no new edge. Dry approach and unresolved bridge/waterfront space reserved separately. 870 district cells, 7215 unassigned dry, 1040 excluded, 91 reserved outside districts =9216 total; farm unknown6604, ranch unknown7215 on unassigned terrain, no resource/production assignment. Expansion radius four sample cells, eight route samples max per initial sector; illustrative, not approved district sizes. Connector JS generated both regional layouts and repeated spatial projection with exact summary equality and total partition check PASS; four new Node regression tests authored, not run locally. New exact hosted results pending. Broad Bench is selected only for development, not canonical adoption. Seasonal flood, bridge structural/cost/rights and navigability remain unresolved. No runtime callers, no schema/data/product changes, no ecology expansion.

## Completed this pass

Export precision correction; generated shared road index, district/sector boundaries, portal/POI projection and land masks; checked in SVG/JSON and focused tests. Previous Mistmere E3 verified and maintained; no manual E4.

## Open blockers

Exact successor hosted Check/R1/R2/Mistmere/Pages pending. No local executable checkout. Provisional sector scale, mapping co-location, building/parcel details, seasonal floods, actual bridge construction and navigable waterfront unapproved. No First Playable acceptance.

## Next bounded action

Next bounded G5c4b: inspect exact successor Check and actual generated SVG; correct related projection or export failures; refine shared road junction/sector envelope and POI approach detail into usable development parcel/footprint and functional-space model, without inventing facilities or revealing unknown POIs. Street raster adjacency does not imply terrain-valid traversable centerline; before L2 runtime adoption, resolve canonical grid-to-sector mapping/physical access and human review. Preserve reserved bridge/shore and unassigned land, Foundry interior, no new legal movement. Then L2 knowledge, L3 navigation, L4 Current Situation/horizontal actions, L5 minimap directories, L6 investigation. No unrelated ecology or maturity promotion.

## Deferred ecology

Additional families, husbandry, capture-kit journey, Archive locality, pearl processing, pricing/pacing and seven advanced activation gates retained; no content expansion now.

## Continuity

AGENTS, DEVELOPMENT_DIRECTION, WORLD_IDENTITY_AND_CONTENT_POLICY, ROADMAP, VERSIONING_AND_RELEASE_ROADMAP, GEOGRAPHY_AND_STARTING_WORLD_PLAN, SETTLEMENT_SECTOR_PLAN, WORLD_MACRO_TOPOLOGY, PROCEDURAL_GEOGRAPHY_REFERENCES and EXECUTION_PIPELINE govern. Existing canonical source and service snapshots remain development constraints, not new runtime owners.

## Standard Restart

Continue Hearth & Horizon only in vagabond1215/ffxi-text-rpg. Read AGENTS.md, THREAD_HANDOFF, EXECUTION_PIPELINE, DEVELOPMENT_DIRECTION, WORLD_IDENTITY_AND_CONTENT_POLICY, ROADMAP, VERSIONING_AND_RELEASE_ROADMAP, GEOGRAPHY_AND_STARTING_WORLD_PLAN, SETTLEMENT_SECTOR_PLAN and WORLD_MACRO_TOPOLOGY. Verify exact current CI; G5c4b inspect generated Broad Bench spatial projection SVG/JSON and refine physical access/parcel/functional-space detail before knowledge-safe runtime adoption. Preserve canonical IDs, shared stop coordinate, distinct interior/thresholds, no new rights or unverified map facts. No new ecology or phase promotion. Update handoff after bounded work.
