# M1/T1 representative village approach evidence review

Date: 2026-12-31. Owner continuation selects the M1/T1 source review recommended in [G6 decision packet](LOCALITY_LEARNING_APPLICATION_REVIEW.md). Status: source review complete; actual approach evidence missing. No approved physical geometry, new canonical content, learning assignment or runtime changes. Inspected main 3c49bec02e2a02ba1f3d62022cc42e96aed0dd69; no open PRs. Last validated runtime evidence 407e81f6fd153129755902c48c6f28ecd0651d78 Check 52916337965/job 163825754421, 1413/1413 native tests passed. Exact G6c documentation head R1 52919899920 and Spatial 52919899956 passed; Check 52919899952, R2 52919899970, Mistmere 52919899946 in progress at initial inspection.

## Source-backed matched destinations

Both canonical places are safe adopted village-locality mode, 6x6 logical grids, not metres. Existing V1c.2 browser evidence at 1e475b3920ad2c46e1ade118f3b15a6b4aef2909/run 52652236740 passed 21/21 checkpoints, 319 ordinary actions, no developer interventions; actual merchant trades, contextual ferry booking, land departure and save/reopen exercised. Human play NOT RUN. This is historical E3 evidence of actual logical access, not a physical route or measured learning effort.

| Field | M1 Merewatch | T1 Tideglass |
| --- | --- | --- |
| Place | merewatch-landing | tideglass-landing |
| Regional setting | Great Mere, compact fishing hamlet | Starfen Delta, small port on firm levee |
| Selected arrival route/service | route-mistmere-great-mere-waterway / service-great-mere-ferry | route-great-mere-delta-waterway / service-mere-delta-packet |
| Arrival stop | stop-merewatch-ferry (4,3) | stop-tideglass-delta-packet (1,3) |
| Target POI | poi-great-mere-fishery-exchange | poi-tideglass-exchange |
| Target logical coordinate | (3,2) | (3,2) |
| Merchant / NPC | Essel Wren / npc-great-mere-essel-wren | Lessa Venn / npc-tideglass-lessa-venn |
| Source POI role/actions | vendor; talk, shop | vendor; talk, shop |
| Schedule | schedule-great-mere-essel-wren; 05:00–15:00 | schedule-tideglass-lessa-venn; 06:00–16:00 |
| Context requirement | Reached active matching outdoor vendor, available backing NPC, existing guards | Same |
| Existing route-memory selector | business (one vendor/shop, not crowded, no special profile tag) | business (same) |
| Actual physical approach | null | null |
| Approved geometry-derived profile | null | null |

Same logical cell (4,3) also holds Merewatch packet stop; do not merge service/stop identity or assert shared physical attachment. The separate Merewatch land stop is (1,3); Tideglass land stop (5,3). Each travel desk is logically (3,3), not its boarding stop. Both exchange coordinates result from the source POI mapping function using G-7 and the village grid, not a surveyed building entrance. Neither grid diagonal, Manhattan distance, regional route segment metres nor place extent proves local walking distance.

## Current local functional inventory

| Merewatch POI (logical address) | Type | Tideglass POI (logical address) | Type |
| --- | --- | --- | --- |
| Essel Wren (3,2) | vendor | Lessa Venn (3,2) | vendor |
| Jory Tamm / Lakesmen's Hall (2,2) | guild | Orin Cade / pilot house (3,3) | travel |
| Nara Veil / ferry contact (3,3) | travel | Maela Thorne / smokehouse (2,2) | landmark |
| Smokehouse and Common Loft (2,2) | landmark | Tideworks Yard (1,2) | landmark |
| East Fen Shore Track (1,3) | landmark | Tideglass Coast Track (5,3) | landmark |

Four authored POIs and one adopted route-stop marker per place. Marker is projection of canonical stop, not new street. No outgoing ZONE_CONNECTIONS from either village in inspected places source; route catalog owns existing regional departures. Two Merewatch POIs co-located logically are distinct contexts, not shared physical entrance. POIs are not count of buildings, residents, streets or available actions. The raw POI catalog's talk for a landmark is not proof of a person/action; localityNarrative and contextual access authorities handle scenery, NPC presence and interactions. Relevant source files: [places](../js/text/data/places.js), [POIs](../js/text/data/pointsOfInterest.js), [routes](../js/text/data/routeCatalog.js), [land marker bindings](../js/text/data/villageLandApproachCatalog.js), [schedules](../js/text/data/npcSchedules.js), [map catalog](../js/text/data/maps.js). Existing regional charts specify waterways and route boundaries, not a local street graph. Inspected map-pilots inventory contains no specific metric M1/T1 village sketch; generic inland/coastal pilots are not named-place evidence.

## Reproduced source-level matched baseline

Executed extracted actual POI constructor, logical mapper and action inference, land-marker projection, memory profile selector, exploration candidate builder, visibility rank and weighted selector in isolated connector JS using source village declarations, route stop data and stubs for current place grid, no local connections, all five POIs sighted, zero guidance. Not full runtime or browser execution. Source blobs at inspected main:

