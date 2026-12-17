# Bestiary coverage and expansion audit
Source baseline 53b5b2a. User requires all biomes, progression bands, reasonable family diversity, regional exclusivity and crafting/economic utility. Static review of 15 ecology modules: 123 species in 68 represented families, 119 non-humanoid species in 65 families. 16 seed-linked encounters, 12 non-humanoid (10 level 1–5, 2 level 6); four raiders; training dummy excluded. All authored combat levels <=6. Unassigned ecology is not automatically a combat gap. Full executable audit pending.
 
## Coverage contract
Internal planning bins 1–5,6–10,11–20,21–40,41–60,61–80,81–99; not player-facing level zones or mandatory high-level mobs in every village. Every major biome needs accessible early, intermediate and advanced opportunities across its wider envelope, including appropriately isolated habitats/dungeons; exceptions (safe farm, protected site) explicitly justified. At each supported band target multiple distinct families/behavior and combat profiles, not color variants; common, uncommon, rare/named, passive/territorial/predatory/guardian, solo/group where appropriate. Record actual level, difficulty, habitat, population, template, legal access, recovery, item and sink. Species exclusive to a region in current data are not necessarily endemic in lore. Preserve credible range overlap and distinct endemic species; never add encounter solely to fill a cell. Higher bands and actual balance need playtests.
 
## Regional gap plan
All rows lack verified intermediate/advanced combat coverage at baseline. Early linked encounters exist only in Elderwood, Redstone, Starfen, Headwater, Ironspine and associated mine/ruin locations. Other ecology is authored but not necessarily combat-accessible.
| Region/biome | Early foundation | Intermediate candidates | Advanced candidates | Material rationale |
|---|---|---|---|---|
| Elderwood woodland | hare, boar, insects | giant bees, webspiders, dire predators | ancient forest guardians | wax, silk, pelts, sap |
| Crownfields farm lowland | vermin, insects | burrow pests, livestock predators | rare isolated supernatural outbreak | hide, chitin; husbandry separate |
| Slatewater foothills | grouse, fox | bear, armored crawler | ridge drake, stone guardian | hide, scales, stone |
| Redstone dry upland | ibex, burrower | scorpion, armored crawler | mineral construct, earth elemental | venom, carapace, resonant residue |
| Coppergrass steppe | small game, locust | wolves, giant grazers | storm beast, wind spirit | pelts, horn, elemental residue |
| Starfen wetland | rootling, heron | mire ooze, giant amphibian | ancient mire guardian | gel, secretion, root fiber |
| Great Mere lake | fish, crayfish | large shell beasts | deep lake serpent | shell, scales, oil |
| Ironspine alpine | ibex, bear, lynx | frost predators, drakes | glacier constructs, frost spirits | fur, horn, elemental core |
| Headwater river valley | deer, small fauna | river predators | isolated water guardian | leather, cartilage, essence |
| Waymeet moor | grouse, hare analogues | bog beasts, dire hounds | storm manifestations | fur, bone, residue |
| Gloamwood old growth | boar, fox, deer | animated roots, fungal beasts | ancient forest guardians | hide, fiber, spores |
| Emberwash arid frontier | scorpion, lizard | giant scorpion, sand burrower | salt construct, fire spirit | venom, chitin, heat-resistant materials |
| Lower Deepvein cave | bats, spiders, cavefish | ooze, crystal crawler | deep constructs, subterranean horrors | silk, gel, mineral core |
| Starfen Delta coast | crab, eel, oyster | giant crustaceans | tidal elemental, sea serpent | shell, oil, scale |
| Ruin microhabitat | bats, vermin | animated armor, undead | ancient guardian, spectral manifestation | salvage, binding objects |
Reserved southern, archipelago, pelagic and deep-world biomes receive separate profiles when authored; no fictional runtime availability.
 
## Material coverage
docs/map-pilots/bestiary-material-coverage.json enumerates all 123 baseline species with family-level material candidates, excluding intelligent anatomy loot. A material must add logical, narrative or functional value. Confirm species anatomy/scale/edibility/permissions before authoring. Distinguish carcass, shed material, nest/hive, fishing, managed production, carried possessions, construct salvage, elemental residue. No arbitrary coin or universal cores. Avoid tiny organ inventory clutter and guaranteed rare drops. For future giant insects use silk, chitin, venom, honey/wax where biologically appropriate; ooze gel/membrane; drake scale/horn/membrane; elemental residue/crystal only if manifestation supports it; constructs fittings/core; animated flora sap/fiber; undead physical remains or binding residue. Sapient creatures use independent disposition and carried-inventory system.
 
## Executable diagnostic
node scripts/bestiaryBandAudit.mjs groups canonical population links by place region, habitat and actual seed encounter level, reports region-exclusive species, family counts, canonical drop IDs and recipe uses. It is not a legal travel or encounter availability proof. Synthetic diagnostic passed connector JS; full CLI not locally run.
 
