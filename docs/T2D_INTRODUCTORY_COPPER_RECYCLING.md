# T2d introductory copper and recycling — selected work order

Status: COMPLETE (bounded engineering E2 + QA-assisted browser; exact 13747cb evidence). Starting evidence: 2c6b78e, Data 86, T2c complete. No product promotion. Four existing recipes from `js/text/data/productionCatalog.js` only:

| Operation | Existing input → output | Proposed classification |
|---|---|---|
| Smelt Redstone Copper | 2 Redstone Copper Ore → 1 ingot | Smithing / Smelting / Copper, metalworking, grade 2, crucible melting |
| Craft Copper Trail Clasp | 1 ingot + 1 Starfen Reed Fiber → 1 clasp | Smithing / Copper, metalworking, grade 2, metal heating/shaping |
| Salvage Copper Trail Clasp | 1 clasp → 1 copper scrap | Smithing / Smelting / Recycling, **salvage** proficiency, grade 2, explicit metal recovery capability |
| Remelt Copper Scrap | 2 copper scrap → 1 ingot | Smithing / Smelting / Recycling, metalworking, grade 2, crucible melting |

These are provisional authored assignments, to be verified against current production/real facility callers before implementation. Preserve all input/output identities, quantities, duration, gains, existing proficiency gates, equipment and tools. No new recipes, items, portable tool requirements, proficiency store, timers or save shapes. Two ingots are consumed to make two clasps that yield two scrap and then one ingot; do not make recycling lossless or duplicate provenance.

## Implementation and validation boundaries

- Inspect tradeWorkshopCatalog, facilityEngine, productionEngine, settlementServiceBoardEngine, pointsOfInterest, workstationEngine and existing Brasshaven opportunity/browser paths; assign explicit metal recovery where justified at existing Market Ring Fine-Metal Studio (Selka), Crownward Smithy and Foundry Hall metallurgy. All already support crucible melting and heating/shaping. Preserve real entry, no global tag fallback, no higher-grade automatic capability. Keep silver/setting classifications intact; confirm accessible facility with actual UI.
- Inventory and provenance: use existing lot-aware production/consumption and timed-task authority. Focused tests require raw inputs, two actual clasps, two salvage jobs and remelt, nested provenance/quantities and single completion after active-work save/reopen, actual accessible facility, grade/specialty or absent venue rejection without mutation, existing proficiency owners. Test the actual Brasshaven lead and actual rendered facility access; no finished item/state grant counted as natural reachability.
- Existing `tests/productionWork.test.js` directly injects generic forge station tags for copper smelt/clasp and in-progress save; update those fixtures to earn route/entry through real locality actions rather than relax pilot guard. Audit other copper recipe callers, especially old commitment/provenance and browser paths. Existing Redstone Forge-Road iron processes remain outside this tranche.
- Maintain ordinary Brasshaven copper commission and equip/save regression, all T2a/T2b/T2c regressions, and explicit recycling browser path (normal procurement if feasible; any raw-grant assistance labeled separately). Natural Barkboar failure remains separate. Hosted Check/audit/census/benchmark/sample plus R1/R2 exact commit evidence; no inferred pass. Data 87 only if actual classification data changes; keep manifest/profile/current version docs coherent then.
- Deferred: copper wire, bronze/brass alloying, iron/steel, specialist higher grades, new ranks/mastery (T3), Builder expansion (T4), C1, broad content queues, E4 acceptance. Stop at bounded implementation and validation handoff.

## Implementation checkpoint

Data 87; catalog revision 5. Four specified classifications and metal-recovery capability at Crownward Smithy, Market Ring Fine-Metal Studio and Foundry Hall metallurgy. No new item/recipe, change to quantities, durations, gains or save shape. Canonical facility blocker integrated into copper livelihood lead; generic station tags cannot bypass it. Three direct-start fixtures changed to actual Selka entry. Added focused E2 raw-to-remelt with distinct ancestry, refusal and active-work reopen; extended QA Thornwall browser with raw ore/reed grants and ordinary Crownward access, seven production jobs and save/reopen. No natural recycling procurement proof. Starting Check/R1 PASS; R2 only known hunt failure. Local clone DNS unavailable; exact new-head validation pending. Code search returned no matches even for known IDs; targeted inspection and hosted Check required.

## Separate Brasshaven QA checkpoint

Prior runtime `9c1c13e` Check/R1 passed, both focused E2 tests passed; R2 extended Thornwall QA stopped at Crownward discovery. Inspected parent `ca885b8c` retains same overall failures. New fresh-profile `npm run browser:brasshaven:qa` uses ordinary guide orientation and Selka livelihood referral, actual studio entry, two raw-material grants only, seven timed production jobs, intermediate visible counts, one-scrap rejection and save/reopen. Nested provenance remains focused E2 evidence because ordinary inventory does not display it. Thornwall garment/composite QA retained independently; R2 uploads separate Brasshaven artifact. No new gameplay/version contract. Local DNS unavailable; hosted evidence confirmed below.

## Exact-head validation and closeout (2026-12-13 local)

- Exact `13747cbc6a10030956edbfdc84ef62aa254e03ae`: [Check 49207446292](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/49207446292) PASS 969/969, both T2d focused tests PASS, audit/census/benchmark/sample PASS; mechanics-scale NOT READY remains diagnostic. [R1 49207446247](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/49207446247) PASS.
- [R2 49207446219](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/49207446219) overall FAIL solely natural Barkboar hunt. Ordinary Brasshaven, Thornwall QA garments/composite and T2a natural market PASS. All five reports diagnostics empty.
- [Separate copper QA artifact 16715228275](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/49207446219/artifacts/16715228275), job 151379046289 report JSON inspected in logs; artifact metadata verified, ZIP/screenshots not independently opened. 9/9 setup/gameplay stages, 31 ordinary actions. Isolated QA storage and only two raw grants: 4 ore and 2 reed. Actual Selka referral/approach/entry and studio labels. Smelts 300/295s; clasps 231/227s; salvages 120/119s; remelt 223s. Intermediate quantities and one-scrap refusal passed. Reopened Day 1 08:29:15: 1 ingot, zero scrap/clasps/ore/fiber; loss of one original ingot preserved. Focused E2 confirms nested provenance and exactly-once completion after active-work reopen, not browser-visible provenance.
- Local git DNS failed on retry, no local executable validation. No natural procurement E3 or independent E4. No gameplay/version change at closeout. T2d complete only, remaining T2 and T3/T4/C1 deferred pending separate bounded selection.
