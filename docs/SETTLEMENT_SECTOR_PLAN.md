# Settlement sectors and generated maps

User-directed priority after live locality playtest: replace duplicate action/places column with Current Situation, horizontal contextual responses above narrative, immediate location above minimap, and mutually exclusive Nearby / Area directory toggles; Streets (or context-appropriate equivalent) adds intermediate sector knowledge. Identity, occupation, POI, sector, route, and district knowledge are distinct. No map reveals unknown facts. Directory detail popups use canonical legal actions and no fictional time for inspection.

## Pilot L1
Development-time irregular polygon generation, explicit graph edges. Preserve existing Brasshaven place IDs and only its three canonical internal district connections (Market Ring–Foundry Hall, Market Ring–Delvers’ Ward, Market Ring–Iron Quay). Foundry Hall is currently cityInterior: geometry is a conceptual envelope, not a new outdoor route. External exits, actual POI placement and grid-to-sector mapping deferred. This pilot has no runtime callers, no save/data version changes, no new canonical street names.

The user's Watabou seed URL is a reference, not an imported asset. Exact generator export unavailable to current tools. Original deterministic clipped Voronoi geometry uses seed 5905836, 25 sectors, 4 fixed district envelopes, graph edges from shared boundaries, explicit canonical crossings. No copied Watabou source. SVG and JSON are development artifacts, not player-visible or accepted canon. Watabou JSON is GeoJSON-like rather than guaranteed standard; future import needs actual exported JSON/SVG, feature inspection, normalization and validation. Avoid running a third-party generator during gameplay. 

Next L1b: inspect actual export and existing POI coordinates, define authored mapping and crossings, verify geometry including district overlaps and nonconvex clipping limitations. Then L2 persistent sector knowledge/route memory, L3 sector-aware navigation and searches, L4 situation layout and L5 minimap directory, L6 subordinate investigation. C1b runtime investigation paused by user-selected spatial redesign; suspension foundation remains verified. D tactics deferred. No phase promotion.

## L1b original detailed geometry
Watabou is inspiration only, not an import requirement. Read-only reference: https://github.com/watabou/TownGeneratorOS (historical GPL-3.0 source); no source copied or ported. Original convex setbacks, concave ear clipping, recursive lot division and four provisional density profiles create footprints, yards and a conceptual plaza. Existing 25 sectors and graph retained. Concave decomposition creates extra visual gaps, not traversable routes. Validation covers containment and overlap within each block, not global district overlaps. Foundry Hall remains canonically an interior; all geometry provisional. No POI assignment or runtime change. Next L1c: correct/validate district envelope geometry, explicit street centerlines and legal shared-boundary portals, then canonical POI and external exit mapping.

## Geography-first superseding plan
See [Geography-first settlement generation](GEOGRAPHY_AND_STARTING_WORLD_PLAN.md). G1–G5 precede L2–L6; L1a/b remain development-only reusable fixtures. Watabou is reference only. Generated starting-city mode is a proposal pending approval.


## Resumed spatial priority (2026-12-17)

User directs pause of further ecology expansion and continuation of UI/map/road update. Follow geography-first G5c3/G5c4 before L2–L6; existing L1 fixtures remain reusable but not accepted canon. Maintain knowledge-safe current location, Current Situation, horizontal actions above narrative, mutually exclusive Nearby/Area directories, Streets intermediate knowledge and canonical legal actions; no unknown POI disclosure, no duplicate map or movement controls, inspection costs no fictional time. No live layout change in this transition.


## G5c4a inland spatial projection (2026-12-17)

G5c4a Broad Bench provisional spatial projection implemented in scripts/brasshavenSpatialPilot.mjs, docs/map-pilots/brasshaven-spatial-projection.json/.svg. Reuses screened continuous terrain routes; raster index samples use dry four-neighbor connectors for ownership/sector topology, not physical replacement road centerlines or walk permission. Original curves retained for geometry. Three exclusive connected outdoor district envelopes (Market Ring 223 cells/5 sectors; Delvers Ward 268/5; Iron Quay 379/7), 17 connected sectors total, 125 explicit street-index edges and 16 sector portals incl exactly two district crossings, five authored portal relationships with Foundry, mine and North Redstone thresholds separate. 91 authored grid addresses, 19 canonical POIs (15 outdoor, 4 interior), 10 directional links, three regional stops (two unlocated). Facility/shop/guild associations from existing canonical/service snapshots; current source POI IDs/names and directional connection coordinates re-inspected and match. Canonical address projection may map several addresses to one candidate approach, not a building placement. Market (2,4) remains shared Delvers departure and South Quarry stop; regional corridor separately references market anchor, no new edge. Dry approach and unresolved bridge/waterfront space reserved separately. 870 district cells, 7215 unassigned dry, 1040 excluded, 91 reserved outside districts =9216 total; farm unknown6604, ranch unknown7215 on unassigned terrain, no resource/production assignment. Expansion radius four sample cells, eight route samples max per initial sector; illustrative, not approved district sizes. Connector JS generated both regional layouts and repeated spatial projection with exact summary equality and total partition check PASS; four new Node regression tests authored, not run locally. New exact hosted results pending. Broad Bench is selected only for development, not canonical adoption. Seasonal flood, bridge structural/cost/rights and navigability remain unresolved. No runtime callers, no schema/data/product changes, no ecology expansion.

