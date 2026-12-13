# R4.2 — Save integrity and progression connectivity

Selected by user continuation after guided live Thornwall journey on 0.1.1-prealpha (2026-12-12). Source baseline 3ac0931919899894a925ce54da5e8666b1bfb8a8. Account disposable; no obligation to migrate test saves. Do not relax validation to make saving pass. Exact browser console warning detail not supplied; connector can read DOM, not console/storage. Live save failure confirmed, root cause unconfirmed.

## R4.1 disposition
Exact baseline Check 49045632936, R1 49045632922 and Pages 49045632527 passed. R2 49045632926 failed overall (Brasshaven orientation probe), Thornwall observed-blocker regression passed. Guided human verified return travel and Sweetroot completion at the due boundary; 20 gil and commitment credited; save/reload retained commitment, balance subsequently confirmed at 23 gil. Guided evidence is not independent E4.

## Guided evidence ledger (R2-012–033)

| ID | Severity | Observation |
| --- | --- | --- |
| R2-012 | P2 | Successful save lacked visible feedback; reload retained pending gathering and later delivered commitment. |
| R2-013 | P2 | Reach West Elderwood reverts from complete to available on returning; discovery vs current location conflated. |
| R2-014 | P1 | Character gear panel displayed 0 gil; /character and Craft show canonical 20 then 23. Source reads obsolete player.gil. |
| R2-015 | P2 | Livelihood proficiency not visible in Character. |
| R2-016 | P2 | Enemy HP/status only in recent feed or explicit battle status. |
| R2-017 | P2 | Journal recommends Field Knife during combat. |
| R2-018 | P2 | No visible retreat action; design/reachability review. |
| R2-019 | P3 | Current Activity None during battle. |
| R2-020 | Closed as clock failure; P2 feedback | Attack is instantaneous; waits 3+3 advanced 4 seconds at interrupt boundary. |
| R2-021 | P2 | Recovery 4s, fixed Wait 3s, Attack available during recovery. |
| R2-022 | P1 | Victory restores full HP without level-up; awardExperience calls refreshProgressionDerivedState which fills HP/MP. Meaningful recovery not verified. |
| R2-023 | P2 | Practice remains ready after victory without acknowledgment of prior gain. |
| R2-024 | P3 | Reward exposes resource-000001. |
| R2-025 | P2 | Experience not visible in persistent status. |
| R2-026 | P2 | Skinning finished in 90s, no yield; chance-based source confirmed, proficiency/result explanation absent. |
| R2-027 | P2 | Gloves commitment lacks recipe/workstation/source navigation. |
| R2-028 | P2 | Journal recommends generic gathering instead of active production progression. |
| R2-029 | P2 | Craft board claims no merchant while Nessa offers Shop. |
| R2-030 | P2 | Craft board no recipe planning/reference. |
| R2-031 | P1 provisional | Forester Grip Gloves production route not reachable from visible leads; further discovery not exhausted. |
| R2-032 | P1 | Shop Nessa click no visible change/error. Nessa POI poi-sandoria-s-corua has no matching shop catalog. |
| R2-033 | P0 provisional | Save failed: Check console for validation details. No console array available. Prior save remains possible; no actual data loss verified. |

## Reproduction
Bram, Human Vanguard, Thornwall. Day 1 at 09:01:30 delivered Sweetroots and saved/reloaded. Equipped Bronze Sword, traveled West Elderwood, defeated Brush Hare at 09:31:58, gained 35 EXP, 3 gil, sword skill 2/2; HP unexpectedly 48/48. Equipped Field Knife, completed skinning at 09:33:28 with no yield, Amber Resin at 09:34:13 with 1 unit, returned and found Nessa at 10:08:13, accepted Grip for the Resin Crews, shop action unresponsive. Save failed. Last live balance 23 gil. No independent human acceptance.
Added E2 diagnostic test with real saveGame/loadCharacter and named checkpoints before/after combat, resource recovery (both yield branches), gathering and Nessa commitment. Uses seeded RNG and known-POI test helpers, not acceptance evidence. Exact CI pending. Prioritize first failing checkpoint; do not claim root cause or fix until observed. Secondary confirmed wallet/healing/catalog repairs remain queued. No version/schema change in diagnostic commit.

## Diagnostic result and repair
Diagnostic commit d4fc421fcd1b6862ee559e5a0e00bca887ff413c, Check 49069325923 / job 150938986850: Repository Audit PASS, both newly added cases FAIL at post-victory equipment with `activeBattle.combatants[0].combat must match the deterministic combat cache.` Earlier stages through victory passed. Combatants were shallow copies of root entities; completed encounter retained shared equipment/progression references. Finalization now detaches terminal combatant snapshots before reward mutation, never resynchronizes already-ended battle state into current player, and reconciles current root statuses outside finalized battles. Retain historical encounter evidence and all strict validators. Also preserve current HP/MP for ordinary EXP awards (actual level-up and discipline-switch behavior unchanged); R2-022 directly related. Additional assertions check detached history through field work/commitments, repeated finalization and unchanged reward. Product patch 0.1.2-prealpha; Account 5 / Game State 21 / Data 82 / Benchmark 3 unchanged; combatTurns 0.7.1, progression 0.8.1. Repair-head validation pending. Exact browser console still unknown; no claim that original live state was recovered.

## Exact repair-head validation
540afaf7cadc62601d439630613b09fbd755d5c4: Check 49069551921 PASS (943/943, audit, census, benchmark, sample); both save checkpoint cases and non-leveling EXP regression PASS. Mechanics-scale gate NOT READY is informational, not acceptance. R1 49069551960 and Pages 49069550560 PASS. R2 49069552054 Thornwall regression PASS (raw commitment); Brasshaven FAIL at orientation with visible Enter · a guild office and Continue Exploring omitted by harness. Extended scripted Thornwall browser journey through ordinary combat, weapon/tool change, skinning (either yield), health recovery, resin gathering, supplier discovery, gloves commitment and save/reopen with location/time/HP/wallet/inventory/commitment checks. No injected domain or storage state. Harness-only change, no product version increment. New browser results pending; no independent E4.

## Extended E3 validation and disposition
Exact head 9440cb5bdaafd958178adac5fb9a51a24b8812b1: Check 49070517152 PASS, R1 49070517217 PASS, Pages 49070515906 PASS. R2 49070517145 / job 150942762714: all 14 Thornwall journey stages PASS, including post-save combat, equipment change, skinning, field recovery, gathering, Nessa commitment and actual save/reopen. Final reopened Thornwall Southgate, Day 1 10:16:05, HP 39/48; 23 gil, Field Knife, Amber Resin, credited Sweetroot and active gloves commitment retained. R2-033 reproduced save defect CLOSED (E2 and E3); R2-022 ordinary victory healing CLOSED for the tested scenario (E2/E3). No claim of repair/migration of original disposable account or independent E4. Brasshaven orientation FAIL after 16 actions: probe repeatedly greeted Brann Coil and re-entered same unrelated guild office instead of exploring onward. Harness changed to leave unrelated contacts, prioritize named guide/Journal action and continue exploration past unrelated entrances. Preserve original 16-action bound; no runtime change or acceptance claim. New exact-head validation pending. Merchant and production progression remain P1 blockers. Next bounded repair: R4.3 merchant connectivity and canonical wallet presentation, with live store purchase/sale and persistence tests. Manufacturing planning and other defects remain queued.
