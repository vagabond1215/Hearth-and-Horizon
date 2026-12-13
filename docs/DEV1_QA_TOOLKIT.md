# DEV1 — Developer and QA toolkit

Approved 2026-12-13. Run `HEARTH_HORIZON_QA=1 npm run serve` on loopback only; ordinary serve and static deployment default to disabled. The explicit server overrides the default false runtime module, not a query string or gameplay switch. QA uses its own account/session keys and bounded persistent diagnostic log; normal saves are untouched. This is a local prototype test boundary, not a server-side anti-cheat/security system.

Commands: `/dev help`, `/dev giveitem <canonical ID or exact quoted name> [1–99]`, `/dev heal` (idle living character only), `/dev win` (active battle, canonical finalization and rewards), `/dev log`. Item grants use canonical inventory/capacity, explicit QA provenance and atomic refusal. Forced victory leaves actual ecology and corpse state intact; immediate semantic events are marked developer source and excluded from Chronicle. No automatic recovery, new clock, arbitrary state editor, enemy balancing or schema changes.

Run `npm run browser:thornwall:qa` for the separate assisted browser probe. It grants two hides through the rendered omnibox only, then uses ordinary travel, workshop, production and delivery controls, checks 68 gil and save/reopen. Its evidence is QA-assisted integration (not E3/E4). Keep the original unassisted Thornwall probe and artifacts unchanged as an honest reachability record; a defeat is not itself a defect. Natural economic access to hides remains unverified; evaluate appropriate commission access and trade path later. Do not require the artisan to personally hunt every ingredient. No phase promotion. Assisted manufacturing proof satisfies the engineering dependency for selecting T1, without closing natural access or player acceptance gates.

Deferred tools: removeitem, givegil, setlevel, setskill, spawn, teleport, settime, inspect and panel. Do not expand without bounded need.

## Exact runtime evidence

Runtime `fd72cfb40f05cd04eb1b5775ecd05097563453e2`: Check 49159707349 PASS 957/957, including DEV1 tests; R1 49159707428 PASS; R2 49159707341 overall FAIL (natural Thornwall), Brasshaven PASS, DEV1 assisted step PASS all 20/20 journey stages with no diagnostics; artifact 16695970037. Shared hunt stage name denotes hide grant only in QA scope. Actual binding (210s), tanning (295s), stitching (258s), delivery +68 gil and reopen all passed after the single grant. Forced win tested in engine encounter (not a separate population-backed browser victory). No local execution or E4. No version change. See rolling handoff.
