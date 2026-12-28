# Iron Quay destination-driven circulation study

Owner authorized 2026-12-28. Development-only, E0 screening. Source main 8ed94d7b026b160db322a434aeb01b39e597944a; Broad Bench retained spatial projection and frontage detail. No canonical or runtime adoption.

## Destination and reserve inventory
Existing north-south freight spine, Market gateway cell 3033, northern exit 262, Transit Office logical (3,2) cell 1889 and frontage reservation 1888, Exchange (2,2) cell 3425 and reservation 3330, waterfront roadhead 3713. Two caravan stop coordinates remain null. Preserve all five primary alignments and ten directional links.

## Raster screening
Subtract union of roadReserveCells, infrastructureReserveCells, accessReserveCells and parcel cells from each Iron Quay sector. Four-neighbor components within each sector, no wrap across rows. Adjacent road counts are component cells touching that sector's routeCells, not validated entrances. Each sample cell represents 100 square metres nominal area; no slope, clearance, flood or construction inference.

| Sector root | Total | Unreserved | Component sizes (road-adjacent counts) |
|---|---:|---:|---|
| 262 | 82 | 70 | 70 (11) |
| 836 | 34 | 22 | 19 (4), 3 (0) |
| 1313 | 72 | 61 | 31 (7), 30 (6) |
| 2081 | 72 | 62 | 31 (7), 31 (7) |
| 2849 | 24 | 19 | 11 (2), 8 (2) |
| 3425 | 45 | 32 | 20 (2), 10 (2), 2 (1) |
| 3033 | 50 | 34 | 17 (2), 17 (2) |

## Candidate alternatives
A: shared staging near Transit Office, separate route identifiers and departure references. Compare component seeds 1315 and 1309. B: split staging, Transit Office vicinity and central corridor (seeds 2077/2083), distinct approach references. C: northern exit staging (seed 68) with separate pedestrian access to office; compare travel burden and conflicts. No selected site or assigned stop coordinate. Preserve exchange access and waterfront reserve. Do not invent a port.

## Next executable native unit
Implement deterministic development-only staging candidate adapter using existing terrain, spatial and frontage owners; reproduce component inventory; screen continuous polygons, grades, flood/reserves, access paths and freight turning envelopes with explicit provisional vehicle profile. Compare A/B/C with rejected reasons, no forced acceptance. Generate review SVG/JSON with source revisions and canonical:false/legalEdge:false. Tests: reserve union, row boundary, disconnected components, invalid frames, no canonical mutations, repeatability and primary alignment preservation. Use existing road-network and corridor helpers; do not use shortcut savings as sole destination access criterion. Run focused tests and npm check in native checkout. No native execution performed in this screening pass. Owner review required before selecting geometry or assigning stops.

## M2.3b raster envelope checkpoint

Added scripts/ironQuayStagingPilot.mjs and retained iron-quay-staging.json/svg. Equivalent connector-side calculation produced 14 components / 300 cells. Native module and regression not executed; exact reproduction test added. This is raster envelope geometry only, not continuous yard polygons, terrain or freight clearance. Next native verification and engineering screening. Parent 06e19c8 Check/R1/Spatial passed; R2/Mistmere pending.

## M2.3c preliminary yard screen

Do not use brasshaven-terrain.json: retained coastal fixture differs from conditioned inland-valley Broad Bench despite matching seed/frame. New screenStaging regenerates correct profile via generateProfilePilot. Provisional 8% maximum sample slope (borrowed from preferred freight grade, not approved yard standard), 30m square screening footprint (not a vehicle swept-path model), excludes flood/water/cliff/unsuitable samples. Reports square relief and road-adjacent contact, not verified access or grading feasibility. No numeric output claimed before execution. Added deterministic regression. Next native run and continuous access/turning/drainage review; no canonical adoption.

## M2.3c.2 unit correction and candidate ranking

Terrain slope is degrees (geographyProfilePilot slopes), freight grade is percent. Convert tan(degrees*pi/180)*100 before comparison; rename option maxGradePercent. Independent connector reconstruction of conditioned elevation, river carving and sample slopes (not native module execution) yields frontage square counts: north seed 68 five (origins 167,263,355,359,455; relief 0.66,0.72,1.05,0.73,0.70m), Market gateway seed 3225 one (origin 3322; relief 1.52m), office and central alternatives zero. Overlapping squares are options, not independent capacity. Added regression for counts; native verification pending. Prioritize north and gateway for continuous access and swept path; office alternatives would require grading or revised footprint. No earthworks or site selection authorized by this finding. Parent 3ee3d71 Check/R1/Spatial passed, R2/Mistmere running. No runtime changes.

