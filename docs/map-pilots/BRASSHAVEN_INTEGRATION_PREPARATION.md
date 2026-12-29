# Brasshaven integration preparation (03g.1)

Development only. Source 9f7544e94a2cab18c9b0f34f63bde5dae16f9402. All five source workflows passed. No runtime changes.

## Coarse connector endpoint review

Distances use nearest projection onto retained primary road polylines in sample-center coordinates, multiplied by 10m. Root 2622: endpoint [38,30], nearest Market Ring–Foundry Hall [38.17647,29.29412], gap 7.28m. Root 3502: endpoint [51,31], nearest Market Ring–Iron Quay [51,31], gap 0m. Neither proves junction clearance or legal access. Foundry Hall interior relationship must not be treated as an outdoor shortcut. Confirm coarse suitability and actual outdoor approach authority before accepting either connector. Do not initiate detailed gradient studies.

## Integration contract preparation

Use brasshaven-reference-index.json as the development reference baseline. Existing place ID + logical coordinate remains stable; metric sample and sector associations are revision-scoped and optional. Preserve all authored POIs, five reciprocal portal relationships, interior addresses, external route stops and unresolved stop coordinates. New expansion block IDs are candidate-only, not canonical addresses or discovered locations. Map presentation may eventually read approved geometry through existing character knowledge filters; geometry alone cannot grant discovery, movement, services, occupancy or time progression. Keep schematic fallback for unresolved geometry. No save migration or runtime implementation authorized here.

## Next bounded unit

Confirm coarse terrain suitability along candidate connectors, distinguish road reserve from actual centerline and outdoor approach, reserve explicit public space within candidate blocks without inventing occupancy or services. Then owner visual review of expanded map and explicit mapping approval before live integration. Native render and human review remain outstanding.
