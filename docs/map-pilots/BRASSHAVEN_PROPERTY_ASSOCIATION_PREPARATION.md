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

## Earlier preparation next action (superseded by 04b.2 below)

Review the eight proposed associations with owner, including shared vendor group and unresolved services/thresholds; inspect actual current POI address parity and any existing property-state authority in a native repository-capable session. Select only associations whose intended gameplay meaning is explicit; resolve or leave null. Human map acceptance remains separate. No need to redesign the map merely because the fresh player sees few known markers.

## 04b.2: canonical address and existing authority audit (2026-12-29)

Source main 35e8a503f85a27b5269d8ffdbd260c91a3b9aab4; no open PRs. Exact Check 52546631906, R1 52546631679, Spatial 52546631728 and Mistmere 52546631790 succeeded; R2 52546631882 running at inspection. No native execution. Connector-side calculation extracted the actual Brasshaven POI seeds and grid dimensions from pointsOfInterest.js and places.js and reproduced mapSourcePositionToGrid's rounding/clamping formula for their numeric grids. All 19 authored seed IDs match the reference address IDs (Market Ring 11, Ward 2, Quay 2, Foundry 4); no missing or extra authored Brasshaven seeds. This does not replace a native import parity regression.

### Existing authorities (source inspection)

| Responsibility | Actual owner and boundary |
|---|---|
| Locality reach/entry/interaction | localityEngine.js: visit/enter/leave, actual current anchor, canonical coordinate and activePoiId. performLocalityPoiAction requires active POI and checks schedule/availability. localKnowledgeEngine.js controls familiar navigation and sighted/named contacts. |
| Contextual services | pointsOfInterest.js getContextualPois reads canonical current place/position. settlementServiceBoardEngine.js uses remembered/known POIs and routes actions through approach, retrace, enter or leave. |
| Commercial stock | shopCatalogs.js holds POI-keyed catalogs; shopEngine.js owns transactions. Its low-level findCurrentShopPoi uses contextual coordinates and prefers activePoiId but permits same-coordinate fallback/query. Trace ordinary UI/command callers before asserting this is an exposed bypass; do not expand it via a parcel join. |
| Classified workshops | tradeWorkshopCatalog.js defines stable facility IDs, grades and capabilities; facilityEngine.js requires contextual active POI (or existing installed home furniture at return locality). Selka Aurum owns the *catalog association* to facility-market-ring-fine-metal; Master Engineer Caldris to facility-foundry-hall-metallurgy. No physical title is implied. |
| Generic stations / production | workstationEngine.js uses contextual station tags, entry where required and existing furniture. productionEngine.js separately checks recipe access, tools/materials, proficiency and classified facility or station. |
| Instruction | recipeReferenceCatalog.js defines POI-scoped collections; recipeReferenceAccessEngine.js requires entered-public-consultation at contextual active POI and rejects travel, battle and blocking hands-on work. Selka's authored collection is distinct from the facility itself. |
| Furnishing/storage | inventoryEngine.js stores installed furniture and legacy home storage context. setHomeAccess requires existing assets at the return locality; homeFurnishings.js gives new characters no placed furniture. |
| Construction | projectEngine.js owns materials, labor and project status. homeInfrastructureEngine.js deliberately rejects new legacy installations with home.placement-required, while reconciling existing completions once. Site tenure and placement are not implemented by these legacy projects. |
| Cultivation | cultivationEngine.js owns existing Sweetroot bed, crop, time and delegated tending. Access requires existing garden key or established work/crop/history; a new unprepared plot record is not permission. |
| Persistence | currentGameStateSchema.js validates existing projects, cultivation, inventory, atlas, locality and active POI. No general parcel/structure/tenure authority was identified in this inspected envelope or engines. Do not claim exhaustive repository absence; future durable rights need deliberate ownership/schema design. |

### Candidate disposition for owner review (not approved)

| Group | Actual authored function | Proposed disposition |
|---|---|---|
| Market Ring 1,3 / 3015 | Marshal Varric Stone, Perrin Coil, Clerk Merrow | Hold: travel, supplies and civic contact are not one proven establishment. |
| Market Ring 2,3 / 3116 | Dessa Rivet, Tessa Rook, Joren Flint, Kerris Anvil; four vendor contacts, two authored shop catalogs in the inspected catalog | Candidate commercial *group* association only; never merge shop stock, infer tenancy or grant sibling services. |
| Market Ring 3,2 / 2930 | Mae Oris general goods and Selka Aurum guild, classified studio and authored reference shelf | Candidate mixed workshop/commercial group; Selka is an explicit facility anchor, not proof of a shared building with Mae. |
| Market Ring 2,2 / 2926 | Brann Coil guild vendor, Oda Chart map vendor | Hold: distinct services, physical premises unresolved. |
| Delvers' Ward 3,2 / 1666 | Deepvein Mine Gate | Hold as threshold/open forecourt, not a commercial building or alternate mine entrance; canonical portal is separately authored. |
| Delvers' Ward 2,2 / 1660 | Delvers' Ward Watch | Hold: no confirmed premises or access rights. |
| Iron Quay 3,2 / 1888 | Iron Quay Transit Office | Hold pending site/access decision; no route or office construction grant. |
| Iron Quay 2,2 / 3330 | Iron Quay Exchange / existing Iron Quay Chandlery catalog | Candidate commercial association, no inferred proprietor or shell construction. |
| Foundry Hall two groups | Four authored interior contacts, including Caldris's existing metallurgy facility | Remain null for outdoor parcels; no fallback to Market Ring or outdoor geometry. |

Recommend a first bounded association resolver for the **three commercial/mixed groups only**, with other five candidate associations retained development-only. This is a proposed conservative scope, not owner approval. The three groups contain 7 authored POIs (4 + 2 + 1). Keep them group-level geographic references, not new service, title, occupancy, building or access records; unknown/unapproved returns null. No reason to expose parcel labels/geometry in 04b until a player-facing knowledge and meaning contract is approved. Preserve existing facility and shop identities; the two co-located Market Ring contacts need not share facilities. Existing home return points, legacy installed assets and cultivation must not be attached to candidate plots automatically.

### Next gate and acceptance

Preparation is ready for owner review of proposed three-group subset versus all eight associations as non-authoritative references. Before runtime adoption, complete independent 04a human review and obtain explicit separate authorization. Native implementation should prove exact source-import parity for all 19 POIs, pure lookup on approved logical address/POI, negative cases including same physical cell with different logical address and all unselected groups, no change to local services, knowledge, active POI, time, property rights, storage, crops, projects, saves or DOM. Retest co-located vendor selection through ordinary controls; investigate low-level shop fallback only if actual caller evidence establishes unintended access, as a separate bounded repair. No 04c or First Playable promotion. No schema/version/runtime changes in this pass.
