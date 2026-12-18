# R1 — Reproducible browser and runtime baseline

**Scope:** 0.1 Integrated Gameplay Prototype. Establish E3 smoke evidence only; no R2 gameplay journey or phase promotion. Product 0.1.0-prealpha / Account Save 5 / Game State 21 / Data 82 / Benchmark 3 remain unchanged.

## Detailed plan and acceptance

| Unit | Action | Acceptance/evidence |
|---|---|---|
| R1.1 | Verify main and aggregate Check | exact SHA, Node 24, audit/test/census/benchmark/sample results |
| R1.2 | Launch actual dev server on isolated loopback port | index HTML served and active DOM bundle mounts |
| R1.3 | Fresh Chromium context, no prior state | landing screen, no account registry, console and request diagnostics |
| R1.4 | Create disposable local profile and Brasshaven character using normal UI | local profile screen, creator, introduction, character name visible; no injected storage |
| R1.5 | Enter game shell and exercise all seven primary views | visible scene, status and navigation, each view selected |
| R1.6 | Click normal Save, close tab, open fresh tab in same isolated context | same character and starting place restored; key names only, no credential/storage values exported |
| R1.7 | Capture desktop 1440x900 and narrow 390x844 | screenshots, document width/overflow metrics, navigation smoke; not accessibility certification |
| R1.8 | Record results and defects with scope and exact SHA | report.json + workflow evidence, PASS/FAIL/BLOCKED per criterion; R2 remains separate |

Use only throwaway profiles and synthetic credentials; current local password handling is reversible. Never use a real password. Do not seed game state, call gameplay engines, modify browser storage, or use developer commands to progress. Reading storage key names and DOM metrics is observation only. No human playtime/engagement claim. No external gameplay changes.

## Reproduction (Node 24+)
```sh
npm run check
npm install --no-save --package-lock=false playwright@1.56.1
npx playwright install --with-deps chromium
npm run browser:baseline
```
On non-Linux platforms omit --with-deps if platform prerequisites are already installed. Browser tooling is an optional pinned development-only install, not a production dependency. Script spawns the same server as npm run serve, chooses an unused loopback port, and cleans up browser and server. Output is ignored by git and hosted workflow artifacts are retained for 14 days. The separate R1 Browser Baseline workflow runs on main/pull requests and manual dispatch. Report excludes storage values and password-screen screenshots. Inspect screenshots and overflow/console warnings separately; uncaught browser errors, same-origin HTTP failures and failed required smoke steps fail the harness. A failed infrastructure installation is BLOCKED, not a gameplay failure.

## Evidence ledger
Pre-implementation checkpoint 5585b6e73aabbb61eee486e9d8406dec82567051: Check 49027345193 PASS (937/937 tests, audit/census/benchmark/sample), Pages 49027343716 PASS. Mechanics-scale gate remains NOT READY; informational only. Exact R1 implementation Check/browser workflow evidence must be obtained after commit. A green smoke is not a full gameplay loop, human playtest, or First Playable gate. If required smoke fails, reproduce and repair only launch/profile/shell continuity blockers in this bounded unit, or record blocker and stop; narrow layout observations enter R3/R4. 

### Infrastructure retry
Run 49029639114 was BLOCKED before browser startup: ubuntu-latest resolved to Ubuntu 26.04, unsupported by pinned Playwright 1.56.1. The browser job now pins Ubuntu 24.04; no application failure was observed on the initial attempt. Retest on exact corrective head required.

## Final R1 evidence — COMPLETE
Validated implementation SHA `8c831b9bae03b3651d21702a9c33f51dcab873fd`. Check 49029706498 PASS (937/937, audit, census, benchmark, sample); Pages 49029705386 PASS. Browser run 49029706551 PASS all nine steps on Node v24.22.3 / Chromium 141.0.7390.37 / Linux, diagnostics empty, desktop 1440x900 and narrow 390x844 both zero horizontal overflow. Starting place Brasshaven Market Ring; character and place restored on reopen. [Artifact](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/49029706551/artifacts/16640865241) has eight screenshots and report.json, uploaded successfully (not independently visually reviewed). First Playable not accepted; R2 is separate.
