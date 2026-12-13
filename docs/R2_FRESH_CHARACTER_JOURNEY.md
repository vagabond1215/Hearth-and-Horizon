# R2 — Fresh-character journey and blocker ledger

**Scope:** 0.1 Integrated Gameplay Prototype. Assess the actual first Brasshaven/Redstone route, not a feature-count milestone. No gameplay repair, schema change, content expansion or product promotion in R2. R1 is complete at exact runtime SHA `8c831b9bae03b3651d21702a9c33f51dcab873fd`; 937/937 engineering tests, all nine browser checks, Pages, no browser diagnostics, zero horizontal overflow at measured widths. [R1 report and screenshots](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/49029706551/artifacts/16640865241).

## R2 detailed work

| Unit | Player outcome and evidence |
|---|---|
| R2.1 | Fresh throwaway browser, local profile, original character; record starting location, introduction and initial cues |
| R2.2 | Discover Marshal Varric Stone using normal Look Around/Explore, approach and greet; record number of actions, feedback, and alternative goals |
| R2.3 | Claim and equip the prospector tool and accept Copper for the Ring; observe requirements and feedback |
| R2.4 | Travel to South Redstone Reach using exposed navigation/time actions; observe interruption and actual arrival |
| R2.5 | Face manageable encounter, inspect attack/wait/recovery feedback, observe consequence; do not force victory or inject health |
| R2.6 | Mine copper, finish work, inspect inventory, return, discover/use forge and smelt the ingot |
| R2.7 | Deliver credited commitment and inspect persistent progress and follow-on ambition; save and reopen |
| R2.8 | Record the actual results, actionable UI blockers, untested downstream outcomes and a manual uncoached session protocol |

## Reproduction

After installing the optional pinned browser tooling described in R1, run `npm run browser:journey`. The R2 workflow uses Ubuntu 24.04 and Node 24, independently of the R1 smoke. It shares only startup/cleanup and reporting infrastructure with R1 and uses a new isolated browser context. All progression uses ordinary rendered controls; no storage writes, console commands, direct engine calls or fixture injection. A scripted route is **E3 reachability**, not an uncoached E4 playtest. Stop at the first blocked stage; later stages are NOT RUN. Use exact SHA, screenshots, actual rendered controls, Journal cards, recent feedback, location, time, and resource readouts. Bounds (16 discovery actions, 8 travel attempts, 80 combat iterations) are diagnostic, not game-design thresholds. A locator failure alone does not establish a game defect: inspect recorded visible UI before classification.

## Human observation (outstanding)

Invite a player unfamiliar with the implementation, using a disposable browser profile and non-real passphrase. Explain only the premise and input conventions visible on screen; do not disclose the intended copper route or supply hints. Ask them to choose a goal and narrate confusion, perceived options, cost/risk, progression and motivation; record active minutes, fictional days, backtracks, steps, accomplishments and reasons for stopping. Target the roadmap's 60–120 minute study only after first blockers are fixed; early stop is valid evidence. Never classify an automated probe as human evidence. Do not promote to First Playable.

## Evidence / blockers

R2 scripted probe implemented; exact run not yet observed. Human session NOT RUN. Prior known safety limitation: reversible local prototype passphrase storage, use throwaway credentials only; no production authentication claim. Record blocker severity and reproducible UI sequence here after run. R3 audits reachable controls and structure, R4 prioritizes evidence-based repairs. Do not begin R3/R4 automatically.

## Observed results and selected repair
Initial run 49034624741 failed field preparation after a false orientation pass: the test scoped preparation too broadly. Check 49034624729 and R1 smoke 49034624671 passed. Partial guided Thornwall browser play confirmed travel and gathering completion blockers. See [R4.1 repair and evidence ledger](R4_1_ACTIVITY_PROGRESSION_REPAIR.md). R2 not complete; independent human play still not run. Corrected probe and Thornwall regression (`npm run browser:thornwall`) pending.

## R4.2 retest
[Save integrity and connectivity ledger](R4_2_SAVE_INTEGRITY_AND_CONNECTIVITY.md). On 9440cb5bdaafd958178adac5fb9a51a24b8812b1, R2 49070517145 extended Thornwall all 14 stages PASS, including actual post-combat save/reopen. Brasshaven orientation still FAIL because probe revisits unrelated guild office. Harness corrected; next results pending. Merchant connectivity and manufacturing remain blocked; independent human acceptance NOT RUN.
