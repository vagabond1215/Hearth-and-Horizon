# M2 monetary calibration: ordinary purchasing power

2026-12-14. Data94 first staple calibration. [Monetary authority](MONETARY_SYSTEM.md) governs denominations, monetary accounting and circulation. No currency exchange, physical change, banking, new occupations, recipes, stock, combat balance, or enforced household expenses introduced. Existing pricing is per gameplay item/portion, not a kilogram of food; physical mass, satiety and full household provisioning are not calibrated.

## Selected live quote tranche

| Existing item | Prior reference/retail Coin | NPC purchases | NPC sells/reference | Stock evidence |
|---|---:|---:|---:|---|
| Loaf of Bread | 10–12 | 6 | 10 | Four existing offers |
| Flask of Water | 8–10 | 4 | 8 | Existing offers; flask plus distribution, not bulk water |
| Travel Ration | 20–22 | 12 | 20 | Existing offers |
| Elderwood Sweetroot | 6 | 3 | 5 | No new offer |
| Crown Rye | 5 / shop8 | 2 | 4 | Crownfields Produce Exchange |
| Field Pea | 6 / shop10 | 3 | 5 | Crownfields Produce Exchange |
| Redstone Rock Salt | 7 | 2 | 4 | No new offer |
| Mountain Thyme | 7 / shop11 | 2 | 4 | Existing Slatewater offer |
| Crown Rye Flour | 14 | 3 | 5 | No new offer |
| Crown Rye Hearth Loaf | 28 | 7 | 10 | No new offer |
| Field Pea Meal | 15 | 4 | 6 | No new offer |
| Herbed Field Pea Pottage | 32 | 6 | 12 | No new offer |

Explicit uniform quotes are an initial normal-market baseline; existing regional 2 Coin premiums on some provisions are removed for this tranche, not evidence of equal transport costs. Dynamic regional stock/acceptance, prices, demand and merchant working capital deferred. Sell value independent of acquisition value, ordinary noSell/keyItem restrictions preserved. Generic shop goods use existing shop fallback item construction; do not pretend they are canonical manufactured goods. No equivalence between generic bread and the provenance-bearing rye loaf. No price changes for previously reviewed metal/fuel stock, equipment, transport fares, commission or combat rewards. Ledger80 records,29 live/51 candidate. Current CSV headers use Coin.

## Actual recipe economics

| Existing recipe | Duration | Inputs (units) | Outputs (units) | NPC purchase proceeds input→output | Retail reference input→output |
|---|---:|---|---|---:|---:|
| Mill Crown Rye Flour | 180s | 2 rye | 2 flour | 4→6 | 8→10 |
| Bake Crown Rye Hearth Loaf | 240s | 2 flour, 1 rock salt | 2 loaves | 8→14 | 14→20 |
| Grind Field Pea Meal | 150s | 2 field pea | 2 meal | 6→8 | 10→12 |
| Cook Herbed Field Pea Pottage | 210s | 1 meal, 1 thyme, 1 salt | 2 portions | 8→12 | 14→24 |

All batches add gross value vs selling inputs directly; no individual conversion has output NPC bid above input retail reference. Full rye chain 2 rye + salt, 420 active seconds, raw retail reference12 → output bid14 (2 Coin gross difference only if all inputs can actually be bought, which is not currently true); raw bid6→14, +8 for production. Pea chain 2 peas +2 thyme+2 salt, 150+2×210=570s, produces4 pottage; raw bid14→24 (+10), theoretical retail 10+8+8=26 →24 (negative2). Labor, tools, station access, fuel, transport, waste and merchant limits not priced in gross margins. Do not extrapolate 7-minute batch returns into automatic daily wages. Existing recipe fuel/water not separately consumed; no recipe expansion. Salt and thyme downstream consumers outside these chains still require future valuation review.

## Source constrained earning bounds

Actual source parameters in ecologyCatalog/regionalEcologyExpansion; gatheringWorkEngine uses base gather60s/unit and forage45s/unit (before skill speed), subject to source supply, appearance/tool/route and capacity constraints.

| Source | Initial capacity | Regeneration | Bid/unit | First full 8h, theoretical gross upper bound | Replenishment-only 8h gross bound |
|---|---:|---|---:|---:|---:|
| Crown Rye Strip | 12 | 3/90min | 2 | 54 | 30 |
| Field Pea Row | 10 | 2/75min | 3 | 66 | 36 |
| Rock Salt Pan | 7 | 1/90min | 2 | 24 | 10 |
| Mountain Thyme Slope | 7 | 2/60min | 2 | 46 | 32 |
| Sweetroot Patch | 6 | 1/30min | 3 | 66 | 48 |

