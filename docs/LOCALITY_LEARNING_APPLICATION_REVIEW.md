# Geography-aware locality learning: G6 application decision packet

Date: 2026-12-31. Status: bounded research complete; application and balance policy NOT approved. Exact evidence baseline 407e81f6fd153129755902c48c6f28ecd0651d78 Check 52916337965/job 163825754421, Node 24, 1413/1413 passed including geographicLearningCalibration and native familiar-preservation test. Spatial 52916337990, R1 52916337974, R2 52916337980, Mistmere 52916337927 passed. No open PRs at inspection. This is a documentation-only decision packet, not a new executable or human test.

## Findings and boundaries

G6a reproduced the reviewed diagnostic subset of two Brasshaven primary district corridors: 494.366398 m, 12 geometry nodes, 11 segments, one component, no measured junctions or loops, partial coverage. Street count and density unknown. The 285.026923 m Delvers and 209.339475 m Quay lengths are anchor-to-anchor, not B1/B2 local approaches. No physical endpoint approval or travel rights follow.

G6b matched 400 m synthetic routes with 0/1/3 internal decision nodes and 0/1.584963/3.584963 decision bits; an 800 m straight route also had zero decisions. Partial coverage measured zero but complete complexity was null; missing graph remained null. Same explicit business profile retains median/P90 5/7 distinct qualifying days across all controls, because geometry is not consumed by current memory or search. This is a baseline, not proof that geometry is irrelevant. Existing four profiles public/business/obscure/hidden have analytical and 2048-key-per-profile sample median/P90 3/5, 5/7, 9/11, 12/15 days and caps 6/9/14/18. X is successful qualifying visits on distinct fictional days, not search attempts, actual distance or elapsed time.

Y frozen-pool retracing with a sighted shop target and 2/6/12 eligible alternatives yields target probability .625/.384615/.243902, median/P90 attempts 1/3, 2/5, 3/9 and mean fictional seconds 192/312/492. At six alternatives the landmark/shop/NPC type ranks yield .428571/.384615/.333333. Existing type weighting is a heuristic, not measured visibility. Source weighting parity was checked with five synthetic stub cases, 10,000 evenly spaced selection inputs each, not human trials. Real search pool evolution, interruptions and walking time unmodeled. X and Y must remain independent; one miss cannot credit X, a sighted connection is not a traversed one, reverse sighting cannot credit reverse traversal, and same-day credit cannot be repeated.

