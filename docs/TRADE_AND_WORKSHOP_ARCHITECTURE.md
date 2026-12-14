# Trade, workshop and construction architecture

**Approved design direction, 2026-12-13.** This is the forward design authority for occupational progression and physical production facilities, subordinate to the product maturity gates in ROADMAP.md. Approval selects a staged revision of the existing architecture, not an assertion that these mechanics are already implemented. Preserve the existing 254-recipe/process census baseline, item identities, provenance, commitments, deterministic time, and existing task/project ownership; classify and revise in bounded slices. Do not import legacy setting names or arbitrary content targets.

## Current evidence and gap
The current production authority recognizes forge, woodshop, tannery, kitchen and workshop. A generic tag is supplied by POI tags or placed furniture; fixed implements are abstracted. The engine validates portable tool capability, numerical work proficiency, inputs and activity conflicts; production work owns time, input consumption, output materialization and gains. Work mastery currently aggregates most production into metalworking, crafting, cooking and salvage, plus occasional acquisition proficiency. A basic forge and major foundry both grant forge, and a repair bench and millhouse may both grant workshop. No authoritative grade, individual fixed equipment or professional rank system exists. Stationless hand production is not established in the inspected live catalog. 0.1.2-prealpha census: 254 recipes/processes, 410 canonical items, 143 resource sources, 37 service sites (not all workshops). Do not confuse breadth with actual recipe reachability.

## Occupational hierarchy
One persistent person learns multiple trades. A primary trade owns transferable foundational mastery; a supporting branch owns a distinct complementary production method; a focus owns narrower expertise and techniques within a trade. Individual techniques and recipes are learned through instruction, practice, discovery or experimentation. Branch/focus depth varies according to gameplay, not a symmetric skill-tree quota. General advancement must not grant every specialty automatically. Practitioner titles and NPC businesses are presentation/roles over these authorities, not automatic extra proficiencies. No profession-exclusive character classes.

| Family | Primary trade / practitioner | Supporting branches | Example focuses |
|---|---|---|---|
| Manufacturing | Smithing / Smith | Smelting (Smelter: refining, smelting, casting, alloying, recycling) | Blacksmithing, weapons, armor, tools, tin, copper, silver, gold, farriery, specialty metals |
| Manufacturing | Jewelcraft / Jeweler | Gemcutting (Gemcutter/Lapidary: identify, cut, facet, polish, grade) | Gem setting, jewelry, filigree, fine engraving, luxury/regalia, crystal and magical focuses |
| Manufacturing | Carpentry / Carpenter | Timberworking (sawing, seasoning, bending, splitting, resin treatment) | Joinery, cabinetmaking, bowmaking, fletching, carving, wheelwrighting, coopering, framing, shipwrighting, instrument making |
| Manufacturing | Leatherworking / Leatherworker | Tanning | Saddlery, cobbling, armor, furworking |
| Manufacturing | Clothcraft / Clothworker | Spinning, weaving | Tailoring, dyeing, embroidery, sailmaking, cordage |
| Manufacturing | Cooking / Cook | Food processing, preservation | Baking, brewing, confectionery, prepared meals |
| Manufacturing | Alchemy / Alchemist | Reagent preparation | Herbal medicine, potions, pigments, solvents |
| Manufacturing | Engineering / Engineer | Component fabrication | Mechanisms, machinery, vehicles, siegecraft, precision assembly |
| Manufacturing | Kilncraft / Kilnworker | Clay and glass preparation | Pottery, ceramics, glassware, lenses, refractories |
| Manufacturing | Masonry / Mason | Stonecutting | Brickwork, stonework, sculpture, architectural components |
| Manufacturing | Enchanting / Enchanter | Inscription | Imbuement, wards, talismans, runes |
| Manufacturing | General Crafting / Artisan | As actual production warrants | Hand assembly, basketry, papermaking, bone/horn carving, miscellaneous goods |
| Development | Building / Builder | Surveying, site preparation | Residential, agricultural, commercial, industrial, civic, defensive, restoration, architecture, project management |
| Development | Agriculture / Grower | To be designed with cultivation authority | Crop and land stewardship |
| Development | Husbandry / Husband | To be designed with living-resource authority | Animal care, breeding, apiaries |
| Acquisition | Mining, Logging, Hunting, Fishing, Foraging (plus gathering, field dressing and salvage where relevant) | Existing acquisition authorities | Material, ecology and method-specific expertise |

