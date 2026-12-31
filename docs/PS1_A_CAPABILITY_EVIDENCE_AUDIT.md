# PS1.a — First Playable capability and evidence audit (2026-12-31)

Status: COMPLETE, evidence/diagnosis only; PS1.b separately authorized on next owner continuation. Product/package 0.1.4-prealpha; Account Save 5, Game State 25, Data 104, Benchmark 3. No phase promotion, runtime edit, new geography, content, RNG, or schema change.

## Exact baseline and method

Inspected main `3af82b8d4e8205d2fa729d8f3e2b0dc8fd9919c2` (PS0 checkpoint), no open PRs. Recent main commits 0348c6ab (intent checkpoint), 072a1acf (sanity recommendations), 9fe758c5 (intent audit), c837f05b (village handoff), 69a8dd4e (bounded sketch), 059ae790 (matched village evidence), 3c49bec0 (G6 closeout). Exact push runs: [Check 52925002159](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/52925002159), job 163853887389, audit/tests 1413 pass/0 fail/census/benchmark/sample passed; R1 52925002219, Spatial 52925002156, Pages 52925000507 all passed. R2 52925002137/job 163853887076 and Mistmere 52925002257/job 163853887383 passed. Decoded report JSON from job logs; DEV1 and T2a complete JSON parse failed on log formatting, but intact report headers, checkpoint status fields, intervention lists and terminal proof fields were inspected. ZIP artifacts exist but not independently opened. No new local/native/browser/human execution; no Codex or Work invoked. Evidence is from exact hosted runtime, not the documentation successor.

Authorities: [ROADMAP](ROADMAP.md), [pipeline](EXECUTION_PIPELINE.md), [R2 ledger](R2_FRESH_CHARACTER_JOURNEY.md), [system catalog](SYSTEM_CATALOG.md), [manufacturing knowledge](MANUFACTURING_KNOWLEDGE_AND_RESEARCH.md), [journey source](../scripts/browserJourney.mjs), [R2 workflow](../.github/workflows/fresh-character-journey.yml). E2 = integrated/test or supplemental saved-state inspection; E3 = scripted ordinary UI reachability; E4 = independent uncoached human. PASS is bounded to actual observed criterion, NOT RUN means missing evidence, not a defect. All lanes use separate fresh profiles unless explicitly within one lane; do not combine characters. All reports humanPlaytest NOT RUN.

## Evidence lanes (all exact baseline SHA above)

R2 [job](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/52925002137/job/163853887076); artifact links below. Report checkpoints include launch/profile and scene checks, not just gameplay actions.

| Lane | Origin / continuity | Result and level | Artifact |
| --- | --- | --- | --- |
| B: ordinary R2 copper | Brasshaven Market Ring, one character | PASS 17/17, 90 actions, 0 interventions, 0 diagnostics; E3. Guide, pick, Copper for the Ring, travel, encounter/rest, mine, forge, Fine Metalwork/recipe presentation, deliver, reopen | [18313917787](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/52925002137/artifacts/18313917787) |
| L: R4 locality | Brasshaven, independent | PASS 10/10, 51 actions, zero interventions/diagnostics; E3 remembered Market Ring/Delvers crossings, guild and Foundry return/reopen | [18313861853](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/52925002137/artifacts/18313861853) |
| H: introductory hunt | Thornwall Southgate/West Elderwood, one character, sweetroot delivery before hunt | PASS 18/18, 100 actions, zero interventions/diagnostics; E3 plus read-only E2 save provenance. First Brush Hare yielded one Wild Rabbit Hide, population remaining 7, wallet 20 unchanged, body opportunity resource-000001, same retained proof | [18314500820](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/52925002137/artifacts/18314500820) |
| A: advanced challenge | Thornwall, independent | Diagnostic process success, report 24 PASS/2 NOT RUN, 154 actions, 0 interventions/diagnostics. Actual Barkboar challenge defeat HP 0; manufacturing not reached. Ordinary earlier stages E3; advanced victory FAIL (not defect finding); tannery/delivery NOT RUN. Do not count checkpoint named hunting as victory | [18313936794](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/52925002137/artifacts/18313936794) |
| Q: DEV1 | Thornwall, independent | PASS assisted, 271 actions, hide/duskcap/resin/hardwood grants, glove/garment/composite mechanics; NOT E3 full journey | [18313936788](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/52925002137/artifacts/18313936788) |
| T: T2a trade | Thornwall, independent | PASS 26/26 checkpoint fields, 187 actions, zero interventions; E3 trade/production. Earned 25 from sales, wallet 17→42→2 after 40 hide purchase, glove workshop and delivery/reopen. Commercial hide not personal hunt provenance | [18314265872](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/52925002137/artifacts/18314265872) |
| C: T2d copper QA | Brasshaven, independent | PASS 9/9, 70 actions, 2 grants (ore/reed), 7 timed jobs, clasp/salvage/remelt and persistence; assisted not E3; nested provenance E2 separate | [18313559196](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/52925002137/artifacts/18313559196) |
| W: T2e natural wire | Brasshaven, independent of B | PASS 18/18, 119 actions, zero interventions/diagnostics; E3 mine/smelt/draw/sell one for 16 Coin, retain one wire/reopen. Explicitly asserts commission NOT delivered; E2 provenance separate | [18314106333](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/52925002137/artifacts/18314106333) |
| F: natural fishing | Mistmere Canal Ward/West Starfen, independent | PASS 19/19, 196 actions, 0 interventions/diagnostics; E3 commission, gather/sell, buy rod 105, active fishing reopen, catch 1 Silverfin, 2 broth, final 3 Coin, reopen. 22 gathering jobs/22 fictional wait hours are pacing observations, not proof of player enjoyment | [18312678428](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/52925002257/artifacts/18312678428) |

