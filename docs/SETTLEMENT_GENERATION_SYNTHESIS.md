# Settlement generation research synthesis (G1–G5)

Status: bounded development research complete; candidates for further evaluation, not a runtime or canonical adoption decision. Evidence baseline: fe35223f341df5c5d9e13ea09b6e6716307e26ca, Check 52908792277/job 163800981801, Node 24, 1411/1411 tests passed (including G5b). R1 52908792260, Spatial 52908792303, Mistmere 52908792325 passed; R2 52908792251 running at inspection.

## Generation order and authority

1. Inherit region/site identity, source and generator revision, deterministic seed, local metric frame, terrain/water geometry and stable water IDs, protected features and explicit approaches. Missing inputs stay unknown; reject invalid inputs rather than inventing a crossing or route. Geography informs opportunities; it does not grant canonical movement.
2. Identify suitable connected land, crossings, existing corridors and functional opportunities. Keep incompatible or unsupported opportunities separate; do not require all sites to fit one pattern. Population, economic purpose and requested capacity are inputs, not achieved outcomes.
3. Compare supported settlement morphology candidates within the same terrain, scale and requested budget. Existing roads and shared approaches guide growth; reserve important destinations and livelihood land with explicit trade-offs. Hard exclusions and actual access checks outrank soft ordering. Use partial results rather than forced fill.
4. Derive connected parcel reservations and footprints where useful; preserve district identity, administrative addresses, frontage, protected approaches and authored destinations. A block component need not be a street-enclosed block; a reservation need not be a usable property.
5. Attach existing functional context by identity. Runtime owns NPC presence, actions, knowledge, services and legal travel. Model only meaningful rooms, floors, basements or passages; no exhaustive floor plans or compulsory interiors.
6. Evaluate separate measures (capacity, direct/shared access, agricultural land, proximity, context integrity, route scope); retain failure and missing evidence. Do not collapse them into a score or use them to grant learning credit.

Owner policy: [development direction](DEVELOPMENT_DIRECTION.md), [original world and content policy](WORLD_IDENTITY_AND_CONTENT_POLICY.md). This synthesis does not replace those authorities.

## Conditional candidate disposition

| Situation | Candidate or control to retain | Evidence and limits |
| --- | --- | --- |
| Inland farming site with supported crossing and existing market/farm connections | Compare crossing-only, market-bank control and hybrid-crossing | G1 hybrid met full development budget in 24/27 cases; seven field shortfalls, no lot shortfall. Admit components only via existing supported routes. |
| Inland site without supported crossing or known approach | Preserve market-bank control where viable; report unresolved access | A budget-met result can still have missing approaches. Do not fabricate regional connections. |
| Hamlet, village or town needing convenient road access | Compare hybrid control with frontage-first | G5a 18 pairs, 36 layouts; direct lots increase and access strips decrease in tested pairs, but fields and parcel area trade-offs vary. Shared approaches remain valid. |
| Farming capacity competes with outer residential growth | Compare before-outer field reservation and original frontage-first when relevant; retain farm-distance as sensitivity control | G5b early fields add two village fields and one town field in aggregate; neither alternative recovers seed 2026 Broad Bench town's two lost fields. No general mitigation or default change. |
| Dense urban administrative subdivisions | Use district-continuity as physical component candidate, retain sector-cut control | Brasshaven three seeds: 35/7, 37/6, 36/7 sector/district components; no proof of street-enclosed blocks. |
| Urban land near existing screened frontage | Compare bounded connected reservation policies | Maintain seed, depth, exclusions and unresolved interiors; do not force independent access or maximum-capacity claims. |
| Urban mixed-use destinations | Compare uniform and function-sensitive reservations with matched total budgets | Uniform fulfills more area in all three seeds (329/292, 315/287, 334/301 cells); function-specific sizes uncalibrated, no economic winner. Seed 17 original unequal 376/373 retained; normalization changes unassigned budgets only. |
| Market, forecourt, working and freight yards | Compare early functional reservation against equal rounds | Open area gains 500/800/600 m2 across three seeds; total allocation changes +200/-100/0 m2; no inferred public rights, capacity or NPCs. Consider destination siting before surrounding growth in future experiments. |
| Building with screened local approach | Compare axis and approach-aligned equal-area footprints, reject boundary conflicts | 24/24/25 footprints fit both policies across three seeds; alignment error zero by construction, tight-parcel negative control fails safely. No architectural winner, no inferred door width. |
| Authored activities or meaningful indoor choices | Existing POI/action references plus explicit semantic space graph where needed | Ten groups, 19 POIs, two unresolved indoor attachments in each Brasshaven seed. Runtime determines actual availability; no generated occupants, rooms or physical attachments from proximity. |
| Coastal, mining-specific, population-driven, or independent city layouts | Defer unsupported generation claims; retain explicit opportunity evidence | No evaluated native coastal layout, purpose-specific placement, population mapping or independent urban settlement comparison. |

All dispositions are development candidates and controls, not automatic selection rules or content generation authorization. No numeric target or angle threshold is calibrated as a game requirement.

## Reproducible evidence and negative controls

