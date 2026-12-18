# T2e — Copper wire drawing and ordinary trade

Status: COMPLETE (bounded engineering E2 and scripted natural E3) on exact 8f1e45d; Check and retained wire journey verified. No E4 or phase promotion. Planning snapshot `ab0ffe9c96cf62cfb2892342f57359d10969f422`; Data 87. T2d complete, First Playable not accepted. This is one bounded existing-recipe classification plus a real economic sink, not a wholesale metalworking rewrite.

## Catalog evidence and coverage

| Operation / item | Existing authority | Selected scope |
|---|---|---|
| Mine Redstone Copper Ore | `item-redstone-copper-ore`; South Redstone Reach, `source-south-redstone-copper-seam` | Retain existing gathering, tool and ordinary travel route; no new source or grant for natural browser evidence |
| Smelt Redstone Copper | `process-redstone-copper-ingot`; 2 ore → 1 ingot; 300s base, metalworking +2; grade 2 crucible melting | Already classified and verified T2d; preserve |
| Draw Copper Wire | `process-material-copper-wire`; 1 ingot → 2 `item-material-copper-wire`; 270s base, metalworking minimum 2 and +2, generic forge, no portable tool | Only newly classified operation; Smithing / Copper, proposed minimum facility grade 3, explicit `wire-drawing` capability |
| Drawn Copper Wire | Material stock; canonical value 44 gil, stack 99, no noSell flag; generic craftIngredient/processInput/construction/repair/trade sinks | Existing trade sink; no specific downstream recipe identified in inspected production catalogs, commitments or home furnishings. Do not invent a consumer to inflate coverage |
| Market sale | `poi-bastok-markets-ciqala` Tessa Rook, Market Ring Toolworks; `poi-bastok-markets-carmelide` Mae Oris, Market Ring General Goods; `shopEngine` and `canSellItem` | Use actual discovered/accessible existing shop, standard 0.5 resale rate (expected 22 gil/wire, 44 for two). No merchant stock or price edits. Natural access and transaction still need executable proof |

The raw-to-wire progression is coherent: one ordinary smelt supplies both the ingot and metalworking 2 required for drawing. The output has an executable generic sale authority, but not a demonstrated downstream manufactured use. Treat this as a stock production and commerce pilot, not a finished craft-to-equipment chain. Ordinary Brasshaven mining/smelting and separate T2d QA were already verified; the complete natural wire and sale journey has not been run.

### Facility coverage (proposed assignments, not live changes)

| Facility | Existing grade | Proposed T2e posture |
|---|---:|---|
| Market Ring Fine-Metal Studio, Selka Aurum (`poi-bastok-markets-reinberta`) | 4 | Add explicit fixed wire-drawing capability, justified as a selected fine-metal studio installation. Actual studio entry already verified; fixed drawplate is abstract facility equipment, not a new carried tool |
| Foundry Hall Metallurgy Works, Caldris (`poi-metalworks-cid`) | 3 | Leave unchanged; grade alone does not imply drawing equipment |
| Crownward Smithy, Garrik Forge (`poi-sandoria-n-mevreauche`) | 2 | Leave unchanged; ordinary heating/shaping and melting do not imply drawing |
| Home bench / other generic workshop | varies | No wire drawing authorization |

Grade 3 minimum and Selka-only explicit installation are provisional authored decisions made for this bounded pilot, not a claim that an existing drawplate was observed. They intentionally narrow the old generic forge fallback and must be validated against all actual callers before applying. If a current ordinary route depends on another forge, diagnose and author the smallest coherent facility solution; never bypass grade or capability. Silver wire (existing min metalworking 4; feeds silver settings and cloudsilver spellwire) is a distinct advanced follow-on, not part of this selection.

## Implementation work order

1. Read `materialFoundationProductionCatalog.js`, `materialFoundationProductionItems.js`, `tradeWorkshopCatalog.js`, `facilityEngine.js`, `productionEngine.js`, `settlementServiceBoardEngine.js`, `shopEngine.js`, actual local knowledge/entry and browser harness callers. Preserve identity, quantities, duration, gains, portable-tool absence, recipe availability/knowledge model and existing proficiency owner. Add one classified operation and one facility capability assignment only. No new recipe/item/save state/timer/stock model. Advance Data to 88 and catalog revision only if the actual data classification changes; update manifest/profile/version docs and stale fixtures. Product/package, Account Save, Game State, Benchmark unchanged.
2. Focused E2: from fresh character raw ore and ordinary studio entry, actual smelt earns minimum metalworking 2, actual wire work consumes one ingot and produces two wire, nested ore-to-ingot-to-wire ancestry and active-work save/reopen exactly once. Prove insufficient skill (seeded ingot), wrong capability despite sufficient grade, insufficient grade with capability, absent actual entry, insufficient materials, no mutation on reject, no generic station-tag bypass. Verify current shared service card and canonical blocker. Existing T2d assertion that wire is unclassified becomes a stale boundary assertion to replace with the new classified contract (preserve a different deferred recipe check). Review other callers before edits.
3. Prefer separate fresh-profile **unassisted** Brasshaven browser journey: ordinary Varric orientation, claim/equip mining tool, travel, gather two ore, return via known route, discover/enter Selka, smelt then draw before spending the ingot on the commission. Do not mark commission delivered on this route; keep the original commission regression intact and independent. Discover/approach a real Market Ring shop with authored catalog; sell at least one actual wire, verify wallet delta using existing sell authority and persist remaining wire and gil after save/reopen. Capture real recipe grade/capability, practice, timed work, intermediate counts, merchant and no developer interventions. If the wire or merchant path is blocked, report actual evidence; label any isolated raw-grant QA separately, not E3.
4. Exact-head Check/full tests, census, benchmark/sample, R1 and R2; retain ordinary Brasshaven commission, natural T2a trade, T2b/c/d assisted QA, natural Barkboar observed failure. No changes to combat, balance, facility bypass, or unrelated recipes. Verify actual hosted results and report local/hosted distinction. Independent E4 and natural recycling procurement remain unverified.

