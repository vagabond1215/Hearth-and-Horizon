# Thread Handoff

> Repository: `vagabond1215/ffxi-text-rpg` only. Follow AGENTS.md and refresh exact main/CI.

## Checkpoint

2026-12-14. Starting exact main `65c1b37e888470554c6dbbf9a567977cc6effcfe`; [prior monetary/trade handoff](https://github.com/vagabond1215/ffxi-text-rpg/blob/65c1b37e888470554c6dbbf9a567977cc6effcfe/docs/THREAD_HANDOFF.md). No open PR at inspection. Audit checkpoint `874b43d5760b0da598d3491f2cd5dbbe46d7d602`; M1 migration `fb2d772c9eb770e83ec4be15f7f1c56d5e4db71f`; this documentation successor updates the current contract. Resolve actual main on restart.

```text
Product:       0.1.4-prealpha
Package:       0.1.4-prealpha
Account Save:  5
Game State:    22
Data:          93
Benchmark:     3
```

First Playable NOT ACCEPTED.

## Current assignment

**M1 canonical Coin wallet and monetary naming implemented; exact successor CI and related regression reconciliation ACTIVE.** [Monetary authority](MONETARY_SYSTEM.md). Coin=Cold Iron3g=1; Brass5, Silver50, Rose Gold500, Gold Finger10000, Mythril Crown5000000 (500 Fingers). Ordinary quotes Coin/Finger, Crown reserved. T3 existing resource/value pass C validated and paused before iron/steel. No recipe expansion.

## Validation

- Exact Data92 Check [49348534965](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49348534965) job151863047941 PASS979/979, repository audit/census/benchmark/sample PASS; R1 49348535080 PASS; R2 49348535084 job151863185933 sole known natural Thornwall Barkboar loss, remaining steps including natural copper wire unitPrice16 PASS. Mechanics-scale NOT READY diagnostic; no maturity promotion.
- Connector code search incomplete (zero matches flagged incomplete); local git ls-remote DNS failed. Added read-only monetary reference audit and test at `874b43d5760b0da598d3491f2cd5dbbe46d7d602`; hosted Check [49359211448](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49359211448) job151901314856 PASS980/980. 503 scanned source/config/test files; 101 matching monetary/wallet records. Six secondary keys only in canonical wallet constant, dedicated persistence fixtures and archival `data/characters.js`, `data/vendors.js`, `js/ui.js`; active entry `js/main.js` imports text runtime. Inspect `node scripts/auditMonetaryReferences.mjs` output for source paths. Audit is lexical, not proof of all dynamic behavior.
- M1 runtime `fb2d772c9eb770e83ec4be15f7f1c56d5e4db71f` initial Check [49360716121](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49360716121) job151906753937 FAIL at repository audit: six current Game State22 header contracts stale (README, handoff, pipeline, roadmap, system catalog, version roadmap). Tests skipped. This successor corrects those headers; exact successor Check/R1/R2 must be inspected. No M1 test pass claimed yet.
- New tests: pure Coin debit/credit bounds, sale overflow no inventory removal, invalid wallet buy refusal, strict one-key persistence, all seven legacy keys rejected and unsafe amount rejected, active legacy reference guard. Existing transaction and fixture names updated from audit. No local execution, hosted evidence only.

## Completed this pass

- M1 Game State22/Data93 replaces the inherited seven-field wallet with `wallet.coin` only; live item value/price/quote/wage/reward fields use Coin names; scheduled transport uses currencyId `coin`. Numeric values and purchasing power unchanged. Non-negative safe integer validation and pure credit/debit preflight prevent unsafe wallet arithmetic. Old current-schema saves are intentionally incompatible under the established pre-alpha contract; no migration or duplicate balance. Item schema6, commodity trade catalog3, shop catalog10, route catalog11. Historical legacy data remains archived and the active runtime reference guard excludes only the explicit legacy reference data file. No new recipes, stocks, coins as physical items, bank or treasury mechanics. Check pending after current version documentation correction.
- Migration is one atomic runtime commit; no item IDs, prices, recipe quantities, source, shop stock, denomination ratios, monetary weights, or economic benchmarks changed. Preflight shop sale before removal, shop buy before storage, reward before ecology/EXP, commitment before delivery, transport before fare and restore on failed booking, cultivation before delegation. No timer or new persistent runtime owner; pure wallet helper. Guard active runtime references, archived original legacy sources preserved. Current save schema strict; do not invent backward compatibility.
- Price ledger remains68 records17 live/51 candidates, source/production/chain143/252/54, method candidates14, census254 union. No broad occupational conversion or new content.

## Open blockers

- Exact successor validation, stale assertions/imports possible after wide field rename; correct related failures only. Do not treat legitimate Barkboar loss as defect. Previous local DNS remains unavailable.
- Old Game State21 saves not supported under pre-alpha policy. No automatic conversion; account envelope5 unchanged. No proof of natural M1 E3 yet.
- Economic calibration remains open: bread10–12 vs E0 5–10, fictional daily wage and lodging targets not tested; crafted starter gear canonical value0 and ingredient costs above retail, actual commodity stock/demand absent. T3 skill bands E0, no actual independent 0–200 path.

## Next bounded action

Refresh exact Game State22/Data93 main and Check/R1/R2; inspect logs, fix M1 regressions only. Confirm active runtime monetary reference guard and all current schema save/load, reward, transport, cultivation and trade checks. Once M1 technically reconciled, next user-selected M2 staple food/wage/lodging calibration against existing source/recipe quantities/time and actual shops/rewards. Then iron/steel/flux/hardware, connected timber/cloth/adhesive and finished gear pricing/resale/affordability, precious metals/lodestone and remaining trades in bounded units. No recipe expansion or banking/minting/physical coin inventories until separately selected. Update pipeline/handoff each pass.

## Continuity

Preserve [development direction](DEVELOPMENT_DIRECTION.md), [world policy](WORLD_IDENTITY_AND_CONTENT_POLICY.md), [roadmap](ROADMAP.md), [version protocol](VERSIONING_AND_RELEASE_ROADMAP.md), [pipeline](EXECUTION_PIPELINE.md), [monetary system](MONETARY_SYSTEM.md), [occupational qualifications](T3_OCCUPATIONAL_QUALIFICATIONS.md), [mastery bands](T3_MATERIAL_TECHNIQUE_MASTERY_BANDS.md), [Grandmaster](T3_GRANDMASTER_CRAFTSMANSHIP.md), [trade architecture](TRADE_AND_WORKSHOP_ARCHITECTURE.md). 0–200 independent mastery, conventional <=100, flexible exams40–60/90–110/165–185, formal apprenticeship, Mythic accomplishment separate, reflected logarithmic clamp and separate performance saturation. Lodestone receptive/conductive, weaker than forge steel; Enchanting independent. Prior evidence in [Data92 handoff](https://github.com/vagabond1215/ffxi-text-rpg/blob/65c1b37e888470554c6dbbf9a567977cc6effcfe/docs/THREAD_HANDOFF.md).

## Standard new-thread restart prompt

Continue Hearth & Horizon exclusively in `vagabond1215/ffxi-text-rpg`. Read AGENTS.md and handoff/pipeline/required authorities. Refresh actual main/exact CI. Execute next bounded task; preserve scope and design. Record actual validation/blockers and update handoff/pipeline. No repeated closed audits or deferred recipe expansion.

M1 stabilization: exact d64b2df Check49361114146 job151908158385 repository audit PASS, 974/983 tests PASS, nine stale assertions failed (six old Game State21 assertions, two version assertions in one historical gate, one item schema5 assertion, one lower-case Coin text expectation). All new wallet/reference guard tests passed. Corrected these exact expectations, no monetary behavior change. Exact successor validation pending.
