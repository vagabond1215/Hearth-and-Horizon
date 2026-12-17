# Harvestable fauna and selective larger variants

User direction 2026-12-17: bestiary coverage includes ordinary noncombat animals such as crayfish, crabs, reptiles and comparable fauna. Fantasy-sized variants are viable where environment and risk/reward justify them, not mandatory for each species.

## Design contract

- Ecology records represent animals, not automatic combat targets. Distinguish observation-only, nonlethal collection (shed, molt, abandoned web, surplus nest products), ordinary consumptive capture (food/material animal), managed husbandry (separate future scope), optional combat recovery, and deferred dangerous habitats. A species may be territorial and still noncombat: small crabs are an example. Do not convert every creature into an enemy to make materials available.
- Use actual existing populations and habitats first. Capture sources reference a canonical population, same place, no encounter template, nonhostile ordinary behavior. Availability is the lesser of the local collection quota and living population. Successful storage consumes both; failed storage or unavailable target consumes neither. Population and collection quota regenerate independently in fictional time. No magical creation, no ordinary combat XP or currency, no live pet assumption. Source and population conditions both apply; current source locations are place-scoped, not proven coordinates.
- Existing aquatic fishing/trapping retain fishing provenance and existing tool/proficiency contracts. Terrestrial hand-capture uses explicit wildlifeCapture provenance with gather action. Runtime records source, population, species, place, action and time; harvested whole animals are fresh material, not alive in inventory. New trap-setting, bait, trap object and retrieval mechanics are not implemented by this packet; hand capture uses timed work. Keep nonlethal materials distinct from consumptive capture: no population debit for a shed-only product by default; a renewable pool still needs intentional source/limits. Do not introduce egg gathering from active nests or blanket turtle hunting.
- Ordinary supply should support basic cooking and crafts. Larger variants use distinct populations, appropriate habitat, optional explicit named hunts or restricted access, higher yield/quality/specialty output in exchange for meaningful danger, time and scarcity. No automatic high-level aggression or obligatory grind; no universal giant variant. Preserve ordinary alternatives to essential goods. Distinct material quality must have actual recipes or justified sinks; tags alone do not grant effects. Food safety and whole-animal preparation are explicit. Confirm station, tool, market and processing values rather than assume profitability.
- All seven level41+ deferred creatures remain gated. Do not invent geography or boss mechanics. No maturity promotion.

## First implementation (Data100)

| Ordinary species | Source | Living capacity | Collection quota | Larger variant |
|---|---|---:|---:|---|
| Blueclaw Crayfish | source-great-mere-blueclaw-trap-bed | 9 | 8 | Mereplate Crayback L17, already active |
| Saltflat Mud Crab | source-delta-mud-crab-flat | 10 | 10 | Tideplate Crab L36, already active |
| Copperback Sun Lizard | source-emberwash-copperback-handcatch | 7 | 4 | Copperback Ridge Lizard L8, named optional daytime hunt |
| Cloudwater Mussel | source-great-mere-cloudwater-mussel-bed | 12 | 10 | none proposed |
| Tideglass Oyster | source-delta-tide-oyster-bed | 14 | 12 | none proposed |
| Blind Sump Crab | source-lower-deepvein-blind-crab-trap-bed | 7 | 7 | no automatic giant cave-crab variant |

c657ce0: population-linked gathering engine, new wildlifeCapture source/provenance, crayfish/crab links, ridge lizard and whole-animal cooking/leather production. Check 50004771135 1096/1101, five failures due to overwritten hand-catch source edit and outdated local demand list. R1 PASS. 938c198 restores source and demand, Check 50005075140 PASS 1101/1101, R1 50005075119 PASS, R2 50005075034 running at inspection. Verified ordinary capture timed exactly once, both stock limits, food metadata and cooking provenance, optional giant encounter, independent populations. d1bef02 links mussel/oyster/sump crab and tests failed storage does not debit; giant meat yields two cooked portions per meat unit (raw 15 vs cooked 2*12). Check 50005337596 pending at inspection, R1 50005337683 running, R2 50005337594 pending.

Copperback ordinary cap7 respawn2/3600, collection cap4 regen1/3600, daylight 7–19, gathering min1. Whole animal8 Coin processRequired/pathogenRisk, clean/cook -> one cooked portion12 + small skin3. Two small skins + caravan salt -> leather patch13. Ridge cap3 regen1/7200, daylight, L8 XP150 zero coin, hide80%/18, meat85%/15 x2, one hide + salt -> two patches, meat -> two cooked portions. Patch+cord+sage -> existing dustwrap repair kit; original ordinary textile and Saltglass recipes unchanged. No automatic spawn or ordinary population combat. Current proof is engine-level; natural browser collection access, persistence of new linked stocks on reopen, actual price/demand and full recipe production beyond cooked portion require further verification.

## Next bounded ordinary-fauna queue (candidate review, not promises of runtime supply)

| Habitat / existing candidate | Suggested ordinary route and sink | Larger variant decision |
|---|---|---|
| Redstone: Sunscale Lizard | Daytime capture, small skin and food, share ordinary product chain where sensible | Existing Copperback giant is enough initially; avoid duplicate |
| Starfen: Reed Crab | Shallow reed-margin trap source, cooking/shell byproduct | Tideplate/Mereplate already represent large crustaceans |
| Gloamwood: Moss-Shell Land Snail | Hand gather, cleaned/cooked food or shell processing; confirm safe species | No giant needed |
| Headwater/Starfen: frogs/newts | Identify safe/appropriate food species or observation-only; no blanket edibility or extraction of poison | Reedstalker already represents larger amphibian |
| Lower Deepvein: Glass Salamander | Observation-first, candidate shed or ecological role; no automatic food assumption | Defer giant |
| Elderwood/Headwater/Great Mere: turtles | Observation or naturally shed scute if lore supports; long-lived nesting wildlife not default harvest | Defer giant |
| Emberwash: Dust Hare, Washrunner Quail | Appropriate small-game snare/hand capture after tool and access review; clean meat, fur/feathers | No giant mandatory |
| Waymeet: Windscar Tarn Duck; Starfen: Fen Duck | Small-game capture or ethically collected detached materials, distinguish eggs/nests, no universal egg drop | No giant required |
| Cave/Gloamwood: ordinary spiders/insects | Abandoned silk, molts, other nonlethal opportunities where justified; do not classify as carcass | Loomspider and Amberwing already provide larger forms |
| Great Mere: ordinary fish/mussels and pearl bed | Review population linkage for remaining fish, separate pearl extraction from whole mussel harvesting; never cross-place link | Leviathan deferred, not a fishing output |

Audit ALL existing less-intelligent species for capture, nonlethal, observation-only or optional combat status, including regional exclusivity and sustainable food/crafting uses. Review tool/command authority (fishing vs actual trapping, hand capture, timed work); author appropriate capture sources and actual production sinks first, then selective variants in uncovered gameplay bands. Expand diagnostic report to compare population-linked sources, ordinary vs combat yields, exact recipe/demand and remaining unserved biome/family groups. Preserve no forced hostility and no unrelated husbandry/intelligent inventory work.