Smithing owns practical physical metalworking including gold/silver/tinsmithing as focuses, not independent primary trades. Jewelcraft is purpose/precision-driven; jewelry may use precious metals supplied by smiths, plus stones prepared by Gemcutting. Enchanting supplies magic; Jewelcraft does not automatically enchant. A smelter may supply metal without forging finished arms. A logger supplies timber without automatically mastering joinery. Shared techniques must have explicit transfer rules; assign one primary mastery owner per operation, with bounded related gains when genuinely justified. Do not require all professions to make progress: buy inputs, commission intermediate work or collaborate with NPCs.

## Independent progression axes
- Character: proficiency, rank (Novice, Apprentice, Journeyman, Master, Grandmaster), learned recipes/techniques and focus/branch expertise; no automatic all-focus promotion. Rank thresholds, experience curve and training/certification policy require evidence-led design, not arbitrary thresholds. Existing workProficiencyEngine remains current authority until a deliberate replacement, not a parallel currency.
- Facility: explicit stable location/installation identity, grade, trade applicability, installed equipment and derived capabilities. Facility grade is not character rank. Do not assume all facilities at a grade have every lower-grade capability. An excellent jewel studio cannot forge anchors. Fixed equipment belongs to facilities; portable tools belong to player inventory/equipment and existing tool binding. No duplicate timer or work owner.
- Access: actual locality knowledge, reach, entry, availability, permission, access fee where appropriate, ownership and commissioning; no global known-catalog teleport. Public, rented, guild, personal or commercial facilities may share capability model.
- Resources: inputs, fuel/consumables when meaningful, tools, time, storage and transport. Quality, batch size, labor assistance and maintenance later, after real use justifies them. Keep material provenance and source-specific commitments.
- Output: existing production engine/task authority; no duplicate item registry. Required capability checks happen before any irreversible resource/time mutation; actionable blockers distinguish skill, access, capability, tool and material.

## Facility grades (working names; grade does not imply capability)
| Grade | Working title | Example |
|---|---|---|
| 0 | Hand crafting | Simple binding, cordage, carving, assembly |
| 1 | Field workshop | Portable kits, camp hearth, temporary repair |
| 2 | Apprentice workshop | Village smithy, simple fixed bench, basic tannery |
| 3 | Journeyman workshop | Commercial forge, ordinary alloy/casting facility, equipped joinery |
| 4 | Master workshop | Precision tools, specialized process and controlled treatment |
| 5 | Grandmaster facility | Exceptional regional, rare-material or large-scale infrastructure |

Capabilities must represent processes rather than a universal temperature number. Forge examples: heating/shaping; crucible melting/casting; bloomery extraction; controlled refining; alloying; heat treatment; sheet/wire drawing; precision dies; refractory process. A higher grade without the needed capability still fails. Woodshop examples: saw/season, bending, joinery, fine carving, large timber assembly. Textile examples: spinning, loom weaving, dyeing, sewing. Kitchen examples: hearth cooking, baking, milling, smoke/dry, brewing. Other facilities: tannery vats and leather finishing, lapidary cutting/polishing, precision gem setting, kiln firing/glass, reagent preparation, engineering calibration, magical inscription. Ordinary installed tools are abstract capabilities, not mandatory carried item clutter. Create portable equipment only when its loadout/field-use decision matters.

Regionalize existing infrastructure before adding more: Thornwall Southgate tannery, Crownward smith/wood shops, Brasshaven Market Ring basic fine metal/forge access versus Foundry Hall engineering and advanced metallurgy, Mistmere reedcraft and culinary guild, Crownfields milling, Merewatch/Tideglass preservation, Lantern Sump lampworks, Oldbough wood/resin, Headwater repair and tannery, Cairnward road/cart repair. Actual grades, equipment and recipe assignments are to be authored and validated against sources/sinks and journey gates, not assumed from descriptions. Do not give every craftSupport POI unrestricted advanced workshop capability. Home Joiner's Workbench remains meaningful and expands via installed equipment/ownership rather than granting the whole trade.

