# Thread Handoff

> Repository: `vagabond1215/ffxi-text-rpg` only. Follow AGENTS.md and refresh actual main/exact CI.

## Checkpoint

2026-12-14. Starting exact main `3f4a1641c53e28ce5cce818f99799ebce80d78e8`; [previous M1 handoff](https://github.com/vagabond1215/ffxi-text-rpg/blob/3f4a1641c53e28ce5cce818f99799ebce80d78e8/docs/THREAD_HANDOFF.md). Data94 runtime `bb1c7c44621c4e34ee0dbb41970afd035e70379a`; documentation successor records monetary calibration. No open PR at start. Resolve actual main.

```text
Product:       0.1.4-prealpha
Package:       0.1.4-prealpha
Account Save:  5
Game State:    22
Data:          94
Benchmark:     3
```

First Playable NOT ACCEPTED.

## Current assignment

**M1 canonical currency validated; M2 first staple calibration Check/R1 validated, evidence correction successor CI pending.** User directs focus on currency and incidental removal of unused FFXI reference material only. [Monetary system](MONETARY_SYSTEM.md), [M2 evidence](M2_STAPLE_CURRENCY_CALIBRATION.md). Coin=Cold Iron3g=1; Brass5, Silver50, Rose Gold500, Gold Finger10000, Mythril Crown5000000. Ordinary Coin/Finger display, Crown reserved; one wallet.coin safe integer. No new currency item, wage/lodging system, bank or mint. No recipe expansion.

## Validation

- Exact starting Data93 [Check49361454648](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49361454648) job151909391462 PASS983/983; repository audit/census/bench/sample PASS. R1 49361454668 PASS. R2 49361454814 job151909496758 natural Thornwall Barkboar loss and DEV1 assisted visible victory stop; other steps PASS including scripted journey, T2a leather, T2d copper/recycling, T2e natural wire unitPrice16. No monetary defect demonstrated by those two combat stops. No E4; mechanics-scale NOT READY diagnostic. Prior M1 guard PASS, 505 files scanned/55 matching wallet/monetary references (historical/fixtures included).
- Data94 runtime `bb1c7c44621c4e34ee0dbb41970afd035e70379a` Check49364263495, R1 49364263561, R2 49364263837 initially in progress. Two new focused price/batch tests; exact successor check needed. Local repository DNS unavailable historically, connector hosted validation only. No Data94 pass claimed at initial checkpoint.
- Data94: commodityTradeCatalog0.4.0/catalog4, resourceItems0.4.0/catalog3, regionalResourceItems0.3.0/catalog6, ingredientLuxuryProductionItems0.2.0/catalog2, shops0.4.11/catalog11. Account5/State22 unchanged. No product bump.

## Completed

- Twelve live quote pairs: bread6/10, water4/8, ration12/20, Sweetroot3/5, Crown Rye2/4, Field Pea3/5, rock salt2/4, thyme2/4, rye flour3/5, hearth loaf7/10, pea meal4/6, pottage6/12. NPC purchase is paid to player, sale charged by NPC/reference. Existing 6 stocked IDs repriced consistently; 6 without retail stock remain without stock. Generic provisions use existing shop fallback construction; generic bread distinct from rye loaf. Global baseline removes former small regional premiums; future regional supply/demand not implemented. Source cap/regen, durations, batch inputs/outputs, value added and household budget analysis in M2 doc. All previous 17 metal/fuel quote numbers unchanged. Valuation ledger80 rows29 live/51 candidates; 143/252/54 source/production/chain and 14 method candidate inventories unchanged. Census254 recipes/processes.
- Preserve current 12 Coin cultivation fee pending paid-amount schema/validation decision; 3–5 provisional callout, currently commercial crop loses6 relative to seed and fee. No real wage/lodging mechanic implemented. Safe recovery time-based free, lodging targets E0. Ordinary8h 30–50/day comparison not guaranteed. No change to commission/transport/combat money rewards or property anchors.
- Removed two obsolete currency-specific recovered reference entries (Mug money description and inherited money-find trait) from `js/text/data/legacyRecoveredData.js`; active lexical guard no longer excludes it. Historical source snapshots remain. No broad FFXI purge, stable IDs/other content untouched.
- Updated monetary authority, T3 valuation ledger Coin headers, profile/version, handoff/pipeline and current docs.

## Open blockers

- Refresh actual Data94 exact Check/R1/R2, resolve directly related failures only. Known Barkboar loss remains legitimate; DEV1 assisted visible victory stop requires separate combat evidence if repeated, no unrelated combat tuning.
- Actual daily earning, finite demand, shop stock, living expenses, paid lodging/ordinary employment not implemented/calibrated. Candidate delegation fee3–5 versus live12 needs exactly-once and persisted paid-fee review. Combat money source level fallback not normal wages; inspect before changing. Generic water flask price includes container/distribution; no refill model. Existing gear costs and canonical value0 remain outside M2.
- Historical raw FFXI data remains archival; remove unused currency references opportunistically when verified, not broad cleanup. Existing saves State21 unsupported per pre-alpha policy; State22 unchanged.

## Next bounded action

Refresh exact main and CI; correct M2 quote/ref regressions only. Next monetary pass: audit actual service/commission/transport/combat cash-source and daily wage affordability, decide coherent paid tending fee and persisted assignment authority before changing fee, document lodging and household budget gaps without inventing paid services. Then resume existing iron/steel/flux/hardware and linked gear resource valuations, with user-selected currency priority and no new recipes/stock. No banking/minting or new income loops until selected. Update handoff/pipeline each pass.

## Continuity

Preserve AGENTS, [development direction](DEVELOPMENT_DIRECTION.md), [world policy](WORLD_IDENTITY_AND_CONTENT_POLICY.md), [roadmap](ROADMAP.md), [version protocol](VERSIONING_AND_RELEASE_ROADMAP.md), [pipeline](EXECUTION_PIPELINE.md), [trade architecture](TRADE_AND_WORKSHOP_ARCHITECTURE.md), [monetary authority](MONETARY_SYSTEM.md). T3 0–200 independent mastery, conventional <=100, flexible examinations40–60/90–110/165–185, formal apprenticeship, separate rank/registration/facility, reflected logarithmic clamp and performance saturation, Mythic accomplishment. Lodestone receptive/conductive but weaker than forge steel; Enchanting independent. Prior detailed trade evidence in immutable M1/earlier handoffs.

## Standard restart

Continue Hearth & Horizon exclusively in `vagabond1215/ffxi-text-rpg`. Read AGENTS and handoff/pipeline/required authorities, refresh actual main/exact CI, execute next bounded task, record actual evidence and blockers. No deferred recipe expansion, no repeated closed audits.

Exact runtime bb1c7c44 Check49364263495 job151919471733 PASS985/985, R1 49364263561 PASS. Exact documentation checkpoint 114a46fe09ab01ff7fe8045d380bb05008434142 Check49364722114 job151921144907 PASS985/985, repository audit/census/bench/sample PASS, R1 49364722345 PASS. R2 49364722123 in progress at inspection. Connector returned errors during attempted writes; refreshed actual main and verified coherent committed changes rather than overwrite. Independent before/after shop offer inspection: 147 records, identical item ID order; 25 offers across six reviewed stocked IDs (4 bread,11 water,7 ration,1 rye,1 pea,1 thyme). Six reviewed goods have no retail offer. No stock expansion.
