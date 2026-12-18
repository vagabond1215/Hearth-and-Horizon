# T3 paired resource bands and commodity valuation, pass B

Starting main `f953ec8510c2da4a52e561d74c5d19645b74dd1b` (Data 88). User directs: independently authored but reasonably aligned acquisition and primary processing bands for a material; value driven by supply, rarity, access, utility/demand and processing rather than tier; revise NPC buy/sell values alongside resources; defer recipe expansion. Copper quote pilot implemented at `f904a9fb65b611a034e2ff54775a4878e0071d50` (Data 89); other values and T3 proficiency bands remain explicit E0 candidates. No new recipes, item IDs, gathering sources, stock offers, proficiency owners or persisted fields.

## Price terminology and contract

- NPC purchase = money paid to player; NPC sale = money charged to player if the merchant actually offers the item. Item reference value is the retail anchor. Stock/availability is independent. Existing itemBehavior otherwise pays floor(0.5 × item.valueGil), at least 1. That is a fallback for unreviewed goods, not a normal economy target.
- Scoped commodityTradeCatalog provides explicit quotes for five existing copper items. Canonical item values derive from retail anchors; actual sell preview and transaction use NPC purchase quote; an authored stock entry for a reviewed ID takes its NPC sale quote. Current inspected shops do not stock the copper pilot items; **no new stock or unlimited source authorized**. Existing unrelated goods and explicit sell-rate overrides retain prior behavior. No dynamic demand/stock simulation claimed. Regional premiums and bounded supply need later authoring.
- Pilot spreads approximate 20% of retail (integer rounding), a test choice not a universal rule. Author spreads later from perishability, holding costs, demand, transport and vendor specialization. Merchant purchase of unstocked goods is possible under existing sale rules; no inferred retail availability.
- Audit actual quantities including multi-output, constituent conversion, upstream resource costs, fictional labor/fuel, real vendor offers and commission terms. Compare gross proceeds against opportunity cost and actual acquisition cost separately. Do not mandate every retail-to-retail operation be profitable. Prevent buy/resell and recovery cycles; preserve material conservation. No automatic pricing of rarity by skill level, no infinite stock/demand.
- [Value ledger](audits/T3_RESOURCE_VALUE_REVISION.csv): 64 existing raw/intermediate/linked goods, 5 live copper quotes and 59 E0 candidates. Raw capacity/regeneration from source data; no simulated abundance or demand. For future audited resources provide both quotes, preserve stock distinction. Candidates require dependency and merchant review before activation.

## Copper pilot (Data 89; exact CI pending)

| Existing good | Previous reference | Previous default NPC purchase | New NPC purchase | NPC sale anchor |
|---|---:|---:|---:|---:|
| Copper ore | 10 | 5 | 8 | 10 |
| Copper ingot | 28 | 14 | 22 | 28 |
| Drawn copper wire | 44 | 22 | 16 | 20 |
| Copper scrap | 8 | 4 | 6 | 8 |
| Copper Trail Clasp | 42 | 21 | 33 | 42 |

Two ore have retail anchors20 and NPC purchase proceeds16; one ingot pays22 (+6 vs selling inputs). Two wires from one ingot pay32 (+10 vs selling ingot), retail anchors40 vs28. Old wire paid44 per two vs14 ingot, excessive relative spread for a short drawing process. Two scrap retail16/purchase12, remelt pays22; scrap arises from consumed clasp, not free stock. Clasp needs one ingot and one reed; its 33 purchase exceeds ingot22 plus default reed3, while salvage of clasp returns one scrap worth6 purchase. No recipe, duration, yield or source change. Existing NPC retail anchors do not guarantee an offer. No merchant inventory expanded; active purchase offers remain absent for copper. Copper commission reward36 unchanged. Validate natural wire journey, ordinary ingot sale and save persistence with revised values.

## Material band alignment (E0; supersedes earlier proposals)

Compare acquisition and primary transformation, not every downstream technique. Independent skill owners, tools, access and learning remain separate. Material differences justify divergence. Copper 0–10 both axes, Mining tin entry8 and Smelting bronze entry8 maintain +2 overlap; tin ore and ingot processing independently near8–23. Bronze is alloy manufacture, not a mineable ore. Preserve Smithing and recycling.

