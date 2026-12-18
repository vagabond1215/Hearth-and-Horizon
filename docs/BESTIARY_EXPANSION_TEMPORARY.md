# Hearth & Horizon | Temporary bestiary expansion specification

**Status:** Active implementation queue; authored entries below are runtime catalog records, remaining entries are proposals. **Repository:** `vagabond1215/Hearth-and-Horizon`. **Baseline:** `df578a1c327a102a33595da6c058ba7ed88d7790` (Miregel checkpoint). **Date:** 2026-12-16. This packet contains 16 new species plus two previously proposed, unimplemented species. Bramble and Miregel are existing authored chains and are not counted as new entries. All levels, attributes, values, probabilities and recipe quantities below are provisional authoring parameters, not balance results.

## 1. Scope and implementation conventions

The source audit counted 123 original species, 68 represented families, and 16 encounter-linked species at baseline 53b5b2a; subsequent Bramble and Miregel additions are authored but not a complete verified progression expansion. This packet deliberately prioritizes new ecological and material niches rather than copying franchise bestiaries. Use generic fantasy terminology and original identities. It is not a promise of complete coverage at all bands.

- IDs: for each slug `s` below use `species-s`, `enemy-s`, `population-s` (unless a separate population ID is required), `family-<family slug>`, `item-s-<material slug>`, `process-s-<product slug>`, `craft-s-<product slug>`. Verify uniqueness and existing family reuse before commit. Loot table key: camelCase slug + `Recovery`. Existing Amberwing and Stonewisp pilot IDs are proposals, not canonical IDs.
- Seed fields: `speciesId`, `name`, `family`, `ecosystem`, `zoneId`, `level`, `expValue`, `baseAttributes`, `aggro`, `lootTableId`; explicitly set `coinValue:0` for these non-purse-bearing creatures. Attribute values are offsets (STR/VIT/DEX/AGI/INT); omitted offsets zero. XP is a provisional seed value, not an economic multiplier. Encounter roles below are design tags, not necessarily implemented combat mechanics.
- Population fields: habitat tags, aggression, senses, socialMode, capacity, density, rarity, regeneration units and fictional seconds; use actual place IDs listed below. A placement is a candidate, not proof of local coordinate suitability or legal access. Advanced encounters require isolated habitat or gated subarea; do not place them on mandatory low-level travel corridors. No new route or geography canon is authorized by this packet.
- Material records: each named output is a proposed canonical MATERIAL, quantity 1 per successful roll unless stated, maxStack 99 (review large parts and spoilage), zero automatic currency. Suggested values are nominal Coin values, not sale prices. Body recovery uses actual defeated-enemy provenance and place; no duplicate equipment/reward payout. All raw materials default to nonfood unless explicitly marked process-required; food safety requires authored consumption metadata and suitable preparation. Drop rolls occur once and are persisted. No arbitrary rare guaranteed drops.
- Recovery actions: existing `skin`, `butcher`, `pluck`, `extract`, `salvage` can be used where appropriate. Existing dispatch infers skin from hide tag, pluck from feather, extract for plantoid/amorphous/vermiform/wing IDs, otherwise butcher; insect venom and other specialist extraction require explicit action authority or tested dispatch extension. Do not mis-tag anatomy to force an action. Gathering source types now include flora/mineral/fishing/hive/elementalResidue/spectralResidue; shed products still require deliberate authority, not disguised flora or guaranteed kill loot. `exceptionalMagic` provenance requires exceptional=true. Ordinary magical residue may need its own non-exceptional source type after review.
- Recipes below identify actual proposed inputs, outputs, stations, time, proficiency and intended downstream demand. Outputs not already canonical must be registered; use production metadata and provenance backlinks, and verify existing facility and item IDs. Existing product reuse is conditional on mechanical equivalence and value checks. A declared sink is not proof of an implemented consumer. Avoid overspecifying equipment modifiers before the equipment/production authorities are reviewed.

## 2. Authoring queue

| # | Name | Region | Level | Family / role | Stage |
|---:|---|---|---:|---|---|
| P1 | Amberwing Giant Bee | Elderwood | 8 | bee / mobile defender | Authored: carcass 588937a; renewable comb and recipes 8d9a655; further validation pending |
| P2 | Stonewisp | Redstone Reach | 24 proposed only | elemental / neutral | Authored noncombat ecology and residue 12e5cb4; validation pending |
| 1 | Hedgebank Burrowmaw | Crownfields | 4 | burrower / ambusher | Authored in `057ed5b`; validation pending (natural encounter, production and economics not yet verified) |
| 2 | Slateback Ridge Crawler | Slatewater Foothills | 9 | glass-shell / armored | Authored in `057ed5b`; validation pending (natural encounter, production and economics not yet verified) |
| 3 | Coppergrass Windfang | Coppergrass Steppe | 14 | steppe-wolf / pack hunter | Authored 51b3dea; explicit named hostile hunt, CI pending |
| 4 | Mereplate Crayback | Great Mere | 17 | crayfish / armored | Authored fd5a70b; named westshore hunt, CI pending |
| 5 | Coldstream Reedstalker | Headwater Vale | 19 | giant amphibian / ambusher | Authored 656d055; named upper-vale hunt, CI pending |
| 6 | Cairnveil Hound | Waymeet Marches | 28 | spectral beast / pursuer | Authored db6b8df; spectral recovery test passed |
| 7 | Saltglass Scorpion | Emberwash Badlands | 26 | scorpion / venomous | Authored 26c3395; CI pending |
| 8 | Deepvein Loomspider | Lower Deepvein | 33 | spider / control | Authored 26c3395; CI pending |
| 9 | Tideplate Crab | Starfen Delta | 36 | crab / armored | Authored 26c3395; CI pending |
| 10 | Hollowcap Strider | Gloamwood | 44 | animated fungus / attrition | Authored 79bee9f; activation gated |
| 11 | Frostmantle Drake | Ironspine Highlands | 48 | drake / mobile predator | Authored 79bee9f; activation gated |
| 12 | Cindervein Sentinel | Redstone Reach | 56 | construct / durable guardian | Authored 79bee9f; activation gated |
| 13 | Stormcrest Roc | Coppergrass Steppe | 64 | giant raptor / mobile | Authored f7c9553; activation gated |
| 14 | Siltglass Leviathan | Great Mere | 72 | lake serpent / boss candidate | Authored f7c9553; activation gated |
| 15 | Archive Oathbound | Starfen ruins | 84 | animated armor / guardian | Authored f7c9553; activation gated |
| 16 | Whiteout Colossus | Ironspine Highlands | 92 | frost construct / boss candidate | Authored f7c9553; activation gated |