Bounds use cap + floor(480 min/interval)*regen, or regen only; require prompt collection, full access and sale of every unit. Initial reserve drawdown is not renewable wage. Sources in separate regions cannot be summed without travel/time costs. Discrete boundary timing can affect realized units. No claims of observed daily income, finite market demand, salaried job or permanent wage loop. Candidate ordinary working day 8 fictional hours for comparison only (not game time acceleration rule), ordinary 30–50 Coin/day = 3.75–6.25/h; apprenticeship 25–50, experienced50–90, Journeyman75–150, Master150–300, specialist300–750 remain E0 gross wage/contract targets, not guaranteed by rank. The replenishment-only bounds for rye/pea broadly support the ordinary range but salt is lower and thyme/sweetroot require collection/market access. Price from availability and use, not progression rank. Future wage review must use complete day including travel, search, facility time, provisioning and demand.

## Actual payment evidence and budget consequences

- Sera Talwin: two field Sweetroots, existing 20 Coin reward, same inputs bid6, commission premium14 before return travel; travel 1800s each way plus base90s gathering and local approach. Contract is finite/provenance-sensitive, not automatic repeat daily earnings.
- Copper commission36 unchanged. Combat rewards presently derive from enemy coinValue or a level-based fallback; this is a separate inherited cash-generation policy, not an economic wage. No change in M2; audit actual authored enemy cash/reward sources and differentiate animals from purse-bearing enemies before changing rewards, with natural journey continuity.
- Cultivation: one Sweetroot propagation input, two fictional days, 15min base preparation, 10min tending, 3 roots harvested. Bid3 each →9 gross, seed opportunity3 →6 before labor. Existing delegated tending costs12 Coin for a scheduled ten-minute task, not an ordinary worker's hourly wage. At current price a purely commercial delegated plot returns -6 Coin relative to seed plus fee. This is currently a convenience/time-saving expense (or useful for a provenance commission), not a self-sustaining agricultural enterprise. A provisional 3–5 Coin minimum callout would permit 1–3 gross net per cycle before other costs; at 4 Coin, net2. Do not change live12 blindly: persisted delegation validation requires exact current wage, and existing tests/contract depend on it. Future bounded fee change needs accepted paid amount preserved for existing assignments or explicit schema decision and exactly-once checks. No new cash generation.
- Safe settlement recovery is currently time-based without a monetary debit in campaignRecoveryEngine. Home infrastructure uses materials/time; no verified paid inn/night rental contract in this inspected surface. Keep common lodging20–30, private room50–100 as E0 service quotes; no invented charges.
- Example 40 Coin working day: bread10 + pottage12 + purchased flask8 =30, leaves10. Common inn20–30 every night would exceed the remaining budget; daily purchased meals and inn stays describe travelers, not stable commoner households. For ordinary households consider E0 target 15–25/day food including home-cooked staples (not mandated per item), 5–10/day shared housing equivalent, remaining for clothing, tools, reserves. No new expense/satiety/tax system. At 40 Coin/day income and illustrative 25 living expenses, 15/day surplus implies about 667 paid days to save 1 Finger; at 50 gross/day, 200 gross days per Finger. Rose Gold500 represents significant savings; Finger10000 major capital; Crown5000000 institutional reserve. Do not change denomination ratios.

## Legacy currency cleanup

Remove the recovered reference-only Mug entry describing theft of old money and the inherited money-find trait from legacyRecoveredData.js; historical Git snapshots and unrelated raw source tables remain, no original abilities added. Active text runtime guard no longer needs the legacyRecoveredData exclusion. Current monetary design uses Coin only. User authorizes incidental unused FFXI-reference cleanup, not broad legacy deletion.

## Validation and bounded next step

Starting exact Data93 Check49361454648 job151909391462 PASS983/983, repository audit/census/bench/sample PASS; R1 49361454668 PASS. R2 49361454814 job151909496758 known Barkboar loss plus DEV1 assisted Thornwall encounter did not end in visible victory; natural leather, copper/wire and scripted journey pass. No currency regression demonstrated from those stops; investigate only if evidence links to monetary behavior. No First Playable acceptance.

Data94 runtime bb1c7c44621c4e34ee0dbb41970afd035e70379a, focused quote and batch tests, exact validation pending at initial inspection. No new save fields or schema bump. Next reconcile exact Data94 checks, then bounded monetary wage/fee/reward and household-lodging authority review: candidate delegation fee3–5, actual payment/fare/commission and combat cash sources, staple price effects and affordability; avoid new lodging/wage gameplay without explicit selection. Resume existing resource/gear value revision after monetary anchor review, not recipe expansion.

Exact runtime bb1c7c44 Check49364263495 job151919471733 PASS985/985, R1 49364263561 PASS. Exact documentation checkpoint 114a46fe09ab01ff7fe8045d380bb05008434142 Check49364722114 job151921144907 PASS985/985, repository audit/census/bench/sample PASS, R1 49364722345 PASS. R2 49364722123 in progress at inspection. Connector returned errors during attempted writes; refreshed actual main and verified coherent committed changes rather than overwrite. Independent before/after shop offer inspection: 147 records, identical item ID order; 25 offers across six reviewed stocked IDs (4 bread,11 water,7 ration,1 rye,1 pea,1 thyme). Six reviewed goods have no retail offer. No stock expansion.
