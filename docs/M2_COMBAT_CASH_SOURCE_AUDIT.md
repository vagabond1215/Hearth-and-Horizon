# M2d combat cash-source audit (Data95)

2026-12-14. Exact inspected main `373073a7879ea334172f3843ade3f6fef502b1cd`. Bounded source and hosted evidence audit, not runtime payout implementation. [Monetary authority](MONETARY_SYSTEM.md), [service and income calibration](M2_SERVICE_INCOME_CALIBRATION.md). First Playable NOT ACCEPTED.

## Data95 closure

[Check49449337664](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/49449337664) job152218586246 PASS987/987, fail0; repository audit, census, benchmark and sample PASS. Log explicitly passes both 4/12 paid-fee reopen/completion and invalid paid-fee rejection tests. [R1 49449337708](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/49449337708) PASS. [R2 49449337577](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/49449337577) job152218585539 FAIL only retained natural Thornwall hunt step; scripted, DEV1 assisted, T2a ordinary trade, T2d and T2e natural wire PASS. Actual wire sale before3 ->19, unit16. No new money regression or independent E4. Local execution unavailable; evidence from actual hosted run.

## Current authority chain and defects

| Stage | Actual owner and behavior | Required change for implementation |
|---|---|---|
| Authored encounter | seedEntities.createSeedEnemies: 17 templates; ecology species reference 16 distinct IDs in ecologyCatalog, regionalEcologyExpansion, headwaterEcology and ironspineEcology | Author fixed carried cash for four eligible raider templates, zero for others; no blanket species/family payout. Ecology breadth is not encounter breadth. |
| Entity | entityFactory.createEnemy retains expValue, lootTableId, identity, level but discards options.coinValue | Explicit nonnegative safe integer coinValue default0; reject supplied invalid values rather than floor, clamp or coerce. |
| Projection | gameState initial seeds; enemyEncounterProjection refreshes seeds, invoked by npcWorldProjection on revival | Existing projection is sufficient; no second persistent enemy registry. |
| Entry | populationEncounterEngine resolves species.encounterTemplateId and calls startEncounter; other encounters also use startEncounter on state.enemies | Preserve IDs/source metadata; population tracking does not debit until victory. |
| Battle | combatActionEngine.startEncounter spreads seed with encounter-specific ID; battleEngine.refreshCombatant spreads entity into combatant | coinValue will travel as a primitive snapshot, independent of later seed refresh. |
| Save/reopen | playerDerivedState strips root enemies, JSON preserves activeBattle; save.loadCharacter checks schema before revive; revive invokes npcWorldProjection then refreshes root player | Validate required coinValue on enemy combatant at load/save. Never regenerate it from current seed for an already-started encounter. |
| Settlement | combatTurnEngine.finalizeCombatState detaches ended combatants, calls rewardEngine if unresolved; rewardEngine currently uses finite coinValue floored/clamped else level*3 except construct | Replace implicit fallback with exact snapshot sum; reject malformed individual or aggregate before any wallet/population/EXP/resource mutation. Existing planCoinCredit guards safe integer wallet and overflow. |
| Once-only evidence | battle.rewards.resolved prevents repeat; sourcePopulationConsumed guards ecological debit; body/recovery separate | Preserve all ownership; extend persisted reward validation for resolved Coin amount and guard consistency as appropriate, no retroactive credit. |

activeBattlePersistence currently validates combatant IDs/type/resources/combat caches/timeline but neither coinValue nor resolved monetary reward. Malformed finite coinValue is presently silently rounded/clamped. A malformed negative value could otherwise offset a valid purse in a multi-enemy sum, hence per-enemy checks are needed. Existing generic reward replay and wallet preflight must be preserved. No new combat timeline, inventory purse, stochastic drop roll, separate wallet or bounty service.

## Complete authored seed payout matrix

All 17 seed definitions currently omit coinValue. The present nonconstruct fallback uses level x3. Proposed fixed initial values are E0 until implemented and validated, not observed carried purses. The four raider amounts preserve previous payouts deliberately to isolate wildlife removal; they are individually authored provisional purse amounts and do not scale automatically with enemy level. No raider socioeconomic simulation implied.