## M2.3c.3 future earthworks

Owner direction: terracing or terraforming may later level ground. Keep natural-ground candidates separate from earthworks-dependent unresolved pads. New development-only screen estimates balanced cut/fill at mean sample elevation using cell prisms; excludes existing unsuitable/flood/water/cliff and reserved land, preserves inputs. No compaction, topsoil, retaining walls, drainage, transition slopes, material transport, labor, cost or construction feasibility inferred. Shared office terminal remains under study. No terrain mutation or runtime mechanic authorized. Native numerical results pending.

## M2.3c.4 comparison

Independent connector calculation of unreserved road-adjacent office squares (unconditioned land elevations; river carving affects river samples only) finds west 3 options, minimum origin1598 cut/fill646.56m3 each, max cut2.58m fill2.55m; east 5 options, minimum origin1794 cut/fill584.44m3 each, max cut2.21m fill2.13m. These are provisional nominal estimates before native suitability reproduction. Added comparison adapter retaining natural and prepared options separately, ranking within envelope by relief or cut respectively, no global selection. Regression checks east estimate and north count. Exact d291ee4 workflows all cancelled; parent 0aca510 checks running/pending. Next native evidence and continuous access/turning. No runtime changes.

## M2.3c.5 staged development and access diagnostics

Owner approved natural-ground infrastructure first, engineered expansion later; not site approval. Added continuous segment projection and existing freight corridor sampling for lowest-relief northern and lowest-cut eastern office footprints. Straight connectors are diagnostics only; no reserve crossing permission, junction turning clearance, ramp grading, or legal access inferred. Existing primary route preserved. Freight profile reused (3m corridor, 15% maximum grade, 12m preferred radius). Exact 14b90ee Check/R1/Spatial/Mistmere passed, R2 running. Native successor not run locally. Next retained output and swept junction/reserve screening.

## M2.3c.6 junction diagnostics

Reuse roundRoad and inspectCorridor for both primary-segment approach directions, preferred 12m radius only. Expanded segment bounding boxes conservatively flag infrastructure/access reserves and parcels; road reserve intentionally not treated as prohibited because joining primary road is the purpose. No claim of full swept vehicle envelope, junction ownership, or permitted reserve crossings. Short local segment tangents can reject a candidate even if a longer approach could work; investigate rather than automatically reduce radius. Prepared ramp still unresolved. Exact d1bddab Check/R1/Spatial passed, R2/Mistmere running. Native successor not run locally. Next generate retained output, investigate alternate entrance and ramp geometry.

## M2.3c.7 review preview

Retained iron-quay-access-review.svg/json from actual source cells and primary road coordinates, using natural origin167 (lowest relief from independent screen) and prepared origin1794 (lowest nominal cut). Blue lines are nearest-road diagnostics only, not accepted turns. Native export: node scripts/exportIronQuayJunctionReview.mjs writes full junction JSON; not executed here. Parent b5ac545 Check/R1/Spatial/Mistmere passed, R2 running. Next native output and alternative entrance/ramp investigation. No runtime change.

## M2.3c.8 extended entrances

Extend straight frontage connector into collinear interior pad samples, preserving primary road. Reuse 12m fillet diagnostic for each endpoint and both directions. Nominal ramp run = absolute elevation difference / grade fraction, preferred 8%, maximum 15%; only exact road sample coordinates evaluated, no interpolation claim. Ramp run is a lower bound before vertical transitions, retaining structures and drainage. Internal circulation and reserve conflicts remain unresolved. Exact aa048b1 Check/R1/Spatial/Mistmere passed, R2 running. Native successor not executed locally.

## Owner-directed simulation depth (2026-12-28)

Terrain gradients should support believable geography and meaningful gameplay, not detailed civil engineering. Retain elevation, coarse slope/suitability, flood and water barriers, broad route accessibility and site preparation. Existing detailed gradient, cut/fill, fillet and ramp diagnostics are optional development references, not runtime dependencies or acceptance gates. Stop further fine-grained ramp, swept-path and gradient studies unless a concrete gameplay blocker warrants them. Future leveling/terracing remains a possible mechanic; use coarse effort/material categories rather than exact soil volumes by default. Preserve canonical movement and knowledge authority, protected land, primary approaches and owner approval gates. Next bounded map unit: consolidate a coarse staged Iron Quay layout with natural northern staging and future office terrace, mark unresolved access honestly, and prepare stable address mapping review. Do not promote or integrate physical navigation without approval.