Next bounded G5c4b: inspect exact successor Check and actual generated SVG; correct related projection or export failures; refine shared road junction/sector envelope and POI approach detail into usable development parcel/footprint and functional-space model, without inventing facilities or revealing unknown POIs. Street raster adjacency does not imply terrain-valid traversable centerline; before L2 runtime adoption, resolve canonical grid-to-sector mapping/physical access and human review. Preserve reserved bridge/shore and unassigned land, Foundry interior, no new legal movement. Then L2 knowledge, L3 navigation, L4 Current Situation/horizontal actions, L5 minimap directories, L6 investigation. No unrelated ecology or maturity promotion.


## G5c4b physical access and address grouping (2026-12-17)

G5c4b development-only Brasshaven frontage detail in scripts/brasshavenDetailPilot.mjs and docs/map-pilots/brasshaven-frontage-detail.json/.svg. Reuses G5c4a Broad Bench 17 sectors, screened continuous routes, existing canonical/service snapshots, not old disconnected coastal polygon fixture. Actual road polylines used for nearest frontage points; 1m-wide foot approach corridor screened with inspectCorridor at <=28% maximum grade, lengths9.805803–17.888544m, maximum22.895641%. All approach cells same sector, dry, reserved against future parcels; no approach through occupied parcel or infrastructure reserve. Three shared road-centerline junctions (Market, Delvers, Quay) indexed; turn space/vehicle geometry unresolved. Conservative padded square/segment intersection reserves165 road cells and117 infrastructure cells (including previously reserved areas and buffers);43 access reserve cells, may overlap street reserves, not parcels. 45 exclusive single-sample-cell parcel candidates, 24 small footprint shells (7 address groups +17 anonymous), 21 open spaces (1 mine gate forecourt,3 purpose reservations,17 anonymous yards); all unbuilt/unassigned, no facility/household/NPC creation. Parcel rectangles9x9m, indicative building footprint3.4x5.8m (19.72m²); deliberately micro-scale frontage demonstrator, not full occupancy/capital/industrial building program. Three small market/industrial/freight open-use reservations are not asserted adequate for full commercial needs. Existing co-located POIs grouped by canonical address: eight outdoor groups (15 distinct POI IDs), two separate Foundry interior groups (4 IDs); all outdoor groups have candidate physical access, no unresolved outdoor frontage at reference seed. Shared address group is not a claim of shared tenancy or exact building. All original grid/portal/stop/POI/facility associations retained; two null caravan coordinates unchanged. Export shows northern settlement crop with terrain/river/floodplain and reserved infrastructure. Foot access does not certify cart/loading access, private rights, construction or runtime movement. Connector JS ran generation twice with exact equality, internal validation PASS, corrupted endpoint rejected. Four Node regression tests authored; exact hosted successor pending. No local executable checkout or human visual inspection; generated SVG/JSON verified structurally, not approved final visual layout. No runtime/schema/data/product changes; no new ecology.

Next bounded G5c4c: verify exact successor hosted Check, correct directly related issues. Review the actual candidate SVG/JSON and add a development-only sector/address access review model that distinguishes observed/known street, sector, POI, identity, routes and district facts; audit physical mapping before any canonical adoption. Specifically address remaining single-cell footprint scale, group tenancy uncertainty, vehicle/industrial access and intersection turning; preserve open land, existing route rights, unverified shore/bridge. Do not block initial knowledge-safe UI prototyping on full architectural survey: build a read-only, opt-in development preview with explicit synthetic player knowledge using existing candidate layout, no persistence/runtime map adoption. Then L2 canonical knowledge contract only after reviewed geometry, L3 movement, L4 Current Situation/contextual actions, L5 minimap/directory, L6 investigation. Ecology deferred; no phase promotion.


## G5c4c knowledge-aware development preview

48ecc0e Check 50181845994 job154756508980 PASS 1128/1128; R1 50181846003, R2 50181845886, Mistmere 50181846103, Pages 50181844198 PASS. No open PRs.