**Placement rule:** levels 41+ are reserved for protected/isolated encounter areas to be validated or authored in a separate geography packet. A listed existing place is a regional anchor, not permission to activate a dangerous spawn on its current public approach. Aquatic encounters need shoreline or boat access appropriate to the actual engine; do not assume swimming/diving combat is supported.

## Implementation checkpoint (2026-12-16)

- Burrowmaw and Ridge Crawler: 057ed5b authors both species, populations, seed encounters, zero coin, raw recovery, regional ownership, six recipes and four processed items. Existing families reused. Vibration metadata is not automatic aggro. Ordinary flax/resin and slate/pitch recipes provide alternative intermediate supply. Existing resin board and tanned hide are canonical inputs. Finished packing insert and tool case are trade materials only; no active equipment effects, dedicated buyer or commission claimed.
- Amberwing: 588937a adds species/family reuse, population, level8 encounter, explicit zero cash and separate authored butcher/extract actions (overrides legacy wing-name heuristic), two canonical raw items, four recipes and three trade items. Ordinary flax/resin alternative to laminate retained. Existing flax thread, tanned hide and cider vinegar reused; values adjusted for ingredient costs. No poison or equipment effects, dedicated commission, hive harvest, honey or wax implemented. Renewable hive implemented in 8d9a655: a single detached surplus comb pool, capacity3 regen1/14400, explicit hive provenance, timed gather and workshop separation into honey/wax. Wax feeds existing resin pitch through an alternate recipe; original resin-only supply remains. No live hive disturbance or colony-health simulation. Stonewisp authored at 12e5cb4. #3–16 remain unimplemented.
- Exact runtime Check 49980996877, R1 49980996903, R2 49980997126 in progress at inspection. Baseline 8230629 Check and R1 passed; R2 T2a missing Grip for the Resin Crews acceptance, retry requested but cancelled. Prior df578a1 all three passed. No local repository execution, census, band audit, recovery audit or focused tests run in this connector session.

- Validation update: 057ed5b Check 49980996877 and R1 49980996903 PASS; R2 49980997126 cancelled. e720df6 Check 49981291108 failed at repository audit because handoff omitted required version labels; fixed in 588937a, R1 49981291235 PASS, R2 49981291070 in progress at inspection. 588937a Check 49981983977 queued, R1 49981984065 running, R2 49981984073 pending. Focused tests added but execution not confirmed. No local census/diagnostics run.

- 09e9134 exact Check 49982227993, R1 49982228009 and R2 49982228148 all PASS. 8d9a655 Check 49985283801 repository audit PASS, 1075/1076 tests passed incl new hive regression; sole failure old Data96 assertion in pipeline.test.js. Corrected Data97 and three subsystem version assertions in successor; added save/reopen and actual production engine regression. Full Check/census and browser evidence pending. Data97 new source/provenance enum; State23/Account5 unchanged. No standalone diagnostics run.

- Stonewisp: 12e5cb4 adds family, passive species and population2 rare, no seed/loot/level24 combat, explicit nonexceptional elementalResidue source2 regen1/21600, timed gather, powder (2 residue) and mineral study sample (powder+salt or 5 ordinary grit+salt). No enchantment, dedicated commission, or active guardian mechanics. Data98, State23/Account5 unchanged. 12e5cb4 Check 49986142483 repository audit PASS, 1078/1080 tests PASS including Stonewisp gathering/production; two save fixtures failed because wilderness startingCity violates nation origin. 3f58dce Check 49985687194 had 1077/1078 tests PASS incl actual honey/wax processing; earlier fixture failed mismatched location/position. Successor uses ordinary travel from Thornwall/Brasshaven origins, preserving validator, and adds canonical runtime band/creature/biome diagnostics to tests. Exact successor results pending. R1 49986142499 and R2 49986142533 running at inspection. Coppergrass Windfang authored 51b3dea with explicit named hostile hunt and no automatic spawn/aggro. Next Mereplate Crayback; verify lawful shoreline access.

- bd19bdc full Check 49986535659 PASS (1081/1081), R1 49986535658 PASS; R2 49986535646 failed again at missing/ambiguous Grip for the Resin Crews acceptance. Both hive and residue save/reopen passed. Canonical diagnostics: 129 species,72 families,145 populations,21 encounter-linked,108 unassigned,0 noncanonical drop species,145 sources. Census 442 items and 274 processes (diagnostic registry 440 items/272 processes). No region has linked level21+; Coppergrass and Great Mere among zero-linked regions.
- Windfang 51b3dea: existing family-steppe-wolf, level14 XP260 zero Coin, capacity4 regen1/10800, hostile pack metadata, explicit deliberateHunt species authority; named hunt only, no automatic aggro or spawnRules. Place-scoped access, not spatially verified grass-hollow or implemented pack AI. Pelt skin80%/24 Coin; fang butcher52%/11 Coin; duskcap tanning produces Windfang Leather; leather+fang makes generic Field Tool Grip, also obtainable from ordinary prairie flax/resin. Grip trade-only; no tool stat bonus or equipment assembly consumer yet. Data98 unchanged (no persistence shape/source type change); regional ecology10/hunting items6/production catalog27/items23/ecology pack43/content pack54 and populationEncounter2. Check 49991882972, R1 49991883076, R2 49991883073 in progress. Focused material regression added in successor. #4–16 unimplemented.

- 7c65aea Check 49992077457 PASS 1083/1083, R1 49992077524 PASS, R2 49992077414 running at inspection. Windfang recovery passed; runtime diagnostics 130 species/72 families/146 populations/22 linked/108 unassigned/0 noncanonical drop species; Coppergrass now one level11–20 template. Census 446 items,277 recipes,145 sources.
- Mereplate fd5a70b: reuses Great Mere family-crayfish, level17 XP300, territorial solitary, westshore capacity3 regen1/10800, no automatic aggro or spawn, namedHuntOnly excludes default hunt. Place scoped (no proven shallow-water coordinates); no swimming/boat combat or island population. Shell butcher82%/19 Coin, meat butcher76%/16 Coin, zero currency. Meat explicit processRequired/pathogenRisk; cooked portion and ordinary Blueclaw portion; shell laminate feeds alternate existing fish-creel recipe, original rush/net-line recipe unchanged. No active waterproof or equipment bonus. Great Mere ecology2/production catalog3/items2, hunting items7, ecology pack44/content pack55, populationEncounter3. Data98/State23 unchanged. Runtime Check 49994059900, R1 49994059901, R2 49994059899 pending at inspection. Successor updates exact Great Mere counts and ordinary wildlife invariant exception only for named Crayback, adds actual recovery/cooking/laminate tests. Next #5 Coldstream Reedstalker, #6–16 remain.

