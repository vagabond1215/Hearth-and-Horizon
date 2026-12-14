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
