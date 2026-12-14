# T3 Grandmaster craftsmanship and exceptional work

User-approved bounded 200-point framework and user-directed distinction between ordinary resources, Master advancement and inherently different Grandmaster craftsmanship, 2026-12-14. Design only (E0), subordinate to [trade/workshop architecture](TRADE_AND_WORKSHOP_ARCHITECTURE.md), [occupational qualifications](T3_OCCUPATIONAL_QUALIFICATIONS.md), and [material and technique mastery bands](T3_MATERIAL_TECHNIQUE_MASTERY_BANDS.md). No runtime, save or data change, no T3 implementation authorization. T2e remains next.

## Selected progression law

- Shared occupational proficiency scale 0–200; nominal Journeyman 50 (expected exam window 40–60), Master 100 (90–110), Grandmaster 175 (165–185). Windows are expected qualification ranges, not deadlines or proficiency locks; exam eligibility begins at lower bound and remains open. Independent formal apprenticeship, trade-specific guild registration and practical recognition continue. Mythic distinction is accomplishment-based, not a new numerical ceiling. Supersedes 125 scale and intermediate Journeyman assessment proposal.
- Ordinary/non-exceptional resource, material and ordinary method learning ceilings must be <=100, on each relevant mastery owner. They may cap much earlier (e.g. copper) and remain useful and saleable. Neither repetition, renaming a recipe, recycling, multi-material transfers, batching, teaching nor a Grandmaster bonus may turn ordinary work into >100 shared proficiency. Actual rare/exceptional/magical materials and explicitly exceptional methods/works are the source of advanced learning. Ordinary ingredients may be components in a legitimately exceptional process, but no automatic prestige-by-combination or loophole from complex routine assembly.
- Full reachable ordinary learning path 0–100 and meaningful exceptional/magical progression 100–200 per profession and relevant branch. Exceptional entry may overlap late ordinary bands to allow practical transition. No gaps, no universal standardized resource tiers, no inflated ordinary material caps, no filler or inference of advanced resources merely to achieve coverage. Audit sources, technique requirements, tools/facilities, acquisition, NPC training and economy; mark missing content as an explicit design blocker.
- Grandmaster begins when the practitioner can demonstrate comprehensive command of their profession, not merely a higher proficiency number. Broad ordinary competence and advanced material/method breadth, practical evidence and recognized qualification; verify representative required techniques and specialties appropriate to that profession, not every recipe variant, every other trade, or content that does not yet exist. Grandmaster Smith need not be a Grandmaster Smelter or Enchanter. Exact breadth/exam/recognition requirements require design. Master already knows conventional craft broadly, and learns exceptional work. Grandmaster makes a qualitative advance to superior workmanship and new capabilities.

## Proposed Grandmaster benefits and design guardrails

Recommend a blend of sustained craft competency benefits and distinctive advanced technique unlocks; do not force a single universal numeric multiplier or turn Grandmaster into only a gate for more recipes. Distinguish practical proficiency and demonstrable technique knowledge from professional credential: rank proves mastery and gates access to advanced training/recognized work; actual benefits are attached to earned Grandmaster techniques/capability and operation competence, not just the guild label. Recognition alone does not magically change material physics. Suggested implementation choice, subject to final calibration.

| Effect | Design intent | Guardrail |
|---|---|---|
| Reduced waste | More effective cutting, forming, separation and material recovery | Save only authored avoidable loss or consumables; never eliminate essential ingredients or duplicate mass |
| Increased speed | Superior preparation, tool use and execution | Relative to technique difficulty, real tools and venue; explicit floor and bounded stacking; replace/recalibrate current 50% floor at p100 deliberately |
| Increased yield | More usable stock from the same raw input or harvest | Only where physical/process yield plausibly permits; fixed one-of-a-kind outputs do not double; no net material generation via salvage/remelt loops |
| Increased quality | Higher precision, durability, consistency, finish and potential enhancement capacity | Author measurable quality dimensions and actual effects; do not add fake rarity/quality labels or unbounded stat inflation |
| Grandmaster techniques | Precision fabrication, advanced treatment, improved recovery, specialized work methods | Unlock actual learned capabilities, appropriate equipment and material/knowledge; no omniscience |
| Extraordinary/relic crafting | Create exceptional mundane masterpieces or relic-grade substrates and unique works | Require independently authored material, technique, facility, design/knowledge and meaningful effort; no free enchantment or blanket relic upgrade |

No specific percentage, yield multiplier, stat increase or quality tier is selected. Prefer deterministic, previewable resource/time/output contracts, actual quantities and provenance at completion; if variability is later wanted, preserve deterministic simulation and explain risk. Record work plan/snapshot at start, validate at finish, award exactly once after successful completion; cancel/reopen cannot duplicate benefits. Lot/provenance of outputs and recovered materials remain correct. Prevent arbitrage through combinations of input reduction, yield and salvage. Economic testing must include ordinary producers, advanced producer wages/time, market supply/value, demand, and cooperation; no default Grandmaster bonuses that make all lesser crafters economically irrelevant. Ordinary work may receive improved outcomes even when its learning is exactly zero.