Retained village E3 evidence corrected executable 1e475b3920ad2c46e1ade118f3b15a6b4aef2909/run 52652236740: 21/21, 319 ordinary actions, zero interventions; village contextual trade/ferry/workshop and reopen, not complete crafting/hunt/recovery. Prior human locality observation is limited, not E4; see [ledger](R2_HUMAN_LOCALITY_OBSERVATION.md). No current geometry dependency established.

## Requirement reconciliation

Each row inherits exact SHA, origin and ordinary/assisted/continuity classification of lane IDs above. Status concerns observable capability; the last column identifies what remains for the unified circuit or experience gate.

| First Playable criterion | Evidence / level / status | Remaining acceptance gap |
| --- | --- | --- |
| Create profile, character, enter/resume | B,H,T,W,F E3 PASS | Uncoached onboarding NOT RUN; throwaway credentials only |
| Understand opening/goals, discover NPCs and services | B,L,H,T E3 PASS scripted | Comprehension/independent goal choice NOT RUN |
| Town exploration/learned navigation | B,L E3 PASS | Human ease and alternate recovery NOT RUN |
| Accept/track/complete commitment | B,H,T,F E3 PASS | W specifically NOT RUN delivery |
| Acquire/equip supplies/tools | B pick, H knife, F rod E3 PASS | Brasshaven hunt tool sourcing and actual supply purchase in combined circuit NOT RUN |
| Travel out/return and explore | B,H,F E3 PASS | Combined route and wrong-route recovery assessment |
| Fight/legible combat decision | B,A,H E3 PASS basic encounter; A advanced victory FAIL | Decision comprehension and defeat recovery NOT RUN; no forced victory |
| Recover | B,A E3 PASS rest/field health | Ordinary recovery from defeat, interruption and missing resources NOT RUN as complete acceptance matrix |
| Personally hunt and harvest | H E3 PASS + E2 read-only saved provenance | B/W ordinary population hunt and field recovery NOT RUN; ordinary manageable encounter is not ecological harvest proof |
| Personally gather | B,H,T,F E3 PASS | Combine actual sources with remaining links |
| Useful craft/process | B,W,T,F E3 PASS; Q,C assisted only | Minimum crafting works; negative prerequisite clarity and useful output combined with resolved commitment NOT RUN |
| Buy | T,F E3 PASS | B/W market purchase NOT RUN |
| Sell | W,T,F E3 PASS | B delivery plus W sale on one profile NOT RUN |
| Actual material use/delivery/economic consequence | B delivers; W sells; T manufactures/delivers; F cooks E3 PASS | Full single-character coverage NOT RUN; material conservation, not same ingot twice |
| Persistent progression | B delivery, W retained wire/wallet and remembered recipe, H hide/provenance E3 PASS bounded; catalog reward +36 Coin, familiarity +1/respect +2 and smelt/wire proficiency gain E2/source | Explicit UI-visible skill/gear/reputation delta and actionable next ambition on combined path NOT RUN |
| Save/close/reopen | B,L,H,T,W,F E3 PASS scoped | Exact comprehensive identity/inventory/wallet/time/knowledge/task/commitment snapshot on unified route NOT RUN |
| Recoverable mistakes: wrong tool, closed shop, failed action, interruption, insufficient funds, defeat | W reference unavailable without execution; F active task reopen; A legitimate defeat, E2 focused coverage | Complete ordinary adverse-state/feedback matrix NOT RUN; no claim all are broken |
| Meaningful choices, time/risk/reward and 60–120 min uncoached | No qualifying E4, NOT RUN | PS6; no P0/P1 clearance or owner acceptance |
| One continuous fresh-character circuit covering named basics | NOT RUN; B and W intentionally diverge, H/T/F different profiles | PS5 E3 required; PS1.b chooses minimal circuit |