## Builder and development
Builder is an independent development trade, not another inventory crafting engine. Carpenter/Mason/Smith/Kilnworker/Clothworker/Engineer manufacture beams, blocks, fasteners, glass, tiles, mechanisms and other components; Builder surveys, prepares sites, assembles, installs and finishes using the existing project system. Small shelters and fences may be solo work; workshops, homes, bridges, mills, defenses and settlement infrastructure involve land/site rights, terrain/foundations, plans, material logistics, scaffolds/hoists, specialist labor and facilities. Distinguish manufactured component provenance from installed durable structure. Site capabilities replace a universal workshop rank; large projects may coordinate multiple trade expertise and NPC labor. No new durable construction authority until current project, home, property and work-task owners are inspected. Player foothold -> homestead -> private workshop -> estate -> settlement is ambition, not automatically unlocked at a rank. Agriculture/husbandry retain living-resource owners.

## Execution sequence and gates
R4.3: finish merchant retest; actual sale/purchase already observed on 9fbe2f379, stale case-sensitive assertion corrected in next head. R4.4: restore workshop discovery/entry/recipe/material leads and manufacturing journey first, including Selka and Forester Grip Gloves; do not make new advanced requirements block introductory chains. Current first slice R4.4a fixes forge referral/search and navigation, does not solve all manufacturing reachability. Verify exact Check and browser; complete R4.4b for recipe chain and material/skill/workstation discovery. DEV1 user-directed split (2026-12-13): assisted actual manufacturing on fd72cfb passed through ordinary workshop work and delivery after granting two hides; this satisfies T1's downstream engineering dependency. Natural hide acquisition/commission suitability remains open for reachability and T2, not E3/E4 or maturity acceptance. Do not require an artisan to personally hunt every material.
T1 (next architectural foundation after R4.4): canonical trade/branch/focus and facility/capability authority; small explicit pilot mapping Smithing/Smelting, Jewelcraft/Gemcutting, Carpentry/Timberworking, Builder/project; audit actual owners before adding state. Establish facility grade independent from capability and enforce pilot requirements in canonical check, with low-grade rejection, specialty mismatch, capable success, no mutation on reject, legitimate access and home behavior. Keep non-pilot recipes explicitly identified; no silent downgrade or generic fallback for upgraded definitions. Use existing IDs, validate references, preserve provenance. Decide state/data version contract deliberately. No new duplicated proficiency store.
T2: reclassify existing recipes and regional/home facilities by coherent tranches; no wholesale mass rewrite or recipe count targets. Ensure realistic resource acquisition and intermediate trade sources, ordinary access and complete beginner-to-advanced chains; explicit coverage matrix per profession/grade/region, recipe knowledge, missing facilities, tools and products.
T3: occupational mastery/branch/focus/recipe knowledge, training and rank curve; tie advancement to meaningful skill/efficiency/capability, not repetitive denominator. User-directed [material and technique mastery bands](T3_MATERIAL_TECHNIQUE_MASTERY_BANDS.md) require authored independent entry/complexity/width/ceilings, late-steep reflected logarithmic taper to exact zero, full intended mastery-range coverage, copper-to-successor overlap of one or two levels, and no standardized metal tiers. Example values remain proposals; no T3 runtime authorized. Add hand/field crafting where valuable. Test portable/fixed distinction, transfer, independent character advancement, save/reopen, and beginner paths.
T4: Builder project and installation pilot (small shelter/bench to functional workshop), then access fees, commissioning, ownership upgrades, labor and regional specialization in bounded packets. Use existing project state, no duplicate building inventory. Further manufacturing quality/durability/automation after need is established.
Each unit needs explicit scope, focused E1/E2, full Check/census/benchmark and appropriate E3; independent E4 and explicit user approval remain necessary for 0.2 First Playable. No promotion or blanket authorization for every subsequent packet. Do not reopen historical Q2 content expansion.

## T1 implementation checkpoint (Data 83)