- 1fffa78 Check 49994314916: 1084/1085 tests passed; Great Mere count/invariant corrections passed. Remaining failure expected two recovered units in a single stack, but distinct carcass provenance correctly preserves separate stacks. 656d055 corrects the test to sum all matching stacks and validate each provenance record; no inventory behavior change. R1 49994314958 PASS, R2 49994314885 in progress at startup.
- Reedstalker 656d055: new family-reedstalker, territorial solitary amphibian, level19 XP340 zero currency, upper vale capacity3 regen1/10800, namedHuntOnly, no auto spawn/aggro or lower-vale encounter. Skin75%/22 Coin skin, membrane55%/14 Coin butcher; nonfood, no poison. Alder-bark tanning -> Reedstalker Leather -> Riverproof Tool Cover with membrane; hemp-cord/resin ordinary alternative. Final cover trade-only; no waterproof simulation, dedicated commission or repair consumer. Headwater ecology2/production catalog2/items2, hunting items8, ecology pack45/content pack56; manifest aligned, Data98 unchanged. Focused named encounter, body recovery and actual manufacturing tests added. Check 49995238512, R1 49995238565, R2 49995238574 pending at inspection. Next #6 Cairnveil Hound requires distinct spectral recovery authority; #6–16 remaining.

- ca45d39 Check 49995385057 PASS 1087/1087, R1 49995385166 PASS, R2 49995385080 cancelled. Reedstalker and Mereplate corrected recovery/production tests passed. Diagnostic counts 132 species/73 families/148 populations/24 linked/108 unassigned/0 noncanonical drop species; 145 sources,453 items/282 recipes.
- db6b8df Cairnveil Hound: level28 XP490, capacity2 regen1/21600, named territorial hunt in South Marches, no auto aggro/spawn/coin. Explicit spectralResidue opportunity and provenance; gather instead of proposed salvage to avoid construct salvage authority. 65% residue at 30 Coin; separate faded trace renewable source cap2 regen1/21600 at18 Coin; 2 residues or 3 traces -> Veil Research Sample (65 Coin), trade-only; no ward effect or commission. Data99 new source and recovery-action authority. Exact Check 49996524216 1087/1088 passed incl spectral recovery/diagnostics; sole stale resourceOpportunities manifest expectation corrected in 26c3395. R1 49996524228 PASS; R2 49996524185 in progress. First linked 21–40 encounter; diagnostics 133 species/74 families/149 populations/25 linked/0 noncanonical drop species,146 sources,456 items/284 recipes.
- 26c3395: Saltglass Scorpion level26 XP455, Deepvein Loomspider level33 XP580, Tideplate Crab level36 XP640, each cap3 regen1/14400, all territorial, explicitly named local hunts, zero auto aggro/spawn/coin. Existing scorpion/spider/crab families. Six canonical body items with explicit butcher/extract actions; Tideplate meat processRequired/pathogenRisk. Saltglass plate + ordinary mineral alternative feeds existing dustwrap kit; reagent trade-only. Loomsilk + Cave Shell Plate -> carrying panel with cord/clay alternative; no web control or renewable abandoned web authority. Tideplate cooked meat, laminate -> marine repair panel, ordinary shell-lime/matting alternative; existing ordinary Mud Crab food path retained. No active poison, ward, web, waterproof or repair bonuses or commissioned demand. Place-scoped access, not coordinate-level habitat/tide simulation. Added focused named hunt, body recovery, environmental trace, recipe alternative and diagnostic tests. Check 49996893689, R1 49996893497, R2 49996893561 pending at inspection. Data99/State23/Account5 unchanged; region ecology/production/item revisions advanced. #10–16 remain; isolated advanced habitat gate strictly applies.

- 3424d33 Check 49997368145 PASS 1093/1093, including regional regeneration and Cairnveil trace replenishment, R1 49997368102 PASS, R2 49997368080 in progress at inspection.
- 79bee9f advanced content: Hollowcap 44/820 XP, cap2/21600; Frostmantle 48/900 XP cap2/28800; Cindervein 56/1080 XP cap1/43200. Three new families/species, three reserved populations anchored to existing geography, requiresFlag advanced-habitat-<slug> with no grant, no active encounterTemplateId, no seed inclusion, no spawn rules or travel changes. Separate createDeferredAdvancedEnemies templates have zoneId null and zero coin/aggro. This is canonical content authored, not accessible encounters; existing low-danger Gloamwood trail, High Meadow trail and active Deepvein Mine cannot substitute for isolated fungal hollow, alpine crag or sealed chamber. Six recovery items, explicit extraction/skin/butcher and construct salvage; five processed materials, eight recipes, with downstream existing repair stakes, mantle and miner's brace alternatives, unchanged ordinary recipes. Fungal composite yields three stakes like existing bramble alternative, ordinary recipe yields two. Binding core trade-only. No cultivation, cold resistance or magical effects added. Data99/State23/Account5 unchanged, subsystem revisions advanced. Runtime Check 49999178832 repository audit PASS and tests in progress at inspection, R1 49999178869 and R2 49999178815 running. Successor corrects comparative stake test to use equal-yield bramble variant while asserting ordinary product still exists. Hosted exact results pending. #13–16 remain; maintain separate deferred vs live counts.

