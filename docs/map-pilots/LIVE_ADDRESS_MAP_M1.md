# Live address map M1

Bounded presentation change: minimum SVG extent 160×100, smaller centered player marker, compact single-address height, legend and explicit schematic scope. No generated geometry, POI identity, facing, route, movement or persistence changes. Tests added for sparse extent and knowledge boundary. Connector-only edit; hosted validation pending. Parent 57a2678c99d27160e6085f264f0b27e84a57ec8a. Separate map checkpoint to avoid editing active thread handoff concurrently. Next inspect knowledge-safe POI coordinate associations and existing candidate geometry review gate.

## M1.1 validation reconciliation

Parent c32a990: Check and Spatial Preview passed; R1 failed on fixed 480×320 expectation (actual 480×128); Mistmere failed integrated layout assertion before gameplay; R2 pending at inspection. Browser assertions now distinguish compact settlement address maps from other map modes, retaining alignment, overflow and action checks. No runtime changes in this checkpoint. Hosted rerun required. M1.2 remains pending: canonical POI coordinates are not automatically player-known bearings; require explicit spatial evidence before projection.

## M1.2a: current-address POI evidence projection

Observe establishes an anchor but does not move to its coordinate; Explore/Approach/Enter do. Added read-only current-address POI projection requiring active/anchor identity, matching place and coordinate, and sighted-or-better knowledge. Output only a knowledge-safe label, no IDs, bearings or actions. Not wired to rendering yet. Regression covers remote sighting, cleared anchor, unidentified and learned labels and purity. Parent 354e031: Spatial Preview passed, other workflows pending at inspection. Next validate projection then wire to current marker without duplicating nearby labels. No schema changes.

## M1.2b: current marker label integration

Parent dd1c425 Check failed because the test chose the initially named Sera Talwin; R1 and Spatial Preview passed. Select an initially unknown POI instead, retain all evidence gates. Minimap model now carries a read-only current POI label; settlement SVG current marker tooltip includes the escaped label when available. No separate marker, no duplicate visible directory label, no inferred bearing or navigation. Added model and rendering regression coverage. Hosted verification pending. Next review candidate geography and persistent positional evidence before adding remote markers.

## M2.1: geographic artifact inventory (2026-12-28)

Inspected main 6b009634 (parallel crafting checkpoint preserved). Handoff records d4e0ef9 exact Check/R1/Spatial pass; R2/Mistmere outstanding at that inspection. Current head workflows pending. No runtime changes.

Broad Bench spatial projection: 96x96 samples at 10 m, 3 outdoor districts, 17 sectors, 91 canonical address associations (75 outdoor approaches, 16 interior), 19 POIs, 5 portals/10 directional crossings, 3 stops (2 unresolved). Market Ring (2,4) shared departure/stop remains provisional. Waterfront landing unresolved. Frontage detail: 45 access reservations, 10 groups, 3 junction candidates; not accepted buildings. Older brasshaven-detail.json is a separate development fixture (4 districts, 25 sectors, 698 hypothetical buildings), not the terrain-conditioned source. Do not mix its polygons with Broad Bench.

L4g.2b-R2 retained hardened network: 5 primary alignments, 1 secondary (Market Ring 50m chord saving 138.76m), 38 nodes/38 segments/2 junctions, zero legal edges. Iron Quay redundant chords rejected, turning unresolved. Historical local 22/22 focused, 1159/1159 check and 2/2 hardening evidence, not current hosted validation. Iron Quay destination-driven circulation explicitly awaits separate approval; no R3/L4g.3 authorization.

Next independent preparation: audit stable address mapping and coordinate frame correspondence, identify unresolved and conflicting associations without changing canonical IDs or adopting geometry. Prepare owner review packet for district relationships, portal preservation, interior separation, access reservations, freight/shore/turning and knowledge visibility. Physical runtime integration requires explicit mapping approval and separate authorization. No inferred approval from CI. Directional markers deferred until actual bearing evidence exists.

## M2.2a: address association audit

Exact parent 403dab6 Check/R1/Spatial passed; R2/Mistmere running at inspection. Read-only inspection of retained spatial projection: 75 outdoor logical addresses map to 39 distinct 10m cells (Market 25/12, Delvers 25/15, Iron Quay 25/12). All outdoor associations belong to their stated district and sector cell membership; all 19 POI placements equal their logical address association. Foundry 16 interior addresses have null outdoor cell and sector, not one physical location. Multiple POIs share logical addresses (Market 2,3 has four; Foundry 2,2 has three). These are approach associations, not unique entrances. Do not jitter, force unique cells or infer buildings.

All five reciprocal portal pairs retain matching reversed endpoints: Market/Delvers 2246/2150, Market/Iron 3032/3033, Market/Foundry 2821/interior, Iron/North Redstone 262/external, Delvers/Deepvein 1263/external. Market south road stop shares (2,4), cell 2246, with Delvers departure; its regional approach begins at 3021 and remains provisional. Two Iron Quay stops have no coordinate. No changes to canonical data.

Proposed review contract: retain place+logical coordinate as stable key; associate candidate sector and coarse approach cell, with optional separately authored metric entrance reference per venue and explicit interior/external transitions. Distinguish coarse association from precise position; no bearings or movement inferred. Preserve shared addresses and require explicit evidence for distinct entrances. Next prepare review of shared Market departure/stop and Iron Quay destination-driven circulation; latter requires owner approval before geometry changes. Final mapping and runtime adoption remain separate approval gates.

## M2.2b: transport alignment review

Exact parent d885584: all five hosted workflows passed. Canonical routeCatalog confirms South Quarry Road Market (2,4) to South Redstone (4,1), Crown-Forge Caravan Road via Slatewater to Iron Quay, Forge-Mere Long Road from Iron Quay via Coppergrass to Mistmere. Both Iron Quay stops lack coordinates; all three routes permit wagon/caravan travel. Preserve stop IDs, directions, durations and legal authority.

Candidate internal alignments: Market/Delvers 285.03m (grade/turn warnings), Market/Iron 209.34m, Market/Foundry 82.46m, Iron/North Redstone 347.63m (grade warning), Delvers/Deepvein 144.19m. Market shared stop/departure cell 2246 is not the southern approach origin 3021. Proposed review: retain shared logical address, explicitly associate a pedestrian departure and transport staging/access reference, evaluate connector from shared approach to southern roadhead without relocating canonical stop. Southern bridge/causeway candidate span 140m, screened but unbuilt; no direct freight alignment. Waterfront roadhead 30m, shore run 60m, navigation/flood clearance unestablished. Do not infer a seaport. Historical service-constraints orientation note predates current projection; current North Redstone anchor cell 262 (x70,y2) is north in x-east/y-south frame; verify against current canonical geography before approving labels.

Owner review proposal: authorize development-only Iron Quay destination-driven circulation study comparing shared caravan staging vs separate stops, connections to Market approach, North Redstone exit, transit office, exchange and waterfront reserve; preserve five primary alignments and screen freight grades, corridor overlaps, turning and flood/shore limits. No stop coordinate assignment, occupancy, construction, runtime or legal edges. Separate approval needed before geometry implementation; final mapping approval remains outstanding.

## M2.3a: Iron Quay owner-approved study

Owner authorized development-only circulation. See [study](IRON_QUAY_CIRCULATION_STUDY.md) for actual reserve-subtracted component inventory, candidate alternatives and next native implementation contract. No selected site, geometry adoption or stop assignment.
