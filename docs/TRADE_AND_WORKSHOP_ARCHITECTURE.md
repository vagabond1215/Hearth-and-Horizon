# Trade, workshop and construction architecture

**Approved design direction, 2026-12-13.** This is the forward design authority for occupational progression and physical production facilities, subordinate to the product maturity gates in ROADMAP.md. Approval selects a staged revision of the existing architecture, not an assertion that these mechanics are already implemented. Preserve the existing 254-recipe/process census baseline, item identities, provenance, commitments, deterministic time, and existing task/project ownership; classify and revise in bounded slices. Do not import legacy setting names or arbitrary content targets.

## PSE-03 · Deliberate manufacturing (2026-12-25)

[Recipe trades](../js/text/data/recipeTrades.js) groups 345 processes. Classified operations use tradeWorkshopCatalog first. Explicit mappings, cooking or metalworking proficiency and specialist workplaces organize the rest. Provisioning 86, Metalworking 54, Woodworking 39, Textileworking 37, Alchemy and Apothecary 25, Leatherworking 20, Jewelcraft 8 and Stoneworking 5. The remaining 71 cross-trade or unclear records stay under Other pending authorship review. These headings grant no skills. Acquisition stays separate. Processing, salvage, component and finished work use process kind and output sinks. Building remains a project discipline.

[Recipe knowledge](../js/text/systems/recipeKnowledge.js) reads the existing unique player key items. Four public basics cover Redstone copper smelting and cleaning Bronze Dace, Coldstream Trout and Brackish Reed Eel. No backstory bonus. Existing characters without study records use these same basics. Existing work may finish or be claimed without retroactive study. A new start always requires knowledge. A prior output alone does not confer a permanent pattern.

At an entered workshop, Craft offers free study of shared reference copies. The book stays on site. A stable edition key records the lesson once. Basic, Apprentice, Journeyman and Master Metalworking, Basic Woodworking, Basic Leatherworking, Basic Provisioning and the Fine Metalwork and Leather Armor Patterns tomes cover 23 named processes; the subsequent Base Metals and Alloys tome adds five fixed members (28 total across ten editions). Other recipes have individual study keys at matching workplaces. Never silently add recipes to a learned edition. No Coin, materials, practice or specialist privileges change during study. The reference collection is an initial access policy, with no purchased inventory books or independent specialty skill tree.

Craft owns selection, work requests and claims. Area keeps entry, discovery and activity completion. Journal commissions can point to Craft without teaching or starting a job. Character summarizes learned work and existing proficiency. Production checks knowledge, real workstation or classified grade and capabilities, portable tool bindings, skill, lot availability and activity conflicts. Public callers cannot supply substitute station or tool tags. The wire route uses the actual studio wire-drawing capability. The leather chain cures hide with resin, tans hide with Duskcap and stitches gloves from both materials.

### PSE-03E.1 · Fixed editions and knowledge boundary (2026-12-26)

The following is an inventory of the existing edition contract, not a new set of permanent study grants. Edition membership remains frozen. Exact process IDs are owned by [recipeEditionCatalog.js](../js/text/data/recipeEditionCatalog.js); do not duplicate them as an executable catalog here.

| Current edition key | Book | Station | Members |
|---|---|---|---:|
| book-basic-smithing | Basic Metalworking | forge | 3 |
| book-apprentice-smithing | Apprentice Metalworking | forge | 3 |
| book-journeyman-smithing | Journeyman Metalworking | forge | 2 |
| book-master-smithing | Master Metalworking | forge | 2 |
| book-fine-metal | Fine Metalwork | forge | 1 |
| book-base-metal-alloys | Base Metals and Alloys | forge | 5 |
| book-basic-leather | Basic Leatherworking | tannery | 3 |
| book-leather-patterns | Leather Armor Patterns | tannery | 3 |
| book-basic-wood | Basic Woodworking | woodshop | 4 |
| book-basic-provisions | Basic Provisioning | kitchen | 2 |

The owner-directed successor separates awareness, current instruction access, persistent recipe familiarity, independent execution and practical mastery. Do not add another book or pattern that instantly grants permanent learning while this transition is pending. Keep existing book and pattern keys valid, preserve active orders and prior outputs. A book's tier is descriptive scope, not a global skill or facility rank.

Current owner boundaries reviewed: recipeTrades describes Craft labels; tradeWorkshopCatalog and facilityEngine own classified installation requirements; workstationEngine owns generic station access; recipeKnowledge owns existing reference/study keys; settlementServiceBoardEngine projects lessons and legitimate routes; productionEngine owns start checks, input removal, output resolution and practice via workTaskEngine and inventoryEngine. currentGameStateSchema validates the player keyItems array and work state. Do not overload key strings, inventory flags or task records with a hidden familiarity schema to avoid a version increment.