Five explicit existing recipe classifications and eight POI facility installations plus the installed home Joiner's Workbench. See [T1 pilot ledger](T1_TRADE_WORKSHOP_PILOT.md). No new mastery state or rank threshold; existing numerical proficiency owns all checks and gains. Builder classifications point to existing home infrastructure projects, not manufacturing. Exact runtime 5e50b63 Check 960/960, R1 PASS, Brasshaven studio presentation PASS, assisted Thornwall PASS, natural hunt FAIL retained. T1 bounded engineering complete (not full player reachability). Non-pilot definitions remain explicitly unclassified and retain station behavior until T2.

## T2a checkpoint (Data 84)

[Leatherworking and economic access](T2A_ELDERWOOD_LEATHERWORK.md) complete on 6190d59; 962/962 Check, R1 PASS, unassisted market and QA manufacturing PASS. Three classified operations, actual tannery access, optional 20 gil hide offer; no dynamic stock simulation. Natural personal hunt remains separate. T2b next bounded garment and multi-lot input tranche; independent mastery T3 and Builder expansion T4 deferred.

## T2b checkpoint (Data 85)

[Lot-aware production and garments](T2B_LEATHER_GARMENTS.md) complete on 2ad0add: Check 965/965, R1 PASS, QA garments and normal market PASS. Shared indexed lot removal, exact canonical input matching, actual quantities/ancestry preserved. Basic leather garments classified grade 2 stitching, no recipe or save shape changes. Next T2c composite Elderwood woodwork and mantle evaluation; T3/T4 deferred.

## T2c checkpoint (Data 86)

[Composite woodworking and weatherproof gear](T2C_ELDERWOOD_COMPOSITE.md): five existing operations, home sealing preserved, 967/967 Check, actual E2 work/save and civic delivery verified; COMPLETE: exact 2c6b78e Check 967/967, R1 PASS, assisted composite browser ten jobs and save/reopen PASS, normal market PASS. Natural hunt FAIL retained. No grade or tool override, no maturity promotion.

## T2d implementation checkpoint (Data 87)

[Introductory copper and recycling work order](T2D_INTRODUCTORY_COPPER_RECYCLING.md). Four existing operations classified; lossy recycling retained and ordinary Brasshaven referral updated. Explicit recovery capability at three existing metal facilities. COMPLETE on exact 13747cb: Check 969/969, both focused T2d tests PASS, R1 PASS, separate Brasshaven QA seven timed jobs and save/reopen PASS (artifact 16715228275); retained Thornwall QA and market PASS, natural hunt FAIL retained. One ingot and zero scrap after reopening, nested ancestry E2. No natural recycling procurement E3, independent E4, new mastery or schema. Remaining T2 tranches require bounded selection.

## T2e selection (Data 87 unchanged)

[Selected copper wire and ordinary trade work order](T2E_COPPER_WIRE_TRADE.md): classify existing Draw Copper Wire only, proposed Smithing/Copper grade 3 and explicit fixed wire-drawing installation at Selka's grade 4 studio. Existing copper smelt supplies input and metalworking 2; test natural mining, actual entry, drawing and real market sale/save-reopen. No specific downstream consumer found in inspected production catalogs; generic trade sink is sufficient for this bounded stock pilot, not proof of full production chain. No new recipe, portable tool, mastery or save shape; no implementation in selection pass. Silver wire and wider metals remain deferred.

T2e implementation checkpoint (Data 88): explicit grade 3 wire-drawing classification and Selka studio capability; recipe and runtime authorities unchanged, focused and separate natural browser tests authored. Exact execution pending; see [T2e ledger](T2E_COPPER_WIRE_TRADE.md).

## User-directed learning-band design (2026-12-14)

See [T3 material and technique mastery bands](T3_MATERIAL_TECHNIQUE_MASTERY_BANDS.md). Current fixed integer recipe gain is transitional; future mastery requires hard material/method gates, bounded fractional learning with a gentle start and steep drop near the ceiling, nonuniform overlapping material bands and explicit reachable handoffs. Facility and learning axes remain independent. Gold can be easier than an alloy. No T3 runtime in this design pass.
