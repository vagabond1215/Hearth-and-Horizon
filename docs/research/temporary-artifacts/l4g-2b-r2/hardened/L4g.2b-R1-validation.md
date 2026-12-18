# L4g.2b-R1 engineering validation • 2026-12-18

Local review only, Windows LF, Node v24.14.1, codex/l4g-2b-corridor-review on a98c51cc63094ed52e1e2079595b25c0ecf58f26. Remote main matched that base. No open PRs observed. Hosted Check 50243077486 covers the base only. Local main and backup remain at 0000bbd0. No commit or push.

## Contract and coverage

In scripts/engineeredRoadPilot.mjs, inspectCorridor returns null for invalid width, failed center alignment or a failed sampled strip. Success returns the center metrics object (including length, maxGrade and profile). The double negation in createProjection.consider is correct and unchanged. The local centerline cap is 20 percent. Outer strips use the inspector's separate 1000 percent cap. This is sampled terrain screening only.

The new fixtures exercise a flat pass versus 30 percent grade with unchanged cell flags, 14.99/15/15.01 degree contact in both directions, 12 m of continuous contact across splits in both paths, a useful departure after about 6.08 m of contact, and malformed or degenerate proposals rejected without graph changes. Geometry validation belongs to projection. Low-level overlap and shortest-path helpers assume valid inputs.

## Candidate order and limits

planSecondaryRoads visits districts in input order. Rounded vertex ownership selects primary vertices. Only different-route pairs 25–90 m apart qualify. Stable ascending straight-line distance preserves route and vertex enumeration order for ties. Each district tries at most 40 pairs and stops after two accepts. Each acceptance immediately changes the graph for later overlap and shortest-path tests. There is no global savings ranking, backtracking, interior endpoint search or bent alternative search. Early short chords can preempt better ones. Expanded district boxes can exclude feasible paths. The 15 degree and 10 m overlap limits and dual 10 m / 15 percent savings gates remain provisional. No useful Iron Quay alternative surfaced in this search. This does not establish infeasibility. Generator unchanged.

## Local runs from review root

- node --test tests/settlementRoadNetwork.test.js tests/brasshavenSpatialPilot.test.js passed 22/22 in 1424.1366 ms. See focused-tests.txt.
- npm.cmd run check exited 0. Audit passed, 1159/1159 tests passed in 48897.4446 ms, census, benchmark and benchmark:sample completed. See check.log.
- npm.cmd run hardening exited 0. Lifecycle 2/2 and benchmark:sample passed. See hardening.log. All three test runs had zero failures, cancellations, skips or todos. No unrelated failures. Benchmark samples have no hard performance thresholds.
- node scripts/previewSettlementRoadNetwork.mjs --out-dir docs/research/temporary-artifacts/l4g-2b-hardened/run-1 and again with run-2 exited 0. Use fresh paths for repeats. Omitting the option creates a unique brasshaven-preview-* directory under the working directory. Exclusive writes protect prior files.

Both runs matched the corrected files byte for byte. See invariants.log, preview-hashes.csv, original-hashes.csv, preview-1.log and preview-2.log.

- JSON SHA-256 83066479E1FA6ED525807E68587E98785B2D0A296247B2763FA96ACA0D520FDF
- SVG SHA-256 B1B86FE4CC7B24E7EE6B03D709DE74C870845CE938226E1F9C8C84B8FB4CE595

Direct baseline comparison preserved all five primary source routes and the 50 m Market Ring proposal (138.76 m saved). Six redundant attempts rejected, including both original Iron Quay chords (87.54 and 88.46 m overlap). Focused spatial checks preserved 91 addresses, 19 POIs, five authored portal relationships and ten directional links. 38 nodes, 38 segments, two junctions, zero unresolved centerline overlaps, zero legal movement edges introduced. All turning statuses remain unresolved.

incoming.diff captures the previously uncommitted correction. source.diff covers the full tracked delta from HEAD including the updated handoff. Separate baseline, corrected and hardened ZIPs distinguish evidence generations. Baseline reports and previews came from the sibling validation checkout. No change to runtime or canonical sources. Conditional review remains open for a decision. No human acceptance, hosted patch result, turning clearance or L4g.3 authorization.