| Existing material | Acquisition candidate | Primary transformation candidate |
|---|---|---|
| Copper | Mining 0–10 | Smelting 0–10 |
| Tin | Mining 8–23 | Smelting 8–22 |
| Lead | Mining 8–23 | Smelting 6–22 |
| Gold | Mining 16–42 | Smelting 14–40 |
| Silver | Mining 28–58 | Smelting 24–53 |
| Iron | Mining 38–70 | Bloom Smelting 42–74 |
| Bog iron | Mining 30–58 | Wash concentrate 34–61; no smelt consumer |
| Lodestone | Mining 65–125 | Smelting 70–135, exceptional preservation methods absent |
| Sunstone grit | Gathering 0–12 | Flux preparation 0–12, owner review |
| Cloud quartz | Mining 30–58 | Gemcutting 32–67, ordinary polishing |
| Hardwood | Logging 0–18 | Resin board 4–22 |
| Ash | Logging 0–18 | Handle 0–15 |
| Crown oak | Logging 12–44 | Plank 10–32; beam 23–51 |
| Silvermaple | Logging 18–46 | Fine board 16–43 |
| Cedar | Logging 18–46 | Board 16–43 |
| Yew | Logging 26–56 | Bow stave 26–56 |
| Spruce | Logging 20–46 | Spar 23–51 |
| Alder | Logging 8–30 | Board 8–28 |
| Blackheart | Logging 42–78 | Veneer 45–82 |
| Ironoak | Acquisition 36–72 | Season 39–77 |
| Applewood | Gathering 8–28 | Carving block 8–28 |
| Hazel | Gathering 8–28 | Hoop 8–28 |
| Cane | Gathering 12–35 | Poles 12–35 |

Ironoak Deadfall currently has log action, cutting tool and Gathering owner; review, no silent reclassification. Timber properties are qualitative candidates from identity and products: resilient ash, dense structural oak, fine maple, elastic yew, straight spruce, rot-resistant cedar, workable alder, decorative dense Blackheart and seasoned Ironoak. Name and price do not imply magic. Current charcoal variants consume two timber, produce two of same canonical fuel with differing 480–570s duration; low-complexity fuel conversion need not share high-spec timber selection band. Ash handle output2 per timber feeds field tools; oak plank feeds dowels, cooper and spokes; charcoal feeds brass/steel and other production. Existing composite/repair demand retained, not extended. Wood treatment, kiln/fuel, carpentry, gather/log and construction ownership still need separation. No recipe expansion; leave gaps visible.

Raw supply examples: copper5 initial/1 per3h; tin4/1 per5h; iron4/1 per4h; lodestone4/1 per4h; silver2/1 per8h; gold2/1 per9h; Blackheart2/1 per6h vs Ironoak6/1 per2h. Scarcity/access explain high prices without high tiers. Existing-record numerical candidate Mining 0–70 conventional, 0–125 including exceptional lodestone; Smelting/Smithing retain prior candidate reach to135/145. Existing Logging reaches78 numerically. Previously proposed methods are not existing content; ordinary/exceptional gaps retained. Actual owner/cap/access and economic demand unverified, no T3 runtime progression conversion.

## Validation and next

Starting exact f953ec85 Check 49224798864 job151434522271 PASS 971/971, audit/census/benchmark/sample; R1 49224798842 PASS; R2 49224798936 job151434616726 FAIL solely retained Thornwall Barkboar hunt, ordinary and assisted including wire PASS. Local git DNS retry failed. Focused tests and natural browser expectations revised for actual copper quotes; hosted successor CI not yet verified. No schema changes; Data89 and relevant catalog/system revisions. No phase promotion. Next bounded pass: verify exact successor CI and repair only related price fixtures; then activate coherent tin/lead/bronze and iron/precious-metal quote tranches after downstream costing; continue timber/fuel/handle quote implementation with actual stock and demand review. Recipe expansion deferred until user selects it.

Initial runtime Check 49226804401: audit passed, 970/972 tests; two stale preview assertions expected ore proceeds10/ingot14/delta4 and wire batch44. Updated assertions to16/22/6 and32, respectively, including HTML preview. Runtime R1 passed, R2 cancelled by newer push. Exact correction CI pending.

## Pass C: existing alloy resource and fuel pricing (Data 90)

Starting exact `a883c4e7011cbf07eb7e182ecdfbbe9e62449fe1`: Check 49227219152 job151442398936 PASS 972/972, repository audit/census/benchmark/sample PASS; R1 49227219087 PASS; R2 49227219090 job151442535028 FAIL solely known Thornwall Barkboar loss, natural copper wire step PASS and recorded sale unitPrice16. Copper pass B validated, no further changes. Local git ls-remote still fails DNS; hosted execution only. Runtime alloy commit `a2cb63588e674358c45265bf425c1d6fc78c08f8`: Check [49314688493](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/49314688493) job151741367873 PASS 975/975 including all three added tests, audit/census/benchmark/sample PASS; 254 recipes/processes, mechanics-scale NOT READY diagnostic. Exact successor CI must be checked separately.