- d25b911 Check 49999651978 PASS 1096/1096, R1 49999652217 PASS, R2 49999652047 PASS. Deferred diagnostics 3 species/families/populations, no missing drop IDs; live diagnostic 139 species,77 families,155 populations,28 linked. Census 483 items/306 recipes. Prior T2a failure did not reproduce; root cause not established.
- f7c9553 completes remaining four candidates as deferred: Roc64 XP1260 cap1/43200, Leviathan72 XP1550 cap1/86400, Oathbound84 XP1800 cap1/86400, Colossus92 XP2100 cap1/129600. Four families/species/reserved populations, no active encounterTemplateId, ungranted requiresFlag, unseeded templates zoneId null, zero auto coin/aggro. Eight defeat materials, nine production items/recipes. Exact specified recovery probabilities retained; archive seal adjusted from 110 to zero Coin, no trade sink, record recipe zero Coin and quest/collectible designation only; no actual one-time quest implemented. No airborne/aquatic boss or frost effect, no shed or egg supply. Roc feather bundle and talon fitting, Leviathan scale/oil/assembly, Oathbound inscription and seal record, Whiteout binding and joint products are future specialist materials (trade/evidence, no dedicated equipment consumer/commission). Existing ordinary recipes unchanged. No geography changes. Runtime Check 50002808305, R1 50002808302, R2 50002808324 running at inspection; successor updates Great Mere wildlife invariant for deferred Leviathan. Data99 State23 Account5 unchanged; manifest aligned. All 18 authored, 11 integrated and 7 deferred; not all playable, not all biome/band gaps covered. Next verify exact CI/census and close authoring queue, then address live coverage gaps and functional economic sinks within existing geography. No premature high-level activation.

## 3. Detailed records

For each body material, the table shorthand is `material slug / name | action | chance | Coin | tags | use`. Tags include `material` plus listed tags; add regional tag. All probabilities are independent except mutually exclusive variant outputs, which this packet does not introduce. Recipes use crafting proficiency unless noted; min proficiency is suggested, not a new skill system. Required tools use existing tags only after verification.

### P1. Amberwing Giant Bee

- **Identity:** `elderwood-amberwing`; family `family-bee`; ecosystem `insect`; level 8; XP 165; coin 0; offsets DEX+2 AGI+3 VIT-1.
- **Ecology:** `west-elderwood`; habitats flowering-glade, woodland-edge; territorial; senses sight, vibration; social swarm; population 4 low uncommon; 1/7200 (units / fictional seconds).
- **Encounter:** mobile defender; Oversized native pollinator; defends nest only. Ordinary Amber Bee remains separate. Aggro defaults to no magic/low-HP trigger; sight/sound only where supported by behavior and local encounter design.

| Material slug / name | Action | Chance | Coin | Tags | Purpose |
|---|---|---:|---:|---|---|
| `chitin` / Amberwing Chitin | butcher | 72% | 13 | chitin,insect | composite plates |
| `venom-gland` / Amberwing Venom Gland | extract | 42% | 17 | venom,gland,insect | specialist reagent |

**Production and demand:** Workshop: 2 chitin + 1 existing plant-fiber binding -> 1 Amberwing Laminate (30 Coin; 240s, min2), used in proposed light tool sheath (1 laminate + 1 common leather panel -> 1 sheath; 240s min2). Specialist workshop: 1 gland + 1 clean solvent -> 1 prepared venom reagent (22 Coin; 240s min3), consumed by proposed alchemy research commission; no poison effect until supported.

**Integration gate:** Hive comb/wax and honey separate renewable source; proposed 3 capacity, regenerate 1/14400, require safe approach and hive harvest authority. Wax -> sealant/candles; honey -> food after safety review. No carcass wax/honey. Explicit extract dispatch required for gland.

### P2. Stonewisp

- **Identity:** `redstone-stonewisp`; family `family-stonewisp`; ecosystem `elemental`; level 24; XP 420; coin 0; offsets VIT+5 INT+3 AGI-2.
- **Ecology:** `south-redstone-reach`; habitats mineral-ridge, exposed-scree; passive; senses vibration; social solitary; population 2 sparse rare; 1/21600 (units / fictional seconds).
- **Encounter:** durable guardian; A slowly moving collection of resonant stone; typically indifferent unless disturbed. Aggro defaults to no magic/low-HP trigger; sight/sound only where supported by behavior and local encounter design.

No defeat-based material table authorized. See separate residue pathway below.

**Production and demand:** Specialist workshop: 2 Resonant Earth Residue -> 1 Resonant Mineral Powder (proposed 45 Coin; 360s min4), research/enchanting reagent; proposed research commission consumes 1 powder. Do not promise active enchantment bonuses.

**Integration gate:** Neutral behavior mapped to passive; no seed combat or level assertion until encounter behavior reviewed. Proposed environmental residue source: quantity1, value20, capacity2, regenerate1/21600, gather using new provenance/source authority. No body/core/coin payout. Level24 is potential challenge only.

### 1. Hedgebank Burrowmaw

- **Identity:** `crownfields-burrowmaw`; family `family-burrower`; ecosystem `vermiform`; level 4; XP 75; coin 0; offsets STR+1 VIT+1 AGI-1.
- **Ecology:** `crownfields`; habitats hedgebank, field-margin; territorial; senses vibration; social solitary; population 5 moderate common; 2/3600 (units / fictional seconds).
- **Encounter:** ambusher; Large soil-feeding worm that destabilizes neglected field margins; not a ubiquitous crop-field hazard. Aggro defaults to no magic/low-HP trigger; sight/sound only where supported by behavior and local encounter design.

| Material slug / name | Action | Chance | Coin | Tags | Purpose |
|---|---|---:|---:|---|---|
| `cuticle` / Burrowmaw Cuticle | extract | 78% | 6 | cuticle,vermiform | packing |
| `soil-gel` / Burrowmaw Soil Gel | extract | 50% | 5 | gel,vermiform | binder |

**Production and demand:** Workshop: 1 cuticle + 1 soil gel -> 1 Bound Packing Pad (13 Coin; 180s min0); proposed crate-padding recipe consumes 1 pad + 1 ordinary board -> 1 protective packing insert (240s min1).

**Integration gate:** Field-margin access and crop protection; no harvest from livestock or crops.

### 2. Slateback Ridge Crawler

- **Identity:** `slatewater-ridge-crawler`; family `family-glass-shell`; ecosystem `arthropod`; level 9; XP 175; coin 0; offsets VIT+4 STR+1 AGI-2.
- **Ecology:** `slatewater-foothills`; habitats rocky-slope, scree; territorial; senses vibration; social solitary; population 4 low uncommon; 1/7200 (units / fictional seconds).
- **Encounter:** armored; Stone-colored arthropod grazes lichens on foothill scree. Aggro defaults to no magic/low-HP trigger; sight/sound only where supported by behavior and local encounter design.

| Material slug / name | Action | Chance | Coin | Tags | Purpose |
|---|---|---:|---:|---|---|
| `carapace` / Slateback Carapace | butcher | 78% | 15 | carapace,chitin | reinforcement |
| `abrasive-plate` / Slateback Abrasive Plate | butcher | 50% | 9 | abrasive,carapace | tool care |