Proposed successor contract, pending structural approval: immutable edition definitions (now extracted) separate from facility library offers; offers scoped by stable facility/POI and access policy, not merely a station tag. A reference can be present at a support venue that lacks execution equipment. Read-only access projection must not create awareness or alter state; explicit discovery/consultation events do. Stable selection for optional stock must derive from a durable facility identity and explicitly authorized world seed/rotation epoch or persisted assignment, never render-time randomness. New start checks knowledge/reference independently from facility/tool/material constraints; active orders retain their authorized terms if access later expires. Familiarity and outcome persistence require an explicit owner/schema decision before implementation. Prefer one recorded outcome per work order, separate from storage claims, with exactly-once material and progression accounting. No numerical thresholds or failure rates selected.

### Asset boundary

A return point is not a property grant. New characters have no placed furniture, private storage entitlement or farm. Previously placed furnishings and stored assets retain access at the return locality. Existing projects retain their recorded material, labor and completion terms. Established cultivation progress remains usable. Soil preparation requires a digging tool and planting still consumes Sweetroot. No new garden permission is issued. Common lodging and public workshops do not confer land.

New legacy home plans are closed. The old chest consumed boards and an ingot with no fastening operation. A future chest needs a physical output and authorized installation, with real nail and hinge sets from the catalog. The legacy bench likewise needs a suitable site, tool requirements and placement. The old satchel only unlocks a container. A new one needs a portable item linked to the capacity benefit and safe handling when full. Decide tenure, placement, ownership and legacy conversion before adding those records or changing versioned data. Preserve old installed assets, active projects, harvests and carried contents in any future transition.

Read-only comparison with Lineage Reforged at 83831e4188b074f9e7be55c75ee86121eeb2b439 covered its crafting boundary, recipe schema and 0.6.5 reconciliation decisions, base recipes, items, production chains and validation. The useful distinction is descriptive grouping versus executable requirements. Planned recipes and workplace metadata provide no transferable execution, tenure or acquisition authority. No foreign identifiers, records or runtime code were imported.

## Earlier evidence and gap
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
- Character: proficiency, rank (Novice, Apprentice, Journeyman, Master, Grandmaster), learned recipes/techniques and focus/branch expertise; no automatic all-focus promotion. The user-approved occupational framework is 0–200; nominal Journeyman 50 (40–60), Master 100 (90–110), Grandmaster 175 (165–185); formal apprenticeship, exams without global proficiency locks, and optional accomplishment-based Mythic distinction. Ordinary learning ends no later than 100, exceptional/magical work carries advanced mastery, and Grandmaster requires comprehensive competence and qualitatively superior techniques/benefits; see [Grandmaster craftsmanship](T3_GRANDMASTER_CRAFTSMANSHIP.md). Recognized professional credentials and guild registration are independent of numerical skill. See [T3 occupational qualifications](T3_OCCUPATIONAL_QUALIFICATIONS.md) for shared rules, rank-scoped commissions, flexible exam windows and open exam details. Existing workProficiencyEngine remains current authority until a deliberate replacement, not a parallel currency.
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
T3: occupational mastery/branch/focus/recipe knowledge, training and rank curve; tie advancement to meaningful skill/efficiency/capability, not repetitive denominator. User-directed [material and technique mastery bands](T3_MATERIAL_TECHNIQUE_MASTERY_BANDS.md) require authored independent entry/complexity/width/ceilings, late-steep reflected logarithmic taper to exact zero, full intended mastery-range coverage, copper-to-successor overlap of one or two levels, and no standardized metal tiers. Material bands remain proposals; [universal occupational qualifications and commissions](T3_OCCUPATIONAL_QUALIFICATIONS.md) now define shared 0–200 mastery (ordinary 0–100 and exceptional/magical 100–200), formal apprenticeship, exam windows and registration/rank-scoped work. Apply to every trade and associated resource with independent material/method bands. [Grandmaster craftsmanship](T3_GRANDMASTER_CRAFTSMANSHIP.md) requires comprehensive command and distinctive benefits/advanced methods; relic crafting is proposed and Enchanting remains independent. No T3 runtime authorized. Add hand/field crafting where valuable. Test portable/fixed distinction, transfer, independent character advancement, save/reopen, and beginner paths.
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

## T3 source audit (2026-12-14)

See [craft/resource inventory and formula audit](T3_CRAFT_RESOURCE_AUDIT.md): 252 source-defined production records, 143 gathering sources, candidate bands for 251 recipes and all sources, ordinary coverage gaps and explicit 100–200 advanced blockers. Not runtime classification. Next review actual source/sink and owner-specific bands, start with metallurgy.

## User-directed learning-band design (2026-12-14)

See [T3 material and technique mastery bands](T3_MATERIAL_TECHNIQUE_MASTERY_BANDS.md). Current fixed integer recipe gain is transitional; future mastery requires hard material/method gates, bounded fractional learning with a gentle start and steep drop near the ceiling, nonuniform overlapping material bands and explicit reachable handoffs. Facility and learning axes remain independent. Gold can be easier than an alloy. No T3 runtime in this design pass.

## T3 metallurgy follow-up