G5c4c isolated read-only browser preview in docs/map-pilots/brasshaven-knowledge-preview.html and brasshavenKnowledgePreview.mjs. Uses actual checked-in spatial/frontage JSON, explicit synthetic arrival/acquainted knowledge, separate district/sector/street/POI/identity/occupation/route allowlists; projected map and mutually exclusive Nearby/Area/Streets directories, Current Situation and inspection-only response. Street index lines explicitly not physical road or travel grants. No persistence, clock, live runtime imports or action dispatch. Address review marks tenancy, building scale and freight access unverified; Foundry interior retained. Connector JS verified arrival one sector/no POI, acquainted one merchant without identity, no routes; three Node tests authored. Browser visual/interaction review not executed; no local checkout. Preview is opt-in static HTML, not a live game feature. Exact successor CI pending.

Next bounded G5c4d: verify exact successor Check and browser preview manually or hosted browser harness, correct knowledge leaks/layout issues; review candidate map and decide geometry adoption boundary before L2 persistent knowledge. Keep vehicle turning, building scale, tenancy, bridge and shore unresolved; no live movement or ecology expansion.


## G5c4d browser verification and adoption boundary

G5c4d: exact 018760d Check 50188113861 job154778092950 PASS 1131/1131; R1 50188113868, R2 50188113891, Mistmere 50188114028, Pages 50188112432 PASS. Inspection found local server .mjs MIME missing; corrected. Preview now reserves map aspect ratio and displays initialization errors. Added independent Spatial Preview Browser workflow with desktop 1280x900 and mobile 390x844 Chromium checks: actual HTTP module MIME, arrival/acquainted rendering, marker counts, directory exclusivity, identity withholding, inspection, storage isolation, horizontal overflow, profile reset, page errors; screenshot/report artifact. Authored but not executed locally; successor hosted evidence pending. Geometry adoption boundary: retain existing canonical grid addresses and directional links as sole movement authority; provisional sector IDs, parcel positions, street indices and geometry remain development-only until human map review and explicit stable mapping. No new persistent fields, legal edges or ecology.

Next bounded action: inspect exact successor Spatial Preview Browser and Check results, fix actual failures, review screenshot evidence if accessible; if green, prepare L2 knowledge contract using canonical addresses and stable independently reviewed sector identifiers, without adopting provisional parcel geometry. Human map review remains required before geometry adoption.


## L2a canonical address knowledge projection

L2a canonical address projection implemented in spatialKnowledgeProjection.js and consumed by live grid minimapModel.js. Uses existing atlas visits and actual current position; filters invalid numeric addresses; does not expose internal address keys in minimap presentation. No new persistent owner or schema change. Topology/level behavior unchanged. Two regression tests authored; hosted successor pending. Stable address references are not sector IDs: sector registry, street and occupation knowledge remain future work requiring reviewed mapping. Prior 547b489 Check, Spatial Preview Browser (desktop/mobile), R1, Mistmere and Pages PASS; R2 pending at inspection. Screenshot human review unavailable.

Next L2b: verify exact successor CI; establish independently reviewed stable sector/address registry and explicit street/occupation evidence contract within existing localKnowledge, with deliberate versioning and save/load tests before live sector navigation. No generated geometry adoption or ecology expansion.


## L2b1 stable address registry

L2b1 stable Brasshaven address registry added, derived solely from canonical locality/grid definitions. 91 address references, 75 outdoor/16 interior, all sectorId null until reviewed physical mapping. No generated cell IDs, names, access rights or new persistence. Two tests authored for coverage and POI resolution; successor CI pending. Exact 30c9a75 all six workflows PASS: Check 50199525567, R1 50199525399, R2 50199525498, Mistmere 50199525564, Spatial Preview 50199525305, Pages 50199522891. No open PRs. No local executable checkout or human screenshot review.

Next L2b2: verify exact successor CI; implement explicit occupation evidence on existing POI knowledge with schema/version and save/load tests, using actual observation/interaction callers. Street/sector persistence requires reviewed mapping; do not invent physical sectors or delay independent occupation work. Ecology deferred.


## L2b4 directory projection

L2b4 read-only localityDirectoryModel added to live game view model. Nearby is active/current anchored sighted POI only; Area includes remembered sighted POIs in current locality. Labels use learned POI name, explicit occupation evidence, or neutral unidentified point. No canonical IDs, tags, coordinates, actions or unknown counts in directory rows. Existing action labels/rendering unchanged; no new state or movement. Two regression tests authored, successor pending. Exact 6200d5d Check 50205268598, R1 50205268619, Spatial Preview 50205268583, Pages 50205267307 PASS; R2/Mistmere pending at inspection. No local execution.

Next: verify successor CI, then wire mutually exclusive Nearby/Area controls into live DOM using read-only directory rows; retain existing actionable discovery separately until Current Situation restructuring. Streets waits for reviewed mapping. Ecology deferred.


## L2b5 visible directory controls