**Production and demand:** Workshop: 1 carapace + 1 abrasive plate -> 1 Crawler Reinforcing Plate (27 Coin; 240s min2); proposed tool-case reinforcement recipe consumes 1 plate + 1 common leather panel (300s min2).

**Integration gate:** No ore payout; shell mineralization is biological.

### 3. Coppergrass Windfang

- **Identity:** `coppergrass-windfang`; family `family-steppe-wolf`; ecosystem `beast`; level 14; XP 260; coin 0; offsets STR+2 DEX+2 AGI+3.
- **Ecology:** `coppergrass-steppe`; habitats open-steppe, grass-hollow; hostile; senses sight, sound; social pack; population 4 low uncommon; 1/10800 (units / fictional seconds).
- **Encounter:** pack hunter; Long-legged native wolf adapted to open grasslands; hunts away from settled camps. Aggro defaults to no magic/low-HP trigger; sight/sound only where supported by behavior and local encounter design.

| Material slug / name | Action | Chance | Coin | Tags | Purpose |
|---|---|---:|---:|---|---|
| `pelt` / Windfang Pelt | skin | 80% | 24 | hide,fur,beast | warm clothing |
| `fang` / Windfang Fang | butcher | 52% | 11 | bone,fang | handles and charms |

**Production and demand:** Tannery: 1 pelt + 1 existing tannin input -> 1 Windfang Leather (proposed 35 Coin; 300s min2); workshop: 1 leather + 1 fang -> 1 Windfang Tool Grip (50 Coin; 240s min3), proposed tool assembly consumer.

**Integration gate:** Pack linking and pursuit are goals, not new AI claims; preserve ordinary Slateback Wolf.

### 4. Mereplate Crayback

- **Identity:** `great-mere-crayback`; family `family-crayfish`; ecosystem `crustacean`; level 17; XP 300; coin 0; offsets VIT+4 STR+2 AGI-2.
- **Ecology:** `great-mere-westshore`; habitats shallow-water, stony-shore; territorial; senses vibration; social solitary; population 3 sparse uncommon; 1/10800 (units / fictional seconds).
- **Encounter:** armored; Oversized freshwater crayfish inhabiting accessible rocky shallows. Aggro defaults to no magic/low-HP trigger; sight/sound only where supported by behavior and local encounter design.

| Material slug / name | Action | Chance | Coin | Tags | Purpose |
|---|---|---:|---:|---|---|
| `shell` / Mereplate Shell | butcher | 82% | 19 | shell,carapace | reinforcement |
| `meat` / Fresh Crayback Meat | butcher | 76% | 16 | meat,food | cooking |

**Production and demand:** Kitchen: 1 meat -> 1 Cooked Crayback Portion (20 Coin; 180s cooking min2, direct food after validation). Workshop: 2 shells -> 1 Shell Laminate (42 Coin; 300s min3), proposed waterproof equipment reinforcement input.

**Integration gate:** Meat processRequired; shallow shoreline encounter only if reachability proven.

### 5. Coldstream Reedstalker

- **Identity:** `headwater-reedstalker`; family `family-reedstalker`; ecosystem `amphibian`; level 19; XP 340; coin 0; offsets STR+2 DEX+3 AGI+2.
- **Ecology:** `headwater-upper-vale`; habitats stream-bank, reed-margin; territorial; senses sight, vibration; social solitary; population 3 sparse uncommon; 1/10800 (units / fictional seconds).
- **Encounter:** ambusher; Large river amphibian with a water-resistant outer membrane; no assumed venom. Aggro defaults to no magic/low-HP trigger; sight/sound only where supported by behavior and local encounter design.

| Material slug / name | Action | Chance | Coin | Tags | Purpose |
|---|---|---:|---:|---|---|
| `skin` / Reedstalker Skin | skin | 75% | 22 | hide,amphibian | flexible leather |
| `membrane` / Reedstalker Membrane | butcher | 55% | 14 | membrane,amphibian | sealing |

**Production and demand:** Tannery: 1 skin + 1 existing tannin input -> 1 Reedstalker Leather (34 Coin; 300s min3); workshop: 1 leather + 1 membrane -> 1 Riverproof Tool Cover (53 Coin; 300s min3), field-equipment repair or contract input.

**Integration gate:** No poison or food claim without species-specific authority.

### 6. Cairnveil Hound

- **Identity:** `waymeet-cairnveil-hound`; family `family-cairnveil-hound`; ecosystem `spectral`; level 28; XP 490; coin 0; offsets AGI+4 INT+2 DEX+2.
- **Ecology:** `waymeet-south-marches`; habitats moorland, remote-cairn; territorial; senses sound; social solitary; population 2 sparse rare; 1/21600 (units / fictional seconds).
- **Encounter:** pursuer; Non-sapient spectral animal manifestation around isolated cairns; not a dead person. Aggro defaults to no magic/low-HP trigger; sight/sound only where supported by behavior and local encounter design.

| Material slug / name | Action | Chance | Coin | Tags | Purpose |
|---|---|---:|---:|---|---|
| `veil-residue` / Cairnveil Residue | salvage | 65% | 30 | spectral,residue | ward research |

**Production and demand:** Specialist workshop: 2 residues -> 1 Veil Research Sample (65 Coin; 360s min4); proposed warden research commission consumes sample. No actual ward effect until implemented.

**Integration gate:** Do not use body provenance or assign physical hide. Requires spectral recovery authority; observation/trace collection alternative desirable.

### 7. Saltglass Scorpion

- **Identity:** `emberwash-saltglass-scorpion`; family `family-scorpion`; ecosystem `arachnid`; level 26; XP 455; coin 0; offsets VIT+3 DEX+3 STR+2.
- **Ecology:** `emberwash-saltpan-verge`; habitats saltpan-edge, rocky-burrow; territorial; senses vibration; social solitary; population 3 sparse uncommon; 1/14400 (units / fictional seconds).
- **Encounter:** venomous; Large scorpion of dry salt margins; its shell resists abrasion. Aggro defaults to no magic/low-HP trigger; sight/sound only where supported by behavior and local encounter design.

| Material slug / name | Action | Chance | Coin | Tags | Purpose |
|---|---|---:|---:|---|---|
| `carapace` / Saltglass Carapace | butcher | 80% | 25 | chitin,carapace | hard shell plates |
| `venom-gland` / Saltglass Venom Gland | extract | 45% | 28 | venom,gland | reagent |

