# Execution Pipeline

> Repository scope: `vagabond1215/ffxi-text-rpg` only. Follow [AGENTS.md](../AGENTS.md).

```text
Product:       0.1.0-prealpha
Package:       0.1.0-prealpha
Account Save:  5
Game State:    21
Data:          82
Benchmark:     3
```

## Current assignment
R0 — product rebaseline and maturity roadmap (governance only). R1 — reproducible browser/runtime baseline is active; [detailed plan and evidence](R1_BROWSER_RUNTIME_BASELINE.md). Do not run future work automatically. See [ROADMAP.md](ROADMAP.md) for R1–R5 and later phase gates. See [THREAD_HANDOFF.md](THREAD_HANDOFF.md) for exact current evidence. First Playable is NOT ACCEPTED.

| Order | Unit | Status |
|---|---|---|
| R0 | Rebaseline, version reconciliation and forward plan | Complete; Check 49027345193 PASS (937/937) |
| R1 | Launch / full validation / browser baseline | Active; exact-head browser evidence pending |
| R2 | Fresh-character journey and blocker ledger | Queued after R1 |
| R3 | UI reachability and targeted cleanup audit | Queued after R2 |
| R4 | Prioritized blocker repair | Queued; select individual bounded repair from evidence |
| R5 | Browser regression, independent play and 0.2 acceptance review | Queued; user approval required |

## Preserved engineering backlog
Historical engineering checkpoint: `0.9.500.2` (Data 82), preserved at [ef12c769](https://github.com/vagabond1215/ffxi-text-rpg/tree/ef12c76903aab4837d36f44d50aa2270712b88e4). Earlier phase labels refer to engineering packets, not achieved product maturity.
Q0 and Q1 completed as engineering integrations; Crownfields Q2 is deferred, not selected. The earlier social, combat, material culture, ecology, geography, locality, release hardening and content breadth queues remain in [the historical pipeline](https://github.com/vagabond1215/ffxi-text-rpg/blob/ef12c76903aab4837d36f44d50aa2270712b88e4/docs/EXECUTION_PIPELINE.md) and individual implementation records. No previously closed packet is reopened by default. No automatic broad content expansion or arbitrary census targets. First unblock actual play; then select only relevant work.

## Restart
Read AGENTS, this pipeline, current handoff, roadmap and relevant design/architecture. Verify exact main and Check. R1 is a read/execute assessment, not authorization for R2 or fixes. If no repository-capable browser/runtime is available, report BLOCKED and preserve R1; do not infer execution from engine tests.
