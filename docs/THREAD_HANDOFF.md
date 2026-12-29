# Thread Handoff

> Repository: `vagabond1215/Hearth-and-Horizon` only. Follow AGENTS.md; refresh actual main, recent changes, PRs and exact CI.

## Active restart checkpoint: Geography 04b preparation, village compatibility audit (2026-12-29)

[Village locality compatibility audit and acceptance plan](PLAYER_INFORMATION_AND_LOCALITY_DISCOVERY.md#village-locality-compatibility-audit-and-acceptance-plan-2026-12-29) committed bd9ee8db09869d3ec397ba5378e1a645b58dfa09. Parent 7089242e505ecdba4b4fb9c349f4613e3e16676c all five exact hosted workflows green: Check 52578413753/R1 52578413787/R2 52578413626/Spatial 52578413604/Mistmere 52578413741; no open PRs. Source audit only: Merewatch and Tideglass safe village grids, four POIs each, explicit schedules, two land routes and two ferry services; travel POIs differ from canonical stops. Classifier switch affects UI field actions, route departure coordinate bypass, board exposure, known POIs and distinct-day memory. No confirmed live regression; no literal village ecology source found in inspected registry imports. Current Mistmere browser journey covers Canal Ward/Reedport/West Starfen, not these villages. Nine acceptance cases and four-step rollout documented. Next bounded unit: native regression baseline and dedicated ordinary QA-off village journey preparation under unchanged classifier, starting transport route/stop parity and discovery/commerce reachability; record real blockers before runtime adoption. Departure/booking context, field parity and command callers require review before changing predicate. Native execution not run, successor hosted unverified. Geographic profile tuning, 04b property subset and 04a independent visual review separate; no runtime, save/schema/version, property, movement or maturity change.

### Retained matched route learning checkpoint (2026-12-29)

[Matched route learning and existing memory baseline](PLAYER_INFORMATION_AND_LOCALITY_DISCOVERY.md#matched-route-learning-and-existing-memory-baseline-2026-12-29): scripts/routeLearningComparison.mjs (efb39c02bb450cb53fb52a0b6ac80c401d8e420b), retained JSON (5d8fda1813a12ef6d3ea271954e1c05c4ec81f65), six regression cases (a14421fe32581694089f0cdf54475039d2204514), all six passed connector JS using actual metric and memory functions. Seven controlled contexts: 300m straight zero decisions, 120m branching two, same 300m near dense 6-junction/4-loop graph still zero; 480m pre-expansion zero, post-expansion original two, new 240m shortcut three. Familiar context label only, no live mastery bypass. Existing profile means analytical 3.43/5.07/8.73/12.22 qualifying days, 8192 deterministic isolated records all learned by cap and duplicate-day credit rejected. Current classification controls unchanged; no geographic profile assignment, Y weights or time changes. Parent 931ea4e6befb4278dc43ccddd6d8447ab762d4cb Check 52575660241/R1 52575660199/Spatial 52575660189/Mistmere 52575660178 passed; R2 52575660368 running at inspection; no open PRs. New native/hosted successor unverified. Next bounded unit: audit actual village compatibility (Merewatch/Tideglass), ordinary navigation/transport/service browser coverage, prepare acceptance matrix and rollout order before any runtime predicate change. Reviewed street metadata and owner-selected numerical calibration separate; 04b subset approval and 04a independent visual gate remain open. No runtime, save/schema/version, property, movement or maturity change.

### Retained Brasshaven circulation scope checkpoint (2026-12-29)

[Brasshaven circulation and scope review](PLAYER_INFORMATION_AND_LOCALITY_DISCOVERY.md#brasshaven-candidate-circulation-and-scope-review-2026-12-29): diagnostic scripts/brasshavenCirculationComparison.mjs (3bcacd8da4ff757b9c2ca7d88686fc1db376a703), retained JSON (6f0dd60c0760e6cb54e8c05d6cb911812c10c226), three tests (4d9a4cddf2c02aa93f1e46b79b5f3077c21ae136). All three passed connector JS; exact spatial projection parity. Parent a8eb391adbc26bbe37ab400d76abe19dee74ac02 all hosted workflows green: Check 52557416472/R1 52557416399/R2 52557416425/Spatial 52557416417/Mistmere 52557416520; no open PRs. New native/hosted successor unverified. One 50m candidate Market Ring chord creates raw geometric loop, saves 138.76m versus geometric path; six redundant trials rejected, no overlap diagnostic. One endpoint belongs exclusively to Foundry Hall interior-threshold approach; all unreviewed secondary links held out of conservative district-approach metrics (494.366398m, zero junctions/loops before and after). Both scopes partial; raw projection not public street authority, actual street count/density unknown. Next bounded unit: matched simple and looped explicit public graph development fixtures comparing approach-specific decisions and search distances with existing R4d learning profiles, no new probability thresholds or engineering requirements. Village compatibility, actual reviewed geometry, numerical calibration, 04b property subset and 04a independent visual gate remain separate. No runtime, save/schema/version, property, movement or maturity change.

### Retained inland comparison checkpoint (2026-12-29)

[Inland graph adapter and six-scale comparison](PLAYER_INFORMATION_AND_LOCALITY_DISCOVERY.md#inland-development-graph-adapter-and-six-scale-comparison-2026-12-29) implemented in scripts/settlementStreetMetricsAdapter.mjs (6f1f0b94f04a50ce8140668d49bc2c7361acd840), retained docs/map-pilots/inland-street-metrics-comparison.json (9c01db16e0ed9e97fe94f18d2ae15a7bfb053a86), five new tests (aa41e79fb227f841a1250c40081afbfe050549c3). All five passed in connector JS against source generator/adapter functions; exact retained six growth fixtures and town graph/areas reproduced, G4a/G4b aggregate parity. Parent cac61c83d3983270069509f8b00b1eff208a0d6d all hosted workflows green: Check 52551179690/R1 52551179429/R2 52551179407/Spatial 52551179436/Mistmere 52551179401; no open PRs. New native/hosted successor unverified. Partial candidate scopes exclude regional and mixed-boundary edges, no occupancy/street IDs. Junction counts 1/4/13/29/62/76; lengths m 230/360/870/1790/3360/4540; all source graphs trees, zero loops; scoped components are not proof of actual fragmentation. Next bounded unit: evaluate existing Brasshaven candidate secondary circulation/overlap/scope evidence against the inland comparison, no inferred traversability or detailed engineering. Actual reviewed geometry, village compatibility, numerical learning calibration and 04b property subset approval separate; 04a independent visual gate remains open. No runtime, schema/version, property, movement or phase change.

### Retained street metrics extractor checkpoint (2026-12-29)

[Development street metrics extractor](PLAYER_INFORMATION_AND_LOCALITY_DISCOVERY.md#development-street-metrics-extractor-2026-12-29) implemented in scripts/settlementStreetMetrics.mjs (6ee80aad556f40781f1fc9c4b9e6267295d83e9a), eight synthetic cases in tests/settlementStreetMetrics.test.js (fa81e7b472267d15516988c33e893d37baa82218), all eight passed in connector JS against serialized source/test functions. Measures scoped public graph junctions, loops, simplified links, named streets, length, extent, optional occupancy density and supplied-approach decision burden; excludes private/regional and unresolved links, no inferred intersections, permissions or route search. Partial counts explicitly marked; absent data not zero. Parent 9a687345e4a6bcbb02a030686e4947d6206ff417 Check 52549903487/R1 52549903231/Spatial 52549903373 passed; R2 52549903201/Mistmere 52549903211 running at inspection; no open PRs. Native Node/Check/browser successor not yet verified. Next bounded unit: review actual G4a/G4b and Brasshaven candidate public graph sources, prepare small explicit development adapter and compare one retained graph against synthetic controls; keep unresolved coverage, no canonical ratings. Village compatibility and actual profile tuning separate; 04b.2 subset approval and 04a independent visual gate remain open. No runtime, state/schema/version, property, movement or maturity change.

### Retained measurable settlement learning preparation (2026-12-29)

[Street topology metrics and village compatibility](PLAYER_INFORMATION_AND_LOCALITY_DISCOVERY.md#settlement-learning-readiness-and-measurable-geography-2026-12-29) records owner-requested intersection, street count, sprawl and density factors, separate search effort Y and decision complexity X, graph simplification and synthetic controls. No exhaustive approved Brasshaven street network; five reference links are not street count, 04a marker approval does not authorize routes. Current safe village type is excluded from locality classification; Merewatch and Tideglass remain exploration-mode, with adoption requiring separate compatibility review. Crownfields Grange and Market Ring are comparison candidates. Source b0f416d16d9fb53ac01a27be060b421ee2e2a78a Check 52548950645/R1 52548950680/Spatial 52548951054 passed; R2 52548950461/Mistmere 52548950664 running at inspection. Connector arithmetic on existing memory profiles only; native tests not run. Design commit 18450a81d60d3de7f686df87bee42ad0cb17a067. Next bounded design unit: development-only graph metric extractor and synthetic regression review on selection; separately retain 04b.2 proposed three-group approval and 04a human visual gate. No runtime, schema/version, property, movement, numeric tuning or phase change authorized.

### Retained settlement-aware learning preparation (2026-12-29)

Owner raised settlement size and layout as factors in discovery and route learning. [Geography-aware locality learning](PLAYER_INFORMATION_AND_LOCALITY_DISCOVERY.md#geography-aware-locality-learning-04b-preparation-2026-12-29) extends R4d design only. Existing weighted encounter selection Y and independent persisted mastery X remain separate. Replace coarse shop-count proxy only with approved effective local route complexity; preserve obvious city landmarks, concealed rural routes, current locality scope, deterministic RNG, distinct-day credit, current profiles/bounds and earned familiarity. Use current behavior for unsupported geography; no global weight multiplier or imported candidate layout. Numeric tuning, any state change and runtime adoption separately gated. Source d61f4b11196e27abab20768c91c98bbdf2cd398e: Spatial 52548363015 passed, Check 52548363548/R1 52548363135/R2 52548363107/Mistmere 52548363049 in progress at inspection; no open PRs. Source audit only, no native execution. Design commit 0fa4aec636a3ba36230d8176f7e10ee44d786d75. Next: retain 04b.2 proposed three-group subset for explicit owner review and independent 04a visual acceptance; select settlement-learning implementation separately when ready. No property, movement, save, data, version or phase changes.

### Retained Geography 04b.2 preparation (2026-12-29)

[Authority and parity audit](map-pilots/BRASSHAVEN_PROPERTY_ASSOCIATION_PREPARATION.md#04b2-canonical-address-and-existing-authority-audit-2026-12-29) complete as source review at 35e8a503f85a27b5269d8ffdbd260c91a3b9aab4. Connector calculation matches all 19 authored POI addresses, no mismatches. Native import regression not run. Check 52546631906, R1 52546631679, Spatial 52546631728 and Mistmere 52546631790 passed; R2 52546631882 running at inspection, no open PRs. Inspected locality, shop, facility, production, reference, inventory, projects, home infrastructure, cultivation and persistence boundaries. No general tenure owner identified in inspected sources. Recommend three group-level candidate associations (Market Ring 2,3 and 3,2; Iron Quay 2,2; 7 POIs); other five outdoor groups stay development-only and both Foundry groups null. Recommendation is not approval. Existing services remain POI-scoped; low-level shop coordinate fallback requires caller verification, not a confirmed exposed defect. Runtime adoption requires owner subset approval and independent 04a human review; native parity, no-service-leakage and unchanged-state tests upon authorization. No property, movement, schema/version or phase changes. Audit document commit db95b16e58760fa01a9a7347679e18d2f6725c5a. Next bounded gate: owner review and separate implementation order; do not begin 04c.

### Retained 04b preparation checkpoint (2026-12-29)

Owner selected preparation only. [Property association contract](map-pilots/BRASSHAVEN_PROPERTY_ASSOCIATION_PREPARATION.md) records the revision 1 review: eight outdoor groups/15 POIs have eight distinct candidate parcels; two interior groups/four POIs remain unassociated; 37 reservations have no POI group. Three associated plots have separate unbuilt shell candidates, not occupancy. Exact inspected main df284127b601a187221ab6cd6074338a5f138e36 passed Check 52532578983, R1 52532578964, R2 52532578908, Spatial 52532578848 and Mistmere 52532578890; no open PRs. Owner screenshot shows one Market Ring state, Kerris Anvil approach, ring/visited square and disclaimer; no full human acceptance. Source review only, no native tests run or runtime/schema change. Preparation document commit d4c2a3546723076fbd504760b2c9e53624aa1921. Next bounded action: review candidate associations and actual canonical POI address parity, identify existing property authority if applicable, then obtain separate approval before implementation. Keep 04c, ownership and phase promotion gated.

### Retained 04a checkpoint

Read-only map presentation published on main. The complete-local assignment records engineering completion under the existing profile vocabulary. Earlier geography assignments are superseded. Preserve concurrent non-geographic work and First Playable gates.

### Owner operating policy (2026-12-28)

Do not create scheduled tasks, automated monitoring, reminders or recurring GitHub status checks unless the owner explicitly requests them. Inspect hosted validation at normal development checkpoints, not through scheduled polling. Pending validation is evidence outstanding, not a confirmed failure or blanket development blocker. Continue productive bounded work while checks run: source inspection, implementation preparation, design documentation, dependency analysis and independent authorized changes that do not compromise pending evidence or conflict with runtime work. If a runtime change genuinely depends on a pending result, record the specific dependency and select the next independent authorized task. Diagnose confirmed failures according to their scope; preserve exact-SHA evidence and distinguish pending, failed, passed and not-run checks. Do not repeatedly end a development pass solely because CI is running. Existing acceptance gates, session budgets and coordinated-edit rules remain in force.

### Geographic checkpoint 04a (2026-12-29) — published on main

[Read-only presentation](map-pilots/BRASSHAVEN_PHYSICAL_MAP_PRESENTATION.md) uses the approved revision 1 shared-street address samples. Market Ring, Delvers' Ward and Iron Quay display only known outdoor locations. The current marker wins at shared positions. Foundry Hall and unsupported mappings retain the schematic. The renderer has no authority over movement, discovery, time, saves, buildings, properties or routes. Published at 3d44da76542b730367220ab411fa594f08edd04a with both local commits intact. The screenshot and reference comparison found no map defect. Independent human review of legibility and shared positions remains open. See the handoff for exact validation. Refresh the live tip and its checks before resuming. Runtime stops at 04a. 04b preparation only; no 04b implementation, 04c or phase promotion authorized.

### Current geographic checkpoint: 03g.3 (2026-12-29)

Consolidated shared-street review candidate: docs/map-pilots/brasshaven-shared-street-review.svg and BRASSHAVEN_SHARED_STREET_REVIEW.md. Both public-space pairs are connected and street-facing; remaining civic land stays connected and retains frontage (2 and 6 samples respectively, subject to recorded exact data). Source 6a40a12d593d15b43e87855307718c9786b03b88: Check 52457387355, R1 52457387340, Spatial 52457387321 passed; Mistmere 52457387310 and R2 52457387374 in progress at inspection. No open PRs. No new engineering gate. Next owner visual/mapping review; prepare read-only integration plan independently if needed, no live adoption without explicit approval. Foundry interior and legal access remain protected. Native render not performed; no runtime change.

### Current geographic checkpoint: 03g.2 scope correction (2026-12-29)

Owner approved shared streets and optional sidewalks; see docs/GEOGRAPHIC_SYSTEMS_ARCHITECTURE.md and docs/DEVELOPMENT_DIRECTION.md. This supersedes earlier engineering-oriented next-work requirements, not historical evidence. Source aeedd84d8609b031c7848149fb3cf44e5c4986bf: Check 52428497250, R1 52428497226, R2 52428497307, Spatial 52428497277, Mistmere 52428497236 all passed; no open PRs. 03g.2 dry sample review and 400 m² public-space candidates retained. Next bounded unit 03g.3: consolidate public-space overlay, check remaining civic block connectivity and plausible shared-street access, prepare owner visual review. Compact A gap is a diagnostic, not an exact-radius engineering gate; preserve Foundry interior constraint and do not claim access if unresolved. Compact C geometric contact is not legal access. No further detailed road studies unless a specific gameplay obstruction warrants them. Live adoption still requires explicit owner mapping approval. First Playable and parallel crafting priorities unchanged. Documentation-only successor validation pending.

### Current geographic restart checkpoint: 03g.1 (2026-12-28)

03f expanded review is complete as a development candidate. Exact parent 9f7544e94a2cab18c9b0f34f63bde5dae16f9402: all five hosted workflows passed (Check 52417673124, R1 52417673071, R2 52417673059, Spatial 52417673040, Mistmere 52417673079). See [expanded map](map-pilots/brasshaven-expanded-review.svg) and [review](map-pilots/BRASSHAVEN_EXPANDED_REVIEW.md). 14,200 m² expansion: 8,600 residential mixed, 3,000 civic mixed, 2,600 internal street reservation. 40m and 50m external candidate corridors. Coarse endpoint review: root 2622 ends at sample [38,30], nearest Market Ring–Foundry Hall centerline [38.17647,29.29412], 7.28m away; root 3502 ends at [51,31], on Market Ring–Iron Quay centerline. Neither is verified legal access; Foundry interior transition must not become outdoor shortcut. See [integration preparation](map-pilots/BRASSHAVEN_INTEGRATION_PREPARATION.md). Next bounded map unit: coarse terrain and junction review, reserve explicit public space without inventing services, then owner visual review. Preserve stable address keys and canonical movement/knowledge. No runtime adoption or phase promotion. Current crafting track remains independent. Successor documentation validation pending; no native execution.

### Parallel map checkpoint: Iron Quay circulation (2026-12-28)

Owner-approved development-only study. [Study](map-pilots/IRON_QUAY_CIRCULATION_STUDY.md). Inspected main 3ee3d71ce49443944c086b77af241a7d0cb07d73: Check 52345412854, R1 52345412893, Spatial 52345413002 passed; R2 52345412895 and Mistmere 52345412923 running. M2.3c.2 corrected terrain slope degrees vs freight percent grade; independent connector calculation suggests five northern frontage squares, one Market gateway, zero shared/split office options. Native regression added, not executed locally. Corrected checkpoint 186e529 Check 52346334429/R1 52346334336/Spatial 52346334361 passed; R2/Mistmere pending. Owner explicitly anticipates future terracing/terraforming. M2.3c.3 adds nominal cut/fill screening for earthworks-dependent pads, retaining office options; native successor evidence pending. M2.3c.4 comparison adapter added; independent sample estimates office west 646.56m3 cut/fill, east 584.44m3 each. Exact d291ee4 all five workflows cancelled; main 0aca510 Check/R1/Spatial running, R2/Mistmere pending at inspection. No native execution this pass. Owner approved staged natural-ground infrastructure then engineered expansion. Exact 14b90ee Check 52350001775/R1 52350001717/Spatial 52350001782/Mistmere 52350001595 passed; R2 52350001639 running. M2.3c.5 adds continuous nearest-primary connector diagnostics for north and east office pads using existing freight corridor checks. Native successor evidence pending; reserve, turning and prepared ramp unresolved. Exact d1bddab Check 52351910229/R1 52351910042/Spatial 52351910151 passed, R2 52351910124/Mistmere 52351910149 running. M2.3c.6 adds two-direction 12m circular fillet diagnostics and conservative protected-cell conflict screening; not actual vehicle swept paths. Exact b5ac545 Check 52352591726/R1 52352591731/Spatial 52352591712/Mistmere 52352591725 passed; R2 52352591740 running. M2.3c.7 retained actual source-coordinate preview SVG/JSON (connector geometry, not native junction results) and native export script. Exact aa048b1 Check 52354536839/R1 52354536869/Spatial 52354536925/Mistmere 52354536860 passed; R2 52354536971 running. M2.3c.8 extends entrances along existing connector direction into pad cells and computes nominal ramp run from road sample to target elevation. Native execution pending; no reserve or swept clearance implied. Next validate extended turns, ramp transitions and retained review; no site selected, no runtime changes. Crafting assignment below independent.


## Owner-directed simulation depth (2026-12-28)

Terrain gradients should support believable geography and meaningful gameplay, not detailed civil engineering. Retain elevation, coarse slope/suitability, flood and water barriers, broad route accessibility and site preparation. Existing detailed gradient, cut/fill, fillet and ramp diagnostics are optional development references, not runtime dependencies or acceptance gates. Stop further fine-grained ramp, swept-path and gradient studies unless a concrete gameplay blocker warrants them. Future leveling/terracing remains a possible mechanic; use coarse effort/material categories rather than exact soil volumes by default. Preserve canonical movement and knowledge authority, protected land, primary approaches and owner approval gates. Next bounded map unit: consolidate a coarse staged Iron Quay layout with natural northern staging and future office terrace, mark unresolved access honestly, and prepare stable address mapping review. Do not promote or integrate physical navigation without approval.


### Owner-approved geographic consolidation sequence (2026-12-28)

1. Consolidate Brasshaven (coarse staged Iron Quay layout, primary roads, district relationships).
2. Establish unified stable geographic references for terrain, roads, sectors, plots, structures and entrances.
3. Complete differentiated settlement plots, buildings, public spaces and vacant land.
4. Integrate approved physical map with knowledge, position and existing movement.
5. Generalize settlement generation across scales and economic roles.
6. Integrate regional generation, resources, routes and persistent worlds.

This is a parallel geographic sequence, not a First Playable prerequisite or authorization to bypass review gates. Detailed gradient/vehicle engineering deferred. Current bounded unit: retained consolidated source-coordinate candidate JSON/SVG; initial north and future office staging remain unselected and access unresolved. Next stable geographic reference and address mapping review. No runtime adoption until explicit approval.

Exact 40827f1 Check 52359540894/R1 52359540779/Spatial 52359540705/Mistmere 52359540798 passed; R2 52359540778 running. Consolidated artifacts are connector-derived, not native generator output or visually approved.


### Geographic milestone 02a: reference index

Retained brasshaven-reference-index.json, revision 1 development-only, with stable logical address keys, revision-scoped geometry references, parcel reservations and candidate entrances; structures deliberately empty. Source 55ac2c6 exact Check 52361164990/R1 52361164881/Spatial 52361164863/Mistmere 52361164966 passed, R2 52361164920 running. Connector-side referential inspection found 0 issues in address-sector, parcel-sector/road and group-address/parcel references. No native execution or approval. Next reproducible generator/contract validation, then differentiated plots and structures. No runtime adoption.


### Geographic milestone 02b: reproducible reference index

Added scripts/settlementReferenceIndex.mjs and tests/settlementReferenceIndex.test.js. Connector JS executed same functions against retained sources, exact JSON equality and missing-road rejection verified. Native Node suite not run locally. Exact 7b7461b Check 52362226043/R1 52362226038/Spatial 52362226427 passed; Mistmere 52362226293/R2 52362226263 running. Next milestone 03a differentiated plot candidates, preserve reservations and no invented occupancy. Final mapping approval and runtime adoption remain separate.


### Geographic milestone 03a: differentiated plot envelopes

Added settlementPlotPilot.mjs, regression and retained brasshaven-plot-candidates.json. Coarse connected sample envelopes expand existing reservations by intended use within sector, excluding road/access/infrastructure reserves, excluded terrain and all Iron Quay staging envelopes. No occupancy or new buildings. Connector execution: 45 plots, 76 unique cells, 22 expanded, 17 space-limited. Target sizes provisional; cell envelope area not surveyed property area. Exact 794f535 Check 52363207765/R1 52363207801/Spatial 52363207894/Mistmere 52363207697 passed, R2 52363207839 running. Native successor pending. Next 03b review actual envelopes and generate differentiated structure candidates without assigning tenancy; preserve open spaces. No runtime adoption.


### Geographic milestone 03b: structure candidates

Added settlementStructurePilot.mjs, regression and brasshaven-structure-candidates.json. Connector execution produced 20 unbuilt, unoccupied footprint candidates and 25 plots without proposed structures. Preserve source entrance midpoint and stay inside original parcel cell; expanded envelope remains available, not surveyed yard area. Commercial/workshop/unassigned shell only; service and threshold sites remain unresolved/open. Provisional dimensions, no occupancy or runtime changes. Exact 126b28e Check 52364284801/R1 52364284815/Spatial 52364284922/Mistmere 52364285007 passed; R2 52364284824 running. Native successor pending. Next 03c consolidated plot/structure visual review and reference integration; no runtime adoption before owner approval.


### Geographic milestone 03c: land use and irregular boundary direction

Owner approved land-use-first sequence and geography-following boundaries. Added development land-use classifier and retained candidate data, with source-supported uses only; district preferences provisional, unassigned plots stay unassigned. Boundary contract in map-pilots/LAND_USE_AND_BOUNDARIES.md. Exact a50786e Check 52366795821/R1 52366795853/Spatial 52366795943/Mistmere 52366795848 passed; R2 52366795987 running. Connector JS executed classifier; native tests not run. Next 03d connected neighborhood allocation and polygon outline extraction, then 03e feature alignment and property refinement, 03f review. No runtime adoption.


### Geographic milestone 03d: neighborhood outlines

Added settlementNeighborhoods.mjs, tests and brasshaven-neighborhoods.json. Connector JS generated 22 connected unallocated envelopes and 45 plot outlines; signed polygon areas match sample areas. District preferences inherited, not actual residential or industrial allocation. Excludes existing plots, all staging, road/access/infrastructure and excluded/reserved masks. Metric cell-corner rings preserve holes; no feature snapping yet. Exact 5bf9c87 Check 52369358215/R1 52369358183/Spatial 52369358275 passed; Mistmere 52369358100/R2 52369358047 running. Native successor pending. Next 03d completion: allocate compatible neighborhood uses and inspect available land, then 03e feature-aligned edges. No runtime adoption.


### Geographic milestone 03d.2: neighborhood use candidates

Added settlementNeighborhoodAllocation.mjs, regression and brasshaven-neighborhood-allocation.json. Connector execution counts {"commercial":6,"residential":2,"unallocated":6,"industrial":3,"artisan":5}. Lightweight Manhattan sample distance to sector road and known industrial plot, not access or pollution model. Provisional thresholds 4/8/12 cells, 20/30m road proximity, 50m known industrial separation; no population or tenancy inferred. Iron Quay has no free envelopes because staging is conservatively reserved. Civic/agricultural allocation unresolved. Exact b94f75f Check 52369738923/R1 52369739227/Spatial 52369738926 passed; Mistmere 52369738898/R2 52369739053 running. Native successor pending. Next 03e road-edge boundary refinement with conservative fallback, preserve existing plots and reserves. No runtime adoption.


### Geographic milestone 03e.1: conservative road-direction boundary pilot

Added settlementBoundaryRefinement.mjs, regression and brasshaven-road-boundaries.json. Connector execution: 16 inward convex-corner trims across 8 neighborhood envelopes; signed areas verified. Quarter-cell trims only, near parallel road segment on exterior side; no expansion, property changes, holes modified or reserve encroachment. This is direction matching, NOT exact road corridor edge alignment; no bank/shore/cliff geometry inferred. Next 03e.2 review actual geometry and feature boundary provenance, then combined review; avoid detailed engineering. Exact eadac1c Check 52370345048/R1 52370345022/Spatial 52370345091 passed; Mistmere 52370345014/R2 52370345104 running. Native successor pending. No runtime adoption.


### Geographic milestone 03e.2: boundary provenance review

Added settlementBoundaryReview.mjs, regression and brasshaven-boundary-provenance.json. Original sample edges tagged with adjacent reserve/property/excluded/frame sources; direction trims recorded separately. Connector execution counts {"unclassified-land":308,"property":131,"road-reserve":161,"infrastructure-reserve":9,"reserved-land":6,"access-reserve":58,"staging-reserve":47} (multi-label edges). Exact bank, shore, cliff and road corridor geometry unresolved; do not infer from excluded mask. No further fine geometry prerequisite for combined development review. Exact 850d4c5 all five passed: Check 52370685956, R1 52370685855, Spatial 52370685898, Mistmere 52370686279, R2 52370685942. Native successor pending. Next 03f combined settlement visual map with actual candidate layers and unresolved features clearly marked. No runtime adoption.


### Geographic milestone 03f: combined map review candidate

Retained docs/map-pilots/brasshaven-combined-review.svg from exact source 6f6da3abad7c74fec6b6a095a53a419d48e19d78. Metric frame 960m square; cell corners for polygons, half-cell offset for road/structure/access samples. Layers: excluded mask (not exact water), sectors, reserves, staging, refined neighborhood polygons, plots, structures, primary roads and candidate access. Counts {"commercial":6,"residential":2,"unallocated":6,"industrial":3,"artisan":5}, 45 plots, 20 structures. No invented terrain or exact shoreline. Connector assembled SVG; native render and owner visual review outstanding. Exact 6f6da3a all five passed Check 52381373707/R1 52381373872/R2 52381373720/Spatial 52381373759/Mistmere 52381373762. Next review layout and scale with owner before live integration; no approval inferred. 


### Geographic milestone 03f.2: quantitative layout review

See map-pilots/BRASSHAVEN_LAYOUT_REVIEW.md. Source 92108927c139b7565668a92e57fe1a47e07dbf7c: residential 1800 m² before trims, staging alternatives 30000 m², 20 small structure candidates, not population-complete. Core expansion and civic/residential balance are next; no detailed gradient work. Next 03f.3 screen connected residential/civic expansion candidates using correct inland broad-bench terrain and protected masks; compare compact and separate neighborhood options. No canonical districts, occupancy or legal movement. Source Check/R1/Spatial passed, R2/Mistmere pending. Visual and owner review still outstanding.


### Geographic milestone 03f.3: expansion screening implementation

Added settlementExpansion.mjs and regression. Uses actual inland broad-bench terrain generator, unassigned dry mask, existing districts and reserves, coarse suitability >=55, 50m industrial district separation, 120m road proximity, connected components >=20 cells. Compact 10–50m and separate 60–120m from Market Ring, sample Manhattan distance not access. No selected sites, no civic occupancy or population. Native execution and actual candidate export outstanding; next run/export and compare groups before local streets. Exact 01e2bed all five passed Check 52396463353/R1 52396463387/Spatial 52396463306/Mistmere 52396463375/R2 52396463394. No runtime adoption.


### Geographic milestone 03f.3b: expansion candidate export

Retained brasshaven-expansion-candidates.json and brasshaven-expansion-review.svg. Connector independently reproduced terrain suitability and screening from source; native exact export parity test added. Groups [["compact",[{"root":2622,"areaM2":8000,"roadProximityMeters":40,"meanSuitability":80},{"root":2159,"areaM2":7000,"roadProximityMeters":40,"meanSuitability":66},{"root":3502,"areaM2":6200,"roadProximityMeters":40,"meanSuitability":79}]],["separate",[{"root":1097,"areaM2":9300,"roadProximityMeters":50,"meanSuitability":64},{"root":2519,"areaM2":7900,"roadProximityMeters":80,"meanSuitability":77},{"root":3707,"areaM2":4900,"roadProximityMeters":40,"meanSuitability":77}]]]. Alternatives unselected; road proximity not access. Exact 949b1a4 Check 52402415496/R1 52402415493/Spatial 52402415596/Mistmere 52402415521 passed; R2 52402415523 running. Next compare local access and civic/residential layout on strongest candidates; no canonical adoption. Visual inspection and native parity pending.


### Geographic milestone 03f.4a: local connection screening

Added settlementLocalConnections.mjs and retained candidate JSON with regression. Compact roots 2622 and 3502 screened using deterministic four-neighbor search across unassigned dry samples, avoiding other expansion envelopes and protected cells except existing road reserve endpoint. Results [{"root":2622,"path":[],"lengthMeters":null,"status":"unresolved","legalEdge":false},{"root":3502,"path":[],"lengthMeters":null,"status":"unresolved","legalEdge":false}]. Road reserve endpoint is not a verified centerline junction; no grade, actual access or legal edge inferred. Next inspect endpoint and coarse terrain suitability, then allocate local street and civic/residential blocks. Exact 063645d Check 52404708161/R1 52404708112/Spatial 52404708108/Mistmere 52404708143 passed; R2 52404708141 running. Connector execution only, native successor pending. No runtime adoption.


### Geographic milestone 03f.4b: revised corridor screening

Added settlementLocalConnectionRevision.mjs and retained JSON, regression. Allows unallocated neighborhood sample envelopes inside districts, protects all staging, parcels, access/infrastructure and excluded/reserved masks including endpoints. Results [{"root":2622,"path":[3302,3206,3110,3014,2918],"lengthMeters":40,"status":"reserve-endpoint-candidate","legalEdge":false},{"root":3502,"path":[3507,3411,3315,3219,3123,3027],"lengthMeters":50,"status":"reserve-endpoint-candidate","legalEdge":false}]. Road reserve contact only, no actual junction or terrain clearance established. Exact 9527fd6 all five passed Check 52407110227/R1 52407110273/Spatial 52407110222/Mistmere 52407110244/R2 52407110330. Connector executed; native successor pending. Next inspect remaining obstacles or successful endpoint and allocate preliminary blocks only where justified. No runtime adoption.


### Geographic milestone 03f.4c: preliminary expansion blocks

Added settlementExpansionBlocks.mjs, retained JSON and regression. Deterministic internal street sample spine from corridor entry to farthest reachable sample; connected remaining blocks, frontage and provisional uses. Full sample-width reservation is not actual street width. Junction and coarse terrain checks remain unresolved; no legal access, occupancy or canonical selection. Exact 788101d Check 52414628527/R1 52414628569/Spatial 52414628439 passed; R2 52414628513/Mistmere 52414628492 pending. Connector executed; native successor pending. Next combined review of block balance, corridor suitability and actual geometry before approval. No runtime adoption.


### Geographic milestone 03f.5: expanded combined review

Retained map-pilots/brasshaven-expanded-review.svg and BRASSHAVEN_EXPANDED_REVIEW.md. Overlay actual block and connector samples; checked disjoint partition, protected masks, staging, parcel avoidance, entry continuity and reserve endpoint. 8600 residential mixed, 3000 civic mixed, 2600 internal street reserve m². No new plots/buildings, explicit public space still unresolved. Source Check/R1/Spatial/Mistmere passed, R2 pending. Native render and owner review outstanding. Next coarse access/public space review and stable address integration contract; no live adoption without explicit approval.

### Contextual validation and consumption review (2026-12-29)

Exact 2808a3182e27d393818f132c8658d9416dbe68d2: Spatial 52476428887, R1 52476429080, Mistmere 52476428879 passed; R2 52476428963 running; Check 52476428993 failed stale /Data: 102/ display assertion, corrected to 103. Consumption metadata and labels exist; no consumption command found in commandRouter review. Consult ITEM_CONSUMPTION_SAFETY and inspect combat/item-use authorities before claiming absence or adding actions. Preserve raw hazard distinctions and no unsupported executable actions. Next reconcile remaining versions and verify exact SHA. No owner input.

### Catalog-driven contextual item actions (2026-12-29)

2e637fb4a7ac4c5e723cfd5db845db7bd0cca852 replaces hardcoded Silverfin with static input index of single-input processing/salvage recipes, main inventory first matching stack, canonical production check, stable recipe-based action IDs. Corrects stale productionCatalog/productionItems pipeline assertions. Added second-family copper clasp salvage projection regression (artisan fixture, actual forge entry, canonical start, disappearance). No new recipe or save schema. Exact 2e637fb checks running at inspection. Next validate, inspect UI density and performance, reconcile workstation/system versions, and audit other item action authorities. Do not expand unsupported bait/compost actions into UI. No owner input required.

### Contextual Silverfin inventory pilot (2026-12-29)

45a6af2d2b2bb7138699dd2f809c6ddb9688fb95 projects Clean Silverfin via playerInformationEngine only for first matching main-inventory stack and canonical checkProductionRequirements.ok; DOM Character row renders contextualActions and existing production.start intent. Added regression to ordinary culinary guild study/production test: absent with sickle, visible with knife, exact intent/payload, execution via production authority, absent after input consumed. This is model/render coverage, not browser click validation. Latest 45a6af2 hosted checks running at inspection. Next verify exact SHA, inspect confirmed failures, then consider bounded catalog-driven projection and performance; no unsupported action buttons. Disposal remains engine-only. No owner input required.

### Character item action projection review (2026-12-29)

Canonical presentation seam located: playerInformationEngine.createPreparationModel/toCarriedItem builds accessible container rows, equipment eligibility, transfer actions and consumption labels; gameViewModel consumes it; domRenderer.renderCharacterView renders item.action and item.transfers through informationActionButton. Extend this existing projection for additional contextual item actions, with canonical execution rechecks; no separate Waste tab. Preserve first-matching-stack semantics and do not expose disposal until location policy and intentional confirmation are resolved. Add canonical hands-on blocker to narrow disposal engine. Next inspect intent dispatch/confirmation and supported production action projection; prefer existing recipe authority over duplicate actions. Latest fd6c904 checks pending at inspection. No acceptance claim.

### Fishing and disposal authority follow-up (2026-12-29)

GatheringWorkEngine checks source locality, active population/units, tool capabilities, proficiency, combat, travel.active and hands-on tasks; no bait input or consumption in its start or resolution contract. Bait use is a missing gathering capability in this path, not merely a missing button. Do not add bait recipes without a usable sink. Correct narrow disposal pilot to use canonical travel.active and import missing createInventoryState in its test; add combat/travel rejection coverage. No player-facing disposal control yet. Next inspect actual Character inventory presentation and hands-on guard, and validate exact SHA. No owner decision required.

### Contextual material capability audit (2026-12-29)

Initial source review: productionCatalog already has canonical salvage kind and salvage-copper-trail-clasp (forge, timed work, copper scrap); reuse existing production/knowledge/context authority rather than invent generic salvage. resourceProvenance recognizes repair and salvage sinks, but a sink label is not proof of executable action. CultivationEngine has plot preparation, planting, tending, delegation and harvest; no compost/fertilizer entry point found in this review. InventoryEngine has narrow discardCarriedByproduct pilot at 834dfd2, not yet player-facing; validate activity guards and tests before exposure. Fish cleaning and cooking already use contextual production. Bait, compost/fertilizer, livestock feeding, fuel, generic repair and refuse collection remain candidate gaps requiring targeted authority review, not confirmed global absences. Do not infer availability from item tags or region labels alone. Next inspect fishing bait requirements and existing inventory action projection, then select a bounded supported-but-unexposed action or record a missing authority. No new runtime change in this audit. Latest exact 3eb113d0d81fd7568adde99df6eaf9e92dc0e348 hosted checks queued/running at inspection; no acceptance claim.

### Owner direction: contextual material actions and capability gaps (2026-12-29)

Owner clarified that waste handling is not a standalone simulation target. Resolve appropriate actions from actual player context, item identity, knowledge, accessible tools, facilities and existing activity restrictions. Prefer existing canonical action authorities and contextual presentation; do not expose unsupported actions as executable or invent a parallel waste system. Record logical but unsupported options as future development gaps (bait, compost/fertilizer, suitable livestock feed, salvage, repair, fuel, refuse collection, intentional discard). Examples are candidates, not blanket authorization to implement each subsystem. Keep fantasy RPG scope lightweight. Review the narrow fish-trimmings disposal engine at 834dfd2 before exposing a UI; do not automatically destroy outputs. Audit existing capabilities and missing contextual projections first, distinguish supported-but-not-exposed from genuinely missing authority, and prioritize bounded gaps in the crafting track. No new maturity acceptance or scheduled monitoring.

### Current crafting checkpoint: Part 4g Silverfin pilot (2026-12-29)

Exact 587dc481182e2f6e07754cc1a0ec049a22011e01 passed Check 52459101236, R1 52459101218, R2 52459101231, Spatial 52459101217 and Mistmere 52459101174. Indoor pilot and atomic storage regression validated. Data 103 records the new content; state/account/product unchanged. Next inspect outdoor tile authority.

Runtime and content: 4285554 preparation surface, 4e73f48 location test, 0aca510 canonical workstation integration, 8cf71a0 knife subtype authority, 8d5f308 cleaning and prepared broth recipes plus fixed Fish Preparation edition, bb4fbe7 ordinary study and execution regression. Exact bb4fbe78dd29785328b8bd1f27ded6c59e94ce09 passed Check 52458860927, R1 52458860890 and Spatial 52458860943; R2 52458860911 and Mistmere 52458860972 running at inspection. a5a65a2feb91351de1206dd77df11c4285a5f22f adds two-output atomic storage regression; not yet validated. Preserve independent map work. Whole-fish cooking remains unchanged. Initial pilot requires entered Tavi Meren venue and carried/equipped knife, produces cleaned raw fish and retained trimmings. No automatic disposal. Next reconcile data/system version manifest and audit, then inspect traversable shore authority for bounded outdoor extension. First Playable not accepted. No owner decision or scheduled monitoring required.

### Current crafting checkpoint: Part 4g location contract (2026-12-28)

Portable tool test 3ee3d71ce49443944c086b77af241a7d0cb07d73 passed Check 52345412854, R1 52345412893 and Spatial 52345413002; R2 52345412895 and Mistmere 52345412923 cancelled, not failed. Current parent d291ee484c7cf8bf70d4078883d81bb055d17893 is independent terrain planning; preserve it. No push workflows returned for that exact parent at inspection.

Implementation contract for first fish preparation pilot: use a canonical knife binding, not generic cutting (sickle also provides cutting). Existing station-independent work is not a proof of a suitable preparation surface. Do not grant kitchen/workshop tags to outdoor locations or infer clean water from a region name, fishing source, or dangerLevel alone. localityClassificationEngine identifies safe settlement localities but is not a surface or water authority. First pilot should use explicit authored preparation locations (e.g. a verified accessible fishery or kitchen preparation surface), with a subsequent bounded outdoor extension using actual traversable shore/land context. Preserve active combat/travel/hands-on blockers. Use existing inventory removal/output transactions; retain byproducts in normal storage or pending outputs, and do not silently delete them or introduce unrestricted discard through the production path. Existing whole-fish cooking remains available. No runtime or data changes in this checkpoint. Next identify actual authored POI and tile authority and implement a narrow canonical preparation check with tests; review data/version and recipe knowledge coverage before adding fish outputs. No owner decision or scheduled monitoring required.

### Current crafting checkpoint: Part 4g preparation (2026-12-28)

Exact runtime/test checkpoint cf396e90df4780f62fa2aedadba2e4e3befbdc7d passed all five hosted workflows: Check 52332992806, R1 52332992584, R2 52332992500, Spatial 52332992612, Mistmere 52332992700. Part 4f regression repair validated: remembered out-of-context recipe presentation in Codex, compatible reference status filters in studio, knowledge/authority unchanged. First Playable remains unaccepted.

Part 4g authority review: productionEngine.checkProductionRequirements already enforces knowledge, combat/travel/hands-on blockers, classified facility or workstation, tool binding, proficiency and inventory. workstationEngine.hasWorkstationTags accepts empty requirements without fabricating stations; equipped and carried canonical portable tools are resolved by equipmentToolEngine.resolveRequiredToolBindings. Settlement service board builds production outside settlements too, independently of merchant availability. Existing production work records snapshot tools and consumed inputs, resolve outputs once and preserve awaitingStorage. Existing Silverfin broth consumes whole fish; do not silently replace this ingredient or invalidate the verified Mistmere journey. No new field recipe, disposal, location or schema behavior yet. Next bounded design/implementation: identify canonical cutting-tool provider, field location safety and water/clean surface authority, decide explicit retained byproduct versus disposal action using existing inventory rules, and add a narrowly scoped recipe with data/version policy review and tests; avoid invented contextual tools, station tags, or automatic disposal. Native execution unavailable; no scheduled tasks. Continue independent work during validation.

### Current crafting checkpoint: Part 4f (2026-12-28)

Published 73ab5cbb4f99f840af2cf4555849861e6d202fb2: Craft recipe rows and trade/specialty filters derive from known non-order entries with canonical workplaceCompatible and toolsCompatible both true; missing materials remain visible, active/awaitingStorage orders independent, empty context hides recipe filters and selection panel, Codex unchanged. Status controls retained for existing wire journey union and active-order assertions. Published 1d64f144f477864ea9ec873c7ed1531ec871eab8: focused renderer regression covering material blockers, incompatible workplace/tools, filter categories, active/storage and Codex. Static inspection of browser callers: copper and gloves use Journal referrals, garment/composite use shared World helper, wire checks Codex after leaving; studio and kitchen recipe assertions occur after entry. No authority/schema/data changes. Parent 13de5227a97ef32e667da77183047c5d902c84bf had all five workflows pending at inspection; no confirmed failure. Native execution unavailable, hosted successor validation outstanding. Next reconcile actual Check and browser results at normal checkpoint; independently inspect fish cleaning canonical workplace/tool and disposal authority for Part 4g, without changing recipe data until reviewed. First Playable unaccepted.

### Current crafting checkpoint: Part 4e (2026-12-28)

Follow-up: main 51c6bf143ee7469fc8a3a81d3749f6c43798ea17 had Check 52330633270, R1 52330633258, Spatial 52330633169 and Mistmere 52330633290 passed; R2 52330633198 running. Published 21b1bc679fba4f238e7dfec1644254ed2f158574: shared ordinary World approach helper now serves T2b garment and DEV1 composite journeys; T2d retains Journal referral. No runtime or schema changes. Static inspection only; native execution unavailable. Next audit remaining recipe visibility assumptions and validate shared approach, then implement contextual Craft filtering without hiding active or awaiting-storage work or changing knowledge authority.


Inspected main d4e0ef9dd79570da65b8085da438346c488b444b (parallel map tooltip work preserved). Exact Check 52260718918, R1 52260719006, Spatial 52260718970 passed; R2 52260718997 and Mistmere 52260718992 running at inspection. Earlier R2 52257990906 cancelled, not a confirmed failure. No automated monitoring.

Part 4e DEV1 composite journey: canonical POI_FACILITIES maps Edrin Bale (poi-sandoria-s-faulpie) to Southgate Tannery and Corven Ash (poi-sandoria-n-cheupirudaux) to Crownward Woodshop, not the other woodworking support/vendor POIs. Replace recipe-dependent approach with discovered World card IDs, ordinary observation/retrace/approach/entry/leave actions, and Here now confirmation before opening Craft. Keep Basic Woodworking study when offered at the woodshop, ordinary production/finish and save/reopen; remembered tannery assertion now checks World rather than recipe visibility. No injected travel or runtime changes. Static source inspection only; hosted successor evidence pending, native execution unavailable. Next: inspect remaining browser callers (including other manufacturing journeys) for recipe-dependent navigation; reconcile exact DEV1 result at normal checkpoint, then context-compatible Craft filtering with independent active/awaitingStorage orders, populated filter options, material blockers and Codex knowledge. Do not filter before affected navigation paths are reconciled. First Playable unaccepted.

### Owner-selected First Playable closure (2026-12-27)

Reconciled local E.6C evidence dcba2fba88c793702e635bd59e7b4361b45bce84 with the owner-selected [First Playable goal](ROADMAP.md#owner-selected-conclusive-first-playable-goal-2026-12-27) from 91108926c2dfd779ac9cc863794c5c8205efdfec. The merge changes documentation only relative to local main. No further gameplay work or maturity change.

### Owner first-entry UI feedback (2026-12-27)

Human screenshots: fresh Veyra Elementalist Vesha, Brasshaven Market Ring, Day 1 08:00, no actions, zero Coin. Build SHA not independently established. Area shows empty blue-circle map, opening event lines and collapsed Historical Log; Craft shows four learned recipes (three fish preparation and copper smelting), kitchen/cutting/material blockers, legacy study, instructional prose, Observe/Wander and Recent; World shows two oversized single-location diagrams, no discovered crossings or POIs. This is first-entry observation, not full E4 acceptance.

Owner clarification: information has one primary home; do not repeat top-bar location or other top-bar information in active content unless a specific task requires it. Craft should be minimal and narrative, not a workstation dashboard. For an empty handcraft context use wording such as “You haven't discovered any recipes that you can craft by hand yet.” only when accurate; distinguish known recipes blocked by tools from genuinely undiscovered recipes. Omit redundant location, capability summaries, empty filters and unsolicited instructional prose; infer context from available work. Keep actionable recipe-specific requirements when needed. 

Owner requests: cleaner main screens; book-like grounded character Chronicle on separate page/tab or collapsed by default, recent events via Area toggle/popup and dedicated history access; remove persistent Recent from other pages while retaining immediate action feedback. Observe/Wander on Area only. Move wallet to right character pane. Move instructional prose to contextual help/tutorial. Craft active list must derive actual local workshop access, portable tools, deployed mobile workstation or handcraft capability; distinguish context-compatible work from missing materials and separate recipe knowledge from active work. No district-wide implicit facility access. Fish cleaning should support suitable knife and appropriate waste disposal at riverbank or other suitable locations without mandatory kitchen; review canonical production authority and disposal model before changing recipe data. No invented portable facility grants. Review World and Area map presentation, compact empty states and distinguish immediate perception from learned identities/routes without leaking hidden geography. World redesign details remain to be confirmed.

Legacy study is functional: recipeKnowledge.js studyRecipeSource grants fixed edition key and familiarity; studyRecipeTheory records familiarity without permanent grant. Do not delete learning authority or existing keys blindly. Replace legacy-facing wording/control only after reviewing permanent learning UX, research distinction and browser callers. No new schema or balance authorized by this note.

Next bounded native action: presentation-only cleanup (Area-only Observe/Wander, remove persistent Recent outside Area, move wallet to shared sidebar, move Craft instructional prose to contextual help); preserve feedback and existing actions, test ordinary browser views. Then separately review contextual crafting and fish preparation, Chronicle and map improvements. Preserve continuous First Playable journey and owner acceptance gates. Connector has not implemented or executed UI changes.

### Owner interface decisions (2026-12-28)
Current scene second person; Chronicle third person, grounded in actual events. Trade is NPC-contextual after entering shop and talking, with buy/sell as appropriate; no standalone trade page required. Craft shows only context-compatible recipes; discovered recipes in Codex with Craft shortcut. Docked icon toolbar or menu shortcuts are optional later. Area map physical surroundings; visible distant landmarks may appear as directional edge indicators with POI icon and hover/long-press tooltip, without revealing hidden identities or routes.
Fishing: approach water, hold/equip suitable rod/spear/net, contextual ongoing timed activity with narrative bite/miss/catch events. Inventory fish interactions release (if alive), clean, drop as appropriate. Cleaning with knife at suitable location includes disposal decision: immediate bait, suitable storage, or context-permitted discard/compost; avoid complex waste simulation. Do not assume all water safe or discard always permitted. Narrative describes actual storage and remaining innards. Existing inventoryContainers and carriedInventoryEngine provide fixed storage categories, not item-instance portable containers. Review portable bucket/basket/crate/pot capabilities, capacity, carriage and freshness before schema changes; owner has raised bucket as possible standard fishing equipment, not finalized mandatory gate. Preserve catch and disposal atomicity, save/reopen and no duplication. No runtime fishing/container changes authorized by this checkpoint alone.
Hosted 5da359325fa00e964aa8589124fa6b6daa313ce7: Check, R1, Spatial passed; Mistmere 52227413397 and R2 52227413284 failed. Browser source still expected old study disclosure and Craft wallet text. Updated selectors to new Learn recipes and shared Wallet; job logs did not expose detailed error lines, so causal diagnosis provisional until rerun. No gameplay authority changes. Prioritize green regression before further UI changes.

### Owner waterway exploration extension (2026-12-28)
Waterways and shorelines are contextual navigation and resource-search features, not only fishing nodes. At accessible bank/shore, offer Follow river/shore with upstream/downstream for flowing water or left/right along shoreline (relative to facing water, resolve to actual geometry). Follow actual connected traversable terrain, advance time, discover only perceived/traversed features; stop at obstructions, meaningful encounters or decisions. No invented connections or teleportation. Offer Search for resources at appropriate water edges; use existing timed gathering/search and RNG authority where possible, habitat-specific authored resource pools (shellfish, crayfish, reeds and other appropriate resources), tool/access/carrying requirements, meaningful unsuccessful attempts, depletion where existing policy supports it. Fishing remains distinct from general bank/shallows search. Second-person immediate feedback, third-person Chronicle. Preserve ordinary movement, knowledge boundaries and save integrity. Review existing spatial and gathering authorities before implementation; do not make comprehensive hydrology or new inventory schema a First Playable prerequisite. This is a deferred bounded design extension, not runtime implementation.

### Owner contextual perception and rest refinement (2026-12-28)
Do not show Observe universally. Passive scene description conveys readily apparent surroundings without action; Observe is deliberate watching/listening for meaningful additional or changing evidence, Inspect targets a specific feature or trace, Search actively investigates for hidden resources. Hide Observe where no meaningful additional observation is supported, without leaking hidden content through action visibility; retain existing discovery routes until equivalent ordinary access is verified. Relevant character knowledge may automatically recognize familiar plants/tracks or improve targeted identification; unknown evidence remains uncertain, no omniscient identities or exact hidden stats. Rest is a proposed common contextual option where stopping is reasonable; review existing recovery/time/interruption authority, distinguish rest from wait, camp and sleep. Do not introduce new recovery formulas or mandatory camping systems in this pass. Immediate second-person prose, third-person Chronicle. Design clarification only; implementation remains bounded after current UI regression reconciliation.

### Prior history (earlier next steps superseded)

PSE-03 published at a5d44d645ce84edfdd94b64abc75750ac3b69752. Connector classification commits 89adbb2, 23ce7e7, e592f13 and 2a14a86 refined 28 recipe labels; expected 296/345 classified, not runtime-censused. All five application push workflows passed at 2a14a866aacf8183dea47c0cd9504b71c742407c. f351f41 added Base Metals and Alloys fixed tome and retained legacy individual pattern knowledge; be5d944fc939e255944d1ba4e6bcac55c9934c0d added regression coverage. At be5d944 Check 51903095868, R1 51903095938, Spatial Preview 51903095901 and Mistmere 51903095976 passed; R2 51903095943 failed. Pages not verified here.

### Manufacturing progression architecture (2026-12-27)

Main 1cc79154ed4f831349a8f619d7e84b1167fbfbd7: Check 52205097036, R1 52205096978, Spatial 52205097014, Mistmere 52205096918 passed; R2 52205096967 running. Defined proposed character-owned sparse subject, specialty and technique evidence records, direct specialty credit and derived ancestry, completion ownership, deduplication, missing vs initialized evidence, technique taxonomy review and version/round-trip acceptance. Documentation only; no schema or runtime changes. Next bounded action: native repository execution to inspect actual initialization/save/activity/production authorities and implement validated persistent record contract with deliberate version bump; do not add more disconnected preview scaffolding. Numeric assessment and advancement balance remain unapproved.

### E.6B competence coverage boundary (2026-12-27)

Main a775ca67fbfa73c32c5c1c2976f48a0e4d4a7fc2 all five green: Check 52199798162, R1 52199798168, R2 52199798118, Spatial 52199798106, Mistmere 52199798134. Added read-only competence coverage and composed decision preview; deduplicated relevant subjects/techniques, missing competence stays null. No inferred gaps from raw proficiency or Intelligence. No permissions, balance or schema changes. Successor CI pending; local execution not performed. Next bounded action: design canonical persisted subject knowledge and specialty/technique experience with explicit version and authority review; actual gap calculation blocked until these records and comparison policy exist. Do not repeat evidence-only scaffolding.

### E.6B comprehension decision contract (2026-12-27)

Main 67d64749ede923712cfcd1d8871014fa42b76e94: Check 52197761239, R1 52197761223, Spatial 52197761403, Mistmere 52197761196 passed; R2 52197761245 running. Added pure per-source decision contract consuming explicitly assessed conceptual/procedural gaps; no conversion from raw proficiency or Intelligence, no execution authorization. Unknown gaps remain unevaluated; legacy learned and remembered states independent. Tests cover consultation levels, unavailable sources and recall. Successor CI pending; no local execution. Next verify checks and define actual competence assessment authority (subject knowledge and practical experience currently absent); do not invent numeric thresholds or wire permissions prematurely.

### E.6B source-specific pilot (2026-12-27)

Main 3327d1b52a64dc67c852072268acab7707199eb7: Check 52196466103, R1 52196466139, Spatial 52196466082, Mistmere 52196466116 passed; R2 52196466117 running. Added three source/recipe quality pairs for existing Basic Provisioning edition and two individual patterns, with coverage tests and read-only projection from authorized awareness sources. Reliability and prerequisites remain unknown; no global quality aggregate or new access. No numeric balance, permissions or schema changes. Successor CI pending; no local execution. Next verify hosted checks, define competence-relative policy and coordinate shared callers.

### E.6B cross-craft refinement and authored pilot (2026-12-27)

Owner authorized necessary adjustments and continuation after eleven-trade design sanity check. Main c87a2eb93747e2c3773874906e7a6f07b498e002 all five green: Check 52191847897, R1 52191847898, R2 52191847880, Spatial 52191847984, Mistmere 52191847925. Retain six dimensions/three levels; separate comprehension, recall, execution and mastery; distinguish technique demands, source prerequisites and reliability. Added four Smithing/Cooking descriptive recipe profiles, wired to disclosed evidence, tests for real anchors and unknowns. No source quality assignments, numeric mapping, schema or execution permission changes. Technique labels are descriptive, not persistent skill IDs. Successor CI pending, no local execution. Next verify checks, inspect actual source coverage and author source-specific pilot profiles, then implement shared comprehension policy without arbitrary gates.

### E.6B qualitative authoring contract (2026-12-27)

Inspected main 589bdb9b327fe92cbd1b6c2381465c899c1d1a88; all five workflows passed (Check 52187556658, R1 52187556685, R2 52187556770, Spatial 52187556714, Mistmere 52187556655). Earlier 71af6e9 Check/R2/Mistmere cancelled, R1/Spatial passed. Added manufacturingInstructionContract and tests for independent qualitative dimensions and explicit unknowns. Proposed vocabulary only; no authored recipe/source assignments, numeric mapping, schema changes or execution changes. Successor validation pending, local tests not run. Next verify hosted checks and obtain owner confirmation of proposed vocabulary before authoring pilot profiles and wiring evidence; then coordinate comprehension policy with all execution callers.

### E.6B execution requirement separation (2026-12-27)

Inspected main 71af6e9d000b57d7c960afcc8ceb76d12ba21e38. R1 52187346710 and Spatial 52187346753 passed; Check 52187346793, R2 52187346707 and Mistmere 52187346726 running at inspection. Expose existing authored minimum operation proficiency as separate read-only execution evidence; do not interpret it as complexity or comprehension. Add assertion to focused regression. Document missing complexity and instruction quality contracts, no inferred values from book titles, duration or rank. No new permissions, balance, schema or caller changes. Successor validation pending; local tests not run. Next verify both exact checkpoints, then author approved complexity/instruction policy and coordinate callers. First Playable unaccepted.

### E.6B evidence foundation (2026-12-27)

Inspected main f1fa2d3e4a9aa316a8b871e20a3da05aff81b57f. All five exact workflows passed: Check 52175160471, R1 52175160509, R2 52175160532, Spatial 52175160618, Mistmere 52175160476. Added read-only recipeComprehensionEngine and focused tests. Uses disclosed awareness, canonical proficiency and effective Intelligence on a shallow player copy (stat synchronization assigns only top-level statState), pilot relationships and existing familiarity. Missing complexity, instruction quality, subject and specialty evidence explicitly null; comprehension unevaluated. No caller permission changes, schema or numerical balance. Successor validation pending; local tests not run. Next: verify hosted checks, inspect authored complexity/instruction contracts and coordinate actual comprehension policy with production and UI before enabling it. First Playable unaccepted.

### Revised E.6A relationship pilot (2026-12-27)

Inspected main 7d93776af65621ab24150361e9dedbf673b5fd75; no open PRs. Exact push Check 52174604778, R1 52174604790 and Spatial 52174604755 passed; R2 52174604776 and Mistmere 52174606816 running at inspection. Added read-only [manufacturing relationship catalog](../js/text/data/manufacturingRelationships.js), canonical production catalog validation and [focused tests](../tests/manufacturingRelationships.test.js). Fifteen explicit existing Smithing/Cooking recipe anchors; stable shared theory IDs, trade-scoped specialty lineages, required core membership and optional subtypes, separate current proficiency versus broad trade proficiency (salvage remains salvage). Shared subject intersection is a transfer candidate, not a gain or eligibility rule. Both breadth lists are explicitly incomplete pilot candidates; no Master grant, thresholds, balance, character state, recipe keys, active order or execution changes. Existing workProficiencyEngine, recipeFamiliarityEngine, statEngine.calculateAttributes and recipeReferenceAccessEngine remain authorities. Existing operation classification takes precedence; no inferred Cooking ownership for transitional alchemy. Product/package 0.1.4-prealpha, Account5 State23 Data101 Benchmark3 unchanged. Successor hosted validation pending; no local executable tests claimed. Next bounded action: verify exact successor Check and resolve any classification/test defect, then E.6B design/implement competence-based comprehension and reference eligibility using these relationships, canonical stats and existing access; defer persistent subject/experience data, breadth thresholds and complete core taxonomy to approved contracts. No mandatory recipe timers or rank grants. First Playable unaccepted.

Restart: Follow AGENTS.md and refresh actual main and exact hosted validation. Finish E.6A validation before E.6B; preserve current records and orders, no invented numerical rules or schema changes.

### Compact Craft validation follow-up

At 50fe3ed3b52a611442826eaad25246e6b6f3abe9, R1 52046727260, R2 52046727285, Mistmere 52046727281 and Spatial 52046727297 passed. Check 52046727257 job 160927988941 passed repository audit but failed the settlement economy presentation test because it expected recipe details before selecting a compact row. Update the test to assert the compact list first and then select the existing smelt recipe before checking the unchanged economic details. No runtime or balance changes. Successor Check pending.

### Command discovery implementation

At 1a1d359041fbec93c23a84272e7ac10d9f2d7e01, Check 52049897675, R1 52049897736, Spatial 52049897785 and Mistmere 52049897775 passed; R2 52049897795 pending at inspection. Add recipes command (also /recipes through existing slash delegation), using the same explicit discovery operation as Craft and read-only awareness projection. Lists only disclosed recipes, separates learned status from current reference access, no study or execution grants. Add regression for inaccessible, accessible, repeated and departed browsing. No schema or balance changes. Successor validation pending. Contextual source-specific interactions and theoretical study remain next.

### Source-specific discovery

At 8ac4899d3c0333410298b892616deb789d526d73, Check 52050973404, R1 52050973449 and Spatial 52050973618 passed; R2 and Mistmere running. Add references command: title listing is read-only; references <id> explicitly discovers only the selected accessible source, using the existing authoritative access gate and discovery records. No familiarity or learned grants. Add focused regression. Successor validation pending; graphical source interaction and theoretical study remain outstanding.

### Graphical reference examination

Craft offers optional accessible reference examination independently of legacy study, including previously studied sources. The semantic recipe.examine action rechecks access and uses existing source-specific discovery; rendering is read-only. Add presentation regression. No new learning grants, schema or balance changes. Successor hosted validation pending; graphical click journey not yet exercised.

### Graphical examination regression correction

At 27b85417def09e6b37aa6e6138769bd88ec8addd, R1 52055305982, R2 52055305974, Spatial 52055305997 and Mistmere 52055306075 passed. Check 52055305995 job 160955629607 had 1230 pass and one failure: test expected Apprentice Smithing instead of canonical Apprentice Metalworking. Correct assertion and register examination actions in board.actions for service-action dispatch. Successor validation pending; no study changes.

### Examination browser regression

At 890181bcbd112eeb10d4f399e170c2240e7fccca, Check 52059013328, R1 52059013302, Spatial 52059013332 and Mistmere 52059013286 passed; R2 52059013394 pending. Extend existing browser study helper to open accessible references and click the matching examination before legacy study. Preserve existing study assertions and journey requirements. Successor hosted validation pending.

### Theoretical study foundation

At f547a547c6d2ee30139ea13a74d44a565a17a742, Check 52059634248, R1 52059634226, Spatial 52059634263 and Mistmere 52059634345 passed; R2 52059634259 pending. Add isolated studyRecipeTheory operation with authoritative access, explicit discovery and theoretical evidence but no permanent key grants. Temporary one-encounter evidence guard prevents unlimited free repetition pending approved duration and repetition policy; not a learning threshold. Legacy study and UI remain unchanged pending coordinated journey transition. Successor validation pending.

### Current restart closeout: revised E.6A (2026-12-27)

Verified main fd0234fd4ab71eb161c5ac583884b5183852398f, design-only knowledge revision. Hosted push Check 52163758657, R1 52163758613, R2 52163758666, Spatial 52163758698, Mistmere 52163758656 all success. Pages status: 52163756600 completed success. No runtime implementation since the isolated study parameter validator. The earlier timed-recipe E.6A follow-up below is historical and superseded. Current authority: [Manufacturing knowledge and research](MANUFACTURING_KNOWLEDGE_AND_RESEARCH.md), including illustrative card and acceptance cases; [equipment plans](MANUFACTURING_ENVIRONMENTS_AND_TRADE_EQUIPMENT.md); [workplace operations](MANUFACTURING_INTERACTION_AND_WORKPLACE_OPERATIONS.md). Next bounded action: inspect canonical proficiency, recipe familiarity, trade classification, stat and reference access owners; implement validated stable subject/specialization relationship and required core membership contract, with Smithing and Cooking as proposed pilot domains. No numeric progression or schema decisions without approval. Preserve existing records and active orders; do not wire compulsory recipe timers. Product/package 0.1.4-prealpha, Account Save 5, Game State 23, Data 101, Benchmark 3 (prior recorded contracts; refresh against runtime). First Playable unaccepted, mechanics-scale not ready, Skydive inactive. Connector documentation closeout only; successor CI pending.

Restart: Continue Hearth & Horizon on main, follow AGENTS.md required read order, refresh exact head and hosted validation, and execute revised E.6A only. Use connector for bounded changes and Codex for local execution when needed; update handoff, verify publication, report actual evidence and stop.

### Owner revision: knowledge, research and Master breadth (2026-12-27)

Verified main 3ac3fc03c50ebf45eb02a1d978cacdd0062bd2ae; Check 52156183138, R1 52156183096, R2 52156183036, Spatial 52156183144, Mistmere 52156183077 and Pages 52156181818 all passed. Published forward design authority [Manufacturing knowledge and research](MANUFACTURING_KNOWLEDGE_AND_RESEARCH.md); supersedes mandatory recipe timers and aggregate-only Master rank. All ranks below Master permit specialty progression; Master requires core branch/subtype breadth. Existing isolated parameter validator retained; no runtime or schema changes. Next revised E.6A subject/specialization relationship and core membership contract, no invented numerical balance. Successor hosted validation pending.

### E.6A recipe study parameter contract (2026-12-27)

Inspected main c26b698438dd02503e6520af262a75b9bb9a269d; Check 52153951239, R1 52153951208, Spatial 52153951223, Mistmere 52153951171 and Pages 52153949925 passed; R2 52153951218 pending. Production catalog has no study complexity; regional normalizers differ. Added isolated strict recipeStudyParameters constructor/validator and focused node test. Positive safe integer complexity, minimumStudyMinutes and checkpointMinutes are structural choices, not approved balance; test values are fixtures only. No authored recipe values, catalog wiring, schema changes or behavior changes. Effective Intelligence authority is statEngine.calculateAttributes(player).int (includes contextual modifiers). Next E.6A follow-up: approve complexity scale and authored pilot durations/checkpoint cadence, then wire validated parameters into canonical recipe authority before E.6B timed activity. No local test execution via connector; hosted validation pending.

### General Crafting and trade consolidation (2026-12-27)

Inspected main aef64495908463131ab0e5b35d16bbe0a554c1c9; Check 52153688215, R1 52153688095, Spatial 52153688139 and Pages 52153687021 passed; R2 52153688149 and Mistmere 52153688172 pending at inspection. Completed General Crafting environment/grade matrix and cross-trade ownership boundaries. All twelve initial trade reference designs complete (E0 only). No runtime, schema, balance or recipe changes. Next bounded action E.6A: inspect production catalog normalization and effective Intelligence authority, define validated authored complexity/study parameter contract without unapproved numeric defaults; retain legacy runtime until coordinated timed comprehension migration. Successor validation pending.

### Masonry and Enchanting trade design (2026-12-27)

Inspected main 54ffdfeb5286611bf49dfaef82bbe9d79b4c8de1; Check 52152661146, R1 52152661151, Spatial 52152661609, Mistmere 52152661212 and Pages 52152659817 passed; R2 52152661134 pending at inspection. Added Masonry and Enchanting environment/grade matrices, dimensional and magical compatibility constraints, operation ownership boundaries and existing adjacent recipe anchors. Eleven of twelve trade reference plans complete. No runtime or balance changes. Next General Crafting and cross-trade boundary review; E.6A runtime priority unchanged. Successor validation pending.

### Engineering and Kilncraft trade design (2026-12-27)

Inspected main 614655b67fce34e4806f2881e7366d3bb2bf5605; Check 52151554101, R1 52151554116, Spatial 52151554138, Mistmere 52151554077 and Pages 52151552663 passed; R2 52151553991 pending at inspection. Added Engineering and Kilncraft environment/grade matrices, independent mechanical and thermal modules, installation and capacity boundaries, existing recipe anchors. Nine of twelve trade reference plans complete. No runtime or balance changes. Next Masonry and Enchanting; E.6A runtime priority unchanged. Successor validation pending.

### Cooking and Alchemy trade design (2026-12-27)

Inspected main e021a752065361afe5a0f4c0c4eab59e5f457bc7; Check 52150738006, R1 52150738162, Spatial 52150738028, Mistmere 52150738097 and Pages 52150736295 passed; R2 52150738020 pending at inspection. Added Cooking and Alchemy environment/grade matrices, vessel and thermal modules, holding/bottling constraints and existing recipe anchors. Seven of twelve trade reference plans complete. No runtime or balance changes. Next Engineering and Kilncraft; E.6A runtime priority unchanged. Successor validation pending.

### Leatherworking and Clothcraft trade design (2026-12-27)

Inspected main efd66f44eaaa6f1197096bdda10904eed0001de0; Check 52150419955, R1 52150420007, Spatial 52150419956 and Pages 52150418808 passed; R2 52150420039 and Mistmere 52150419941 pending at inspection. Extend manufacturing environment authority with Leatherworking and Clothcraft matrices, wet/dry processing, independent modules, capacity and existing recipe anchors. Five of twelve trade reference plans complete. No runtime or balance changes. Next trade-design unit Cooking and Alchemy; E.6A runtime priority unchanged. Successor validation pending.

### Unified occupational and quality terminology (2026-12-27)

Inspected main 3d5a66503f89b863f109edd93ad7984f3e5827b7; Check 52142678266, R1 52142678108, R2 52142678179, Spatial 52142678218, Mistmere 52142678169 and Pages 52142677134 all passed. Owner replaces Established with Fine, former Master rank with Artisan and former Grandmaster with Master; item quality Crude/Normal/Fine/Artisan/Masterwork, facility modifiers Crude/unmodified/Fine/Artisan/Master. Existing proposed mastery bands unchanged; no runtime or edition renames, schema or balance changes. Epic/relic/artifact distinctions deferred. Next trade-design unit Leatherworking and Clothcraft; E.6A runtime priority unchanged. Successor validation pending.

### Jewelcraft and Carpentry trade design (2026-12-27)

Inspected main ec0d61a3f615f08f41a7d7169b79ae8bc2a425cc; Check 52142302555, R1 52142302500, Spatial 52142302543 and Pages 52142300404 passed; R2 52142302537 and Mistmere 52142302493 not yet concluded at inspection. Extend manufacturing environment authority with Jewelcraft and Carpentry environment/grade matrices, independent module paths, capacity constraints, existing recipe yields and facility anchors. No executable changes or new balance. Next trade-design unit Leatherworking and Clothcraft; runtime priority unchanged (E.6A timed comprehension parameters and persistence). Successor validation pending.

### Manufacturing environment and trade design (2026-12-27)

Inspected main dde0750f100978132da8e920bdcaec312182c3a1; Check 52079961803, R1 52079961773, R2 52079961748, Spatial 52079961759, Mistmere 52079961775 and Pages 52079960679 passed; no open PRs. Owner approved separate handcrafting/portable/makeshift/mobile/fixed environments, five fixed grades and independent footprint through Complex. New manufacturing environments document includes Smithing reference module matrix and remaining eleven trade design seeds. Next trade-design unit Jewelcraft and Carpentry; runtime next E.6A study parameters and persistence contracts, then timed comprehension. Documentation only; no runtime/schema/balance changes. Successor validation pending.

### Timed recipe comprehension direction (2026-12-27)

Inspected main 1fe1643362077c97d2812898adbfd4df1c742bb5; Check 52078032304, R1 52078032326, Spatial 52078032324, Mistmere 52078032372 and Pages 52078030406 passed; R2 52078032297 running. Owner supersedes instant discovery with individual timed reading/study, minimum duration by recipe complexity, Intelligence and elapsed-study RNG, persistent comprehension on success. See manufacturing architecture. Existing instant discovery and legacy study remain transitional runtime until coordinated replacement. Next E.6A inspect catalog and Intelligence/timing authorities; select balance and persistence contracts before runtime migration. Do not expose the temporary instant theory helper as final UI. Preserve existing discovered/learned records. Documentation only; successor validation pending.

### Material-unit and process capacity clarification (2026-12-27)

Inspected main abaf10547ea2b6f567abb885e0e33ef6ae3877e1; Check 52076769049, R1 52076769068, Spatial 52076769055, Mistmere 52076769069 and Pages 52076767281 passed; R2 52076769071 running at inspection. Extend manufacturing design with canonical material-unit yields, operation-specific capacity, modular casting upgrades, independent quality/volume capabilities and alchemy holding/bottling constraints. Stable intermediate throughput differs from time-sensitive safe batch limits. No runtime/schema/balance changes. Next bounded action remains recipe theory integration and coordinated legacy study transition, then automatic outcome foundation. Successor validation pending.

### Owner-directed manufacturing interaction design (2026-12-27)

Inspected main 8dc5d1028977d518cfdadab3c3ba8c6a1f3de899; no open PRs. Exact Check 52060475675, R1 52060475696, R2 52060475728, Spatial 52060475689, Mistmere 52060475690 and Pages 52060474813 all completed successfully. Record [manufacturing interaction and workplace operations](MANUFACTURING_INTERACTION_AND_WORKPLACE_OPERATIONS.md): automatic default RNG scenario, optional manual contextual physical operations, shared engine, capacity-limited batches, substantial proficiency-dependent labor time, persistent facilities, authorized on-site storage and worker delegation. Documentation only; no new runtime, schema, numeric balance or content. Existing assignment identifier retained for audit consistency. Next bounded action: integrate theoretical study into player-facing access without new permanent grants, coordinating legacy journey transition; then automatic outcomes and knowledge eligibility. Manual operations, facility state, bulk scheduling and workers are staged dependencies, not implemented. Successor hosted validation pending; no local execution. First Playable remains unaccepted.

### Owner-directed knowledge redesign

Separate awareness, contextual access to instructions, persistent recipe familiarity, learned independent execution, and practical mastery. Access is orthogonal to familiarity: a character can consult a workplace book while learning, lose access on departure, and retain progress. Physical books, borrowing, instruction and workplace access are distinct from permanent knowledge. Study and actual practice develop familiarity; sufficiently familiar characters may attempt from memory with disclosed risks. Relevant trade skill helps learning and execution but does not substitute for recipe knowledge. Learned does not imply perfect execution. Mastery improves reliability and efficiency.

Reference collections (not necessarily libraries) should be contextual: permanent trade core, regional traditions, proprietary techniques, restricted guild/trust/payment/apprenticeship access, exceptional manuscripts, and optional rotating or seeded random stock. Stable across UI reopen/reload; no reroll exploit. Define access duration and authority before implementing. Keep unknown recipes undisclosed unless discovered or offered through a legitimate source.

Potential outcomes: exceptional, normal, imperfect, unfinished, recoverable failure, complete failure; duration, quality, salvage, material loss, fuel and tool wear may vary. All thresholds, probability curves, progress rates, quality tiers and loss rules are proposals requiring design and balance, not approved numeric contracts. Avoid duplicate production authorities, reload rerolls and double consumption. Preserve active orders and legacy learned recipes; do not silently expand acquired editions or revoke individual pattern keys.

### Current pass: R2 diagnosis and bounded correction

Inspected main dbc36f4d8b401277a7af0f50940cafa3f26329a0, no open PRs. On that doc-only SHA, Check 51906565465, R1 51906565510 and Spatial Preview 51906565478 had completed successfully; R2 51906565477 and Mistmere 51906565480 were in progress at latest inspection. Exact be5d944 R2 job 160471015756 logs confirm only DEV1 assisted composite woodwork failed: "Cannot locate workshop for Seal Elderwood Hardwood Board." Entered a venue described as woodworkers' guild and successfully studied Basic Woodworking; the card still reported no accessible classified facility. The particular entered POI ID is not in the report; support/vendor venue versus the classified Crownward installation is the leading explanation, not a confirmed identity. All other mandatory journey stages succeeded, and advanced Barkboar stayed diagnostic/nonblocking.

This pass changes scripts/browserJourney.mjs to leave an unsuitable venue via ordinary controls and prefer onward discovery when the learned recipe lacks an accessible classified facility and no recipe-specific route exists. Same 30-action ceiling; no runtime, access, combat, material or property changes. tests/recipeKnowledge.test.js adds a synthetic support-versus-classified-woodshop test covering successful reference study, no input loss on blocked start, and valid execution at the actual facility. Architecture inventories ten fixed editions/28 members and identifies owner boundaries; pipeline current assignment reconciled. No new permanent grants or schema changes. Connector-only, no Codex or local executable validation; exact successor Check/R2 pending, not claimed passing. No genuine player saves or recovery/locality branch changes.

### Validation follow-up

At a445229, R2 51907082720, R1 51907082727, Spatial Preview 51907082694 and Mistmere 51907082700 passed. Check 51907082674 stopped at repository audit before tests: inconsistent assignment in EXECUTION_PIPELINE.md. Reconcile profile, handoff and pipeline assignment to PSE-03E | PSE-03E.1 | active; retain audit enforcement. Successor Check pending; focused fixture not yet executed.

### Fixed edition extraction

At 8185736d03e2adec54038100e8c4657986c7feb1 all five push workflows passed: Check 51910726506, R1 51910726483, R2 51910726422, Spatial Preview 51910726411, Mistmere 51910726443. The woodworking fixture is now hosted-validated. Extract existing ten editions into recipeEditionCatalog.js with frozen list, records and membership; preserve all study keys, ordering, public basics, individual pattern fallback and station access. Add exact membership and immutability regression. No new grants or schema changes. Successor hosted validation pending. Next: validate extraction, then define contextual library offers without changing learned eligibility.

### Contextual reference collection boundary

At 59b15c3ec7af44460349ee26efde17a6e887f0df all five push workflows passed: Check 51913197642, R1 51913198073, R2 51913197529, Spatial 51913197861, Mistmere 51913197465. Owner clarified that a library is only one storage form: shelves, blueprint racks, drawers, cupboards, chests and portable storage can hold related texts. Implement recipeReferenceCatalog.js with stable POI-scoped collection identity and independent transitional reference profiles reproducing existing offers; storage kind unspecified until actual storage is authored. No physical assets, randomized stock, new grants or knowledge-state changes. Add stable/read-only access tests. Successor validation pending. Next: authored collection overrides and explicit source access policy, then temporary availability.

### Authored reference storage pilot

At f79884f401cff79294367d9e400ab40cc61826ad, Check 51917107915, R1 51917108020, Spatial 51917107930 and Mistmere 51917107686 passed; R2 51917107647 still running at inspection. Add explicit fixed-edition membership and descriptive storage anchors for Ilya Moss, Corven Ash and Selka Aurum. Preserve their existing edition membership and individual pattern policy; other venues retain transitional profiles. No physical inventory, new grants, random stock or permission changes. Successor validation pending. Next: explicit access policy and contextual stock design.

### Reference consultation authority

At 9da9200e498de962cb2dfd6d3561e54210d58237 all five push workflows passed: Check 51918376705, R1 51918376667, R2 51918376642, Spatial 51918376654, Mistmere 51918376746. Add explicit entered-public-consultation policy and recipeReferenceAccessEngine.js; unknown policies fail closed, access projection independent of learned status, existing study behavior preserved. No private permission grants or random stock yet. Successor validation pending. Next: define stable stock selection with an explicit assignment contract; then temporary availability without permanent grants.

### Stable optional stock selection

At 63485b0d171864b2040c09ad98bedf8e8b4041dd all five workflows passed: Check 51923514097, R1 51923514001, R2 51923514024, Spatial 51923514017, Mistmere 51923513993. Add deterministic static authored stock selector v1, keyed by collection and pool identity, excluding core and duplicate texts, independent of input order, clock and player state. Wire optional edition pools into collection projection but activate none pending authored content review. No live offer changes, rotation, persisted assignment or schema changes. Successor validation pending. Next: temporary availability projection separate from learned eligibility, then explicit progression compatibility decisions.

### Recipe-first Craft direction (owner clarification)

Central Craft owns recipe selection. Accessible texts are passive availability modules; no mandatory workstation book picker. Aggregate and deduplicate by recipe ID; group by volume or type (and trade/specialty where useful). Show source provenance in details, separate execution requirements from reference access, and keep physical text management/study separate from routine selection. E.3 must implement this projection before any replacement of legacy study grants. No runtime changes in this clarification.

### Recipe-first availability projection

At a1d462df2ca8dea0cc6f14f4a49659b996fe63a4 all five workflows passed: Check 51985564081, R1 51985564021, R2 51985564020, Spatial 51985564022, Mistmere 51985564070. Add recipeAvailabilityEngine.js read-only projection combining legacy learned eligibility and accessible references, deduplicated by canonical recipe ID with source provenance. Tests cover temporary access loss, learned retention and no state mutation. This pass does not wire execution or Craft rendering; legacy study and browser journeys remain unchanged. Next: integrate projection with Craft and manufacturing authorization together, with regression updates. Successor validation pending.

### Craft and production integration

At 3fdfea7d123a6b0d4782687acee0f3caf3efb1de Check 51987988057, R1 51987988134, Spatial 51987988128 and Mistmere 51987988053 passed; R2 51987988168 pending at inspection. Wire recipe availability into Craft and production authorization, display reference provenance, retain optional legacy study under disclosure for existing journeys. Reference-backed execution does not grant knowledge. Existing orders remain collectible. Update focused regression. Successor validation pending; browser journey legacy study interaction may require adjustment for disclosure. Next: validate, remove instantaneous study grants only with progression replacement.

### Recipe-first browser compatibility correction

At 0c181e415a601718f47ddf2ee20626678843b957, Check 51989835514, R1 51989835429 and Spatial 51989835476 passed. Mistmere 51989835453 (job 160745270106) and R2 51989835432 (job 160745460487) failed with Expected one enabled visible player action; found 0. Shared browser study helper still targets buttons now collapsed in Optional study (legacy). Open the disclosure via ordinary visible UI before invoking legacy study. This is a compatibility correction, not a return to mandatory book selection. No gameplay or version changes. Successor validation pending; investigate any remaining failures before E.4.

### Second browser compatibility correction

At ff7c1780563dcad873cd903c01a7a3acbce7c7d0, Check 51992457112, R1 51992457207 and Spatial 51992457184 passed; Mistmere 51992457100 (job 160753621547) and R2 51992457109 (job 160753621733) failed. Logs include missing visible action and classified vest absent. Role locators exclude collapsed controls by default, so the prior helper could not detect them. Include hidden study buttons for discovery only, then open the disclosure and use ordinary visible clicks. Apply the same discovery fix to leather and wood study guards. Replace obsolete wire recipe absence assertion with positive reference availability assertion and execute wire without study. Retain all material, facility, save/reopen and output assertions. Successor validation pending. No runtime changes.

### Reference-only save/reopen regression correction

At 203c3c7db11acf06b693944ae405bf7f8e45bc2c, Check 51994302387, R1 51994302388, Spatial 51994302398 and Mistmere 51994302393 passed. R2 51994302342 (job 160759498876) failed at wire trade save and reopen: Wire knowledge lost on reopen. The journey now manufactures directly from studio references, then leaves for a merchant without studying. The old assertion incorrectly required permanent knowledge in Character after reopening. Reverse that assertion to require no learned wire recipe, retaining output, wallet, commission and unassisted checks. Earlier active-order save/reopen assertion remains unchanged. No gameplay or version changes. Successor validation pending.

### E.3 validated; E.4 opened

At c41f3636e3484fe5064de05b52789768babd9ab5 all five workflows passed: Check 51996187900, R1 51996187839, R2 51996187862, Spatial 51996187891, Mistmere 51996187874. E.3 is validated at this checkpoint. E.4 begins with the persistence and progression contract below; no schema or runtime changes yet. Next inspect save normalization, migration and production completion authority before implementing durable recipe records. Do not encode progression in key-item strings or introduce thresholds by accident.

### E.4 evidence contract foundation

At 0d4005ba30daeaddf15c38c1af914797a3c1cffb, Check 52003377554, R1 52003377589, Spatial 52003377558 and Mistmere 52003377598 passed. R2 52003377563 job 160788617564 failed with Workshop search budget exhausted for Seal Elderwood Hardwood Board; preceding runtime SHA passed. Investigate separately, no gameplay correction inferred. Located currentGameStateSchema, playerProgressionPersistence and productionEngine. Add pure familiarity evidence validator and fixture only: nonnegative safe integer study sessions and successful executions per canonical recipe. Counters are evidence, not learning rates or eligibility thresholds. No persistence wiring, awards or schema change yet. Next review normalization and completion versus output storage boundary; settle version contract before persistent writes.

### Optional familiarity persistence

At c181bbc7b2a12705c8165817b5b6c3a585963e80, Check 52006374494, R1 52006374437, Spatial 52006374503 and Mistmere 52006374447 passed; R2 52006374562 failed. Integrate optional player.progression.recipeFamiliarity validation using existing optional work-proficiency precedent. Missing field remains valid; present malformed records rejected. Synthetic account save/load fixture verifies records and unchanged keys. No runtime awards or eligibility changes. Keep existing versions for this additive optional validation; revisit before runtime writes or mandatory schema changes. Successor validation pending.

### Practical execution evidence

At 2859a2a06df65a277958d009cf7368cd49e2a876, Check 52012317325, R1 52012317368, Spatial 52012317320 and Mistmere 52012317397 passed; R2 52012317405 job 160817329605 again exhausted board workshop search. Add successful execution evidence at production resolution before storage materialization, using existing pending outputs and outputsMaterialized as resolution guards. Claims do not call resolution. One count per resolved order, not output quantity; no retroactive awards for existing pending outputs. Existing optional State 23 field remains additive, no required fields or migration. Extend reference-backed manufacturing fixture to assert no award at start and one count after completion and rejected duplicate claim. Pending-storage and cancellation focused fixtures still needed. No eligibility or learning rate changes. Successor validation pending.

### Practical evidence regression coverage

At debf17bdec3d3549876b2d00f76f3b7aca1fa424, Check 52016355033, R1 52016355039, Spatial 52016354970 and Mistmere 52016355051 passed; R2 52016354949 failed (logs not yet reviewed for this run). Extend existing full-storage production fixture to assert evidence at resolution, repeated blocked claim, reconciliation and final collection; add cancellation fixture. No runtime changes. Next inspect R2 logs and discovery route, then study evidence authority. Successor validation pending.

### Theoretical study evidence

At 27a14d23faa03a38e6385cd25521f12b07211c44 all five passed: Check 52019690079, R1 52019690089, Spatial 52019690093, Mistmere 52019690065, R2 52019690115. Pending storage and cancellation fixtures validated. R2 prior intermittent workshop discovery failures remain noted. Add study evidence at existing authorized legacy study action, one session per recipe in fixed source; blocked repeat or unavailable study does not award. Existing permanent grants deliberately unchanged for compatibility; this is transitional evidence capture, not replacement study mechanics. No retroactive study counts, learning thresholds or version changes. Next implement read-only familiarity/awareness projection without granting eligibility, then design replacement study action. Successor validation pending.

### Read-only remembered recipe projection

At a0ee0cbdcb4bf4c541d147a0ac8d451abec1d434, Check 52023316115, R1 52023316110 and Spatial 52023316099 passed; R2 52023316161 and Mistmere 52023316084 pending at inspection. Separate listRecipeAwareness (learned, reference or remembered evidence) from listRecipeAvailability (learned or accessible reference only). Positive study or successful execution evidence establishes remembered status; zero counts do not. Projection remains read-only and frozen. No remembered-only execution authorization, UI exposure, thresholds or version changes. Add fixture for reference loss and blocked remembered execution. Next expose remembered recipes in Craft without treating them as available, and revise study mechanics. Successor validation pending.

### Remembered recipes in central Craft

At 802a2d00b7c8518c2289fce5d9f5225abebe27a5, Check 52023562938, R1 52023562518 and Spatial 52023562513 passed; Mistmere 52023562539 and R2 52023562526 pending at inspection. Craft board uses awareness projection for display, production requirements retain availability authority. Remembered-only entries blocked with no start or facility routing action; active and awaiting storage orders retain priority. Display study and successful execution counts separately from trade proficiency. Extend rendered fixture. No new grants, thresholds, versions or book selection. Successor validation pending; next replacement study mechanics and browser assertions for remembered visibility.

### Owner direction: compact recipe browser

The central Craft recipe list is a compact selection surface: recipe name and one knowledge-status icon only, with accessible text/tooltip for the icon. Grouping by trade/type or volume remains presentation only. Selecting a recipe reveals a separate detail panel containing experience, references, materials, tools, facility, proficiency, blockers, duration and authorized actions. Provide status filtering (including All and an available-to-attempt view); hiding entries never changes knowledge or execution authority. Keep unknown undisclosed. Distinguish Learned (independent knowledge), Reference available (temporary instruction access), Remembered (retained awareness but no current authorization), and future Memory attempt (eligible uncertain independent execution). Mastery remains separate progression; do not introduce eligibility thresholds or imply remembered means attemptable. Active/pending work must remain accessible regardless of recipe filters. No mandatory book selection. Exact icons and layout are implementation choices, subject to accessibility and desktop usability. Replace expanded list cards in a bounded UI pass, preserving browser journey action coverage and existing production authority.

### Compact browser pass 1: status filtering

At 330186e3537ecfb0a1e3bb2355f6d7e3402c8307, Check 52030278746, R1 52030278707 and Spatial 52030278681 passed; Mistmere 52030278680 and R2 52030278742 pending at inspection. Add UI-only status filter (all, hide unavailable by knowledge, learned, reference, remembered), retain active/pending orders regardless of filters, accessible pressed state and focus. Existing expanded cards intentionally retained for this pass because browser journeys depend on them. Next compact rows and selected detail panel with coordinated browser selector updates. No new execution permission, save or version changes. Successor validation pending.

### Owner-approved knowledge tiers and discovery

Learned = independent reliable execution; Practiced = future uncertain independent attempt eligibility; Discovered = awareness without independent execution permission; Unknown = undisclosed. Instructional access is orthogonal. Seeing actual accessible recipe instructions establishes persistent discovery with zero familiarity; merely seeing a closed book, venue or finished product does not. Record discovery at an explicit authoritative encounter/browse event, never as a side effect of read-only projection. Preserve prior learned keys and positive evidence as implicit discovery. No filters selected shows all disclosed recipes; independent Learned, Practiced, Discovered toggles combine by union. Active/pending orders remain accessible. No numerical thresholds selected. Practiced currently has no eligible recipes; do not fabricate eligibility. Persistent zero-evidence discovery and compact list/details remain next implementation work.

Previous 2e2879e476d4090d7dc356572f7ce3c3c0cc1a93: four browser workflows passed; Check 52030626365 job 160875972016 failed one of 1226 tests on whole-state equality after rendering. Revised fixture warms view then compares progression, keys, inventory and work rather than unrelated view normalization. Replace exclusive filters with union toggles and independent reference access. Successor validation pending.

### Persistent discovery foundation

At cabbc0d53eaa07e2e97dd215a986e5cf372fdc1a, Check 52034573590, R1 52034573530, Spatial 52034573539 and Mistmere 52034573511 passed. R2 52034573563 job 160888794878 failed with the recurring Seal Elderwood Hardwood Board workshop search budget exhaustion. Add optional canonical recipeDiscoveries map, true-only validation, explicit authorized discovery operation, awareness projection and synthetic JSON roundtrip fixture. No automatic encounter wiring yet: next bind to explicit Craft browse intent, not rendering or venue entry alone. Existing evidence and learned keys remain intact. Optional additive State 23 field; no version change or real saves. Hosted validation pending.

### Explicit Craft encounter integration

At 347e96361bd5fae7131ee5f8146fffc0c5f50503, Check 52040966377, R1 52040966152, Spatial 52040966132 and Mistmere 52040966115 passed; R2 52040966131 pending at inspection. Bind discovery to explicit Craft view/section opening and successful venue entry/visit while recipe selection is already open; exclude trade-only and non-game screens. Rendering remains read-only with respect to discovery. Update wire save/reopen browser assertion to inspect Craft and require retained awareness without Start permission. Add focused browse fixture. No new familiarity or learning grants. Command-only venue transitions and other access changes while Craft stays open are not covered by this initial UI integration; review in subsequent pass. Hosted validation pending.

### Compact browser and R2 search correction

Inspected main 4fc810da487edfedfcd1e5b6ae6a8284698bb012; no open PRs. Exact Check 52042775796, R1 52042775843, Spatial 52042775806 and Mistmere 52042775798 passed. R2 52042775753 job 160915293621 failed composite board search. Actual trace: Crownward arrival 19:25, Observe, enter woodworkers’ guild, study Basic Woodworking, Leave at 19:26, then only Keep Wandering/Wander until 20:21. Repeatedly revisited known guild offices without attempting another Observe. LocalityEngine Observe explicitly selects unseen candidates; ordinary wandering can repeat familiar ones. Correct the journey to prefer enabled Observe while seeking an undiscovered classified facility, retaining 30-action limit and ordinary recipe-specific access routes; add final selected-detail diagnostics. This is a harness navigation correction, not a proven final R2 fix.

Implement compact alphabetical recipe-name rows with one accessible knowledge icon, independent union filters, explicit selected details, and a separate always-visible active/pending work area within Workshop. UI-only selection and scroll/focus retention. Learned and Discovered are current states; Practiced intentionally empty. Separate current reference access from knowledge label. Update browser journeys to select recipes through visible rows and validate union filters and active-work access; update rendered fixtures. No production, progression, authored data, save schema or version changes; no new rates, grants or permission changes. Connector-only static review; initial publication 79f92f24 contained a duplicated browser-script tail from replacement-string expansion, corrected immediately in its fast-forward successor. Validate only the corrected successor; hosted Check and all browser journeys pending. Next: verify successor workflows; if R2 still fails inspect selected recipe detail and actual ordinary discovery path; then complete command-based discovery coverage.

### Next bounded work

1. Verify compact browser successor Check and all browser journeys, including R2. If composite still fails, inspect the new selected-detail and discovery logs; do not weaken facilities or combat. Retain legitimate defeat.
2. Continue connector-safe taxonomy and fixed-edition content planning after R2 reconciliation; suspend new instantaneous permanent study grants. Existing recipeTrades, recipeKnowledge, productionEngine, facility/workstation/service board, inventory and Game State keyItems/work validation inspected. Reference Lineage_Reforged read-only at 83831e4188b074f9e7be55c75ee86121eeb2b439 where useful; no foreign runtime or IDs.
3. Design contextual reference collections and temporary reference access, then persistent familiarity, physical books/borrowing/instruction, manufacturing outcomes, mastery/teaching, and property/independent workshops. Establish compatibility, persistence, access, order-resolution and quality contracts before structural implementation. No schema/version changes without owner approval.
4. Connector first for bounded safe changes; reserve Codex for genuinely coordinated changes, keep assignments small due to token limits, stop local Codex before publication. Owner pushes local work; connector verifies exact SHA. No accumulating branches or repetitive full validation for minor edits.

Preserve desktop-first shared UI, Craft ownership of manufacturing, no automatic property or cultivation, no recommendations to manufacture unsolicited crafts, existing accommodation/furniture/container blockers, recovery materials and independent locality branch e10a3e1008c9ee03958bed91c8cc71ba82349554. Six version contracts unchanged. First Playable UNACCEPTED, mechanics-scale NOT READY, Skydive INACTIVE. No genuine player saves in diagnostics. PSE-04 follows this extension, not automatic advancement.

## Checkpoint

Refreshed origin/main at 153066885a9dfabb00a6fcc83376460e9e33ca4e. No incoming commits or open PRs. A normal fast-forward push preserved implementation 39d5f1005d96cb33391c04f3f8fb0cc88d42d866 and evidence 3d44da76542b730367220ab411fa594f08edd04a. Verified the latter directly on remote main. This closeout successor changes documentation only.

Hosted evidence: 3d44da76542b730367220ab411fa594f08edd04a | Check 52532222405 | Job 162528336392 | success

Spatial 52532222352 passed. R1 52532222559, R2 52532222397 and Mistmere 52532222341 were running at inspection. These runs target the published evidence commit only.

```text
Product:       0.1.4-prealpha
Package:       0.1.4-prealpha
Account Save:  5
Game State:    25
Data:          103
Benchmark:     3
```

## Current assignment

Assignment: Geography | Geography.04a | complete-local

See the 04a checkpoint above. Retain parallel crafting and First Playable work separately.

### Earlier manufacturing assignment

Game State 25 requires manufacturingProgression v2 and validates pending research. Data 102 owns gain, cap and minutes. Account format unchanged. No State 24 migration. First Playable unaccepted.

## Validation

Implementation 39d5f1005d96cb33391c04f3f8fb0cc88d42d866 passed npm run check including audit, 1311/1311 tests (zero skipped), census and both benchmark modes. Focused precommit map and governance checks passed 53/53. Approved e0e25376 index and local index share Git blob f28e2b0b518615eb3fc8149e723ea55716ed3c3b. Native parity tests cover all 91 addresses, co-location, knowledge, invalid position, nonmutation and fallback.

QA-disabled Chrome 159 with bundled Playwright. R1 passed 15/15 during development. Exact implementation locality journey passed 10/10 in 51 ordinary actions, zero developer interventions. Market Ring arrival and Delvers' Ward each showed one current marker. Returning and leaving the guild showed four markers, with an unidentified current POI. Foundry Hall used the schematic after save/reopen. Inspecting the map preserved district and time. Only console diagnostic was a missing favicon. Evidence in ignored artifacts/browser-baseline/map04a-39d5f100/report.json and local-map-*.png, with the check log in map04a-baseline/check-39d5f100.log. All three browser and server pairs exited. The published evidence commit changed only the handoff and pipeline.

At 3d44da76542b730367220ab411fa594f08edd04a, node --test on minimapGridRendering, settlementAddressMapRendering, spatialKnowledgeProjection and repositoryContractAudit passed 41/41 with zero skipped. A separate AI review of the four implementation PNGs checked the visible legend, marker contrast and separation, current ring, unidentified title in the report and unringed Foundry fallback. Market Ring and Ward each have a centered ring. Guild marker centers measured approximately (168,228), (329,260), (361,260) and (522,260) pixels. Relative offsets match revision 1 cells 2919, 3020, 3021 and 3026 at about 32 pixels per grid step, with east right and south down. Cell 3026 has five logical addresses and one visible current ring. The projection tests verify co-location in either visit order. No confirmed 04a defect. This comparison reused the QA-off captures and does not count as independent human acceptance.

### Historical E.6C evidence

Node 24.14.1 focused tests passed 137/137 across 24 files. At 43f77fbf9fdadf2e09d5bbf4558c3b76304254ff, npm run check passed repository audit, 1260/1260 tests (zero skips), census, benchmark and three-sample benchmark. QA-off R1 rerun passed 15/15 on this SHA. Additional console location logging identified the baseline 404 as /favicon.ico. Local evidence under artifacts/browser-baseline/e6c-wire/check-43f77fbf.log and e6c-r1-43f77fbf/report.json.

Development browser evidence used QA-off Chrome 159 with bundled Playwright and isolated profiles. R1 15/15. Brasshaven wire trade 18/18, 131 ordinary actions, cancellation and active/completed reopen, Metallurgy 0 to 4 to 9 and Edge geometry 4. Mistmere fishing 20/20, 189 actions, Food safety and Ingredient preparation 4 each, followed by successful cooking and reopen. One generic console 404 per run, no failing application HTTP diagnostics. Browser reports in ignored artifacts/browser-baseline/e6c-{baseline,smithing,cooking}/report.json name the precommit parent. These are working-tree probes during development, not hosted or exact-commit E3 runs. Integer ratio rounding and terminal release ordering were refined during the journey runs. Five browser and five server exits verified against the launch records in processes.jsonl for each run. No E4 evidence.

### Historical validation

PSE-03 local working tree. Focused tests 202/202. Local `npm run check` passed, 1213/1213 with no skips, audit, census and bundled benchmarks. After the QA harness study-order edit, browser syntax, pipeline and study tests passed 10/10. QA-disabled scripted Chromium passed R1 15/15, ordinary Brasshaven 17/17, Brush Hare 18/18, Thornwall trade 27/27, Mistmere 20/20 and wire trade 18/18 including active draw save, reopen, completion and sale. Advanced challenge verified defeat with 0 HP (25 steps passed, two not run). Tanning and delivery were not run on that path. No developer grants. QA-only subjourneys, broader hosted workflows and independent human review were not run.

R2 logs 51734248446 and 51738226650 showed repeated Observe despite known descriptive merchant labels. The replacement uses existing Trade actions and the same 24-action ceiling. The nonblocking advanced encounter ended in a legitimate round-ten defeat. The updated probe checks the resolved battle and health independently of the last damage message.

### Prior FJ-06 evidence

Both standalone sources and retained diff matched the FJ-02 manifest per FJ-04 local report; focused tests 6/6 and whitespace passed locally. GitHub connector independently verified exact integrated SHA e775a649 and five completed successful automatic push workflows: Check 50432315547; R1 Browser Baseline 50432315567; R2 Fresh Character Journey 50432315507 (job 155608574877); Spatial Preview Browser 50432315510; Mistmere Natural Fishing Journey 50432315518. In R2 job, introductory natural hunt, DEV1 assisted manufacturing, T2a unassisted trade, scripted journey, locality, T2d copper and T2e wire stages all succeeded; advanced Barkboar challenge recorded as diagnostic nonblocking with legitimate defeat per FJ-04 report. DEV1 artifact 17287925100; natural hunt 17286719977; trade 17287652452; scripted journey 17286874576; locality 17287323152; advanced 17287687269; copper 17287263482; wire 17287622639. Artifact presence checked via GitHub; this closeout did not independently read ZIP content. No human acceptance implied.

## Completed this pass

Published both original commits without rewriting history. Compared rendered markers with the approved reference and updated the handoff, pipeline and restart prompt. No runtime repair was needed.

### Implementation summary

Added brasshavenPhysicalMap, the optional locality view model and visible-only marker fitting. Extended three test files and the existing locality journey. The approved subset has 75 addresses on 39 outdoor cells. All 16 interior addresses fall back. No runtime dependency, generated asset edits, schema or version changes.

### Prior work

Added [subject research](MANUFACTURING_KNOWLEDGE_AND_RESEARCH.md#e6c-implementation-game-state-25-data-102) to Craft references and the existing hands-on activity system. Duration uses start Intelligence and subject score. Finish, manual waits and scheduled simulation share resolution. Access loss or cancellation releases the task without credit. Completion commits capped score, event count and durable unit ID once. Preserved recipe access, familiarity, discovery, work proficiency and practice. Added --research to the wire and Mistmere probes.

### Prior continuity

Craft owns study, trade filters, work and claims. Learned recipes or accessible references, real tools and facilities gate starts. Return locality no longer grants furniture or plots. Retain previous installed assets, old project contributions, work in progress and established cultivation. See [implementation and asset boundaries](TRADE_AND_WORKSHOP_ARCHITECTURE.md), [system catalog](SYSTEM_CATALOG.md) and [quality gates](QUALITY_GATES.md).

### Package B history

M4 follows M3 7f031741969a8de720826623e083840abaaf02bb. Reconciled roadmap dependencies, architecture, profile and Data 101 protocol without changing contracts or phase criteria.

M3 traced 20 system areas in [SYSTEM_CATALOG](SYSTEM_CATALOG.md#technical-maturity-inventory) at B0 4615216c. Verified 20 unique manifest keys and revisions, direct imports, content references and changed link paths. All 87 tests across 19 linked files passed with zero skips. Separate E1/E2, prior ordinary journeys and assisted scenarios.

B0 verified live tips, four unpublished commits, review inventory, fixtures, bundle hash and complete history. Rechecked Pages and found no tracked links to the former Pages prefix. No publication or recovery changes.

### Preservation and integration

- The retired workspace now lives under ignored .codex-local/legacy-review/. Read its README first. Under review/docs/ retain SETTLEMENT_DESTINATION_CIRCULATION_PLAN.md and research/temporary-artifacts/destination-circulation-fixtures.json (18 synthetic cases, canonical false, zero grants). Inventory SHA-256 matches for 40 review and 184 validation files plus 517 archived dependencies. Keep outside Git.
- The private migration archive’s `legacy-retirement/README.md` supersedes the path instructions in MIGRATION-HANDOFF.md. Verified all-refs.bundle (hash and nine refs), historical pack and four local refs/recovery/legacy tips including 0000bbd0. Both R3a-source.diff copies match. Six-file patch based on 6fa0c94d fails git apply --check at the pipeline, handoff and research restart. Never overlay historical coordination text. Separate review required before adopting any source.
- Prior hosting evidence. Same GitHub repository ID 1022365298. Pages run 50657882884 and deployment 8708608438 succeeded on 764d2ad3. New /Hearth-and-Horizon/ URL, three CSS links and js/main.js returned 200. Old /ffxi-text-rpg/ returned 404. Public Pages settings API returned 404. Private integrations, external bookmarks and browser save continuity unverified. Treat main publication as a deployment.

### Prior supplier harness

scripts/browserJourney.mjs rechecks Journal and live context after every search or contact. It allows eight searches and three separate target actions and checks for one enabled acceptance before proceeding. tests/browserSupplierCommitment.test.js covers last-search discovery, greeting, stalls, exhaustion and unavailable or ambiguous acceptance.

## L4g evidence and navigation constraints

6db7c3c Check 50227917539 failed at adaptiveScene:149 again; R1, Spatial Preview and Mistmere passed. Source inspection found settlement renderer discarded topology mode despite known cells. f7cbc1b permits grid/topology cells only, never connections; 58cca74 adds dedicated regression coverage. Exact 58cca74 workflows cancelled; successor f25d4e8 with same runtime/test correction: Check 50228766648, R1 50228766714, R2 50228766626, Spatial Preview 50228766727, Mistmere 50228766651 all PASS. Minimap regression verified at hosted engineering level. Brave live game and both knowledge profiles verified with user interaction/screenshots; Broad Bench provisionally approved in cf8ad9b.

References: https://github.com/recastnavigation/recastnavigation and https://github.com/isaac-mason/recast-navigation-js. Evaluate navcat as pure JS alternative. Geometry adapter should emit metric triangles, explicit obstacle/entrance semantics and agent clearance parameters; compare reachability, route validity, repeatability, generation/query time and memory. Export debug SVG. Physical reachability is not movement permission or character knowledge. No dependency installation yet.

## Open blockers

Independent human visual acceptance remains open. Check the documentation successor separately at the next authorized checkpoint. The full development geography stays outside player presentation.

Merged runtime hosted validation passed as recorded above; independent human acceptance remains outstanding. Broader knowledge, crafting outcomes, qualification and batch or delegated credit remain deferred.

New furniture, satchel and land access require owner decisions on tenure, physical placement, container contents and conversion. No migration performed. A further 71 process classifications require review. Transport cargo derives from carried load. First-stack sale and transfer restrictions remain.

Deferred outside PSE-03 are independent homeland and spawn choices, inherited unlocks, starting bundles, creator length, Journal guidance versus suggested projects, combat message prioritization, broader identity replacement, physical-device usability, screen-reader evaluation and independent human acceptance. Preserve the existing Light and Dark palette contract. Former Pages links and private integrations remain operational debt. CP-02 and R3b require separate authorization. First Playable remains unaccepted pending a continuous ordinary fresh-profile journey, independent human evidence and user approval. Turning clearance unresolved. Greedy distance order, conservative bounds and provisional thresholds limit the search. No useful Iron Quay alternative found within those limits. Human physical map approval remains required.

## Next bounded action

04b.2 preparation and proposed subset are documented above; runtime geography stops at 04a. Independent human reviewer to inspect the four local-map captures or replay the QA-off locality journey, check readability, shared positions and interior fallback, and record discrepancies. Keep further milestones and maturity changes gated.

### Earlier and parallel work

Immediate blocker: regression repair for the approved Codex navigation; successor hosted validation pending. Inspected main d8511232a1073213d716c85f77ce50c8467b7678; no open PRs. Check 52257492903 (job 161603034427) audit passed, 1265/1266 tests passed, one failure at tests/playerPointOfViewPresentation.test.js:42 expecting the contacts heading on the default Maps section; census and benchmarks skipped. R1 52257492960 (job 161603034978) failed compact views waiting for the deliberately removed Codex All button; downstream steps not run. Same failures confirmed on 7903ec91c20a1e034bc70e5de3577c57ce0a575d (Check 52255493198, R1 52255493249; Spatial 52255493138 passed; R2 52255493697 and Mistmere 52255493407 cancelled). Wallet parent cc934f4ff926294e1dbfaa3f4fc0e3adb824107a Check 52255918610 and R1 52255918701 failed, Mistmere 52255918697 and Spatial 52255918599 passed, R2 52255918551 cancelled. Starting-head Spatial 52257492932 passed; R2 52257492917 and Mistmere 52257492980 running at inspection.

Completed this pass: update POV test to exercise each Codex section explicitly, retain forbidden-copy and undiscovered-place assertions, and assert default Maps with no All. R1 compact-view probe selects accessible icon tabs, checks selected state and restores Maps; Character/Craft All behavior unchanged. No player runtime, save, authored data, wallet, knowledge, active work or version changes. Connector-only source review; no native execution available in this session. Next bounded action: reconcile exact-successor workflows at normal checkpoints and continue workshop navigation preparation; diagnose confirmed related failures before dependent runtime changes. First Playable remains unaccepted.

### Owner-approved Momentum and Stamina direction (2026-12-28)

Rename player-facing TP to Momentum; retain internal tp identity initially for compatibility. Display Momentum contextually in combat. Target capacity 1000 instead of 3000, with existing 1000-cost techniques reviewed before changing cap. Full Momentum enables an eligible weapon kata/technique, not an unconditional extra attack. Default automatic selection, tactical priority/gambit mode and manual override; allow holding when a meaningful condition warrants it. Automatic/manual use the same eligibility, timing, cooldown, equipment and resolution authority. No free attacks or duplicate action paths. Gambits choose actions, not outcomes.

Add persistent Stamina alongside HP/MP, distinct from Momentum. Represents physical endurance, not a generic action allowance. Review VIT/conditioning, burden, activity, environment and fictional-time recovery. Ordinary walking minimal or no cost; strenuous movement, combat and work consume according to exertion. Graduated fatigue consequences, restrict strenuous actions when spent, retain ordinary recovery access. Contextual Rest, idle, food and sleep may support recovery; no real-world timers or logout penalties. Exact formulas, thresholds, initial values and migration policy remain undecided. Defer long-term fatigue and comprehensive gambit breadth.

Implementation sequence: first reconcile existing UI regressions; then bounded A player-facing terminology/context display, B capacity and persistence review, C automatic technique selection/manual override, D persistent Stamina/recovery authority, E physical activity integration, F configurable gambits. Native Codex preferred for substantial combat/state work. Preserve First Playable scope and explicit acceptance; do not make full gambit or endurance simulation an acceptance prerequisite. This records approved design, not implemented mechanics or authorization to bypass schema/version policy.


Owner wallet refinement: right status pane uses single numeric Coin total and inline coin icon, native collapsed details for equivalent denominations, accessible summary. Existing monetary authority tracks integer Coin only, not actual physical denominations; no schema or economic changes. Browser wallet assertions use numeric data attribute; regression added. Parent 7903ec91c20a1e034bc70e5de3577c57ce0a575d Check 52255493198 and R1 52255493249 failed, Spatial 52255493138 passed, R2 52255493697 and Mistmere 52255493407 pending at inspection. Diagnose parent failures before further feature work. New hosted validation pending, no local execution.

Owner Codex refinement: remove All tab and redundant Recipes heading, use equal-width accessible icon navigation (Maps default), group known recipes by populated canonical parent trade, place status on separate line, humanize workplace/tool requirements. No recipe authority changes. Parent 0cb96407f6d434b2c53328df35198bf3a29c6c8c verified published (prior publication discrepancy resolved); Check 52253616731, R1 52253616671, Spatial 52253616696, Mistmere 52253616730 passed, R2 52253616687 pending at inspection. New hosted validation pending; no local execution. Resume workshop navigation reconciliation after validation.

Part 4d: T2e wire journey now uses Craft Known recipes shortcut and checks remembered wire in Codex after save/reopen, including reference requirement and absence of execution controls. No runtime changes. Parent 0863700cb0d20c3d3701dd55516c4f0716c4fd0f Check 52251751274, R1 52251751449, Spatial 52251751365, Mistmere 52251751370 passed; R2 52251751359 pending at inspection. New hosted validation pending, no local execution. Remaining recipe-based workshop approach callers must be reconciled before filtering Craft.

Part 4c: add Craft Known recipes shortcut targeting Codex Recipes through existing view and section intents, including empty Craft state. No gameplay changes. Parent 8916aff1771d1af26471f32990a8dacde119ac3c Check 52250614708, R1 52250614726, Spatial 52250614784, Mistmere 52250614729 passed; R2 52250614793 pending at inspection. New hosted validation pending, no local execution. Next migrate recipe-dependent browser workshop approach to existing World local-place controls, then filter Craft.

Part 4b: add read-only Codex Recipes section from existing awareness-backed service board, including learned, remembered and accessible reference recipes; no new knowledge grants or execution actions. Update docs/research/NEW_THREAD_PROMPT.md to current restart priorities. Craft filtering remains deferred until ordinary workshop navigation and browser callers are reconciled. Parent b9a8ae545ad53b230ec1e2d523c772c25be44bf7 Check 52249694982, R1 52249694932, Spatial 52249694992, Mistmere 52249694947 passed; R2 52249694981 pending at inspection. New hosted validation pending; no local execution.

Presentation cleanup parts 1–2 validated at 0afcf4d1b4a8f5b16e198fe329e9cc806bc364a4: Check 52238320104, Spatial 52238320088, R1 52238320166, Mistmere 52238320107, R2 52238320124 all passed. Wallet shared, learning help simplified, locality Observe/Wander Area-only.

Part 3 validated at 063840fd56a54221e36f685a73b31c44af41c46c: Check 52246635850, R1 52246635790, Spatial 52246635875, Mistmere 52246636051, R2 52246635742 all passed.

Part 4a: expose workplaceCompatible and toolsCompatible from canonical production check and service board. Pilot uses facility.ok, other operations use station.ok; tool compatibility uses missing binding count. No permission, data, schema or UI filtering changes. Extend three-origin service board regression to distinguish known venue from actual access. Hosted validation pending; no local execution. Next reconcile exact checks and provide separate known-recipe/workshop navigation before filtering active Craft recipes. Browser journey currently approaches workshops via recipe cards and checks remembered wire after leaving; preserve these paths via explicit alternative access before hiding rows.

Owner first-entry feedback above selects presentation cleanup before remaining native crafting closure and continuous journey. Keep each subsequent UI/runtime unit bounded.

Review minimum viable crafting closure for the provisional Brasshaven/Redstone Reach circuit using existing recipes, facilities and ordinary controls. Identify any blocker before the continuous fresh-character journey. Retain independent human review and explicit owner acceptance.

## Deferred ecology

Further creatures, husbandry, capture-kit journey, Archive locality, pearl processing and economy/pacing remain deferred. Seven advanced activation gates intact.

## Continuity

AGENTS, DEVELOPMENT_DIRECTION, WORLD_IDENTITY_AND_CONTENT_POLICY, ROADMAP, VERSIONING_AND_RELEASE_ROADMAP, GEOGRAPHY_AND_STARTING_WORLD_PLAN, SETTLEMENT_SECTOR_PLAN, WORLD_MACRO_TOPOLOGY, PROCEDURAL_GEOGRAPHY_REFERENCES and EXECUTION_PIPELINE govern. Existing canonical data and service snapshots remain constraints, not new runtime owners. Map must present known facts only; no implicit travel from touching geometry.

## Standard Restart

Read AGENTS and current authorities. Refresh both tips and checks. Preserve recovery material, knowledge boundaries and phase gates. Geography 04a is published; 04b preparation is documented. Independent human review remains open. Do not resume earlier map proposals or implement 04b/04c without a named order.


### Geographic checkpoint 03g.2

See docs/map-pilots/BRASSHAVEN_ACCESS_PUBLIC_SPACE.md. Source 146a81e all five hosted checks passed. Coarse dry sample review and two 200 m² public-space reservations proposed. Compact A junction gap and Foundry constraint remain; Compact C centerline contact only. Next 03g.3 consolidated visual review, remaining civic connectivity and owner approval. No runtime adoption. Native parity pending.
