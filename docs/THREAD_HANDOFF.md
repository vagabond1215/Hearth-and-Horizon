# Thread Handoff

> Repository: `vagabond1215/ffxi-text-rpg` only. Follow AGENTS.md and refresh actual main/exact CI.

## Checkpoint

2026-12-14 local date. Inspected exact main `7f4a10037fea22ad9175f046850232242e3218a4`; introductory hunt validated; user human play observation now selects locality usability before metallurgy. [Previous handoff](https://github.com/vagabond1215/ffxi-text-rpg/blob/7f4a10037fea22ad9175f046850232242e3218a4/docs/THREAD_HANDOFF.md).

```text
Product:       0.1.4-prealpha
Package:       0.1.4-prealpha
Account Save:  5
Game State:    23
Data:          96
Benchmark:     3
```

First Playable NOT ACCEPTED.

## Current assignment

**M2e and introductory hunting VALIDATED. R4 human locality usability diagnosis COMPLETE; repair next.** [Human observations and source diagnosis](R2_HUMAN_LOCALITY_OBSERVATION.md), [R2 contract](R2_FRESH_CHARACTER_JOURNEY.md). User reports Bram cannot load (actual save unavailable), free exploration loops and repeated awkward prose, Enter NPC rather than establishment, Greet travel marker. Two screenshots show Selka Aurum guild and no named district crossing despite prior sightings. Prioritize player agency over deferred material valuation. No runtime changes this audit.

## Validation

- Exact 7f4a10037fea22ad9175f046850232242e3218a4 Check49457005701 job152244427090 PASS995/995, audit/census/benchmark/sample PASS; R1 49457005687 PASS; R2 49457005644 job152244427312 required steps PASS. Dedicated natural hare first attempt yielded one Wild Rabbit Hide, population8->7, wallet20 unchanged, exact body/source/place/action/opportunity provenance, two reopen checks, 85 actions, zero interventions. Advanced Barkboar still actually failed (ordinary combat not won), step nonblocking; not advanced acceptance. Scripted/DEV1/T2a/T2d/T2e PASS.
- Prior Data96 exact d19fb7d Check49454210342 PASS995/995 and R1 PASS, prior R2 retained Barkboar loss. New gate now passes independently; earlier natural trade wallet17+25=42 minus40=2, wire0->16. No automatic wildlife cash. No independent completed E4 protocol; user qualitative observations are useful actual human evidence, not phase acceptance.
- 80 valuation records29 live/51 candidate, 17 metal/fuel and12 staple quote pairs,147 offers (25 across six stocked IDs), 143/252/54 source/production/chain,14 method candidates, census254 recipes/processes unchanged. Documentation successor CI not yet observed.

## Completed

- Data96 cash and basic hunt validation closed; one actual hide with body provenance and no duplicate recovery, no injected cash. Advanced Barkboar diagnostic remains unsuccessful without tuning.
- Source trace: localityEngine.lookAroundLocality clears anchor on no-op; exploreLocality ambient always possible, clears anchor, familiar candidates removed; listLocalityDestinations and getKnownPoisForPlace hide nonfamiliar previously sighted choices except active anchor. Existing knowledge/familiarity policy explicitly rejects grinding. UI does not offer purposeful return to remembered routes. Confirmed generic messages.
- Selka Aurum guild POI has NPC name as shared POI name; both contextual and World labels reuse it for entry. Authored inferActions starts with talk universally; contextual Greet and wilderness Talk unconditional; command talk fallback may target objects. Distinguish actual person capability, venue and marker; preserve real travel guide services.
- Save State23 mismatch is likely for old Bram but unverified. save.loadCharacter gives console warning and UI generic failure. No migration or deletion performed. Evidence and repair sequence recorded in ledger.

## Open blockers

- User actual navigation friction, person/venue wording and repetitive narrative. Exact user path not fully reproduced, but confirmed code causes. First repair next. No human acceptance.
- Advanced Barkboar challenge remains actual legitimate combat loss, diagnostic only.
- Old character save cause not confirmed; improve explicit refusal without automatic migration. No local save access.
- Iron/steel/flux/hardware and linked wood/fiber/adhesive/gear values outstanding; postpone pending usability repair. No new recipes.

## Next bounded action

Read [human locality observation](R2_HUMAN_LOCALITY_OBSERVATION.md) and locality design authorities; refresh exact main CI. Implement first bounded locality progression/navigation repair only: preserve valid anchor on no-op, visible remembered sighted routes and lawful targeted re-find distinct from familiar direct crossing, useful discovery exhaustion/next options; tests and ordinary browser path Delvers' Ward -> Market Ring -> sight multiple -> enter/leave guild -> re-find prior district without blind loop. Keep actual knowledge, time, entry/exit and route guards; no omniscient maps. Then separate typed venue/person/action and narrative pass, explicit save-refusal feedback and human retest. No metallurgy until user-facing repair or explicit reprioritization.

## Continuity

Preserve AGENTS, [development direction](DEVELOPMENT_DIRECTION.md), [world policy](WORLD_IDENTITY_AND_CONTENT_POLICY.md), [roadmap](ROADMAP.md), [version protocol](VERSIONING_AND_RELEASE_ROADMAP.md), [pipeline](EXECUTION_PIPELINE.md), [trade architecture](TRADE_AND_WORKSHOP_ARCHITECTURE.md), [monetary authority](MONETARY_SYSTEM.md). T3 0–200 independent mastery, conventional <=100, flexible examinations40–60/90–110/165–185, formal apprenticeship, independent rank/registration/facility, reflected logarithmic clamp and performance saturation, Mythic accomplishment. Lodestone receptive/conductive but weaker than forge steel; Enchanting independent. Prior detailed evidence retained in Git history.

## Standard restart

Continue Hearth & Horizon exclusively in `vagabond1215/ffxi-text-rpg`. Read AGENTS and handoff/pipeline/required authorities, refresh actual main/exact CI, execute next bounded task, record actual evidence and blockers. No deferred recipe expansion, no repeated closed audits.
