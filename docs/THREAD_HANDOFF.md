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

2026-12-17: inspected da682584c74a05492da3ae765e9888c7075bc2ea; all five hosted workflows PASS. G5c4b frontage detail and handoff share successor checkpoint; resolve actual main.

## Current assignment — ACTIVE

Geography-first UI/map/road update. Broad Bench remains provisional, not accepted canon. Ecology expansion deferred. G5c4b frontage candidates complete as implementation, exact hosted validation pending.

## Validation

Exact da68258 Check 50175302004 job154733738145 PASS 1124/1124, repository audit/census/Benchmark3/sample PASS (541 canonical items,347 recipes/processes); regional and spatial deterministic export tests PASS. R1 50175302082, R2 50175302196, Mistmere 50175302168, Pages 50175300014 all PASS; no open PRs. Prior export failure resolved. Ecology scripted E3 remains verified, E4 deferred.

G5c4b development-only Brasshaven frontage detail in scripts/brasshavenDetailPilot.mjs and docs/map-pilots/brasshaven-frontage-detail.json/.svg. Reuses G5c4a Broad Bench 17 sectors, screened continuous routes, existing canonical/service snapshots, not old disconnected coastal polygon fixture. Actual road polylines used for nearest frontage points; 1m-wide foot approach corridor screened with inspectCorridor at <=28% maximum grade, lengths9.805803–17.888544m, maximum22.895641%. All approach cells same sector, dry, reserved against future parcels; no approach through occupied parcel or infrastructure reserve. Three shared road-centerline junctions (Market, Delvers, Quay) indexed; turn space/vehicle geometry unresolved. Conservative padded square/segment intersection reserves165 road cells and117 infrastructure cells (including previously reserved areas and buffers);43 access reserve cells, may overlap street reserves, not parcels. 45 exclusive single-sample-cell parcel candidates, 24 small footprint shells (7 address groups +17 anonymous), 21 open spaces (1 mine gate forecourt,3 purpose reservations,17 anonymous yards); all unbuilt/unassigned, no facility/household/NPC creation. Parcel rectangles9x9m, indicative building footprint3.4x5.8m (19.72m²); deliberately micro-scale frontage demonstrator, not full occupancy/capital/industrial building program. Three small market/industrial/freight open-use reservations are not asserted adequate for full commercial needs. Existing co-located POIs grouped by canonical address: eight outdoor groups (15 distinct POI IDs), two separate Foundry interior groups (4 IDs); all outdoor groups have candidate physical access, no unresolved outdoor frontage at reference seed. Shared address group is not a claim of shared tenancy or exact building. All original grid/portal/stop/POI/facility associations retained; two null caravan coordinates unchanged. Export shows northern settlement crop with terrain/river/floodplain and reserved infrastructure. Foot access does not certify cart/loading access, private rights, construction or runtime movement. Connector JS ran generation twice with exact equality, internal validation PASS, corrupted endpoint rejected. Four Node regression tests authored; exact hosted successor pending. No local executable checkout or human visual inspection; generated SVG/JSON verified structurally, not approved final visual layout. No runtime/schema/data/product changes; no new ecology.

## Completed this pass

Screened candidate parcels, footprint shells and functional open spaces, actual continuous foot access, junction index, infrastructure/access reservations, shared canonical address groups and separate interior groups. Saved development SVG/JSON; added four focused tests; updated active authorities.

## Open blockers

Exact successor Check/R1/R2/Mistmere/Pages pending. No local executable checkout. Footprint sizes, vehicle access, junction turning, group tenancy, spatial knowledge and final map review remain unresolved. Bridge seasonal flood/structural capacity and navigable shore not validated. No independent human E4 or First Playable acceptance.

## Next bounded action

Next bounded G5c4c: verify exact successor hosted Check, correct directly related issues. Review the actual candidate SVG/JSON and add a development-only sector/address access review model that distinguishes observed/known street, sector, POI, identity, routes and district facts; audit physical mapping before any canonical adoption. Specifically address remaining single-cell footprint scale, group tenancy uncertainty, vehicle/industrial access and intersection turning; preserve open land, existing route rights, unverified shore/bridge. Do not block initial knowledge-safe UI prototyping on full architectural survey: build a read-only, opt-in development preview with explicit synthetic player knowledge using existing candidate layout, no persistence/runtime map adoption. Then L2 canonical knowledge contract only after reviewed geometry, L3 movement, L4 Current Situation/contextual actions, L5 minimap/directory, L6 investigation. Ecology deferred; no phase promotion.

## Deferred ecology

Further creatures, husbandry, capture-kit journey, Archive locality, pearl processing and economy/pacing remain deferred. Seven advanced activation gates intact.

## Continuity

AGENTS, DEVELOPMENT_DIRECTION, WORLD_IDENTITY_AND_CONTENT_POLICY, ROADMAP, VERSIONING_AND_RELEASE_ROADMAP, GEOGRAPHY_AND_STARTING_WORLD_PLAN, SETTLEMENT_SECTOR_PLAN, WORLD_MACRO_TOPOLOGY, PROCEDURAL_GEOGRAPHY_REFERENCES and EXECUTION_PIPELINE govern. Existing canonical data and service snapshots remain constraints, not new runtime owners. Map must present known facts only; no implicit travel from touching geometry.

## Standard Restart

Continue Hearth & Horizon only in vagabond1215/ffxi-text-rpg. Read AGENTS.md, THREAD_HANDOFF, EXECUTION_PIPELINE, DEVELOPMENT_DIRECTION, WORLD_IDENTITY_AND_CONTENT_POLICY, ROADMAP, VERSIONING_AND_RELEASE_ROADMAP, GEOGRAPHY_AND_STARTING_WORLD_PLAN, SETTLEMENT_SECTOR_PLAN and WORLD_MACRO_TOPOLOGY. Verify exact current CI; G5c4c inspect frontage-detail SVG/JSON, audit physical mapping and produce opt-in development knowledge-safe spatial preview before L2 canonical adoption. Preserve legal routes, distinct interior/unknown facts, unresolved infrastructure and all ecology gates. No new ecology or phase promotion. Update handoff after bounded work.
