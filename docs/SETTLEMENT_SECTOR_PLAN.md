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