**Production and demand:** Workshop: 2 carapaces -> 1 Abrasion Plate (55 Coin; 360s min4), proposed pack/tool armor input. Specialist workshop: 1 gland + 1 solvent -> 1 Saltglass Reagent (34 Coin; 300s min4), research commission or future alchemy ingredient.

**Integration gate:** Explicit extract dispatch; no active poison effect or real-world toxicology instructions.

### 8. Deepvein Loomspider

- **Identity:** `deepvein-loomspider`; family `family-spider`; ecosystem `arachnid`; level 33; XP 580; coin 0; offsets DEX+4 AGI+3 INT+1.
- **Ecology:** `lower-deepvein-echoing-shelf`; habitats cavern-ledge, web-gallery; territorial; senses vibration; social solitary; population 3 sparse uncommon; 1/14400 (units / fictional seconds).
- **Encounter:** control; Large cavern web-builder; silk is its distinctive economic contribution. Aggro defaults to no magic/low-HP trigger; sight/sound only where supported by behavior and local encounter design.

| Material slug / name | Action | Chance | Coin | Tags | Purpose |
|---|---|---:|---:|---|---|
| `silk-sac` / Loomspider Silk Sac | extract | 74% | 31 | silk,fiber,gland | fine thread |
| `chitin` / Loomspider Chitin | butcher | 65% | 20 | chitin,carapace | composite reinforcement |

**Production and demand:** Workshop: 1 silk sac -> 1 Loomsilk Thread (35 Coin; 300s min4), proposed reinforced cloth input; 2 chitin -> 1 Cave Shell Plate (44 Coin; 360s min4), equipment reinforcement input. Combine 1 thread + 1 plate -> 1 Reinforced Carrying Panel (85 Coin; 420s min5).

**Integration gate:** Optional abandoned web collection is a separate renewable source requiring new authority. Web control mechanics not assumed.

### 9. Tideplate Crab

- **Identity:** `delta-tideplate-crab`; family `family-crab`; ecosystem `crustacean`; level 36; XP 640; coin 0; offsets VIT+5 STR+3 AGI-2.
- **Ecology:** `starfen-brackish-coast`; habitats tidal-flat, rock-pool; territorial; senses vibration; social solitary; population 3 sparse uncommon; 1/14400 (units / fictional seconds).
- **Encounter:** armored; Large coastal crab with overlapping salt-resistant shell plates. Aggro defaults to no magic/low-HP trigger; sight/sound only where supported by behavior and local encounter design.

| Material slug / name | Action | Chance | Coin | Tags | Purpose |
|---|---|---:|---:|---|---|
| `shell` / Tideplate Shell | butcher | 80% | 32 | shell,carapace | marine fittings |
| `meat` / Fresh Tideplate Crab Meat | butcher | 72% | 22 | meat,food | cooking |

**Production and demand:** Kitchen: 1 meat -> 1 Cooked Tideplate Portion (26 Coin; 210s cooking min3). Workshop: 2 shell -> 1 Tideplate Laminate (70 Coin; 360s min4), proposed marine repair panel input.

**Integration gate:** ProcessRequired meat; tide-window behavior needs existing time-window abstraction or later tide system.

### 10. Hollowcap Strider

- **Identity:** `gloamwood-hollowcap-strider`; family `family-hollowcap`; ecosystem `plantoid`; level 44; XP 820; coin 0; offsets VIT+4 INT+3 AGI-1.
- **Ecology:** `gloamwood-deep`; habitats isolated-deadfall, fungal-hollow; territorial; senses vibration; social solitary; population 2 sparse rare; 1/21600 (units / fictional seconds).
- **Encounter:** attrition; Mobile fungal mass feeding on old deadwood, distinct from Rootbound Bramble. Aggro defaults to no magic/low-HP trigger; sight/sound only where supported by behavior and local encounter design.

| Material slug / name | Action | Chance | Coin | Tags | Purpose |
|---|---|---:|---:|---|---|
| `spore-pod` / Hollowcap Spore Pod | extract | 62% | 41 | fungus,spore | cultivation research |
| `mycelium` / Hollowcap Mycelium | extract | 80% | 35 | fungus,fiber | composite binder |

**Production and demand:** Workshop: 1 mycelium + 1 spore pod -> 1 Cured Fungal Binder (82 Coin; 420s min5); proposed construction composite recipe consumes binder + ordinary wood stock. No edible or spore-combat claim.

**Integration gate:** Reserve isolated advanced habitat; cultivation remains research until managed source support.

### 11. Frostmantle Drake

- **Identity:** `ironspine-frostmantle-drake`; family `family-drake`; ecosystem `reptile`; level 48; XP 900; coin 0; offsets STR+4 VIT+3 AGI+4.
- **Ecology:** `ironspine-high-meadow`; habitats remote-alpine-crag, snow-pocket; territorial; senses sight, sound; social solitary; population 2 sparse rare; 1/28800 (units / fictional seconds).
- **Encounter:** mobile predator; Cold-adapted lesser drake with flexible overlapping scales; no automatic ice magic. Aggro defaults to no magic/low-HP trigger; sight/sound only where supported by behavior and local encounter design.

| Material slug / name | Action | Chance | Coin | Tags | Purpose |
|---|---|---:|---:|---|---|
| `hide` / Frostmantle Scaled Hide | skin | 78% | 54 | hide,scale,reptile | cold-weather armor |
| `claw` / Frostmantle Claw | butcher | 48% | 30 | claw,bone | tool fitting |

**Production and demand:** Tannery: 1 hide + 1 existing tannin input -> 1 Frostmantle Leather (68 Coin; 420s min5); workshop: 1 leather + 1 claw -> 1 Frostmantle Reinforcement (106 Coin; 420s min5), future cold-weather equipment component.

**Integration gate:** No cold-resistance stat until equipment authority supports it; isolated crag access.

### 12. Cindervein Sentinel

- **Identity:** `redstone-cindervein-sentinel`; family `family-cindervein-sentinel`; ecosystem `construct`; level 56; XP 1080; coin 0; offsets VIT+6 STR+4 AGI-3.
- **Ecology:** `deepvein-mine`; habitats sealed-mine-chamber, mineral-vein; territorial; senses vibration; social solitary; population 1 sparse rare; 1/43200 (units / fictional seconds).
- **Encounter:** durable guardian; Old mining construct animated by a bound mechanism; not ordinary mineral ore. Aggro defaults to no magic/low-HP trigger; sight/sound only where supported by behavior and local encounter design.

