# M2 monetary calibration: services, income and household feasibility

2026-12-14. Bounded audit on exact main `1b4ed625e31318706a9e74e27a974e097f7b6cc0` (Data94). [Monetary authority](MONETARY_SYSTEM.md), [staple calibration](M2_STAPLE_CURRENCY_CALIBRATION.md). Design/evidence only, no new paid service, cash source, price, recipe, stock, schema, or version. First Playable NOT ACCEPTED.

## Exact evidence

[Check 49365145363](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/49365145363), job151922656885: log confirms 985/985, zero fail; repository audit, census, benchmark and sample passed. [R1 49365145249](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/49365145249) passed. [R2 49365145098](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/49365145098), job151922909546: scripted journey, DEV1 assisted manufacturing, unassisted T2a trade, T2d copper/recycling and natural T2e wire passed; retained natural Thornwall Barkboar failure only. Wire sale log shows 3 -> 19 Coin. No evidence of new monetary regression. No local execution claimed, no E4.

## Current money paths

| Path | Authority and evidence | Decision |
|---|---|---|
| Commerce | shopEngine, commodityTradeCatalog; 29 explicit bid/ask pairs; other items retain existing fallback | Keep purchase, sale and actual offer distinct; no stock/demand inference. |
| Provenance commitments | commitments.js and starfenMarshcraftCommitments.js contain 21 explicit Coin rewards (18–92); commitmentEngine plans credit, consumes required items and marks rewardClaimed | Finite contracts, not salary; leave amounts pending linked input valuation. |
| Scheduled transport | routeCatalog and transportEngine; base + per-segment fare; preflight debit and rollback on failed start | Retain existing fares; travel cost is a deliberate opportunity-cost decision. |
| Tending service | cultivationEngine, prepaid 12 Coin, persists assignment.wageCoin, completion checks status/cycle and emits paid amount without another debit | Recommend 4 Coin for new assignments, not live. Separate historical paid amount from current fee before repricing. |
| Victory | rewardEngine credits defeated enemy coinValue or inherited fallback level x 3 except construct; factory does not retain options.coinValue | Cash lacks physical/economic provenance; audit and fix authored money path before changing payout. |
| Safe recovery, home, guild/training | Inspected campaignRecoveryEngine, homeInfrastructureEngine, homeInfrastructure, trainingServiceEngine and guildServices show no explicit Coin payment in these authorities | No claim of a paid inn, rent, guild dues or automatic wage; no new charge. |

Commission examples: Sera's two Sweetroots bid6 versus 20 reward (+14 before travel); Varric's copper ingot bid22 versus 36 (+14 before travel); one cultivated root bid3 versus Thornwall18/Brasshaven24/Mistmere20 (+15/+21/+17). These are provenance/social premiums, not repeatable wages. Iron bloom48, two rivet sets58, two caravan shoes76, tanned hide52, gloves68, two repair bundles84 remain unchanged until related material costs are coherent. Credit is gated by successful delivery and rewardClaimed, not simulated employer treasury.

## Travel affordability

Actual scheduled service catalog uses a single Coin debit per trip. Maximum below refers to authored stop-to-stop full trip, not an assertion that every passenger can access it. Illustrative income 40 Coin/day, before living costs.

| Existing service | One segment | Full trip | Full trip / 40 Coin day |
|---|---:|---:|---:|
| Crownfields Produce Wagon | 8 | 8 | 20% |
| Crown-Forge Caravan | 42 | 60 | 150% |
| Slatewater Foothill Caravan | 18 | 26 | 65% |
| Forge-Mere Caravan | 52 | 52 | 130% |
| Mere-Delta Packet Boat | 17 | 24 | 60% |
| Great Mere Ferry | 14 | 20 | 50% |
| West Fen Ferry | 10 | 10 | 25% |

