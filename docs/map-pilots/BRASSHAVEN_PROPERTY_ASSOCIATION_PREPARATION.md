# Brasshaven property association preparation (04b)

Owner selected 04b preparation on 2026-12-29. Design only; 04a remains published and independent human acceptance is open. No authority to implement 04b runtime or 04c navigation. First Playable remains unaccepted.

## Source and evidence

Inspected main df284127b601a187221ab6cd6074338a5f138e36; no open PRs. Exact push workflows Check 52532578983, R1 52532578964, R2 52532578908, Spatial 52532578848 and Mistmere 52532578890 all succeeded. 04a implementation 39d5f100 remains unchanged. Owner-provided live Market Ring screenshot shows current ring, visited square, Kerris Anvil nearby/approach, Observe/Wander and shared-position disclaimer. Sparse map and large whitespace are usability observations; no confirmed defect, no claim of shared-position or interior human acceptance. Screenshot does not identify deployed SHA. No native execution this pass.

## Reference audit (connector-side, not runtime validation)

Use revision 1 of [reference index](brasshaven-reference-index.json), blob f28e2b0b518615eb3fc8149e723ea55716ed3c3b. It is noncanonical except for separately approved 04a outdoor position samples. 91 addresses (75 outdoor, 16 interior), 45 reservations, 45 unapproved entrances, 10 POI groups, 19 distinct POIs, zero indexed structures. Eight outdoor groups have eight distinct parcel reservations and 15 POIs; two interior groups have four POIs and no parcels. All eight outdoor address/parcel sector references agree; all eight approach cells differ from parcel cells. No geometry equality or proximity join is warranted.

Cross-reference [plot candidates](brasshaven-plot-candidates.json) blob 249d1c9e61cc9dfd690e1e72f4484531a345aab2 and [structure candidates](brasshaven-structure-candidates.json) blob 508cc4677aa3476114df5a2dae8bedda2e7a756b for development review only:

| Address group (district shorthand) | Candidate reservation | Proposed use | POIs | Unbuilt shell candidate |
|---|---|---|---:|---|
| Market Ring 1,3 | parcel-3015 | service unresolved | 3 | none |
| Market Ring 2,3 | parcel-3116 | commercial | 4 | yes |
| Market Ring 3,2 | parcel-2930 | workshop/commercial | 2 | yes |
| Market Ring 2,2 | parcel-2926 | service unresolved | 2 | none |
| Delvers' Ward 3,2 | parcel-1666 | threshold forecourt | 1 | none |
| Delvers' Ward 2,2 | parcel-1660 | service unresolved | 1 | none |
| Iron Quay 3,2 | parcel-1888 | service unresolved | 1 | none |
| Iron Quay 2,2 | parcel-3330 | commercial | 1 | yes |
| Foundry Hall 2,2 and 3,2 | none | interior | 4 | none |

Remaining 37 reservations lack a group association. The separate 20 shells are unbuilt, unoccupied candidates; three touch the eight associated plots by ID, not by proven tenancy. Do not import a shell as an existing building or infer a proprietor. The Kerris Anvil POI belongs to the Market Ring 2,3 group alongside three other authored contacts; it is not proof that Kerris owns, occupies or controls parcel-3116. Existing source IDs remain internal.

## Proposed bounded 04b contract, subject to explicit approval

- Keep canonical logical identity placeId + addressKey and existing authored POI IDs. Join only the explicitly reviewed address group to a revision-scoped parcel association; never join by shared physical cell, nearest geometry, display name or inferred occupation. Allow null and ambiguity; reject missing/mismatched references. One parcel may serve several contacts without assigning any of them tenancy. Do not merge different logical addresses that share a 04a marker.
- Separate candidate reservation, candidate entrance, candidate shell, constructed structure, occupancy/tenure and actual access. Only the first three exist in these development sources. A proposed association does not create any of the latter three. No ownership, rent, sale, construction, trespass, service or destination action by geography alone. No new player-visible property claim from a candidate.
- First implementation, if separately approved: an immutable, explicitly selected narrow association subset, validated against exact source revision and canonical POI coordinates, with a pure read-only resolver. No import of full reference index into player DOM or state. Prefer a private association model and defer visible parcel rendering unless a separate knowledge policy and approved geometry justify it. An unsupported association returns null; preserve schematic fallback and original POI behavior.
- Existing authorities: pointsOfInterest.js for POI identities/coordinates; atlasEngine for position/discovery; spatialKnowledgeProjection.js for visited/current addresses and current POI; localKnowledgeEngine for recognition, occupation and learned name. brasshavenPhysicalMap.js projects markers only; gameViewModel/domRenderer are presentation. Do not duplicate mutable ownership state or infer property knowledge from visiting a cell. A referenced/sighted contact is not automatically a known parcel; no sibling POI name leakage. If property mechanics are selected later, first identify their actual canonical state owner and persistence requirements.
- Preserve fantasy-first shared streets, optional sidewalks, indoor/outdoor separation, original names and canonical movement/service authority. No exact road engineering, 04c movement, new discovery, time, save/data/package version changes, property mechanics or phase promotion in this preparation.

## Acceptance for separately authorized implementation

Native Codex preferred. Verify exact reference parity and live canonical POI address parity (not executed here); validate all 10 groups, 19 POIs, 8 candidate associations, both interior nulls, all unassociated plots, duplicate/missing/incorrect-revision refs, shared marker isolation, and candidate-only statuses. Test current/visited/unknown/sighted/named/other district contexts, repeated reads and unchanged state, no new affordance or knowledge grants, unchanged fallback, existing services, save/reopen and ordinary QA-off locality/browser journeys. Run focused tests and npm run check; retain exact hosted evidence. Independent human 04a review and separate explicit approval of association subset before runtime adoption. No 04c or maturity promotion follows automatically.

## Next bounded action

Review the eight proposed associations with owner, including shared vendor group and unresolved services/thresholds; inspect actual current POI address parity and any existing property-state authority in a native repository-capable session. Select only associations whose intended gameplay meaning is explicit; resolve or leave null. Human map acceptance remains separate. No need to redesign the map merely because the fresh player sees few known markers.