### Source and primary-processing bands

Existing source data: Grey Tin Lode cap4 +1/18000s; Deepvein Lead Seam cap5 +1/18000s; Calamine Pocket cap4 +1/16200s. All currently Mining min2, mining tool. No stock changes. Tin is useful in bronze, pewter and solder; lead in pewter and solder; calamine in brass. Retain tin Mining8–23 / Smelting8–22, lead Mining8–23 / Smelting6–22, bronze alloy Smelting8–31; revise calamine Mining22–55 / brass cementation26–60 (no pure zinc process). Pewter8–26 and solder6–22 reflect comparatively simple low-temperature alloying. Smithing bronze sheet6–27 and brass sheet30–54 remain independently learned forming methods. Ordinary copper0–10 -> successor8 overlap remains. These are E0 band candidates; existing runtime recipes, source min, metalworking skills, timings, yields and tool/station tags unchanged. No new recipe or artificial progression coverage.

### Activated prices (gil per unit)

| Item | Previous reference | NPC purchase | NPC sale anchor |
|---|---:|---:|---:|
| item-redstone-tin-ore | 16 | 12 | 16 |
| item-redstone-lead-ore | 13 | 10 | 13 |
| item-redstone-calamine-ore | 15 | 12 | 15 |
| item-material-tin-ingot | 32 | 32 | 40 |
| item-material-lead-ingot | 28 | 27 | 34 |
| item-material-bronze-ingot | 58 | 46 | 58 |
| item-material-brass-ingot | 62 | 49 | 62 |
| item-material-pewter-ingot | 48 | 48 | 64 |
| item-material-solder-bar | 44 | 33 | 43 |
| item-material-bronze-sheet | 72 | 54 | 68 |
| item-material-brass-sheet | 76 | 58 | 73 |
| item-material-charcoal | 22 | 17 | 22 |

12 new active quotes, 17 total; 68 ledger entries (51 other candidates). NPC purchase is proceeds paid to player; NPC sale is retail anchor only, not an offer. No shop currently stocks any of these 12 commodities in inspected catalogs. No stock, merchant, quest reward, source, recipe, persisted field or unrelated gear pricing added/changed. Prior 50% fallback remains on unreviewed goods. Explicit per-item bid/ask, not a tier formula; approximate spreads calibrated to actual batch sizes, not a mandatory fixed margin. Pewter and solder have no direct recipe consumers in audited inventory and require demand/stock review, not invented new uses. No dynamic market or ordinary source access proven.

| Existing conversion | Batch NPC purchase input -> output | Reference input -> output | Base seconds |
|---|---:|---:|---:|
| Tin 2 ore -> 1 ingot | 24 -> 32 | 32 -> 40 | 300 |
| Lead 2 ore -> 1 ingot | 20 -> 27 | 26 -> 34 | 300 |
| Bronze 2 copper +1 tin ->2 | 76 -> 92 | 96 ->116 | 360 |
| Brass 2 copper +1 calamine +1 charcoal ->2 | 73 ->98 | 93 ->124 | 420 |
| Pewter 2 tin +1 lead ->2 | 91 ->96 | 114 ->128 | 300 |
| Solder 1 tin +1 lead ->2 | 59 ->66 | 74 ->86 | 240 |
| Bronze sheet 1 ->1 | 46 ->54 | 58 ->68 | 330 |
| Brass sheet 1 ->1 | 49 ->58 | 62 ->73 | 330 |

All eight batches add gross value versus selling inputs, before labor and actual facility/travel costs. Buying every input at retail is not necessarily profitable at NPC purchase bids. Example pewter previously reference input2×32+28=92, output96; now correctly input114/output128, NPC input91/output96. Current quotes support a small value-added margin without pricing an unused good as a luxury. Brass has higher batch value added for cementation and fuel. Charcoal is one canonical item produced by five existing routes, all 2 timber ->2 charcoal (480–570s); unified purchase17/retail22 exceeds current feedstock bid/reference cost per unit (highest oak9/18). No feedstock variants added. Future timber quote revision should maintain value-added, check material conservation and labor; not arbitrary markup by wood type.

### Downstream constraints and decisions