Crownfields wagon round trip16 consumes 40% of illustrative gross daily income; purchasing provisions can exhaust it. Long-distance carriage is a significant expenditure (several paid days' surplus) rather than a routine daily commute. No automatic fare reduction: actual walking alternatives, wait, cargo allowances and transport accessibility need economic journey evidence. Existing travel stores paid fare amount; do not re-debit on completion.

## Cultivation: candidate fee and paid-record authority

One seed (opportunity bid3), 3 roots (gross bid9), 2 fictional days, base prep15 min, personal tending10 min. Personal tending contribution6 per cycle before own labor, delegation current contribution -6; new 3/4/5 fees imply +3/+2/+1 per cycle. At 4 Coin, a hired callout costs 10% of an illustrative 40 Coin day and leaves 2 Coin contribution, not a commercial daily wage. Self-tending remains worthwhile. No guarantee of market demand or garden scale.

Recommend a 4 Coin prepaid local tending fee (E0 until tested). The actual persisted assignment already contains wageCoin. Current validator requires assignment.wageCoin === CULTIVATION_DELEGATION_WAGE_COIN, so swapping 12 for 4 alone rejects existing State22 paid records. Next bounded implementation: maintain strict explicit accepted historical fee values 12 and 4 for this same service contract, current quote4 only for new hires; assignment.wageCoin is paid historical fact. No new field or migration necessary if validation is deliberately widened for this semantic change; review version contract and update relevant Data version/authority. Preserve existing completion event amount and exact-once debit; do not refund/reprice an accepted assignment. Test fresh debit at4, insufficient3 unchanged, duplicate request unchanged, active and completed prior paid12 reload, new paid4 reload/completion, and malformed unapproved fee rejected. Do not equate wageCoin field with an hourly wage or credit player a wage.

## Combat income: separate physical source from defeat

rewardEngine.inferCoinReward uses finite coinValue, otherwise level*3 except construct. entityFactory.createEnemy currently does not retain options.coinValue. seedEntities contains 17 explicit enemy seeds including non-purse-bearing Brush Hare, Sootwing Bat, Barkboar, Ridge Ibex, Mirecrest Heron, deer, bear and lynx, plus raiders. Current rewardEngine tests explicitly expect 3 Coin from a level-one Reward Hare. This is inherited automatic cash generation, not a sustainable wage.

Recommended policy (E0): wildlife, plant life, natural beasts and ordinary constructs yield zero direct cash absent a specifically authored physical source; recover and sell actual material lots via existing recovery system. Purse-bearing raiders or explicitly documented monetary rewards may have nonnegative safe-integer Coin amounts, not a level multiplier. Commission/bounty payment belongs to its own payer/claim authority, not a second implicit defeat payment. Do not assume all creatures with raider family carry cash. Before runtime revision trace population/seed/battle/persistence projection, audit full authored species cash authority, determine how explicit reward survives save/reopen, and check natural journey economics and exactly-once reward tests. Do not tune combat difficulty or grant items to replace lost currency. No blanket reward edits in this pass.

## Household and lodging boundaries

| Illustrative working day | Income | Food + shared housing equivalent | Surplus before other expenses |
|---|---:|---:|---:|
| Low ordinary | 30 | 25 | 5 |
| Mid ordinary | 40 | 25 | 15 |
| Upper ordinary | 50 | 25 | 25 |
| Traveler, bought bread/pottage/flask + common inn25 | 40 | 55 | -15 |

The household 25 is illustrative, not a runtime debit (food15–25 and shared housing5–10 E0). 5/15/25 per paid day means 100/34/20 paid days to accumulate Rose Gold500 and 2000/667/400 for a Finger10000, rounded up. A modest cottage target10000–30000 Coin is 667–2000 paid days of 15 surplus, excluding dependents, downtime and financing. This illustrates why stable household cooking/sharing and traveler lodging differ; no simulated consumption, rent, employment, or bank introduced. Candidate common room20–30 and private50–100 remain E0; do not charge safe recovery by default. No actual ordinary daily earnings proven; wage scale remains 30–50 illustrative, not proficiency entitlement.

## Closeout and next bounded task

No runtime/data version change; source/recipe/shop counts and currency ratios preserved. This is a source-backed design audit, not executable validation of proposed prices. Next: implement the narrowly scoped tending fee and paid-record test tranche above, then separately review explicit combat cash authority and natural affordability before any removal of fallback. Resume iron/steel/flux/hardware and linked gear valuation after selected monetary work; no recipe expansion, new occupations, housing charges, banking, minting, physical cash, or broad FFXI cleanup.


## Data95 tending fee implementation

New hires now cost4 Coin. The existing assignment.wageCoin records the prepaid fee and accepts exactly 4 or historical12; no migration, refund, repeated debit, or new assignment field. Completion continues using the paid value and existing deterministic boundary. Existing seed and harvest yields unchanged; gross contribution per delegated cycle now2 before other costs (prior -6). Cultivation system0.3.1; Data95, State22/Account5 unchanged. Tests extend the real routine UI/save flow for current4 and constructed prior12 paid record, duplicate, exact/insufficient funds, invalid fees, completion event, save/reopen and no replay. Exact CI pending; no local run due DNS. Combat cash authority remains the next separate audit.


Exact Data95 373073a Check49449337664 job152218586246 PASS987/987 including both paid4/12 reopen paths and invalid-fee rejection, audit/census/benchmark/sample PASS; R1 49449337708 PASS; R2 49449337577 retained natural Thornwall blocker only; DEV1 and trade PASS. M2c validated. [Next combat cash-source audit](M2_COMBAT_CASH_SOURCE_AUDIT.md) records snapshot and route dependencies; no combat payout changed yet.
