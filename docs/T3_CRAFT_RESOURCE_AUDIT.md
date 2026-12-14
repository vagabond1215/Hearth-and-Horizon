# T3 craft and resource audit, candidate mastery bands and formula calibration

User-selected fresh audit, 2026-12-14. Exact inspected source head `0179d417561fbc865d0b336bf137b6a3564157eb` (Data 88). Forward E0 design inventory, not runtime classification, validated reachability or content completion. Preserve [qualifications](T3_OCCUPATIONAL_QUALIFICATIONS.md), [material bands](T3_MATERIAL_TECHNIQUE_MASTERY_BANDS.md), [Grandmaster craftsmanship](T3_GRANDMASTER_CRAFTSMANSHIP.md) and [trade/workshop architecture](TRADE_AND_WORKSHOP_ARCHITECTURE.md). T2e validation cleanup included separately (test fixture only).

## Source-derived inventories

- [Production inventory](audits/T3_PRODUCTION_INVENTORY.csv): 252 distinct authored recipe IDs and names from the main productionCatalog plus all 18 imported production modules. Current proficiency, minimum, gain, duration, workstation/tools, input/output item IDs and quantities preserved. Current owner counts: crafting 128, cooking 70, metalworking 52, mining 1, salvage 1. 20 existing explicitly classified T2 recipes, 232 unclassified. Proposed owner/method family per recipe, candidate ordinary entry/ceiling/width for 251, initially one manual band/ownership review (Cloudsilver Spellwire), now resolved as a proposed exceptional physical fabrication owner in the [metallurgy follow-up](T3_METALLURGY_MATERIAL_AND_CHAIN_AUDIT.md). Current T2 classification has priority over suggestions. Source inspection of named literals and references, not executed listProductionDefinitions/census; historical census said 254, investigate any discrepancy via hosted census. No silent runtime reclassification.
- [Gathering source inventory](audits/T3_GATHERING_SOURCE_INVENTORY.csv): all 143 distinct named source definitions across the 16 imported ecology/source modules (including two without gathering source literals). Source ID, output resource ID, place, action, current proficiency/minimum, capacity, tools and proposed entry/ceiling. Existing owner counts gathering 48, foraging 48, logging 12, mining 20, fishing 15. All 143 have provisional bands. These are source/method proposals, not proof of action reachability; related sources of same material require shared family review. Ecology time/condition/regeneration, geography, risk, stock and tool access remain actual prerequisites.
- Both CSVs are static source snapshots, not runtime catalogs. Each proposed owner and numeric band needs individual confirmation against recipe inputs/output, technique, facility, material family and actual source/sink graph; grouping similar methods is a first pass, not standardized tiers. Named bands were chosen by material/process family, not multiplying legacy minima. The inventories include output and input resource references, but do not claim full coverage of all item registry definitions, wildlife drop tables, cultivation, livestock or project operations. These need dedicated audits before implementation. All candidate ordinary bands cap <=100; lodestone/Cloudsilver exceptional candidates added in follow-up; 0–200 overall coverage remains a design requirement, not achieved.
- Actual runtime explicit facility taxonomy defines Smithing, Jewelcraft, Carpentry, Leatherworking and Building, 20 production and two project pilots, nine POI facility installations plus home workbench. Generic forge/kitchen/woodshop/tannery/workshop remain for unclassified recipes. Building home improvement catalog has three entries (storage chest, joiner's bench, field satchel); first two classified, third needs owner review (portable satchel may belong to leatherworking, not automatically Building). No actual complete advanced guild or certification authority. No inferred enchantment from an item's name.

## Candidate ordinary-band coverage: gaps exposed, not hidden

Each range is the union of proposed operation intervals E<=p<C for integer displayed proficiency. A continuous numeric interval is necessary but insufficient: actual material acquisition, mentor/knowledge, venue/tool and economic availability must be verified. Exceptional progression remains incomplete; the [metallurgy follow-up](T3_METALLURGY_MATERIAL_AND_CHAIN_AUDIT.md) adds partial lodestone/Cloudsilver candidates. Don't fill with arbitrary inflated caps. Skill ownership may change after manual validation.

| Proposed production owner | Recipes | Covered ordinary interval | Missing ordinary proficiency |
|---|---:|---|---|
| Smithing | 31 | 0–100 | none numerically (exceptional Spellwire 100–145 candidate) |
| Smithing / Smelting | 17 | 0–100 | none numerically |
| Jewelcraft | 4 | 0–62 | 62–100 |
| Jewelcraft / Gemcutting | 5 | 0–67 | 67–100 |
| Carpentry | 12 | 0–76 | 76–100 |
| Carpentry / Timberworking | 23 | 0–82 | 82–100 |
| Leatherworking | 7 | 0–80 | 80–100 |
| Leatherworking / Tanning | 6 | 0–73 | 73–100 |
| Clothcraft / Spinning | 14 | 0–58 | 58–100 |
| Clothcraft / Weaving | 12 | 0–78 | 78–100 |
| Cooking | 28 | 0–65 | 65–100 |
| Cooking / Food processing | 36 | 0–69 | 69–100 |
| Alchemy / Reagent preparation | 26 | 0–85 | 85–100 |
| Engineering / Component fabrication | 5 | 0–78 | 78–100 |
| Kilncraft / Clay and glass preparation | 6 | 0–82 | 82–100 |
| Masonry / Stonecutting | 8 | 0–62 | 62–100 |
| General Crafting | 12 | 0–55 | 55–100 |
| Enchanting / Inscription | 0 independently confirmed | none assigned | entire 0–100 |
| Building, Agriculture, Husbandry | outside production inventory | not yet mapped | audit respective owner |

| Current acquisition owner | Sources | Candidate ordinary coverage | Gap |
|---|---:|---|---|
| Foraging | 48 | 0–63 | 63–100 |
| Gathering | 48 | 0–63 | 63–100 |
| Mining | 20 | 0–58 excluding exceptional lodestone | 58–100 ordinary (combined candidate 0–120) |
| Logging | 12 | 0–60 | 60–100 |
| Fishing | 15 | 0–58 | 58–100 |
| Hunting, Field dressing, Salvage | distinct wildlife/recovery/work owners | not yet mapped | audit species/drop/recovery methods |

Do not conflate parent and branch coverage. The grouping temporarily assigns e.g. Alchemy/reagent preparation, Engineering/component fabrication and Kilncraft/clay/glass preparation to a combined owner label; explicitly split actual owner(s) in next pass, and re-evaluate their coverage. Clothcraft includes spinning, weaving, and dyeing as candidate method families; not every dye bath necessarily belongs to Alchemy or every basket to Clothcraft. Food processing/preservation may be separate branches where useful. Ensure general crafting isn't a dumping ground. Numeric coverage to 100 for Smithing and Smelting is only a hypothesis; no E3 certification/advanced access. Lodestone now has user-defined magical material identity and exceptional candidates, and Cloudsilver is an existing arcane-conductor composite; see metallurgy follow-up. Other specialist candidates (cloud quartz, glowmoss, ghost orchid, moonlotus, blackheart, silver/frost lichen etc.) do not automatically count as magical or exceptional; assign >100 only with actual properties and methods. Identify real specialist method before introducing advanced content.

## Candidate ordinary metallurgy path (illustration from per-operation inventory)

| Operation | Entry | Learning ceiling | Method note |
|---|---:|---:|---|
| Smelt Redstone Copper | 0 | 8 | Introductory controlled melting; bronze successor 6, overlap 2 |
| Remelt copper scrap / salvage clasp | 2 | 7 | Separate recovery method; current salvage authority must be resolved |
| Smelt tin or lead | 1 | 14 | Parallel simple stocks |
| Alloy soft solder | 4 | 20 | Composition control |
| Alloy pewter | 5 | 24 | Multiple inputs |
| Alloy bronze | 6 | 31 | Copper/tin transition |
| Refine gold | 14 | 40 | Price not difficulty; easier than advanced alloys |
| Refine silver | 24 | 53 | Controlled refining |
| Cement brass | 26 | 60 | Copper/calamine/charcoal process |
| Smelt iron bloom | 45 | 74 | Extraction method |
| Temper iron | 55 | 82 | Distinct controlled treatment |
| Smelt lodestone billet | 85 | 135 | User-defined magically receptive metal; exceptional preservation method candidate |
| Carburize forge steel | 68 | 100 | Candidate final conventional operation |

Separate Smithing material/method bands in inventory: copper clasp 0–8, copper wire 4–8, bronze sheet 6–27, bronze arms 15–42, iron components 26–75, steel blade blank 68–100. Candidate path does not require smelting and smithing be mastered together; purchased intermediate material remains valid. These broad bands need material ceilings consolidated from actual operation inventory, plus proof that the proposed highest conventional process is sufficiently rich rather than an obligatory grind.

## Revised mathematical contracts (proposals, not code)

### Learning award

Use a canonical bounded fixed-point integer representation, e.g. thousandths (P in 0..200000; displayed p=floor(P/1000)). For operation entry E, effective learning ceiling C (ordinary <=100, exceptional <=200), authored base award B (points per meaningful successful work unit) and curvature k>0:

    reject if p<E or other prerequisites fail
    if P>=1000*C: g=0
    else x=(p-E)/(C-E)
         g=min(1000*C-P, max(1, round(1000*B*log1p(k*(1-x))/log1p(k))))
    P'=P+g

Require C>E, valid positive B and k, and a declared meaningful work-unit definition. No rank-derived learning cap. Relative learning decreases gently early, sharply near ceiling. Use displayed p in taper for a finite final interval; exact clamp on fixed-point stored value. No gain for failed/cancelled work or at/above ceiling. No skill reset when a low-cap operation completes. Related-owner transfer only authored, bounded and credited once, no ordinary gain above 100. Batch learning is equivalent to sequential credited units with recomputed gain and cap; avoid multiplying starting gain by batch size, duplicate awards from output quantities or waste/recovery loops. Production unit = successful actual operation as authored; gathering unit = actual harvested eligible unit (not requested amount, and source stock/time still enforced). For other systems specify meaningful completion unit rather than extra XP for clicking. May choose a canonical integer lookup table for identical cross-platform taper; test rounding boundaries. Preserve semantic events and existing completion owner.

Numerical exploration in V8, not repository runtime tests: k=9 and millipoints, copper E0/C8/B2: from zero reaches bronze eligibility >=6 after 4 completed units (6.703), exact cap 8 after 6 units. Bronze E6/C31/B2 from 8 reaches 26 after 12 units (26.207); iron bloom E45/C74/B2.5 from 45 reaches steel entry 68 after 12 units (68.389); steel E68/C100/B3 from 68 reaches 100 after 20 units. No claim that these work counts, raw materials or time budgets are balanced. B/k must be authored/calibrated by actual material cost and fictional labor, not arbitrary current base gain or equal bands.

### Workmanship: independent from learning and certification

Introduce an operation-specific performance saturation S>E, not equal by default to learning ceiling C. With current relevant practical proficiency p, competence t=clamp((p-E)/(S-E),0,1). Learned Grandmaster technique effectiveness h in [0,1], requires genuine qualification/training, material and facility capability (no automatic grade/title magic). Proposed duration:

    T=ceil(baseSeconds * max(0.45,(1-0.35*t)*(1-0.25*h)))

At base 300s, t=0,h=0 => 300s; t=0.5,h=0 => 248s; t=1,h=0 =>195s; t=1,h=1 =>147s. Relative mastery continues improving performance where S>C; learning still stops at C. Grandmaster benefit about 25% faster than fully competent ordinary artisan in this example. Existing duration floor at 100 is transitional and cannot be silently changed until pilot/census/commission pacing validated. Numeric coefficients and floor are test candidates, not universal authored defaults. Do not compound with other multipliers unless explicit bounded stacking.

Waste and yield: define actual essential vs avoidable stock/consumable loss per operation. Proposed max 25% recovery of *authored avoidable loss* under full advanced method, never blanket input discount, free essential ingredient removal, duplicate output or infinite salvage loops. Respect discrete quantities with explicit allowed batch/output variants, not invisible fractional item creation. If using mass or equivalent material accounting, define units and prove that net retained/recovered usable stock never exceeds authored material budget. Fixed single-output equipment cannot become two just from rank. Quality: author observable dimensions per item family (fit, durability, precision, finish, potency, stability as appropriate); trial score only where material/equipment quality exists: clamp(base+20*t+15*h+authored material/equipment modifiers,0,100). Do not use generic quality score to automatically inflate combat stats or imbue magic. Quality/yield/recovery proposals require a real item/lot state contract, actual preview/commit/reopen, economy and provenance evidence. None are live.

### Rank and access

0–200, normal resources capped <=100, exceptional/magical 100–200. No global exam caps. Apprenticeship acceptance; Journeyman min40 typical40–60; Master min90 typical90–110; GM min165 typical165–185 and demonstrated breadth. Credential-scoped guild/public commission rules remain independent. GM methods must improve actual work and/or unlock extraordinary techniques, not just another material tier. Mythic distinction accomplishment-based. See qualification/Grandmaster ledgers for owner-specific evidence and gates.

## Next audit/implementation slices

1. Correct T2e stale Data assertion (done in this checkpoint; exact hosted validation pending), reconcile final Check/census and retained R2. No changes to runtime/Data 88.
2. Review inventory line-by-line with actual item registry/source/sink, material-family grouping, facility and tool providers, ordinary precursor availability, current and proposed owner, and valid practical examination tasks. Start with Smithing and Smelting candidate bands; audit all metal item properties, actual merchants/POIs/ingredients, source recovery and source-specific quality. Confirm each candidate, choose feasible ordinary handoffs and evidence-backed advanced material/method paths. No automatic enchanting owner or >100 designation. Continue other families by cohesive input chains, not all runtime recipes at once. Separately audit wildlife/loot/recovery, cultivation, home/project, husbandry, construction and independent certification authorities. Expand actual content only when needed to fill meaningful gaps, not numerical padding. Document missing advanced techniques and resources.
3. Select bounded T3 runtime pilot only after T2 validation and design contract choice: canonical fractional proficiency and material/technique gate, actual apprenticeship/recognition integration, independent eligibility, preview/complete, persistence and economy. Version state/data if changed; test low-skill rejection, copper cap, ordinary/exceptional boundary, batch equivalence, duration and meaningful handoff, no duplicate awards. Do not mass-convert until pilot E2/E3 and actual coverage evidence. First Playable remains not accepted.

## Follow-up checkpoint

[Metallurgy material and chain audit](T3_METALLURGY_MATERIAL_AND_CHAIN_AUDIT.md) records lodestone's user-selected identity, source/sink and facility evidence, candidate advanced bands and remaining gaps. Hosted census on 8f1e45d reports 254 recipes/processes via union of production definitions and pack recipe records, not simply 252 named production definitions; exact pack-only differences remain to be enumerated. T2e fixture corrected and exact Check PASS.

## Metallurgy follow-up A (2026-12-14)

[Metallurgy progression and economy](T3_METALLURGY_MATERIAL_AND_CHAIN_AUDIT.md#follow-up-a-conventional-extraction-exceptional-method-ladder-and-economy-2026-12-14) reconciles the existing records and adds [14 separately identified method candidates](audits/T3_METALLURGY_METHOD_CANDIDATES.csv), including three previously identified existing source/recipe methods and 11 proposed distinct new methods. The original 252 production, 143 gathering, 54 chain records remain unchanged in count and runtime status; 11 relevant rows in each inventory updated with source/owner/dependency evidence and proposed bands. Current source owner count Mining20; mine action21, Lower Deepvein Quartz Rib currently gathering. Copper seam 0–12 → tin 10–23 proposed, preserving two-level handoff. Distinct new ordinary extraction methods 48–78 and 70–100 close the hypothetical conventional Mining union, not actual reachable coverage. Exceptional extraction/refining/physical composite methods reach 200 numerically for Mining, Smelting and Smithing, but actual technique/facility/source conditions, lot/material specs, economic consumers and apprenticeship/examination authority are absent. No live change. Existing-record coverage remains as reported above. Source valueGil and scarce stock calculations expose real calibration work; Spellwire 260 reference input vs 228 output, not an actual merchant quote. Next material family: timberworking/logging and carpentry with charcoal and tool handle dependencies. Other occupations remain open; no blanket implementation.

## Paired resource bands and commodity value revision (pass B)

[Current paired resource and value audit](T3_RESOURCE_VALUE_AND_PAIRED_BAND_AUDIT.md) supersedes earlier numerical candidates for affected materials. Align acquisition and primary processing approximately while preserving independent owners and technique complexity. Copper Mining and Smelting 0–10; successor at8 on each axis. Economic value depends on supply, rarity, access, demand, labor and quantity, not tier. Review both NPC purchase and retail anchors as each resource is revised; distinguish actual stock. Data89 activates only five copper quotes; other quoted values and T3 proficiency bands are E0. No recipe expansion or blanket runtime conversion.

## Alloy commodity follow-up (Data 90)

[Pass C alloy pricing and downstream cost review](T3_RESOURCE_VALUE_AND_PAIRED_BAND_AUDIT.md#pass-c-existing-alloy-resource-and-fuel-pricing-data-90) activates 12 existing raw/processed quote pairs (17 total) without new recipes or stock. Tin/lead paired bands retained; calamine22–55 / brass26–60, pewter8–26, solder6–22 are E0 candidates only. Direct batch proceeds checked from actual recipe quantities. Starter crafted equipment lacks canonical vendor value, and many actual starter retail offers undercut ingredient reference costs; revalue connected input families and equipment coherently rather than simply inflating gear. Existing progression gaps, skill owners and recipe expansion deferred. No maturity promotion.