[Downstream cost ledger](audits/T3_ALLOY_DOWNSTREAM_COST_REVIEW.csv) records 13 direct consumer operations (10 existing equipment outputs and 3 unreviewed fuel consumers). Reference inputs at current prices: bronze sword/axe/dagger120, cap/mittens132, harness246, pick134, subligar178, maple wand151, brass ring62. Their explicit NPC sale offers remain 76/88/64, 70/62,120,92,90,80,68–70 respectively. Source-derived equipment authority defines no valueGil for these ten outputs (normalizer defaults0; production copies canonical template; purchase-created items use shop price). Thus crafted gear lacks ordinary NPC sale value today, unlike shop-acquired gear. This is a pre-existing economic gap, not a new quote regression. Do not claim all downstream chains are profitable or stock is simulated. Retain starter offers until actual wood/fiber/hardware inputs and manufactured gear can be revalued together, including canonical sale eligibility and starter affordability. No scope expansion into equipment/combat pricing this pass. Steel reference input58+22+22=102 vs82 output; pine tar input16+22=38 vs34 output; quicklime input18+22=40 vs52 batch output. Those unreviewed output quotes remain legacy; include in coherent dependent tranche. Reprice dependent wood, hemp, hide glue, iron hardware and gear as a bounded next unit rather than simply inflating every finished item. No new recipes or supply path implied.

### Closeout

Source, production and metallurgy chain inventories retain 143/252/54 records; 14 candidate method records unchanged. New value ledger 68 records, 17 active. Checked unique IDs and column widths. Runtime Check PASS 975/975, three new focused catalog/recipe tests; these are not new natural tin/lead or alloy E3 journeys. Data90, product/package0.1.4-prealpha, Account Save5, Game State21, Benchmark3. First Playable NOT ACCEPTED. Next: exact successor CI reconciliation, then existing iron/steel/flux and iron hardware, followed by connected wood/fiber/adhesive and manufactured starter equipment pricing with a scoped canonical quote and actual sale test. Precious metals and remaining timber trades follow; preserve paired-band review. Recipe expansion remains deferred.

## Monetary foundation priority (Data 91)

[Monetary system](MONETARY_SYSTEM.md) supersedes Gil as the intended unit; existing numeric quote amounts retain provisional 1:1 CI interpretation, no repricing or stock changes. Cold Iron3g=1, Brass5, Silver50, Rose Gold500, Gold Finger10000, Mythril Crown5000000. Complete bounded currency field/term cleanup and staple wage/lodging calibration before resuming iron/steel/flux/hardware, then linked gear inputs. Current live quote inventory remains68/17, other candidates51. Source/recipe/band inventory unchanged.


**Current monetary revision (Data92):** Coin is the unit of account (one 3g Cold Iron coin); Brass5, Silver50, Rose Gold500, Gold Finger10000 (20 Rose Gold), Mythril Crown5000000 (500 Fingers). Commercial display uses Coin below 10000 and Fingers plus remainder Coin above; Crown reserved for institutional/equivalent denomination breakdown. This supersedes Data91's 50000/12500000 CI values without changing numeric prices/balances. Gold finger75g is a conditional bullion estimate only. [Monetary authority](MONETARY_SYSTEM.md).


## Canonical Coin implementation (Data93)

M1 Game State22/Data93 replaces the inherited seven-field wallet with `wallet.coin` only; live item value/price/quote/wage/reward fields use Coin names; scheduled transport uses currencyId `coin`. Numeric values and purchasing power unchanged. Non-negative safe integer validation and pure credit/debit preflight prevent unsafe wallet arithmetic. Old current-schema saves are intentionally incompatible under the established pre-alpha contract; no migration or duplicate balance. Item schema6, commodity trade catalog3, shop catalog10, route catalog11. Historical legacy data remains archived and the active runtime reference guard excludes only the explicit legacy reference data file. No new recipes, stocks, coins as physical items, bank or treasury mechanics. Check pending after current version documentation correction. All earlier quote amounts and source/recipe inventories unchanged. Monetary terminology in historical checkpoints is historical, not current schema.

## Staple monetary calibration (Data94)

[M2 evidence](M2_STAPLE_CURRENCY_CALIBRATION.md) adds12 live staple quotes, now80 ledger records29 live/51 E0. Coin column labels replace inherited monetary terms. Existing metal/fuel quotes unchanged. No new stock or recipes; no skill band change. Currency priority continues through service/wage/cash-source review before iron/gear economics.