## Minimum crafting/access inspection (source and observed)

- [Commitment](../js/text/data/commitments.js): Copper for the Ring needs 1 ingot with smelt process provenance, reward 36 Coin and relationship gain, follow-up delay one day. [Production catalog](../js/text/data/productionCatalog.js) Smelt Redstone Copper consumes 2 ore, yields 1 ingot, forge, 300 fictional seconds, +2 metalworking. [Ecology](../js/text/data/ecologyCatalog.js) Shallow Copper Seam is a canonical South Redstone source. [Wire](../js/text/data/materialFoundationProductionCatalog.js) consumes 1 ingot, outputs 2 wire, 270 seconds, min metalworking 2, +2; [workshop operation](../js/text/data/tradeWorkshopCatalog.js) carries specialty/equipment authority separately. B/W actual UI reaches Selka Aurum guild, Craft and timed smelt, W draws and sells wire; no new recipe/workshop necessary for these demonstrated branches. Copper Trail Clasp additionally requires Starfen Reed Fiber; assisted C cannot establish natural supply. Do not require clasp or recycling for first circuit.
- [Recipe editions](../js/text/data/recipeEditionCatalog.js) includes Apprentice Metalworking forge wire; current harness observes accessible references/learn recipes/Fine Metalwork and Shape Silver Settings, and W verifies remembered wire as Discovered in Codex with “Reference required for a new start” and no execute button after leaving studio. E.6C timed knowledge pilot already completed, no mandatory new research/mastery system. Minimum recipe execution PASS; ordinary player comprehension of blocked station/tool/input/knowledge/time reasons still to validate. Not a confirmed need to alter recipe authority.
- [Market](../js/text/data/shopCatalogs.js) Market Ring General Goods sells water 8, Minor Potion 60, Field Belt 66, Traveler Boots 80 Coin. W sale 16 actual. Purchase of affordable water after earned income is a candidate, not current Brasshaven proof. Keep resource flows exact; one ingot for delivery and another for wire implies at least four naturally mined ore, subject to actual source/work constraints; do not double-spend the same input.
- [Ecology](../js/text/data/ecologyCatalog.js) South Redstone has canonical Redstone Burrower population (capacity 7). Population existence is not proof of ordinary hunt eligibility, manageable challenge, tool availability, recoverable material or useful sink. PS1.b must trace species/encounter/body/source/tool/merchant connections first; if insufficient, compare existing Thornwall circuit or an existing reachable route before proposing content. No new geography or population tuning.

## Prioritized completion queue (audit recommendations; PS1.b owns selection)

| Priority | Evidence gap / severity | Smallest next action / owner |
| --- | --- | --- |
| 1 | P1 acceptance gap, not confirmed defect: one continuous character | PS1.b choose existing circuit and verify ordinary hunt/body/knife and supply purchase links; compare Brasshaven with Thornwall only if needed. Identify exact reachable merchant, recipe and commitment; plan minimal harness extension. |
| 2 | P1 acceptance gap: mutually exclusive copper branches | PS1.b/PS4/PS5 candidate split real ore into two ingots, deliver one and draw/sell wire from another; purchase affordable useful supply from earned funds. Validate actual capacity/access and quantity, not synthetic grant. |
| 3 | P1 acceptance gap: personal hunt + recovery in same circuit | PS3/PS4: verify introductory hunt/harvest, lawful tool and actual useful sink; preserve real no-yield, defeat and provenance; repair only a reproduced blocker. No required advanced Barkboar victory. |
| 4 | P1 acceptance gap: progress and continuity | PS5: assert delivered commitment, skill/equipment/reputation delta, wallet/materials, learned recipe/routes, actionable next ambition and exact save/reopen. Include normal recoverable mistakes; no injected state. |
| 5 | P2 provisional usability/pacing risk | PS2/PS4/PS6: review discovery effort, prerequisite feedback, cost/reward and excessive repetition (Mistmere 22 jobs is not automatically a balance bug). Existing evidence may close subunits; no speculative redesign. |
| 6 | P1 acceptance evidence missing | PS6 independent uncoached 60–120 min, keyboard/narrow review, no unresolved P0/P1, owner gate. Separate from automated success. |

No confirmed current P0 or P1 runtime defect identified by this audit, but P0/P1 clearance not established. Local profile passphrase limitation remains known (use disposable profiles; production security later per roadmap, never use real credentials). Unknowns are not failures. Severity marks effect on acceptance, not a fabricated defect. No speculative geography; G1–G6 retained, M1/T1 parked, B1/B2 physical attachments unknown and B3 excluded. Next bounded unit PS1.b; no implementation or phase acceptance authorized by this audit. Native Codex only if owner elects it for a later executable change; connector-only thread must persist a precise handoff first. 
