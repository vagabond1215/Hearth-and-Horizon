# Thread Handoff

> Repository: `vagabond1215/ffxi-text-rpg` only. Follow AGENTS.md; refresh actual main, recent changes, PRs and exact CI.

## Checkpoint

```text
Product:       0.1.4-prealpha
Package:       0.1.4-prealpha
Account Save:  5
Game State:    23
Data:          101
Benchmark:     3
```

2026-12-17: inspected 48ecc0eaa5078ed76e30240aa3d7ca5c0edc0bea; all five workflows PASS. G5c4c preview shares successor checkpoint.

## Current assignment — ACTIVE

Geography-first UI/map/road update; G5c4c preview implemented, provisional only.

## Validation

48ecc0e Check 50181845994 job154756508980 PASS 1128/1128; R1 50181846003, R2 50181845886, Mistmere 50181846103, Pages 50181844198 PASS. No open PRs.

G5c4c isolated read-only browser preview in docs/map-pilots/brasshaven-knowledge-preview.html and brasshavenKnowledgePreview.mjs. Uses actual checked-in spatial/frontage JSON, explicit synthetic arrival/acquainted knowledge, separate district/sector/street/POI/identity/occupation/route allowlists; projected map and mutually exclusive Nearby/Area/Streets directories, Current Situation and inspection-only response. Street index lines explicitly not physical road or travel grants. No persistence, clock, live runtime imports or action dispatch. Address review marks tenancy, building scale and freight access unverified; Foundry interior retained. Connector JS verified arrival one sector/no POI, acquainted one merchant without identity, no routes; three Node tests authored. Browser visual/interaction review not executed; no local checkout. Preview is opt-in static HTML, not a live game feature. Exact successor CI pending.

## Completed this pass

Knowledge projection, static preview, access review and three tests.

## Open blockers

Exact successor CI and browser visual review pending. Geometry, vehicle access, tenancy, bridge and shore not approved. No E4 or First Playable acceptance.

## Next bounded action

Next bounded G5c4d: verify exact successor Check and browser preview manually or hosted browser harness, correct knowledge leaks/layout issues; review candidate map and decide geometry adoption boundary before L2 persistent knowledge. Keep vehicle turning, building scale, tenancy, bridge and shore unresolved; no live movement or ecology expansion.

## Deferred ecology

Further creatures, husbandry, capture-kit journey, Archive locality, pearl processing and economy/pacing remain deferred. Seven advanced activation gates intact.

## Continuity

AGENTS, DEVELOPMENT_DIRECTION, WORLD_IDENTITY_AND_CONTENT_POLICY, ROADMAP, VERSIONING_AND_RELEASE_ROADMAP, GEOGRAPHY_AND_STARTING_WORLD_PLAN, SETTLEMENT_SECTOR_PLAN, WORLD_MACRO_TOPOLOGY, PROCEDURAL_GEOGRAPHY_REFERENCES and EXECUTION_PIPELINE govern. Existing canonical data and service snapshots remain constraints, not new runtime owners. Map must present known facts only; no implicit travel from touching geometry.

## Standard Restart

Read AGENTS, handoff, pipeline and geography/sector authorities; verify exact main CI. Next bounded G5c4d: verify exact successor Check and browser preview manually or hosted browser harness, correct knowledge leaks/layout issues; review candidate map and decide geometry adoption boundary before L2 persistent knowledge. Keep vehicle turning, building scale, tenancy, bridge and shore unresolved; no live movement or ecology expansion.