## Exceptional, magical, enchanted and relic are not synonyms

- Exceptional materials can be natural, refined or crafted without magic; require actual unusual complexity/properties. Market rarity or gold price alone does not qualify. Normal steel is conventional unless a genuinely exceptional method/material is explicitly authored; the same applies to ordinary resource families in all trades.
- Grandmaster Smith may make a masterfully forged mundane item, a precisely engineered enchantable substrate or a relic-quality physical work. Smithing owns shaping and manufacture; Smelting owns material preparation; Enchanting/Inscription own imbuement and magical effects. A smith may learn Enchanting independently, acquire enchanted components, commission an Enchanter, or collaborate. Grandmaster rank in one trade never grants another's competence. A purely mundane grandmaster path should exist where appropriate; magic is not mandatory in every occupation.
- Relic crafting is a proposed advanced creation category (not implemented or a mandatory all-trade label). A relic may be mundane, magical, a composite project or a culturally significant one-off creation. Extraordinary designs, rare materials, special facilities, technique mastery, meaningful time, actual component provenance and collaborative access are potential prerequisites; choose the appropriate ones per work. Do not equate every Grandmaster product with a relic or every enchanted item with a relic.
- Mythic recognition remains optional/hidden accomplishment-based legacy, with discoveries/innovations, significant works, teaching and regional recognition as possible criteria, not a further grind, universal new rank or numeric proficiency beyond 200. Titles/criteria unselected.

## Universal occupational application

| Family | Illustrative Grandmaster differentiation (not authored content) |
|---|---|
| Smithing / Smelting | Precision/exceptional alloy handling, reduced losses, exceptional or relic-quality physical substrates |
| Carpentry / Timberworking | High-precision joinery, material conservation, rare wood expertise, exceptional structures/instruments |
| Jewelcraft / Gemcutting | Greater usable stone recovery, exquisite cuts/settings, suitable magical substrates |
| Leatherworking / Tanning / Clothcraft | Better usable area and fiber efficiency, exceptional fit/durability, rare hide/fabric methods |
| Cooking / Alchemy | Refined preparation, reduced reagent loss, exceptional dishes or compounds, method-specific quality |
| Engineering / Kilncraft / Masonry / General Crafting | Tolerances, reliability, specialized materials, unique mechanisms, refractories or exceptional components |
| Enchanting / Inscription | More precise, stable or complex effects; own knowledge, costs and capability; no automatic magic from physical quality |
| Building / Agriculture / Husbandry | Superior construction quality/efficiency, exceptional projects/cultivars/animal care; existing project/living-resource ownership |
| Acquisition and recovery | More effective extraction/recovery, resource conservation, exceptional sources/specimens and advanced techniques; no infinite harvest or learning from ordinary sources after 100 |

Full progression coverage and practical exam/Grandmaster breadth evidence per occupation; no blanket requirement that every profession create enchanted weapons or relics. For occupations without an exceptional/magical progression path, design it intentionally rather than awarding >100 for ordinary repetition.

## Future bounded implementation and evidence

After T2 closeout and explicit T3 selection, audit live production, acquisition, recovery, cultivation, projects, trade/commission, provenance, learning and facilities; author canonical skill/credential/method/resource classification and version contract. Select one pilot rather than all trades. Verify ordinary caps <=100, exact clamp at 100, zero gain on capped work at 100–200, independent exceptional/magical bands through 200, no transfer/recycling/batch bypass, legitimate late qualification without forced reset, representative breadth and actual Grandmaster capability gates, correct resource/time/quality/yield behavior, deterministic save/reopen and no duplication, ordinary market and rank-scoped commissions, independence of enchantment and physical craftsmanship. Test economic/material conservation with scrap and repeated production. No implementation or maturity promotion in this design pass.

## Formula and coverage audit

See [craft/resource audit](T3_CRAFT_RESOURCE_AUDIT.md) for source-derived inventories, candidate fixed-point learning, independent performance saturation, optional Grandmaster method duration, material conservation and quality experiments. Numbers are proposals, not runtime contracts. Actual exceptional material/method coverage through 200 remains a blocker.

## Receptive metal and composites

User-selected lodestone identity: a naturally magically conductive/receptive metal, mechanically weaker than forge steel but better for enhancements/enchantments. Its raw stock is not already imbued. See [metallurgy chain audit](T3_METALLURGY_MATERIAL_AND_CHAIN_AUDIT.md) for existing billet/pointer/compass/Cloudsilver chain, proposed exceptional method bands, and unresolved capacity/stability/material-quality contracts. No runtime enchantment or item stats added.
