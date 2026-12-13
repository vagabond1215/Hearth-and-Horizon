# T1 trade and workshop foundation

Data 83, Game State 21, Account Save 5, Product 0.1.4-prealpha. The new catalog is a classification overlay keyed to existing stable recipes, POIs and furniture, validated by the production catalog. New recipe/facility relationships justify Data 83; no durable state or save shape changes.

| Recipe | Primary trade / branch / focus | Required capability | Minimum facility grade |
|---|---|---|---|
| Refine Silver Ingot | Smithing / Smelting / Silver refining | Controlled refining | 3 |
| Shape Silver Settings | Jewelcraft / Gem setting | Precision setting | 3 |
| Polish Cloud Quartz Sight Stone | Jewelcraft / Gemcutting | Stone polishing | 2 |
| Saw Crown Oak Planks | Carpentry / Timberworking | Timber shaping | 2 |
| Plane Silvermaple Fine Board | Carpentry / Timberworking | Timber shaping | 3 |

Facility grade independent of capability. Crownward Smithy grade 2; Foundry Hall Metallurgy Works grade 3 controlled refining; Selka's grade 4 fine-metal studio precision setting/polishing but no controlled refining; Corven's Crownward woodshop grade 3, Oldbough/Headwater grade 2; Lantern Sump polishing bench and Ironspine common repair bench grade 2 polishing; installed home Joiner's Workbench grade 2 timber shaping. Grade assignments provisional engineering design, not character ranks. Ironspine repair bench polishing is a selected local practical capability to retain existing survey chain.

Canonical production check enforces one accessible facility meeting all requirements for classified recipes, ignoring legacy explicit station overrides. Actual locality reach/engagement or installed home furnishing in the home locality provides access. No global known-catalog access, no pooling distinct facilities, no generic fallback. Existing input, portable tools, proficiency, work task, output and provenance untouched; production board uses known capable facilities and displays occupational/capability requirements. Non-pilot recipes are explicitly unclassified and use the old station rules.

Builder classification of existing storage chest and workbench projects (Building / Residential) remains in project/home infrastructure authority; no new building inventory, construction timer or progression store. Field satchel remains unclassified. Existing crafting and metalworking values are temporary owners, not automatically independent branch/focus mastery; T3 designs that progression deliberately.

Initial runtime bf5afc4: three focused T1 tests PASS; Check 49162127439 959/960 (stale Data 82 assertion); R1 49162127427 PASS, R2 49162127497 Brasshaven PASS incl studio presentation. Follow-up reconciles manifest expectations, skips unnecessary unclassified facility scans, exposes known lower-grade limitations and adds actual project-installed/reopened home pilot production. Successor df6f5fa Check 49162306247 PASS 960/960 with census and benchmarks. Added final bounded stabilization: pure requirement proficiency read, pilot portable tool enforcement without explicit tag overrides, recipe-card entry/leave routing and actual quartz production test. Exact new-head CI pending. No mass content classification, new recipes, NPCs or places; no independent E4 or maturity change. Natural hide acquisition unresolved; no combat changes.