| Seed encounter | Family/ecosystem | Level | Current fallback Coin | Proposed explicit Coin |
|---|---|---:|---:|---:|
| Training Dummy | construct/neutral | 1 | 0 | 0 |
| Brush Hare | hare/beast | 1 | 3 | 0 |
| Mossback Goblin | goblin/raider | 3 | 9 | 9 |
| Redfang Raider | redfang/raider | 5 | 15 | 15 |
| Redstone Burrower | burrower/vermiform | 1 | 3 | 0 |
| Ashcap Scavenger | goblin/raider | 3 | 9 | 9 |
| Sootwing Bat | bat/beast | 3 | 9 | 0 |
| Starfen Rootling | rootling/plantoid | 1 | 3 | 0 |
| Reedmask Acolyte | reedmask/raider | 3 | 9 | 9 |
| Vaultwing Bat | bat/beast | 3 | 9 | 0 |
| Elderwood Barkboar | barkboar/beast | 4 | 12 | 0 |
| Redstone Ridge Ibex | ridge-ibex/beast | 4 | 12 | 0 |
| Mirecrest Heron | mire-heron/bird | 4 | 12 | 0 |
| Headwater Red Deer | red-deer/beast | 5 | 15 | 0 |
| Ironspine Snowhorn Ibex | ridge-ibex/beast | 5 | 15 | 0 |
| Ironspine Cliff Bear | bear/beast | 6 | 18 | 0 |
| Ironspine Froststep Lynx | lynx/beast | 6 | 18 | 0 |

12 natural cash-paying templates would go to zero, plus the already zero dummy. Four explicit purse-bearing encounter templates retain their old numerical amount. Current 17-template hypothetical one-victory-each sum171 Coin ->42 (not a daily income rate or repeatability claim). No other ecological species gains a purse just by classification. Natural resource opportunities and provenance remain unchanged; actual materials must be recovered/sold. Rare treasure, bounty claims and distinct corpse inventory remain deferred; bounty belongs to commitment payer and not a second implicit victory credit.

## Actual route affordability and known fixture dependencies

| Journey | Exact current evidence / existing assertion | Expected after proposed payout change (not yet observed) |
|---|---|---|
| Thornwall Sweetroot/ordinary field encounter | commission20, hare3, wallet23; browserJourney merchant stage explicitly asserts23 before water8; save journey regression asserts23 at victory/re-finalization/reopen | wallet20; water8 still affordable, leaves12 before actual resin sale; update exact fixture23->20, retain actual purchase and sale checks. |
| Brasshaven field/copper/wire | hosted natural wire sale 3->19 at16; script walks, fights, recovers, gathers, returns, smelts, draws, sells one wire without buying material | 0->16, no money prerequisite evident in inspected scripted path; verify fresh E3, no injected cash. |
| Brasshaven copper commission | 36 Coin authored, copper ingot NPC bid22; existing delivery is finite provenance-sensitive | Reward stays36; no automatic change to contract, actual route or travel costs. |
| Natural population hunt | populationEncounterEngine test: hare availability8->7, creates one body; rewardEngine test expects hare3 | Coin0; retain exact population consumption, body and EXP; explicitly assert wallet unchanged. |
| Recovery flow | playerDangerRecoveryFlow expects Burrower wallet increase then exactly-once; body extraction blocked until proper tool | Wallet unchanged; retain XP, body, tool gating and injury/recovery. |
| Assisted Thornwall | DEV1-assisted manufacturing passes on Data95; known natural Barkboar step fails | Keep separate assisted and natural evidence; no tuning boar or granting substitute cash/hides to make green. |

Inspected rewardEngine, populationEncounterEngine, playerDangerRecoveryFlow, playerSaveJourneyRegression and browserJourney fixtures. Search index returned no results in prior inspection, so this is not a claim of exhaustive test-reference discovery. Before implementation perform targeted repository scan for coinValue, wallet.coin, reward.coin, hardcoded 23 and victory money assertions; correct only affected expectations, not unrelated prices. No natural post-change income/affordability claim yet. Ordinary shop, transport and lodging costs stay as calibrated. Existing hunting recovery bids beyond the reviewed commodities remain valuation candidates; no guarantee of daily hunting wage or finite merchant demand.