## Expansion order
First bounded candidate pack: Gloamwood old-growth root creature, Redstone elemental, Starfen ooze, giant bee; supply links to existing craft economy where justified. Prototype before runtime adoption where save/registry validation is unavailable. Then activate existing wildlife in unserved regions, add mid/high difficulty archetypes and progressively extend all biome rows, ensuring cross-linked source/sink and actual player evidence. Intelligent encounter role/inventory prototype and husbandry remain separate. No maturity promotion.


## 2026-12-17 implementation reconciliation

Verified d25b911 Check 1096/1096, R1/R2 PASS. Canonical runtime evidence: 139 species,77 families,155 populations,28 encounter-linked species,111 unassigned including 3 deferred,146 sources,481 diagnostic items,304 processes, zero encounter-linked species with noncanonical drops. Deferred diagnostic separately validates 3 unseeded templates/material chains. Final batch f7c9553 adds four reserved species/families/populations and eight raw plus nine processed items and nine recipes; expected 143 species,81 families,159 populations,28 linked,115 unassigned including 7 deferred,498 diagnostic items,313 processes pending exact hosted evidence. All 18 expansion candidates authored; 11 integrated (includes neutral Stonewisp), 7 deferred (all 41+). This is not coverage completion. Live diagnostic has no 41+ linked encounters; 21–40 only Waymeet, Emberwash, Lower Deepvein, Starfen Delta. Several regions have no level1–5 or 6–10 templates. Next prioritize diversity and ordinary legal access across existing low/mid bands, family exclusivity, recipe sinks/market demand; use separate deferred ledger and do not count unseeded combat definitions as live. Actual coordinates, facilities, acquisition, economic balance and user journeys remain acceptance gates. No new high-level geography authorized by authoring queue.


## Ordinary harvestable fauna follow-through (Data100)

User explicitly requires ordinary noncombat fauna, including crayfish, crabs and reptiles, with selectively larger risky/rewarding variants. [Harvestable fauna expansion](HARVESTABLE_FAUNA_EXPANSION.md) owns design and candidate queue. 938c198 validated 144 species/81 families/160 populations/29 encounter-linked/115 unassigned incl seven deferred; 147 sources,504 diagnostic items,318 processes, zero noncanonical drop species. Emberwash now has one 6–10 encounter (Ridge Lizard) and one 21–40; ordinary Copperback capture adds noncombat income. Six population-linked ordinary capture sources authored across Great Mere, Starfen Delta, Emberwash and Lower Deepvein; latest three links d1bef02 awaiting exact CI. Future diagnostics must classify ordinary capture/nonlethal/observation-only/combat separately; absence of a combat template does not prove noncombat material access. Do not use all species as harvest targets or force giant versions. No 41+ activation.


9841dc3 ordinary harvestable fauna follow-through: three existing noncombat species gain population-linked consumptive sources in South Redstone, West Starfen and Gloamwood Deep. Nine linked stocks authored, three new raw and eight processed items, eight recipes with alternate existing brace/survey-kit/sealant consumers. No new combat templates or biome-band coverage claims. eeec3ff verified 1102/1102 plus R1/R2 PASS, census 144 creatures/506 items/320 recipes; new exact CI pending. Distinguish edible fictional fauna, nonlethal opportunities and observation-only ecology; no universal giant duplication.


Data101 fdf4d73/fe87a3e: new diagnostic WILDLIFE_HARVEST_EVIDENCE reports 11 consumptive population-linked sources and two population-associated detached sources; no new creature or live encounter template. Headwater turtle scutes and Lower Deepvein abandoned silk collected without wildlife debit; Dust Hare and Washrunner Quail timed capture uses crafted equipped trapping kit. Bellfrog, Rootback Newt and Glass Salamander remain observation-only. Check 1105/1106, detached regression PASS, small-game fixture corrected to manufacture cord at successor, latest exact CI pending. No claim biome/band gaps closed or market demand verified.


Data101 aba05e9 aquatic linkage: verified d84bd6f 1106/1106 and R1/R2 PASS, census144 creatures/529 items/338 processes. Eight aquatic food and one pearl source links authored, one additional Cloudwater Mussel population on existing Reedcrown Isle (independent of westshore), no additional species or combat encounter. Expected20 consumptive/2 detached linked sources pending hosted diagnostics; new raw and cooked freshwater Reed Eel and recipe. Pearl recovery consumptive, not shedding; stock cap3 regen1/43200, source quota2 regen1/21600. Pike quota4 now matches stock. No claim all fishing sources or regional combat gaps addressed. Next audit remaining fishing catalogs, then waterfowl and nonlethal insects. No advanced activation.