| Material slug / name | Action | Chance | Coin | Tags | Purpose |
|---|---|---:|---:|---|---|
| `fitting` / Cindervein Fitting | salvage | 82% | 47 | metal,fitting,construct | mechanism repair |
| `core` / Spent Cindervein Core | salvage | 35% | 75 | core,construct | research |

**Production and demand:** Forge or verified workshop: 2 fittings -> 1 Reconditioned Joint (104 Coin; 480s min6), proposed mechanism repair input. Specialist workshop: 1 core -> 1 Inspected Binding Core (82 Coin; 480s min6), research commission; no magical bonus implied.

**Integration gate:** Construct salvage supported; sealed chamber must be authored, not current mine route spawn.

### 13. Stormcrest Roc

- **Identity:** `coppergrass-stormcrest-roc`; family `family-roc`; ecosystem `bird`; level 64; XP 1260; coin 0; offsets STR+5 DEX+4 AGI+5.
- **Ecology:** `coppergrass-steppe`; habitats remote-escarpment, upland-nest; territorial; senses sight; social solitary; population 1 sparse rare; 1/43200 (units / fictional seconds).
- **Encounter:** mobile predator; Huge raptor nesting beyond the ordinary steppe routes; named for storm-season flight, not automatic lightning powers. Aggro defaults to no magic/low-HP trigger; sight/sound only where supported by behavior and local encounter design.

| Material slug / name | Action | Chance | Coin | Tags | Purpose |
|---|---|---:|---:|---|---|
| `flight-feather` / Stormcrest Flight Feather | pluck | 72% | 57 | feather,bird | fletching and textile |
| `talon` / Stormcrest Talon | butcher | 42% | 48 | claw,bone | tool fitting |

**Production and demand:** Workshop: 2 feathers -> 1 Stormcrest Feather Bundle (124 Coin; 480s min6), proposed advanced fletching input; 1 talon + 1 ordinary hardwood blank -> 1 Talon Tool Fitting (proposed 65 Coin; 420s min6), specialist tool component.

**Integration gate:** Flight encounter mechanics and remote nest access need support. Shed feathers separate; no automatic eggs.

### 14. Siltglass Leviathan

- **Identity:** `great-mere-siltglass-leviathan`; family `family-lake-serpent`; ecosystem `aquatic-beast`; level 72; XP 1550; coin 0; offsets STR+6 VIT+6 AGI+2.
- **Ecology:** `reedcrown-isle`; habitats remote-deep-channel, lake-shoal; territorial; senses vibration; social solitary; population 1 sparse named; 1/86400 (units / fictional seconds).
- **Encounter:** boss candidate; Large freshwater serpent, normally inhabiting deep channels; isolated shoal encounter only. Aggro defaults to no magic/low-HP trigger; sight/sound only where supported by behavior and local encounter design.

| Material slug / name | Action | Chance | Coin | Tags | Purpose |
|---|---|---:|---:|---|---|
| `scale` / Siltglass Scale | butcher | 75% | 83 | scale,aquatic | advanced armor |
| `oil` / Siltglass Oil Sac | butcher | 55% | 65 | oil,fat,aquatic | waterproofing |

**Production and demand:** Workshop: 2 scales -> 1 Siltglass Scale Panel (180 Coin; 600s min7); kitchen or verified processing station: 1 oil sac -> 1 Refined Siltglass Oil (72 Coin; 420s min6); combine 1 panel + 1 oil -> 1 Sealed Scale Assembly (265 Coin; 600s min7), marine equipment input.

**Integration gate:** Aquatic boss is deferred until encounter access, scale, population and recovery mechanics are supported. Not a routine fishing output.

### 15. Archive Oathbound

- **Identity:** `starfen-archive-oathbound`; family `family-oathbound-armor`; ecosystem `construct`; level 84; XP 1800; coin 0; offsets STR+5 VIT+7 INT+4 AGI-2.
- **Ecology:** `sunken-archive`; habitats sealed-archive-vault, ruin; territorial; senses sound, vibration; social solitary; population 1 sparse named; 1/86400 (units / fictional seconds).
- **Encounter:** guardian; Empty animated suit protecting a sealed archival chamber; no sapient prisoner or soul assumed. Aggro defaults to no magic/low-HP trigger; sight/sound only where supported by behavior and local encounter design.

| Material slug / name | Action | Chance | Coin | Tags | Purpose |
|---|---|---:|---:|---|---|
| `plate` / Oathbound Inscribed Plate | salvage | 80% | 95 | metal,inscription,construct | ward research |
| `seal` / Fractured Archive Seal | salvage | 35% | 0 (implemented; evidence only) | seal,construct | narrative research |

**Production and demand:** Specialist workshop: 1 plate -> 1 Studied Inscription Fragment (105 Coin; 600s min7), archive research input; seal -> quest evidence via proposed one-time investigation, not a repeatable high-value cash reward.

**Integration gate:** Requires isolated sealed vault, access conditions and narrative repeatability decision; no fabricated spell bonus.

### 16. Whiteout Colossus

- **Identity:** `ironspine-whiteout-colossus`; family `family-whiteout-construct`; ecosystem `construct`; level 92; XP 2100; coin 0; offsets VIT+9 STR+7 INT+4 AGI-4.
- **Ecology:** `ironspine-high-meadow`; habitats remote-glacial-basin, ice-bound-ridge; territorial; senses vibration; social solitary; population 1 sparse named; 1/129600 (units / fictional seconds).
- **Encounter:** boss candidate; Ancient stone-and-ice guardian whose binding survives only in extreme cold; not ordinary wildlife. Aggro defaults to no magic/low-HP trigger; sight/sound only where supported by behavior and local encounter design.

| Material slug / name | Action | Chance | Coin | Tags | Purpose |
|---|---|---:|---:|---|---|
| `binding-stone` / Whiteout Binding Stone | salvage | 65% | 130 | stone,core,construct | advanced research |
| `joint` / Whiteout Joint Fragment | salvage | 80% | 90 | fitting,construct | engineering |

**Production and demand:** Specialist workshop: 1 binding stone -> 1 Stabilized Binding Sample (145 Coin; 720s min8), proposed research commission; 2 joints -> 1 Colossus Joint Assembly (195 Coin; 720s min8), advanced engineering component.

**Integration gate:** Reserved glacial basin must be separately authored. No global climate change or active frost effect presumed; named encounter cadence needs review.

## 4. Coverage ledger and remaining gaps

