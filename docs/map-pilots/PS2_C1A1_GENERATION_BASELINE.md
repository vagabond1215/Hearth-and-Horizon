# PS2.c.1a.1 — Existing Brasshaven generation baseline

Source inspection complete-local, not native generation or adoption. Exact source 90fcb4c09182adaf98f1f8da6dea7ec54d86a84a. [Machine-readable manifest](brasshaven-generation-source-manifest.json) pins source blobs, generator entrypoints, checks and commands.

Selected Broad Bench seed 5905836, 96x96 cells, 10m/cell, origin [0,0], x east/y south, cell-center convention. Frame covers 960m x 960m candidate window, not proven total city footprint. Connector comparison of persisted JSON: spatial and consolidated frame/seed/alignment agree; all five primary route records exactly equal; reference road IDs match; all 91 reference addresses match spatial grid by place, coordinate, cell, sector and space. Three districts, 17 sectors, 45 plots and 45 entrance candidates, zero structures in reference index, 19 POIs. Candidate status and nonlegal roads preserved. Reference index revision 1 is not blanket approval; only existing runtime approved outdoor sample subset remains authoritative. Do not merge earlier practical-road candidate with different anchors, or infer occupancy/entrances/legal edges. Four-area Market Ring proposal is association reference only.

## Supported inputs and gaps

- generateBrasshavenSpatialPilot(canonical,services,seed) and generateBrasshavenDetail(canonical,services,seed) consume existing canonical/service constraint snapshots, not demographic profiles. Refresh against actual runtime before adoption. Five primary routes and screened secondary proposals via planSecondaryRoads(spatial); sequential segment/node IDs are not stable runtime IDs.
- generateSettlementScalePilot(seed,scale,siteTerrain,siteContext) supports homestead through capital budgets, lots, fields, reservations, access and civic counts. Site diagnostics explicitly report population-mapping-not-modeled and achievedPopulation:null. Requested population is not proven housing capacity. No direct city population-to-road adapter yet.
- landUse(sp,f,m,profiles) checks candidate seed/alignment and maps existing plot uses; agriculture unresolved, no household/occupancy calculation.
- assessLandUse and assessProduction in regionalLandEconomyPilot provide suitability/readiness with unknown factors and capacity/demand inputs; no integrated city stock/flow model. settlementEvaluationMatrix compares rural and urban policy cases; not a universal score.
- Existing ecology catalogs/engines are runtime owners; no ecological capacity input in inspected Brasshaven spatial/detail signatures. Regional cultural profile, naming pack, household/worker allocation, density-to-footprint and freight demand adapter remain gaps.
- Consolidated unresolved: Final stable address mapping; Regional stop attachment; Waterfront and southern crossing; Property scale and occupancy. Do not silently fill.

## Native reproducibility recipe (NOT RUN)

From exact source checkout, run the commands in manifest with fresh output directories (preview refuses overwrite). Compare the two JSON reports and SVGs byte-for-byte; inspect counts, overlap/rejected diagnostics, actual geometry and reference anchors. Preview calls generateBrasshavenSpatialPilot with canonical/service snapshots then planSecondaryRoads. Use focused tests and npm run check. In .1a.3 compare generated spatial/detail outputs against persisted frame/road/address data; differences are diagnostics, not automatic adoption. Native execution requires explicit mode authorization if unavailable through connector. Actual browser visual review remains outstanding before dependent adoption.

Next .1a.2 profile/instance input contract; no runtime/schema changes.