- G1: [inland closeout](GEOGRAPHIC_SYSTEMS_ARCHITECTURE.md#g1-bounded-inland-closeout-2026-12-30), native 81-layout matrix (three policies, 27 matched cases each) and protected-land stress: 17/34 lots, 0/8 fields, commercial 5/5. No population inference.
- G2: [rural comparison](GEOGRAPHIC_SYSTEMS_ARCHITECTURE.md#g2e-bounded-rural-comparative-closeout-2026-12-30), [reference figure](figures/g2-rural-reference-5905836.svg), [southern bend figure](figures/g2-rural-southern-bend-2026.svg). Shared strips, missing crossing, ambiguous nearest house and incomplete parcels are valid outcomes; no assigned fields.
- G3: [urban comparison](GEOGRAPHIC_SYSTEMS_ARCHITECTURE.md#g3e-bounded-urban-comparative-closeout-2026-12-30), [generated geometry](figures/g3-brasshaven-comparison.svg). Road-scope exclusions, unresolved interior land and nonoptimal greedy capacity are explicit.
- G4: [structural closeout](GEOGRAPHIC_SYSTEMS_ARCHITECTURE.md#g4e-bounded-structural-and-contextual-closeout-2026-12-30), [reproducible contextual report](map-pilots/g4-structural-comparison.md). Tight footprint preserves logical address, semantic spaces require explicit connectivity, unknown is not absent.
- G5: [coverage matrix](GEOGRAPHIC_SYSTEMS_ARCHITECTURE.md#g5a-matched-generation-matrix-and-coverage-audit-2026-12-30) and [negative cases](GEOGRAPHIC_SYSTEMS_ARCHITECTURE.md#g5b-negative-case-mitigation-and-matched-urban-budgets-2026-12-31). Rural 2026 broad-bench town: hybrid 6 fields, frontage/early/farm-distance 4/4/4, 78 lots each; area 6500/4300/4300/5200 m2. No proven exact cause, no forced fill. Urban seed 2026 open priority improves open space but reduces overall allocation. Three urban seeds are one authored city, one alignment.

Visual evidence is limited to retained generated vectors and prior approximate raster inspections; no new browser visual or human review in this synthesis. Native tests establish development contracts, not product acceptance.

## External research disposition

Read-only pinned reference registry and documented corrections remain in [geographic architecture](GEOGRAPHIC_SYSTEMS_ARCHITECTURE.md). Settlemaker informs staged road/frontage generation and connectivity-preserving pruning; Watabou informs patch/ward and urban geometry separation; Azgaar informs region-to-local water identity, metric inputs and placement prerequisites. These are independently implemented or proposed principles, not imported implementations. Historical algorithms and documented failures are not evidence of native applicability until tested. No external package installation, execution or license adoption. Verseluft remains unverified.

## Remaining coverage and application gate

- Unsupported coastal network and continuous coastline/parcel geometry; candidate-level landing evidence is not a generated coastal settlement.
- Inland population-to-property mapping, purpose-specific placement, livestock, actual economic output, property ownership and additional settlement types are unmodeled.
- Urban raw geometric connectivity is not public/legal circulation: 91/91 pairs in each seed, only 10/15/10 within reviewed district scope. Interior, mine, regional and secondary routes require separate evidence. Freight/turning feasibility, actual street counts and full density remain unknown.
- G1 original fixture S1 partial; S2/S3/S5 candidate-level; S4 executed; S6 inland/protected stress executed but population mapping missing; S7 raster controls only. No blanket fixture acceptance.
- Preserve B1/B2 missing physical attachment, 04a independent visual review, 04b/04c gates and human acceptance. Do not treat logical co-location as zero distance, a screened footprint as a door, a candidate route as legal movement or a test as player evidence.

## G6a proposed bounded application on owner continuation

Return to the previously selected development road-network-to-metrics adapter, not a new world generator. Verify the exact G5c Check and existing adapter tests. Use the retained consolidated Brasshaven candidate, sourceCommit 40827f10bf71b5cad32773f2357dd3dd46188468, Broad Bench seed 5905836, and its own reference cell-center frame. The prior [scoped review](PLAYER_INFORMATION_AND_LOCALITY_DISCOVERY.md#brasshaven-b1b2-scoped-candidate-graph-review-2026-12-29) supplies only Market Ring→Delvers Ward and Market Ring→Iron Quay as diagnostic public-street candidates; keep partial coverage and candidate-ground assumption explicitly labelled. Use existing buildRoadNetwork/metricPoint, adaptRoadNetwork and measureSettlementStreets; classify segments explicitly with evidence references, not by physical class or hierarchy. Exclude Foundry, mine, regional and unreviewed secondary links. Compare length and topology against retained 494.366398 m, one component, zero measured junctions/loops, two ends, streetCount/density null; investigate discrepancies without forcing agreement or inventing street IDs. Preserve source provenance, no legalEdge, deterministic replay, ambiguous overlaps partial. Native tests should exercise source identity, exclusions and invalid classifications. B1 and B2 actual approaches stay null; no new physical endpoint or canonical traversal. No runtime learning calibration in G6a.

Only later explicitly selected G6 work may investigate candidate learning calibration using reviewed approach geometry or synthetic controls with clear uncertainty; no credit, costs or behavior from unreviewed metrics. No product maturity/version/contract change or automatic policy adoption. Stop after G6a on its next owner continuation.

G5 COMPLETE at bounded research scope.