Counts refer only to the proposed 18 records, not existing runtime coverage. Each band is a planning category, not a character-facing zone boundary. Candidate anchors are verified existing place identifiers, but microhabitats and access are unverified.

| Band | New + prior candidates | Remaining emphasis |
|---|---:|---|
| 1–5 | 1 | Add multiple distinct families across missing regional bands; validate actual access. |
| 6–10 | 2 | Add multiple distinct families across missing regional bands; validate actual access. |
| 11–20 | 3 | Add multiple distinct families across missing regional bands; validate actual access. |
| 21–40 | 5 | Add multiple distinct families across missing regional bands; validate actual access. |
| 41–60 | 3 | Add multiple distinct families across missing regional bands; validate actual access. |
| 61–80 | 2 | Add multiple distinct families across missing regional bands; validate actual access. |
| 81–99 | 2 | Add multiple distinct families across missing regional bands; validate actual access. |

The new candidates span Crownfields, Slatewater, Coppergrass, Great Mere, Headwater, Waymeet, Emberwash, Lower Deepvein, Starfen Delta, Gloamwood, Ironspine, Redstone and Starfen ruins, plus Elderwood through Amberwing. Existing Miregel covers Starfen wetland in the first expansion. Not every biome has every band: the next audit must report empty cells and distinguish authored ecological diversity from actual combat access. Future southern landmass, archipelago, deep realm, polar and open-ocean environments remain unassigned. Regional uniqueness is proposed species range, not established biological endemism; common families may occur across adjacent habitats. No new high-level mobs in safe agricultural or urban hubs.

## 5. Integration and acceptance checklist

1. Refresh main, read AGENTS and current handoff/pipeline/version authorities. Verify exact Check/R1/R2; fix actual regressions, not merely all assertions. Current inspected baseline df578a1: R1 49961894726 success; Check 49961894771 and R2 49961894689 in progress. No newer CI or runtime evidence claimed.
2. Resolve proposed family/ID collisions against canonical registries, attach species and populations to correct regional modules and content packs. Review family ownership where shared. Verify every referenced place and habitat, encounter template and population eligibility; no implicit new route/spawn. Confirm density/rarity enums and time windows.
3. Implement one coherent source-to-sink packet per bounded cycle. Register raw and processed definitions, exact source/provenance, loot tables, encounter levels, item/recipe ownership and pack dependencies. Recipe ingredients described as ordinary/tannin/solvent/board/leather panel/hardwood must be mapped to actual canonical IDs, or separately authored with valid sources and sinks. Do not introduce placeholder runtime references. Proposed contracts and finished products need actual definitions or a verified equivalent before claiming functional demand.
4. Preserve existing physical recovery rules, deterministic persisted rolls, exactly-once inventory transfer, explicit zero cash, legal access and noncombat populations. Add specialist extraction dispatch and new renewable/residue source types only where tested; do not force hive resources into flora or elemental residue into body recovery. Do not activate the neutral Stonewisp or high-level encounters merely to increase counts.
5. Validate nominal values against actual local economic authority, process input/output values, condition, station capability, skill requirements and supply cadence. Material rarity should create regional trade, not replace ordinary sustainable supply. Food safety metadata mandatory; no direct consumption of raw unsafe meat. No real equipment effects claimed by tags alone.
6. Add registry/pack tests, actual encounter access and resource recovery tests including save/reopen and duplicate prevention, production tests with inherited provenance, no implicit cash, noncombat source tests where applicable. Run full Check, R1/R2, `npm run census`, `node scripts/bestiaryBandAudit.mjs`, `node scripts/creatureResourceAudit.mjs`; report exact SHA and results. Review version manifest and relevant data/save contracts; no maturity promotion. Update handoff and pipeline.

## 6. Source references and assumptions

Repository authorities inspected for this temporary specification: `docs/BESTIARY_BIOME_PROGRESSION_AUDIT.md`, `js/text/data/places.js`, `js/text/data/ecologyCatalog.js`, `js/text/data/resourceProvenance.js`, `js/text/data/seedEntities.js`, `js/text/data/productionCatalog.js`, `js/text/systems/resourceOpportunityEngine.js`. The existing Bramble/Miregel and proposed Amberwing/Stonewisp sequencing comes from the current thread and repository handoff. This file is a design/authoring packet, not executable runtime data. All new narrative descriptions and balance parameters are proposed original content; no external proprietary bestiary or item table copied. No repository mutation or game testing performed for this temporary document.

**Validation reconciliation:** 588937a Check 49981983977 passed repository audit and executed 1075 tests: 1074 passed, 1 failed. Both new recovery regressions passed. The sole failure was the exact dependency list in playerElderwoodHuntTimberFlow.test.js; new ingredient/luxury pack dependency is intentional for canonical flax thread and cider vinegar. Updated expected dependency in this successor, keeping all other assertions. Full Check/census after correction pending. No standalone biome/resource audit or natural encounter acceptance claimed.


**Validation reconciliation:** 26c3395 Check 49996893689 executed 1092 tests: 1091 passed, including all four named-hunt tests, three body recovery chains, canonical production alternatives and manifest assertions. Sole failure was real Cairnveil trace regeneration defect (NaN): regional catalogs use amount but ecology engine expected units. Successor accepts either positive integer form, rejects conflicting/invalid quantities, validates canonical registry rules and tests depletion/regeneration/capacity for all six affected recent populations plus existing trace regression. No save shape change. Ecology state manifest 0.2.0, registry 0.17.0. Exact new Check pending. 26c3395 R1 49996893497 PASS; R2 pending at inspection. Diagnostics passed: 136 species,74 families,152 populations,28 linked,108 unassigned,0 noncanonical drop species,146 sources,470 canonical diagnostic items,296 processes. Four regions now have their first 21–40 encounter. Next #10–16 remain gated; verify corrected regeneration before further activation.


**Validation reconciliation:** 79bee9f Check 49999178832 finished 1094/1096; repository audit, deferred seed exclusion, recovery and separate diagnostics PASS. Two failures: unequal stake yield comparison corrected a372c996; old geography integrity test expected all body sources in live seeds. Successor validates each deferred source against its exact gated species/population, unseeded template, recovery table and provenance; active seed requirement retained for other body sources. Deferred diagnostic family/population counts restricted to deferred records. R1 49999178869 PASS; R2 49999178815 running at inspection. Live diagnostics 139 species,77 families,155 populations,28 linked,111 unassigned including 3 deferred,0 noncanonical drop species,146 sources,481 items,304 processes. Latest exact Check pending. No activation.
