# Brasshaven integration preparation (03g.1)

## Owner-approved fantasy-first transportation policy (2026-12-29)

Shared streets are the default: pedestrians, horses, pack animals and occasional wagons share dirt, gravel, cobbled or paved routes. Sidewalks are not a standard generated layer or a required property-access feature. Raised walks, arcades, steps and dedicated footpaths are optional local architectural or functional features. Use inns, shops, yards, stables, markets and organic settlement growth as the design context, not modern motor traffic or zoning standards.

Generate approximate route geometry, width or capacity class, surface, supported modes, broad terrain difficulty, obstacles and destination connections. Use lightweight generation-time suitability; do not require exact junction radii, swept paths, continuous grade optimization, curbs, lane separation, traffic simulation or detailed earthworks. Retain existing engineering pilots as optional diagnostics, not integration gates. Investigate specific physical obstructions only when they affect believable access or gameplay. Preserve water crossings, protected land, irregular terrain-following property boundaries, distinct indoor/outdoor topology, canonical movement authority and character knowledge. Land use describes function and compatible mixed uses, not mandatory modern zoning. No new runtime simulation or schema change authorized by this policy.

### Current geographic checkpoint: 03g.2 scope correction (2026-12-29)

Owner approved shared streets and optional sidewalks; see docs/GEOGRAPHIC_SYSTEMS_ARCHITECTURE.md and docs/DEVELOPMENT_DIRECTION.md. This supersedes earlier engineering-oriented next-work requirements, not historical evidence. Source aeedd84d8609b031c7848149fb3cf44e5c4986bf: Check 52428497250, R1 52428497226, R2 52428497307, Spatial 52428497277, Mistmere 52428497236 all passed; no open PRs. 03g.2 dry sample review and 400 m² public-space candidates retained. Next bounded unit 03g.3: consolidate public-space overlay, check remaining civic block connectivity and plausible shared-street access, prepare owner visual review. Compact A gap is a diagnostic, not an exact-radius engineering gate; preserve Foundry interior constraint and do not claim access if unresolved. Compact C geometric contact is not legal access. No further detailed road studies unless a specific gameplay obstruction warrants them. Live adoption still requires explicit owner mapping approval. First Playable and parallel crafting priorities unchanged. Documentation-only successor validation pending.


Development only. Source 9f7544e94a2cab18c9b0f34f63bde5dae16f9402. All five source workflows passed. No runtime changes.

## Coarse connector endpoint review

Distances use nearest projection onto retained primary road polylines in sample-center coordinates, multiplied by 10m. Root 2622: endpoint [38,30], nearest Market Ring–Foundry Hall [38.17647,29.29412], gap 7.28m. Root 3502: endpoint [51,31], nearest Market Ring–Iron Quay [51,31], gap 0m. Neither proves junction clearance or legal access. Foundry Hall interior relationship must not be treated as an outdoor shortcut. Confirm coarse suitability and actual outdoor approach authority before accepting either connector. Do not initiate detailed gradient studies.

## Integration contract preparation

Use brasshaven-reference-index.json as the development reference baseline. Existing place ID + logical coordinate remains stable; metric sample and sector associations are revision-scoped and optional. Preserve all authored POIs, five reciprocal portal relationships, interior addresses, external route stops and unresolved stop coordinates. New expansion block IDs are candidate-only, not canonical addresses or discovered locations. Map presentation may eventually read approved geometry through existing character knowledge filters; geometry alone cannot grant discovery, movement, services, occupancy or time progression. Keep schematic fallback for unresolved geometry. No save migration or runtime implementation authorized here.

## Next bounded unit

Confirm coarse terrain suitability along candidate connectors, distinguish road reserve from actual centerline and outdoor approach, reserve explicit public space within candidate blocks without inventing occupancy or services. Then owner visual review of expanded map and explicit mapping approval before live integration. Native render and human review remain outstanding.