## Selected next bounded implementation recommendation

- Single canonical enemy coinValue integer default0, fixed seed values above. Retain exactly one wallet and existing aggregate credit path; no denomination-specific reward.
- New required persisted enemy snapshot value is a real Game State contract change. Recommended Game State23/Data96, Account5/Benchmark3/product unchanged, deliberate version/revision/test/doc sync. Pre-alpha State22 saves are unsupported after a required-field bump under existing protocol; no blind migration or silent backfill. Do not claim old Data95 save compatibility across this proposed bump. Prior paid12/4 assignment semantics still valid in new schema. If avoiding schema invalidation is selected instead, design and explicitly test a narrow alternative before coding; do not silently choose a missing-field fallback.
- Validate each defeated enemy value, safe aggregate and wallet before any mutations; reject missing/invalid/overflow; preserve defeat/victory and exactly-once logic. Ensure save/reopen active raider and wildlife snapshots, finished reward evidence, altered template not repricing an in-progress battle, and root enemy re-projection. Reject negative, fractional, string, null/missing, nonfinite and unsafe values. Tests use real authored templates, mixed enemies, duplicate finalization, overflow with population/EXP/body unchanged, no physical loot auto-grant.
- Update exact current-schema assertions and affected ordinary journey expectations; run hosted Check, R1, R2 and natural wire/trade; do not count seeded E2 as E3. Investigate any new cash-related blocker, not unrelated combat balance.
- No implementation yet; exact Data95 remains unchanged. Subsequent iron/steel/flux/hardware, then linked wood/textile/adhesive/gear pricing; no recipes, stock expansion, new incomes, banking or minting.



## Data96 / State23 implementation

Factory retains required nonnegative safe integer enemy coinValue; default0 when omitted by author, explicitly malformed inputs rejected. Four authored purses9/15/9/9, all other seeds0. Existing battle spread preserves primitive snapshot; reward uses validated exact sum before wallet/EXP/ecology/body changes. Persisted resolved victory Coin must match defeated snapshot sum. State23 is deliberate required-field contract change, no migration; State22 saves unsupported. Current product/account/benchmark unchanged. Added mixed enemy, invalid values, aggregate/wallet overflow, root reprojection vs saved snapshot, active/completed reopen, malformed save and replay tests. Updated real journey assertions: Thornwall20 before water8, ordinary hide trade now needs five surplus resin lots (+25) instead of four (+20), giving projected42 before 40 hide purchase (retain one resin lot). Wire expects0->16. No combat difficulty or prices changed. Exact CI pending, no local execution (DNS). Next reconcile evidence and fix only related regressions before material valuations resume.

## Data96 observed validation and test correction

Exact Data96/State23 46ce05ec662c74f8050f0ba759764fddbedbf0ee: Check49452688332 job152229821433 audit PASS, tests994/995; all eight new cash tests PASS, sole failure tests/socialRequirementAuthority.test.js:60 stale state.version22 vs23, census/benchmark/sample skipped. R1 49452688420 PASS; R2 49452688425 job152229821925 FAIL only known natural Thornwall hunt; scripted, DEV1, T2a, T2d, T2e PASS. Actual T2a wallet17+25=42, hides40, remaining2, 166 actions, zero interventions; T2e wire0->16, remaining wire1, 73 actions, zero interventions. Corrected social test to canonical VERSION.gameState (exact version independently pinned in pipeline test); no runtime or schema/Data change. Exact successor Check pending.


## Data96 closure

Exact Data96 corrected runtime d19fb7d9db0ea8b95d889ace2395092522687d39 Check49454210342 job152234987579 PASS995/995, repository audit/census/benchmark/sample PASS; R1 49454210376 PASS; R2 49454210362 job152234987592 FAIL solely the advanced natural Barkboar hunt, scripted/DEV1/T2a/T2d/T2e PASS. Latest observed hare skinning legitimately yields no material in one run; natural trade run visibly retained one Wild Rabbit Hide. These are prior-route observations, not new dedicated hunt acceptance. Currency implementation fully validated at corrected runtime; user selects independent introductory hunting validation next. No price or runtime change.
