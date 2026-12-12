# Thread Handoff

> Repository scope: `vagabond1215/ffxi-text-rpg` only. Repository evidence beats conversation memory.

```text
Product:       0.1.0-prealpha
Package:       0.1.0-prealpha
Account Save:  5
Game State:    21
Data:          82
Benchmark:     3
```

## Current decision
On 2026-12-12 user approved maturity-based rebaseline from former 0.9.500.2 to 0.1.0-prealpha (Integrated Gameplay Prototype). First Playable unaccepted. Product labels changed only; account/save/data/benchmark contracts and gameplay behavior preserved. Historical gameplay codename: Ironspine Warden Trust Circuit. Current phase roadmap: [ROADMAP.md](ROADMAP.md). Current queue: [EXECUTION_PIPELINE.md](EXECUTION_PIPELINE.md).

## Evidence and continuity
Pre-rebaseline main: `ef12c76903aab4837d36f44d50aa2270712b88e4`. Hosted Check [34997881890](https://github.com/vagabond1215/ffxi-text-rpg/actions/runs/34997881890) and Pages succeeded on that head (2026-09-15). Q1 freeze had 936/936 tests; this is historical, not proof of browser/human acceptance or this rebaseline's validation. First rebaseline commit 099228929aa2a337b01cfde82574b442f040c615: Check 49027188720 passed Repository Audit, failed two stale product-number assumptions (manifest display regex and historical simulation substrate gate); Pages succeeded. Follow-up reconciles display assertions and makes the historical engineering gate depend on identity/schema/system evidence, not product-number ordering. Its exact-head Check 49027345193 and Pages 49027343716 passed (937/937 tests). No production game behavior or authored content changed. Git history and permanent records retained.

## Current bounded work — R1 (ACTIVE)
R1 plan and repeatable real-browser harness: [R1_BROWSER_RUNTIME_BASELINE.md](R1_BROWSER_RUNTIME_BASELINE.md). First browser workflow 49029639114 blocked on Playwright installation (Ubuntu 26.04 unsupported); corrected to Ubuntu 24.04, retry pending. Exact-head Check and browser evidence required. Use a repository-capable environment with Node 24+ and ordinary browser. Verify current main, run npm run check, serve via npm run serve and open the active DOM app in a clean throwaway browser profile. Capture launch, console, viewport, storage behavior, runtime evidence and blockers. Use local test credentials only; existing local password encoding is reversible. Do not alter real saves. If tools cannot execute, mark BLOCKED rather than simulating results. Return with an exact SHA and evidence. R2 fresh-character journey is queued, not authorized by this handoff alone.

## Deferred
Q2 Crownfields allocation (not started), world-edge, combat, production, locality, social depth and census expansion are preserved but not active. See [historical handoff](https://github.com/vagabond1215/ffxi-text-rpg/blob/ef12c76903aab4837d36f44d50aa2270712b88e4/docs/THREAD_HANDOFF.md) and [historical pipeline](https://github.com/vagabond1215/ffxi-text-rpg/blob/ef12c76903aab4837d36f44d50aa2270712b88e4/docs/EXECUTION_PIPELINE.md) for exact detail. No new schema migration or engine rewrite. Maintain deterministic time, single owners, provenance, original world and scope discipline.
