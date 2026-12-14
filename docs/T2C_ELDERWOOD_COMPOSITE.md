# T2c Elderwood composite and woodwork

Data 86, no new recipes, items, proficiency store, clock or save shape. Existing work definitions retain all quantities, tool requirements (these five have no portable requirement), times and gains.

| Operation | Trade / branch / focus | Minimum grade | Required capabilities |
|---|---|---:|---|
| Seal Elderwood Hardwood Board | Carpentry / Timberworking / Resin finishing | 2 | Wood sealing |
| Cook Amber Resin Pitch | Carpentry / Timberworking / Resin finishing | 2 | Resin heating |
| Assemble Elderwood Trail Repair Bundle | Carpentry / Road repair stock | 2 | Repair stock assembly |
| Shape Hunter's Timber Bracer | Carpentry / Field gear | 2 | Timber shaping, composite fitting |
| Craft Waywarden Weather Mantle | Leatherworking / Weatherproof gear | 2 | Leather stitching, weatherproof assembly |

Crownward grade 3 woodworking guild and Oldbough grade 2 workyard support all four wood operations. Oldbough already describes resin kettles, drying frames and repair stock. Crownward guild's expanded installations and Southgate's weatherproof assembly are explicit provisional authoring decisions. Headwater bridge-repair workyard supports repair stock assembly but not resin heating/sealing or composite gear fitting; its tanning vats remain separate. Southgate supports mantle finishing; no single universal composite facility. Home Joiner's Workbench retains timber shaping and previously earned wood sealing (existing actual project fixture); no implied resin kettle or fitting station. All capabilities are fixed installation requirements, not new portable tools or mastery ranks. Recipe and item owners unchanged; finished composite requires real intermediate materials, provenance and locality access.

## Validation

cf0e809 Check 49180403071 PASS 967/967, audit/census/benchmark/sample PASS; R1 PASS 49180403057. First Check e680d00 failed existing home board sealing assertion; corrected preserving actual earned functionality. Focused chain demonstrates all five recipes, two workshop districts, two separate resin lots, nested mantle ancestry, retained bundle portion, active-work save/reopen; existing +84 civic bundle delivery exactly once. R2 49180403068 and 49180751214: ordinary market and Brasshaven PASS, personal hunt FAIL retained, QA garment PASS, composite blocked by discovery-action selection; corrected exact prioritized UI selector. Exact final runtime/test head 01c4533: Check 49181032173 PASS, R1 49181032182 PASS; R2 49181032139 in_progress, Brasshaven success, natural hunt failure, QA failure, ordinary market in_progress. Do not infer a composite pass. Inspect exact run and its successor before further implementation.

Exact successor b8c20f6: Check 49181250829 PASS, R1 49181250818 PASS; R2 49181250802 FAIL (Brasshaven and unassisted market PASS, natural hunt FAIL retained, QA garment PASS). QA completed nine of ten composite jobs (binding, two tanning, three sealing, pitch, bundle, bracer), crossed both districts, then returned to Southgate Day 1 20:06:59: workshop board 0 known here, no mantle job. No Edrin schedule found; locality knowledge requires familiar or currently anchored/entered POI, production is not a familiarity interaction. Test-only successor explicitly greets Edrin and re-enters five times via ordinary controls before departure (guild threshold seven, prior sightings/entries), checks mantle card exists on return and then requires normal entry, production and reopen. No runtime change, no weakened knowledge requirement. Exact successor CI pending/not inspected at commit creation; no local execution (GitHub DNS unavailable).

No independent E4, unassisted composite procurement proof, or phase promotion.