## Baseline and boundaries

[T2d exact engineering checkpoint 13747cb](https://github.com/vagabond1215/Hearth-and-Horizon/commit/13747cbc6a10030956edbfdc84ef62aa254e03ae): Check 969/969, R1 PASS, R2 overall FAIL solely retained natural hunt; T2d separate QA PASS. Documentation closeout parent `ab0ffe9c96cf62cfb2892342f57359d10969f422`: Check 49214825867 PASS, R1 49214825925 PASS, R2 49214825919 in progress when inspected. No new executable T2e tests run during selection. Local checkout previously unavailable due to DNS; not retested in this selection pass. Repository connector targeted inspection only; no exhaustive source graph scan outside the listed catalog families.

Defer silver wire/settings expansion, alloying, iron/steel, engineering consumers, specialist grades, dynamic commerce, T3/T4/C1 and broad content. Stop after T2e implementation/evidence handoff; no maturity promotion.

## Implementation checkpoint (Data 88)

One explicit Smithing/Copper grade 3 wire-drawing classification, fixed capability at Selka only, trade catalog revision 6. Existing recipes/quantities/proficiency/timing/tools, production engine, sale authority and persistence unchanged. Focused tests cover actual entry, grade/capability, no-mutation skill/material refusal, nested raw provenance, active-work reopen and real sale persistence. T2d boundary now checks deferred silver wire. Separate `npm run browser:brasshaven:wire` uses ordinary established mining and smelting then wire work, real Market Ring merchant discovery/sale of one wire for 22 gil, and save/reopen. Existing commission route retained. Added separate R2 artifact. Syntax screening passed; no local execution (GitHub DNS failure), exact hosted validation pending. Parent b275172 Check/R1 PASS and R2 retained hunt FAIL only. No natural wire E3 claim until actual report passes. No new product/save/benchmark contract.

## Exact hosted implementation evidence (7f26677)

Check 49216419788 (job 151407790428): audit PASS, 970/971 tests; both T2e focused tests PASS, both T2d tests PASS. Sole failure tests/pipeline.test.js:24 (88 !== 87 stale expectation); census/benchmark/sample skipped. R1 49216419763 PASS. R2 49216419750 job 151407790370: natural wire route PASS, 69 actions, Market Ring General Goods sale 22 gil, wallet 3→25, remaining wire 1 after reopen, no developer interventions, artifact 16718624976 (metadata and report log inspected; ZIP/screenshots not independently opened). All retained journeys except natural hunt PASS. E2 and scripted E3 for recorded route; not E4. Closeout remains ACTIVE until stale fixture fixed and exact validation reconciled. T3 design directive recorded separately; no runtime change in design pass.

## Fixture correction and retained evidence

Exact documentation-only head 0179d41 Check 49221127022 job 151422778585 again 970/971, same stale Data 87 assertion; R1 49221127032 PASS; R2 49221126993 job 151422778431 FAIL solely Thornwall observed-blocker step, all retained assisted and natural trade/copper/wire steps PASS, wire artifact 16721625319 (step/artifact metadata only). Corrected both Data 87 assertions (VERSION.data and describeVersion) in tests/pipeline.test.js. No runtime/Data change. Exact post-correction Check and census/benchmark/sample pending; T2e still ACTIVE for closeout.

## Engineering closeout

Exact 8f1e45d Check 49222439462 job 151426936912 PASS audit, 971/971 tests, census, benchmark and sample; mechanics-scale diagnostic NOT READY. R1 49222439527 PASS. R2 49222439588 job 151426936983 FAIL solely natural Thornwall hunt (Barkboar hunt not won in ordinary combat); ordinary Brasshaven, T2a, T2b/c/d QA and natural wire PASS. Natural wire report: 79 actions, one wire remaining after reopen, wallet 25, no developer interventions, artifact 16720824900, logs/metadata inspected not ZIP/screenshots. Focused E2 and actual ordinary E3 for recorded route; independent E4 not obtained. No further T2e work selected.
