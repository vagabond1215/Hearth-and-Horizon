# Thread Handoff

> Repository: `vagabond1215/ffxi-text-rpg` only. Follow AGENTS.md and refresh actual main/exact CI.

## Checkpoint

2026-12-14. Inspected exact main `46ce05ec662c74f8050f0ba759764fddbedbf0ee`; Data96 / State23 cash implementation validated in focused tests and ordinary trade; stale version assertion corrected in successor. [Previous handoff](https://github.com/vagabond1215/ffxi-text-rpg/blob/99b55ba04082aa748224e901003443cb10b128ac/docs/THREAD_HANDOFF.md).

```text
Product:       0.1.4-prealpha
Package:       0.1.4-prealpha
Account Save:  5
Game State:    23
Data:          96
Benchmark:     3
```

First Playable NOT ACCEPTED.

## Current assignment

**M2e combat cash IMPLEMENTED; focused E2 and natural trade E3 PASS, full Check stabilization pending.** [Combat cash authority](M2_COMBAT_CASH_SOURCE_AUDIT.md), [monetary system](MONETARY_SYSTEM.md), [service audit](M2_SERVICE_INCOME_CALIBRATION.md). User currency focus, incidental unused legacy currency cleanup only. Coin=Cold Iron3g=1, Brass5, Silver50, Rose Gold500, Gold Finger10000, Mythril Crown5000000; wallet.coin only. No new recipes/stock/income systems.

## Validation

- Exact prior Data95 `373073a` Check49449337664 job152218586246 PASS987/987 incl paid4/12 reload tests; R1 PASS, R2 natural Thornwall failure only. Exact inspected main `99b55ba` [Check49451744712](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49451744712) job152226632206 PASS987/987, audit/census/bench/sample PASS; [R1 49451744648](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49451744648) PASS; [R2 49451744710](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49451744710) job152226632473 FAIL only known natural Thornwall hunt, all other scripted/DEV1/T2a/T2d/T2e PASS. No E4.
- Exact Data96/State23 46ce05ec662c74f8050f0ba759764fddbedbf0ee: Check49452688332 job152229821433 audit PASS, tests994/995; all eight new cash tests PASS, sole failure tests/socialRequirementAuthority.test.js:60 stale state.version22 vs23, census/benchmark/sample skipped. R1 49452688420 PASS; R2 49452688425 job152229821925 FAIL only known natural Thornwall hunt; scripted, DEV1, T2a, T2d, T2e PASS. Actual T2a wallet17+25=42, hides40, remaining2, 166 actions, zero interventions; T2e wire0->16, remaining wire1, 73 actions, zero interventions. Corrected social test to canonical VERSION.gameState (exact version independently pinned in pipeline test); no runtime or schema/Data change. Exact successor Check pending. No local execution claimed.
- 80 valuation records29 live/51 candidate, 17 metal/fuel and12 staple quote pairs,147 shop offers (25 across six reviewed stocked IDs), 143/252/54 source/production/chain, 14 method candidates, census254 recipes/processes retained.

## Completed

- Enemy factory retains coinValue (default0 only when omitted), rejects malformed authored amount. Four fixed raider purses9/15/9/9; 12 natural templates and dummy0. Existing seed/battle projection preserves primitive, reward settlement uses exact safe sum before any economy/XP/ecology/body mutation. Resolved reward record Coin checked against defeated snapshot. State23/Data96 deliberate current-schema contract; no State22 migration; enemyEntity0.5.0, battleRewards0.8.0, activeBattlePersistence0.7.0.
- Updated prior stale wildlife reward tests and current schema version assertions. Ordinary journey projected Thornwall20 before water8, five surplus resin lots instead of four (+25 rather than +20) to cover two hides40 without substitute cash; reserve one lot. Natural wire expected0->16. Preserve commissions, prices, EXP, ecology, physical recovery, no combat tune. Observed E2 cash tests and E3 trade outcomes PASS as above.
- Earlier tending quote4 validated, prior paid12 accepted within current schema; no additional debit/refund. Existing finite commissions18–92, seven fares unchanged. No new wage/lodging systems, banking or minting.

## Open blockers

- Natural Barkboar hunt known legitimate loss; not a currency defect. First Playable not accepted.
- Exact corrected successor Check pending; parent sole failure stale social test version assertion, no observed monetary failure. Census/benchmark/sample skipped on parent. Natural trade funding proven on parent.
- Iron/steel/flux/hardware and linked wood/fiber/adhesive/gear values outstanding; manufactured starter gear canonical value0 and retail below material cost. No new recipes.

## Next bounded action

Refresh actual main/exact corrected successor Check/R1/R2; reconcile remaining directly related failures only. If clean, execute next selected existing iron/steel/flux/hardware valuation tranche: audit existing resource/production/merchant pairs and input/output economics, revise coherent bounded bid/ask set, no recipes/stock or new mastery systems. Preserve E0/E2/E3 distinctions and known natural hunt blocker; no maturity promotion.

## Continuity

Preserve AGENTS, [development direction](DEVELOPMENT_DIRECTION.md), [world policy](WORLD_IDENTITY_AND_CONTENT_POLICY.md), [roadmap](ROADMAP.md), [version protocol](VERSIONING_AND_RELEASE_ROADMAP.md), [pipeline](EXECUTION_PIPELINE.md), [trade architecture](TRADE_AND_WORKSHOP_ARCHITECTURE.md), [monetary authority](MONETARY_SYSTEM.md). T3 0–200 independent mastery, conventional <=100, flexible examinations40–60/90–110/165–185, formal apprenticeship, independent rank/registration/facility, reflected logarithmic clamp and performance saturation, Mythic accomplishment. Lodestone receptive/conductive but weaker than forge steel; Enchanting independent. Prior detailed evidence retained in Git history.

## Standard restart

Continue Hearth & Horizon exclusively in `vagabond1215/ffxi-text-rpg`. Read AGENTS and handoff/pipeline/required authorities, refresh actual main/exact CI, execute next bounded task, record actual evidence and blockers. No deferred recipe expansion, no repeated closed audits.
