# Thread Handoff

> Repository: `vagabond1215/ffxi-text-rpg` only. Follow AGENTS.md. Refresh actual main, recent changes, open PRs and exact CI.

## Checkpoint

```text
Product:       0.1.4-prealpha
Package:       0.1.4-prealpha
Account Save:  5
Game State:    23
Data:          101
Benchmark:     3
```

2026-12-17: inspected 9a4c54b356f1da5adb80234ce8e87a6a84956024, all hosted gates PASS. G5c3 candidate comparison and handoff share successor checkpoint; resolve actual main.

## Current assignment — ACTIVE

Geography-first UI/map/road update. User deferred additional ecology expansion. G5c3 comparison authored; candidate review before G5c4. Existing original-world geography and legal movement authoritative; development maps are not canon.

## Validation

Exact 9a4c54b Check 50164191595 job154694888049 PASS 1117/1117, audit/census/benchmarks PASS; R1 50164191588 PASS, R2 50164191677 PASS, Pages 50164187940 PASS. Mistmere 50164191480 job154694889256 PASS, 175 actions, zero interventions, 22 gathering jobs and 22 fictional wait hours, 24 Coin commission, 21 sales x4, rod105, active work save/reopen, one Silverfin, two broth, final reopen retained equipment/meal/3 Coin. E3 scripted natural journey verified; human E4 NOT RUN; pacing concern deferred. Previous cancelled R2 superseded. No open PRs. Canonical items541, recipes347, species145, families82, populations162, sources159 unchanged.

G5c3 inland approach comparison authored: scripts/geographyProfilePilot.mjs adds two opt-in inland alignment profiles while preserving reference default and coastal profile; scripts/brasshavenApproachPilot.mjs reuses hydrology and practical continuous grade/corridor checks with adjusted north-bank anchors. Both broad-bench and southern-bend resolve all five existing local road candidates, compared with prior north-bank 4/5 and south-bank 3/5. Broad-bench local lengths/peak grades 285.03m/14.80%, 209.34m/6.72%, 82.46m/7.57%, 347.63m/19.80% (local class), 144.19m/5.09%; southern-bend 323.37m/13.79%, 200.62m/9.90%, 82.46m/14.19%, 439.79m/19.59% (local), 153.01m/9.69%. Both preserve North Redstone and separately authored South Quarry Road stop (2,4), all six anchors, interior/mine thresholds and two null Quay caravan coordinates. Direct south road remains unresolved (water); explicit raised crossing candidates separate natural road approach, dry ramps, deck over river/floodplain. Broad-bench 40/40 preliminary span screens, selected 140m span, 1.84m uniform raise, 0.84% deck grade, 20m ramps at 1.20/5.20%, dry approaches120.42/397.23m. Southern-bend37/40, selected140m, 1.69m raise, 0.10% deck, 20m ramps at1.10/0.15%, dry approaches147.02/274.20m. Both use illustrative 2m clearance above conditioned head, max4m deck raise, <=15% freight grade and cell-center ramp ground clearance; NOT seasonal flood levels, structural survey, corridor width on ramps, bridge cost/demand, loaded wagon or barge navigation proof. Full span includes floodplain, not river width. Waterfront both dry roadhead30m then unresolved shore60m; broad-bench bank1.93m above conditioned head and grade4.10%, southern2.11m and10.30%. No sea; land potential remains unknown where soil/water/forage absent, only exclusions; no new resource placement or production. No inferred route rights or canonical constructed infrastructure. All generated legalEdge=false/built=false where applicable. Generic profile bridge/farm network discarded. Development-only comparison SVG/JSON in docs/map-pilots/brasshaven-approach-comparison.*. Broad-bench preferred for first review (shorter local network and lower quay grade); southern-bend offers shorter south approach and more upland; neither accepted canon. Connector JS evaluated both alternatives twice for broad-bench determinism, checked original reference 4/5 and unresolved south, checked identity/rights and crossing screening. Added three Node regression tests for exact pairs, dry corridors, explicit spans/unknown navigation and snapshot determinism; not locally run in Node; exact hosted successor pending. No runtime/data/schema/product changes.

## Completed this pass

Generated two inland layout alternatives and explicit regional approach screens, saved SVG/JSON comparison, added focused regression coverage. Closed Mistmere E3 maintenance evidence. No live UI or runtime map changes.

## Open blockers

Exact successor Check/R1/R2/Mistmere/Pages pending; no local executable checkout. Actual seasonal flood levels, structural/capacity/cost feasibility and navigable landing remain unknown, not reasons to invent new connections. Human candidate review and canonical adoption pending. E4 and First Playable not accepted.

## Next bounded action

Next bounded G5c3 review: inspect exact Check and compare generated SVG/JSON for candidate acceptance. Broad-bench recommended as first working candidate, not canon. Refine only unresolved waterfront flood/landing and crossing construction assumptions if material; user/human review before runtime adoption. Then G5c4 reuse chosen development terrain for connected shared road/portal graph, exclusive district/sector envelopes, canonical POI mapping and unbuilt land/resource masks. L2–L6 knowledge, navigation, Current Situation/horizontal actions, minimap directories, investigation follow. Do not reopen broad ecology expansion; no optional generated starting world, new canonical travel grants or maturity promotion.

## Deferred ecology

Natural capture-kit acquisition, Archive locality, pearl processing, economy/pacing, additional species/families and husbandry remain deferred. Seven advanced gates intact. No expansion during spatial update.

## Continuity

AGENTS, DEVELOPMENT_DIRECTION, WORLD_IDENTITY_AND_CONTENT_POLICY, ROADMAP, VERSIONING_AND_RELEASE_ROADMAP, GEOGRAPHY_AND_STARTING_WORLD_PLAN, SETTLEMENT_SECTOR_PLAN, WORLD_MACRO_TOPOLOGY, PROCEDURAL_GEOGRAPHY_REFERENCES and EXECUTION_PIPELINE govern. See HARVESTABLE_FAUNA_EXPANSION and BESTIARY_BIOME_PROGRESSION_AUDIT for verified ecology closeout.

## Standard Restart

Continue Hearth & Horizon only in vagabond1215/ffxi-text-rpg. Read AGENTS.md, THREAD_HANDOFF, EXECUTION_PIPELINE, DEVELOPMENT_DIRECTION, WORLD_IDENTITY_AND_CONTENT_POLICY, ROADMAP, VERSIONING_AND_RELEASE_ROADMAP, GEOGRAPHY_AND_STARTING_WORLD_PLAN, SETTLEMENT_SECTOR_PLAN and WORLD_MACRO_TOPOLOGY. Refresh actual main, CI and PRs. G5c3 review the two inland candidates and unresolved waterfront/constructed crossing assumptions; inspect docs/map-pilots/brasshaven-approach-comparison.svg and .json, preserve all authored pairs and unknowns. Broad-bench proposed first for review; no accepted canon or runtime grant. After review G5c4 shared topology, sector/district/POI regeneration then L2–L6. Update handoff. Ecology expansion deferred, no phase promotion.