- pointsOfInterest.js 5e9cedf6e230a07d5b4f2c7e8b68f3c4ceadc71f
- places.js fc20a19dd9f98e1ae3d0e87ecbf3429b05698ea4
- routeCatalog.js b2158b0a04eadcb5b146da9a73a3b485c5232c5b
- villageLandApproachCatalog.js 4534f237533dfdd0590494e7dd96fa0663b91951
- routeMemoryEngine.js a98899d709b1d0713404f85166f4b1bfe9d613f4
- localityEngine.js 6d726be6ec6f64d27468b3362a65850cb6c72c7b

Both project five active POIs, one vendor, crowded false, current business selector. This is inspection of existing selection on new qualifying memory, not a geometry-derived assignment or change to saved entries. Existing G6b business distribution median/P90 5/7 distinct qualifying days remains baseline for an explicitly chosen profile, not measured M1/T1 player learning.

Y separate, conditional frozen retrace comparison: all local POIs sighted and unfamiliar, no guidance, no eligible local connector, target x4, ambient2; not initial arrival or observed journey. Existing rank weights (in source order plus ambient):

| Case | Weights | Target fraction | 10,000 midpoint selections hitting target | Mean attempts | Mean fictional sec at 120s/attempt |
| --- | --- | --- | ---: | ---: | ---: |
| M1 | 20,5,6,6,6,2 | 20/45 = .444444 | 4444 | 2.25 | 270 |
| T1 | 20,6,6,6,6,2 | 20/46 = .434783 | 4348 | 2.30 | 276 |

Difference comes from guild rank2 versus additional landmark rank1, not geometry or visibility. Selection inputs deterministic quadrature, not runtime RNG or player trial. Durations derived under G6b fixed-pool independent repeats assumption, no evolution/interrupts/actual walking. Same X profile but slightly different Y baseline; do not conclude one village harder. Actual search eligibility/knowledge, guidance and action permissions are runtime-owned, service hours are distinct from finding a POI. No credit or discovered state granted.

## Lightweight cue review and missing fields

Candidate review questions supported by existing descriptions (not newly authored physical cues):

| Case | Existing feature or context | Question to resolve before using as orientation evidence |
| --- | --- | --- |
| M1 arrival | Marked ferry slips, drying racks, fishing hamlet | Which feature is identifiable from the selected ferry stop and in which direction? |
| M1 target | Fishery factor, public scales, shared smokehouse | Is the exchange distinguishable from the other work spaces and is there an explicit public approach? |
| T1 arrival | Firm levee port, pilot house with tide/channel notices | Is the pilot house or another existing feature recognizable from the packet arrival? |
| T1 target | Exchange scales, salt/shellfish trade, workyard | Which feature actually identifies the exchange rather than a separate workshop? |

No feature is claimed to be visible from arrival or situated at a junction; no route passes through a landmark merely because it exists. No extra rooms, new staff, signage, sensory descriptions or landmark POIs generated. In each case proposed conceptual relation is selected arrival context -> existing exchange context; intermediate public segment(s), local approach attachment(s), turn cues and direction remain unresolved. This is an endpoint relationship for review, NOT a route edge, path or instruction to the player.

Both review records: physicalEvidence.status=missing; coverage=null; startNodeId=null; endNodeId=null; levelIds=null; orderedPublicSegmentIds=null; graphSourceRef=null; lengthMeters=null; decisionNodes=null; decisionBits=null; streetCount=null; density=null; actualTravelTime=null; destination prominence/concealment/visibility and decision-associated cues=null. Approval scope logical source inventory and prior contextual E3 only; physical evidence and balance policy unapproved. Do not serialize missing as empty complete graph. No metric adapter invocation appropriate for missing physical route. No new detailed map needed merely to retain current gameplay.

## Disposition and next proposed bounded action

M1/T1 source review COMPLETE, physical evidence BLOCKED by missing actual attachments/route sketch, not a gameplay blocker. Existing live behavior remains appropriate fallback. No basis to assign different geography-derived profiles. G1-G6 remain closed at bounded research scope. To advance candidate application rather than re-audit the same source, next owner continuation may select a small **development-only M1/T1 semantic approach sketch proposal** using the two existing endpoint contexts and geographical constraints (water not walkable; firm levee/shore, no invented actual metric path). Explicitly label proposed public approach and orientation cue placements as unapproved hypotheses; retain missing actual fields and require owner review of the choices before using them as named-locality evidence. If no approved placement can be supported, retain unknown and stop or choose other product work rather than repeated broad research. Compare a simple cue-bearing vs indistinctive alternative only as a hypothetical control, with no live profile/weight change. Do not require detailed building layouts, new map assets or procedural generation for this review. Owner approval of a proposal is separate from implementation. Later M2/T2, B1/B2 physical attachments and any actual learning changes deferred; B3 outdoor exclusion maintained. Preserve daily credit, earned familiarity, X/Y separation, 04a/04b/04c and independent human gates. Product/package 0.1.4-prealpha, Account Save5, State25, Data104, Benchmark3 unchanged.
