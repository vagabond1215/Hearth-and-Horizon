# Thread Handoff

> Repository: `vagabond1215/ffxi-text-rpg` only. Follow AGENTS.md and refresh actual main/exact CI.

## Checkpoint

2026-12-14. Inspected exact main `373073a7879ea334172f3843ade3f6fef502b1cd`; Data95 tending fee validated. Documentation-only combat cash-source audit follows. [Previous handoff](https://github.com/vagabond1215/ffxi-text-rpg/blob/373073a7879ea334172f3843ade3f6fef502b1cd/docs/THREAD_HANDOFF.md).

```text
Product:       0.1.4-prealpha
Package:       0.1.4-prealpha
Account Save:  5
Game State:    22
Data:          95
Benchmark:     3
```

First Playable NOT ACCEPTED.

## Current assignment

**M2 tending fee VALIDATED; combat cash-source audit COMPLETE (E0 recommendation; payout unchanged).** User directs currency focus and incidental removal of unused FFXI reference material only. [Monetary authority](MONETARY_SYSTEM.md), [staples](M2_STAPLE_CURRENCY_CALIBRATION.md), [service and household audit](M2_SERVICE_INCOME_CALIBRATION.md). Coin=Cold Iron3g=1; Brass5, Silver50, Rose Gold500, Gold Finger10000, Mythril Crown5000000; one safe integer wallet.coin; Coin/Finger trade display, Crown reserved. No new paid gameplay or recipe expansion.

## Validation

- Exact inspected main [Check49365145363](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49365145363) job151922656885 PASS985/985, repository audit/census/bench/sample PASS; [R1 49365145249](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49365145249) PASS.
- [R2 49365145098](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49365145098) job151922909546 FAIL only known natural Barkboar hunt; scripted, DEV1 assisted manufacturing, T2a unassisted market, T2d copper and T2e natural wire sale all PASS. Prior intermittent assisted failure did not recur. No new monetary regression, no E4. Exact 5b44a00 Check49424770039 job152134159953 PASS985/985, R1 49424769971 PASS, R2 49424769974 retained Thornwall blocker only; DEV1 and trade passed. Exact Data95 [Check49449337664](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49449337664) job152218586246 PASS987/987 incl both paid-fee reopen cases and invalid fee rejection; audit/census/bench/sample PASS. R1 49449337708 PASS; R2 49449337577 job152218585539 FAIL retained natural Thornwall blocker only; DEV1 and trade passed incl wire3->19 at16. Documentation successor CI pending; no local execution claimed.
- Data95 changes only the existing tending fee/paid validation and cultivation0.3.1. State22 and Account5 unchanged. 80 valuation records, 29 live/51 candidate; 17 metal/fuel and 12 staple quote pairs; 147 shop offers unchanged in count, 25 across six reviewed stocked IDs. 143/252/54 source/production/chain inventories, 14 method candidates, census254 recipes/processes.

## Completed

- Reconciled exact-head CI and R2 blocker. Read actual transport, commitment, delegation, reward, enemy creation, training, recovery and home payment authorities. 21 explicit commission Coin rewards 18–92, seven scheduled fare services; no ordinary employment or paid lodging authority demonstrated. Preserved all prices.
- New hires pay4 Coin, existing accepted paid12 assignments stay valid; strict paid fee whitelist4/12, no additional debit/refund or new field. Focused tests cover fresh/exact/insufficient balance, duplicate requests, active/completed reopen at4/12, completion event amount and invalid fee rejection. Historical paid12 fixture is simulated, not an imported old save.
- Confirmed wildlife cash fallback level*3, construct exception, explicit coinValue read but createEnemy does not preserve option; reward test expects hare3. Recommend no direct wildlife cash unless authored physical explanation, explicitly authored purse-bearing reward; projection/persistence audit before change. Keep actual recovery/provenance and combat balance.
- [Combat cash audit](M2_COMBAT_CASH_SOURCE_AUDIT.md): all 17 seed templates/16 distinct ecology-backed IDs, factory/projection/battle/save/reward chain and actual journey dependencies. Propose fixed 9/15/9/9 Coin for four raiders, zero for 12 natural creatures and dummy; no automatic level payout. Current 23-Coin Thornwall pre-shopping would become20, water8 affordable; natural wire 3->19 would become0->16. These are projected, not validated post-change. Proposed State23/Data96 for required persisted enemy coinValue; no runtime change.
- Household/wage/fare affordability comparisons recorded; no paid inn, rent, salary, cash generation, bank or currency item implemented. No further legacy removal warranted in reviewed surface.

## Open blockers

- Natural Barkboar journey remains blocked; combat balancing outside currency scope. First Playable not accepted.
- Combat cash runtime not changed; next implementation needs explicit safe integer snapshot/aggregate authority, State23 decision and new ordinary journey evidence. Daily income and finite demand not simulated; household and lodging quotes E0.
- Iron/steel/flux/hardware and linked wood/fiber/adhesive/gear values outstanding; manufactured starter gear canonical value0 and retail below material cost. No new recipes/stock.

## Next bounded action

Refresh actual main and exact CI. Implement only the [combat cash snapshot tranche](M2_COMBAT_CASH_SOURCE_AUDIT.md): explicit nonnegative safe integer enemy coinValue, zero default, authored four fixed raider purses, no wildlife cash, preflight aggregate before any mutation; required persisted snapshot and deliberate State23/Data96 contract (pre-alpha, no automatic migration), exactly-once/save tests, update affected actual browser wallet assertions. Preserve XP, body/recovery, ecology, combat, commissions and other prices. Verify Check/R1/R2; isolate known Barkboar failure. Then existing iron/steel/flux/hardware and connected gear economics. No new wages/lodging, banking/minting or recipes.

## Continuity

Preserve AGENTS, [development direction](DEVELOPMENT_DIRECTION.md), [world policy](WORLD_IDENTITY_AND_CONTENT_POLICY.md), [roadmap](ROADMAP.md), [version protocol](VERSIONING_AND_RELEASE_ROADMAP.md), [pipeline](EXECUTION_PIPELINE.md), [trade architecture](TRADE_AND_WORKSHOP_ARCHITECTURE.md), [monetary authority](MONETARY_SYSTEM.md). T3 0–200 independent mastery, conventional <=100, flexible examinations40–60/90–110/165–185, formal apprenticeship, independent rank/registration/facility, reflected logarithmic clamp and performance saturation, Mythic accomplishment. Lodestone receptive/conductive but weaker than forge steel; Enchanting independent. Prior detailed evidence retained in Git history.

## Standard restart

Continue Hearth & Horizon exclusively in `vagabond1215/ffxi-text-rpg`. Read AGENTS and handoff/pipeline/required authorities, refresh actual main/exact CI, execute next bounded task, record actual evidence and blockers. No deferred recipe expansion, no repeated closed audits.