[Metallurgy material and chain audit](T3_METALLURGY_MATERIAL_AND_CHAIN_AUDIT.md) defines user-selected magically receptive/conductive lodestone (mechanically weaker than forge steel), actual existing chain and candidate exceptional bands; identifies missing actual facility capabilities, commercial intermediates and full advanced coverage. T2e bounded engineering COMPLETE on 8f1e45d; 971/971 Check, census/bench/sample PASS, R1 PASS, natural copper wire PASS 79 actions, no dev interventions; retained natural Thornwall hunt FAIL. No runtime change in metallurgy design.

## T3 metallurgy follow-up A: material families, methods and economics

[Metallurgy progression and economy](T3_METALLURGY_MATERIAL_AND_CHAIN_AUDIT.md#follow-up-a-conventional-extraction-exceptional-method-ladder-and-economy-2026-12-14) records distinct candidate conventional extraction methods and exceptional Mining, Smelting, Smithing methods whose numeric unions cover 0–200, not verified reachability. Keep existing item/source/recipe IDs and independent material dimensions (physical strength, hardness, toughness, flexibility, magical conductivity, receptivity, capacity and stability). New advanced quality/specification methods must use actual material/lot contract, measured transformation, conserved input, source conditions and meaningful outputs; no duplicate learning by cycling existing lots. Independent professional registration and examination remain required for guild work; no numerical rank or global exam caps. Existing crafters/field contacts are candidate instructors only. Source capacity, regeneration and authored reference values expose procurement/deadlock risks: provide ordinary purchase or commissioned producer access before independent occupational progression; no unlimited stock or required all-trade mastery. No data/runtime changes, no First Playable promotion. Next bounded material audit: timberworking/logging and carpentry with fuel/handle dependencies.

## Paired resource bands and commodity value revision (pass B)

[Current paired resource and value audit](T3_RESOURCE_VALUE_AND_PAIRED_BAND_AUDIT.md) supersedes earlier numerical candidates for affected materials. Align acquisition and primary processing approximately while preserving independent owners and technique complexity. Copper Mining and Smelting 0–10; successor at8 on each axis. Economic value depends on supply, rarity, access, demand, labor and quantity, not tier. Review both NPC purchase and retail anchors as each resource is revised; distinguish actual stock. Data89 activates only five copper quotes; other quoted values and T3 proficiency bands are E0. No recipe expansion or blanket runtime conversion.

## Alloy commodity follow-up (Data 90)

[Pass C alloy pricing and downstream cost review](T3_RESOURCE_VALUE_AND_PAIRED_BAND_AUDIT.md#pass-c-existing-alloy-resource-and-fuel-pricing-data-90) activates 12 existing raw/processed quote pairs (17 total) without new recipes or stock. Tin/lead paired bands retained; calamine22–55 / brass26–60, pewter8–26, solder6–22 are E0 candidates only. Direct batch proceeds checked from actual recipe quantities. Starter crafted equipment lacks canonical vendor value, and many actual starter retail offers undercut ingredient reference costs; revalue connected input families and equipment coherently rather than simply inflating gear. Existing progression gaps, skill owners and recipe expansion deferred. No maturity promotion.

## Monetary system authority (2026-12-14)

[Monetary system](MONETARY_SYSTEM.md) selects Cold Iron (3g) as integer accounting unit, Brass5, Silver50, Rose Gold500, Gold Finger10000 and Mythril Crown5000000 Coin. Commoners principally use Iron/Brass, established tradespeople Brass/Silver, upper class Silver/Rose Gold, Gold for major business/property/government, Mythril for bank/treasury reserves. No class locks; resource value independent of denomination, coin minting and physical/banking mechanics deferred. Data91 introduces denomination authority and scoped player-facing display, provisional 1:1 numeric interpretation of existing Gil amounts with no new balance/schema. Full legacy field and term removal, staple/wage calibration and resource chain continuation remain bounded follow-ups. No recipe expansion or maturity promotion.


**Current monetary revision (Data92):** Coin is the unit of account (one 3g Cold Iron coin); Brass5, Silver50, Rose Gold500, Gold Finger10000 (20 Rose Gold), Mythril Crown5000000 (500 Fingers). Commercial display uses Coin below 10000 and Fingers plus remainder Coin above; Crown reserved for institutional/equivalent denomination breakdown. This supersedes Data91's 50000/12500000 CI values without changing numeric prices/balances. Gold finger75g is a conditional bullion estimate only. [Monetary authority](MONETARY_SYSTEM.md).


## Canonical Coin implementation (Data93)

M1 Game State22/Data93 replaces the inherited seven-field wallet with `wallet.coin` only; live item value/price/quote/wage/reward fields use Coin names; scheduled transport uses currencyId `coin`. Numeric values and purchasing power unchanged. Non-negative safe integer validation and pure credit/debit preflight prevent unsafe wallet arithmetic. Old current-schema saves are intentionally incompatible under the established pre-alpha contract; no migration or duplicate balance. Item schema6, commodity trade catalog3, shop catalog10, route catalog11. Historical legacy data remains archived and the active runtime reference guard excludes only the explicit legacy reference data file. No new recipes, stocks, coins as physical items, bank or treasury mechanics. Check pending after current version documentation correction. All earlier quote amounts and source/recipe inventories unchanged. Monetary terminology in historical checkpoints is historical, not current schema.
