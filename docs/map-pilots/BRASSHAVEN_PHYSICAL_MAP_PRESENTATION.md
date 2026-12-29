# Brasshaven physical map presentation contract (04a preparation)

Source 6134175ed9717a40a90d6672878b8394c84e7ba0. Design only, no runtime adoption. Candidate: brasshaven-shared-street-review.svg. Mapping approval and independent visual review outstanding.

## Actual production seam

- js/text/systems/atlasEngine.js owns visited addresses and position/discovery mutations. Do not call setPositionAndDiscover from rendering.
- js/text/systems/spatialKnowledgeProjection.js exports projectKnownGridAddresses and projectCurrentAddressPoi. Use these as knowledge authority; current POI label requires matching address and actual knowledge.
- js/text/ui/minimapModel.js createMinimapModel builds discovery-relative grid or topology models. Its fitVisibleGeometry translates logical coordinates, so do not reuse those translated coordinates as physical positions.
- js/text/ui/gameViewModel.js supplies map presentation; js/text/ui/domRenderer.js renderSettlementAddressMap renders the current read-only settlement schematic. Add a separate optional physical presentation model at this seam after approval; keep existing schematic fallback and wilderness/topology minimap behavior.

## Minimal first implementation

Use an explicitly approved revision of the reference index, not the entire development SVG or unrestricted candidate JSON in player-facing markup. Join only projectKnownGridAddresses output by placeId + addressKey to stable reference address IDs. Convert outdoor sample cell c to metric center ((c % width + 0.5)*cellMeters + originX, (floor(c / width) + 0.5)*cellMeters + originY). Reference index has 75 outdoor addresses mapping to 39 distinct cells and 16 interior addresses. Co-located addresses share a marker, current wins; never jitter or invent precise position. Interior, missing, invalid or unapproved mapping uses schematic fallback. First view displays known approximate locations and current marker only; road segments, buildings, district outlines and labels require explicit knowledge coverage before display. Do not infer that a visited cell reveals an entire district or street. No full-world extent, hidden IDs, raw candidate metadata or unknown POI labels in DOM. Fit to visible geometry only. No clickable movement, new discovery, time progression, route authorization or save changes. Shared streets; no sidewalk requirement. No new dependency or background task.

## Acceptance after approval

Extend tests/spatialKnowledgeProjection.test.js, tests/settlementAddressMapRendering.test.js and tests/minimapGridRendering.test.js for arrival, explored addresses, duplicate physical cells, interior fallback, invalid mapping, unknown POI, other-place knowledge isolation, unchanged state and no movement controls. Verify actual browser map at arrival and after ordinary movement; compare current marker, known labels and fallback. Existing tests must remain green. Keep full candidate visual review developer-only. Later 04b property associations and 04c movement require separate bounded authorization. No phase promotion.

### Current geographic checkpoint: 04a preparation (2026-12-29)

Read-only physical map integration contract prepared in docs/map-pilots/BRASSHAVEN_PHYSICAL_MAP_PRESENTATION.md. Existing atlasEngine, spatialKnowledgeProjection, minimapModel, gameViewModel and domRenderer remain unchanged. Source 6134175ed9717a40a90d6672878b8394c84e7ba0: R1 52457692722 and Spatial 52457692769 passed; Check 52457692724, R2 52457692776 and Mistmere 52457692768 in progress at inspection; no open PRs. Next: owner visual/mapping approval of shared-street candidate, then separately authorized 04a presentation-only implementation. Do not start live adoption without approval. No new road engineering, save changes or movement permissions. Documentation-only validation pending.