L2b5 visible read-only directory in calm settlement scene, mutually exclusive Nearby/Area buttons, ephemeral UI scope, focus restoration, escaped labels and empty state. Existing Places/actions retained intentionally until Current Situation restructuring. No time, state or travel dispatch. Renderer regression authored; hosted successor pending. Exact 9e208a6 Check 50205532378, R1 50205532338, Spatial Preview 50205532316, Pages 50205531211 PASS; R2/Mistmere pending at inspection. No local browser or human visual review.

Next: verify successor CI and add live browser directory toggle assertions, then consolidate duplicate Places/Actions into Current Situation and horizontal contextual responses. Streets pending reviewed mapping. Ecology deferred.


## L4a Current Situation layout

L4a Current Situation region now owns existing contextual action bar and activity status above narrative, horizontal wrapping CSS, right column renamed Local navigation; all existing action targets and directory controls retained. R1 asserts single bar, region, row direction and DOM ordering. Exact 05f25c6 Check 50206223211, Spatial 50206223185, Pages 50206221627 PASS; R1/R2/Mistmere pending at inspection. Successor CI pending, no local browser or human visual review.

Next: verify exact successor Check and R1, inspect desktop/mobile layout, then consolidate redundant destination presentation without removing legal actions. Integrate immediate location and knowledge-safe minimap only with reviewed mapping. Ecology deferred.


## L4b navigation consolidation

L4b settlement navigation list now retains only existing calm, non-present actionable choices, labeled Known navigation choices; passive POI knowledge belongs to Nearby/Area directory. No empty duplicate Places section in settlement, wilderness unchanged, canonical information action dispatch unchanged. R1 asserts no Places heading and every navigation row has existing action. Exact 05f25c6 R1 50206223494 PASS including directory toggles; exact 4703bf8 Spatial 50206553402 PASS, Check/R1/R2/Mistmere/Pages pending at inspection. Successor pending, no local visual review.

Next: verify exact successor Check and R1 and gameplay journeys; add immediate location readout using current locality/anchor knowledge and a non-geographic known-address minimap only if clearly labeled. Physical sector mapping remains unapproved; ecology deferred.


## L4c journey selector correction

L4c exact 3c3651b Check 50206760740, R1 50206760808, Spatial 50206760806, Mistmere 50206760763, Pages 50206759802 PASS. R2 50206760738 job 154841187197 FAIL repeated Scene lacks expected focal element: activity. Inspected shared browserJourney assertScene: activity selector still scoped to area-command-column after L4a moved activity panel to current-situation. Corrected selector only; retained focal presence, single activity panel, no inactive movement and ordinary journey assertions. No runtime changes. Successor CI pending; no local execution.

Next: verify exact successor Check and R2 (all journey lanes), correct further failures if any, then implement immediate location readout and knowledge-safe schematic minimap. Physical sector mapping unapproved; ecology deferred.


## L4d immediate location and address schematic

L4d replaces radial settlement schematic with read-only visited-address grid projection and immediate location label (known active POI or Local streets). Only calm settlement/venue; no map during activity/travel/combat. Separate localityMap leaves wilderness map/movement contract intact. No lines, actions, unknown addresses or provisional road geometry. Renderer test and R1 assertions authored. Exact 5f10300 Check 50217051398, R1 50217051417, Spatial 50217051437, Pages 50217049769 PASS; R2 50217051332 and Mistmere 50217051489 pending at inspection. Successor CI pending; no local browser or human visual review.

Next: verify successor Check/R1/R2/Mistmere, review address schematic usefulness and map screenshots, then establish reviewed stable sector mapping and Streets projection. Ecology deferred.


## L4e address map regression alignment

L4e exact 25f298a Check 50217506397 FAIL three adaptiveScene assertions still targeting old exact class and radial route label. Updated assertions to new address map class, projected marker count, one current marker, no route labels/lines/buttons, retained World detail and map above status, plus Current Situation action ordering. Spatial 50217506387 and Pages 50217505464 PASS; R1/R2/Mistmere pending at inspection. No runtime change. Successor pending.

Next: inspect successor CI; review browser artifacts and prepare explicit human map-review checklist, with stable sector mapping held until approval. Do not adopt generated geometry or expand ecology.


## L4f screenshot review and physical gate

L4f retrieved actual 25f298a R1 artifact 17191927878 (run 50217506474 PASS), spatial artifact 17190954565 (run 50217506387 PASS). Inspected desktop adaptive scene and mobile directory screenshots, spatial acquainted desktop screenshot. R1 report zero horizontal overflow desktop1440/mobile390 and no diagnostics. Fresh map single marker consumes 190px; reduced single-address map max-height to 88px via projected count, no knowledge changes. 3b18137 successor Check 50217750717 and R1 50217750753 pending at inspection. Human review still required before physical geometry adoption.

Next: verify exact successor workflows, then human review of Brasshaven physical geometry using review checklist. No canonical sector IDs or Streets runtime until approval. Ecology deferred.