See [geographic architecture](GEOGRAPHIC_SYSTEMS_ARCHITECTURE.md#g6a-scoped-candidate-road-metrics-application-2026-12-31), [G6b calibration](GEOGRAPHIC_SYSTEMS_ARCHITECTURE.md#g6b-matched-synthetic-navigation-learning-calibration-2026-12-31), [representative approach inventory and B1/B2 review](PLAYER_INFORMATION_AND_LOCALITY_DISCOVERY.md#representative-public-approach-metadata-review-packet-2026-12-29).

## Targeted external reference review

Read-only pinned generator source re-inspected through GitHub connector after web reader could not open two source pages. No installation, execution, imported algorithms or copied source.

- [Settlemaker network.ts, 796724a01fac18e36ebf654741cbf36dbe4ab0d5](https://github.com/barrulus/settlemaker/blob/796724a01fac18e36ebf654741cbf36dbe4ab0d5/src/village/skeleton/network.ts). Splits lanes at endpoints and occupied frontage, calculates network distances and removes unused lanes only when terminal connectivity survives. Its shortcut check compares reachable residents and distance savings. Relevant for native review of approach evidence, not memory probabilities. Important abstraction limit: it projects buildings onto their assigned lane and collapses points inside the green radius to a common graph node; neither proves an actual entrance or zero walking distance across a square. Do not adopt its snapping tolerance or shortcut thresholds as native requirements. GPL reference only.
- [Watabou legacy Model.hx, 7fbc87a9398cc508af24de93f79cf2ad027f352b](https://github.com/watabou/TownGeneratorOS/blob/7fbc87a9398cc508af24de93f79cf2ad027f352b/Source/com/watabou/towngenerator/building/Model.hx). Builds streets between gates and plaza/central junction through topology; separately connects external roads, tidies/smooths geometry. Relevant for distinguishing local route landmarks and regional entry points; a generated city gate does not prove recognition, access or cognitive difficulty. Legacy GPL reference only.
- [Azgaar water survey, 17d70de7fe28a1f695e94a1e1780c6ed15e9a8b9](https://github.com/Azgaar/Fantasy-Map-Generator/blob/17d70de7fe28a1f695e94a1e1780c6ed15e9a8b9/src/model/political/burg-preview/water-survey.ts). Rechecked retained source for metric cross-scale water survey structures. Useful upstream evidence for regional constraints, not locality learning. License text/metadata caveat remains in architecture registry. Verseluft mechanics remain unverified; not newly inspected or required to close G6.

Three targeted research references:

1. Yesiltepe, Dalton & Torun (2021), [Landmarks in wayfinding: a review of the existing literature](https://doi.org/10.1007/s10339-021-01012-x), open-access review. Landmarks along routes and at turning decisions are useful; visibility and salience depend on environment, familiarity and task, with remaining gaps. Native implication: record meaningful local orientation cues and destination distinctiveness separately from raw geometry. A landmark at a decision can make a complex route easier to remember; POI type alone is not visibility evidence.
2. Sevtsuk & Basu (2022), [The role of turns in pedestrian route choice: A clarification](https://doi.org/10.1016/j.jtrangeo.2022.103392), abstract inspected via publisher/index. Distance mattered more in their Boston/San Francisco model; relative turn influence depends on street-network geometry. Native implication: keep distance and decisions separate; do not make distance or number of turns a universal proxy for difficulty. Route-choice behavior is not a learning-rate study.
3. Wiener et al. (2025 journal issue), [Interplay of wayfinding strategies in route repetition and route retracing](https://doi.org/10.1177/17470218241231447), study of 109 participants navigating a virtual route. Changing intersection order reduced performance for both directions; reverse navigation draws on different spatial relationships than same-direction repetition. Native implication: preserve directional crossing credit, sequence/context of cues and distinguish recognition from route knowledge. Not a direct calibration of text RPG or fictional days.

These sources justify candidate evidence fields and controls, not numeric memory/search modifiers, population penalties, detailed sightline simulation, mandatory floor plans or a new geography gate. External work is especially valuable when it exposes abstractions that would erase relevant differences (e.g. green-node collapse). No external source establishes an appropriate game pacing curve.

## Representative approach inventory

| Review | Logical evidence | Physical evidence | Disposition |
| --- | --- | --- | --- |
| M1 | Merewatch ferry arrival (4,3) to fishery exchange (3,2) | Missing metric approach | First ordinary-business review |
| T1 | Tideglass packet arrival (1,3) to exchange (3,2) | Missing metric approach | Matched ordinary-business review |
| M2 | Merewatch shore-track stop (1,3) to ferry contact (3,3) | Missing metric approach | Later travel-contact comparison, distinct stop |
| T2 | Tideglass coast-track stop (5,3) to tideworks (1,2) | Missing metric approach | Later workyard landmark comparison |
| B1 | Market Ring south road stop to commercial group (2,3) | Partial nearby candidate road, parcel-3116 entrance unapproved and references excluded Foundry threshold | Actual path null; logical co-location not a shared physical attachment |
| B2 | Same south stop to Delvers district crossing | Partial candidate corridor, shared logical source cell, actual attachment missing | Actual path null; separate local approach, crossing and arrival |
| B3 | Foundry threshold | Interior endpoint missing | Exclude from outdoor graph |

All named rows have unknown actual route length, decisions, visibility, and complete network coverage. Village browser evidence validates contextual gameplay, not metric street sequences. Preserve all current logical behavior. Do not assign these named approaches a geometry-derived profile.

## Minimum review contract (proposed development record, not runtime schema)

- Stable review ID, source revision/frame, logical origin and destination IDs, endpoint roles, direction and scope of approval.
- Explicit physical start/end attachments, contiguous ordered public segment IDs, level and metric geometry, reviewed junctions, coverage status and unresolved exclusions. Use existing adapter and metrics only after evidence exists. Partial measured zero must not become complete zero.
- Local orientation cues only where relevant: reference to existing landmark or descriptive feature, association with an actual decision/approach or destination, distinguishability/visibility evidence and direction of approach. No automatic cue from building type, no exhaustive visibility analysis. Explicit unknown accepted. A cue is not automatically a POI, service, discovered fact or gameplay edge.
- Context: authored role, prominence/concealment evidence, available guidance, eligible local alternatives from existing runtime authority; separate selection context from route memory context. Avoid counting physical buildings as eligible destinations.
- Approval scope and provenance, unresolved cases, ordinary action path, restrictions, and test evidence. No new canonical access, inferred occupancy, or physical entrance from nearest geometry. Review can be a small sketch/semantic route, not a fully engineered city.

## Application options for owner selection

A. **Keep current live behavior; review metadata and improve contextual evidence first (recommended).** Existing type/tag/crowding profile selector and Y weights remain unchanged; use approved approach evidence to compare alternatives in development. Unknown/partial evidence falls back to existing behavior. Preserve persisted profile parameters and earned familiarity; no reclassification of existing entries.

B. **Evaluate existing profile selection using reviewed contextual cues and route evidence** (future development candidate, separate authorization). Compare current selection against an explicit reviewed profile choice for new memories only. Keep probability function, distinct-day cap, earned knowledge and Y unchanged. Do not define universal junction thresholds. Separate public/prominent versus obscure/concealed cues and hold eligibility fixed; report median/P90 qualifying days, actual ordinary action/time effort and missed/repeat visits. Compare simple/ordinary/intricate and prominent urban vs concealed rural; include partial/unknown and familiar controls.

C. **Numerical geometry modifiers or additional learning systems** (defer). Existing four profiles already have substantial separation; stacking complexity, density, distance and visibility modifiers risks double-counting and prolonged repetitive actions. No new coefficient, cap, RNG, progression schema, or route simulation until approved comparative evidence shows a concrete need.

For Y, retain relative weights, existing guidance and no-find outcome. If tested later, compare local eligible alternatives and cue/context only after approval; do not multiply all weights uniformly (cancels on normalization), count off-route density as local competition, grant discovery from geometry or make an inaccessible/remote destination selectable. No new arbitrary misses.

## Completion and next owner decision

G1-G6 are complete at bounded development research scope, not generator acceptance or approval of runtime geography/learning integration. Proposed next selection: a small **M1/T1 representative approach evidence review**, read-only/current logical sources first, seek an explicitly approved small sketch or semantic attachment if absent. Compare matched businesses and meaningful cues; if actual evidence unavailable, retain missing status rather than fabricate or require detailed maps. This is a proposed next unit, not authorized by this packet. Alternative owner selection: return to another active product priority. Do not start either without owner selection.

Independent 04a visual review, 04b commercial property subset approval, 04c and human acceptance gates remain distinct. No new runtime, RNG, canonical content, persistence, version, maturity or external dependency changes.
