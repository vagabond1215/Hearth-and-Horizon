# Quality Gates

> **Maturity rebaseline (2026-12-12):** 0.1 Integrated Gameplay Prototype, First Playable not accepted. Historical phase/packet labels below record engineering evidence only. The [current roadmap](ROADMAP.md), [pipeline](EXECUTION_PIPELINE.md) and [handoff](THREAD_HANDOFF.md) supersede all older next-work and maturity statements. No historical content target is a product promotion gate.

These repository-level gates supplement the current handoff, execution pipeline, and focused design authorities.

## Product acceptance

Technical Check is necessary but not sufficient for phase advancement. Apply the evidence ladder, fresh-profile browser restrictions, blocker definitions and independent play criteria in [ROADMAP.md](ROADMAP.md). Historical packet gates below remain regression evidence, not current assignments.

## Offline governance checks

Run `npm run audit:repo` and `node --test tests/repositoryContractAudit.test.js`. The audit reads the repository's two-space profile scalars, current six-field text fences, named Markdown sections and the single-line run steps of the hosted test job. Keep historical versions under separate headings outside the current summaries. The [catalog](SYSTEM_CATALOG.md#technical-maturity-inventory) supplies the inventory. Each fourth-level heading uses a unique manifest key and revision. Keep its evidence level, test link and direct caller → dependency links with the entry. Changes to these formats or to the 20-area baseline require explicit review of the checks.

Under Current assignment, pipeline and handoff share one `Assignment: track | unit | status` line. For active or blocked units use matching profile track and unit statuses and set current_normal_work to that unit. At local closeout use complete-local for the unit, complete-local-safe-partial for the track and awaiting-explicit-selection for normal work. Update the roadmap acceptance line and profile only with an authorized phase decision. Preserve the previous Check identity until an actual successor is known. Record newer pending runs separately when a job ID is unavailable.

The audit checks recorded SHA, run, job and outcome formats and benchmark link consistency. It cannot establish GitHub success, browser behavior, human acceptance, truth of narrative claims or authorization. Review those directly. The [architecture guard](../tests/architectureDebtGuard.test.js) owns the task allowlist. A separate regression checks that the current lifecycle summary matches production.

## Before implementation

- Refresh `main`, PR state, `docs/THREAD_HANDOFF.md`, and `docs/EXECUTION_PIPELINE.md`.
- Identify the authoritative state/data owner and production caller for the requested behavior.
- Read `docs/PERFORMANCE_BUDGET.md` and `docs/RESOURCE_LIFECYCLE.md` for performance/lifecycle-sensitive work.
- For content work, prove the relevant catalog/Pack v2 ownership and validation path exists **before** high-volume authoring or import.
- A roadmap packet is not authorization for later packets.

## Risk-based local verification

PSE-03 keeps Brush Hare hunting and recovery as introductory acceptance. The separate advanced Barkboar diagnostic may end in a verified defeat. Require combat to end, zero displayed HP and a matching player defeat against the Barkboar in the battle report. Unresolved combat and inconsistent results remain errors. Downstream manufacturing and delivery remain unrun on defeat. The unassisted merchant route separately verifies manufacturing. Wire trade follows discovered merchant controls even before learning personal names and retains its action budget.

For bounded desktop changes, select regressions for the affected owners and their real callers. Cover altered save boundaries with valid, absent and malformed data. Exercise representative fresh and returning characters in isolated browser profiles with QA off. Run `npm run check` before handoff. Use existing CI for broader publication regressions and report pending evidence separately. Expand local scenarios or capture more screenshots when a concrete risk, observed failure or owner request warrants it. Phase acceptance still requires independent human evidence.

## Validation entry points

```bash
npm run audit:repo
npm test
npm run census
npm run benchmark
npm run benchmark:sample
npm run hardening
npm run check
```

Ordinary local/hosted `Check` runs, in order:

```text
Repository Audit
Test
Content Census
Benchmark 3
Benchmark Sample
```

Census execution is a CI contract; census **target completion is not**. A mechanics-scale shortfall is roadmap/progression evidence and must not fail ordinary Check merely because the project has not authored enough content yet.

## Current baseline

Use the [runtime manifest](../js/text/version.js) and [version protocol](VERSIONING_AND_RELEASE_ROADMAP.md) for current contracts. See the [handoff](THREAD_HANDOFF.md) for the tested revision.

### Historical rebaseline

```text
Product:       0.1.0-prealpha
Package:       0.1.0-prealpha
Account Save:  5
Game State:    21
Data:          82
Benchmark:     3
```

The Data 45 ecology/geography audit passed hosted Check #1266 / run `33188833540` with **728/728 tests**, Content Census, Benchmark 3, and Benchmark Sample. Check #1267 / run `33189086957` also passed after the final reciprocal Crownward forest-gate repair; PR #390 later merged and its post-merge main gate remained green.

## Persistence/lifecycle

Current mode remains strict pre-alpha current-schema-only.

- Account Save remains 5 unless account/session shape changes.
- Game State is 20; change it again only when another genuinely new durable player/world fact changes the serialized contract.
- Data changes do not automatically imply Game State changes.
- Required persisted authority validates before runtime normalization/revival.
- Active owner/task links remain coherent until owner reconciliation.
- Direct timed-task creation remains limited to audited domain owners.
- No blind global pruning, wall-clock canonical simulation, or duplicate state authority.

Packet E added no persistence owner and historically kept Game State 14. Local Knowledge & Familiarity Foundation intentionally advances Game State 14 -> 15 because locality familiarity, temporary guidance, NPC identity linkage, interaction history, and active local POI context must survive save/load. It adds no timer/listener/background owner and no supported-save migration; strict pre-alpha current-schema-only loading remains the policy.

## Player-information / locality-discovery gate

Before broad player-facing locality UI is considered coherent, verify against `docs/PLAYER_INFORMATION_AND_LOCALITY_DISCOVERY.md`:

1. player-facing models do not enumerate raw canonical POIs/NPCs/routes merely because they exist;
2. unknown NPC identities render authored descriptors rather than canonical names;
3. references, sightings, recognition, and familiarity are distinct enough to prevent one-contact direct navigation;
4. finding an entrance does not cross it without an explicit player action;
5. direct `Go to`-class locality movement requires learned familiarity and respects the current parent district/locality;
6. `Look Around` and `Explore` have different scope/time semantics;
7. contextual exploration randomness is deterministic/injectable and based on canonical fictional context rather than wall-clock randomness;
8. temporary directions/search bias survive save/load for their authored lifetime;
9. ephemeral merchants/events do not become permanent static fast-travel destinations merely because they were encountered once;
10. shop stock/categories are exposed only after the character reaches and engages the service;
11. narrative theft, payment, ambush, reputation, or discovery consequences use the owning gameplay systems rather than prose-only mutation;
12. town maps, if rendered, show learned locality nodes/connectors rather than an omniscient complete layout.

**Foundation gate result: PASS.** Implementation freeze `da168ddff6cc9e3611c9b8c06165b117081ea5c0`; Check #1770 / run `33355620265` passed Repository Audit, **823/823 tests**, Census, Benchmark 3, and Benchmark Sample. Game State 15 rejects legacy `discoveredPois` as current authority and validates durable `localKnowledge` instead. Richer ambient-event/dialogue/shop-category behavior remains follow-on and is not required to claim this foundation gate.

## Adventure Vertical Slice A gate

Adventure Vertical Slice A is coherent only when the character-centered loop composes existing authorities rather than adding disconnected records.

For **Slatewater Road Scout**, verify:

1. the slice reuses existing Slatewater Waylodge/foothills geography and canonical routes rather than adding a zone for count;
2. the recruitable character is backed by a persistent canonical NPC;
3. prerequisite commitments are canonical metadata and are enforced both in presentation and `acceptCommitment`;
4. merely reaching or sighting the giver does not expose/resolve the trust arc without real interaction;
5. requested field goods require the intended provenance source;
6. ordinary work progression materially connects the first contract to the second rather than using a bespoke quest-only meter;
7. recruitment itself rechecks resolved prerequisite commitments and returns a real blocked result before trust is earned;
8. NPC relationship dimensions carry into companion relationship state at recruitment instead of resetting;
9. the backing NPC follows active companion travel through the existing party projection;
10. a mobile companion-backed giver is not exposed as a static follow-up marker at an old locality when physically elsewhere;
11. Pack-v2 owns/references the NPC, quests, companion, and relationship metadata without duplicating canonical catalogs;
12. no new Game State family, simulation clock, task owner, route graph, or supported-save migration is introduced without a separate decision.

**Gate result: PASS.** Implementation freeze `63cbd31edb149c9cf10af0a83bcf6f667abe17b8`; Check #1815 / run `33361131795` passed Repository Audit, **826/826 tests**, Census, Benchmark 3, and Benchmark Sample.

## Advanced combat / Slice B gate

Authority:
- `docs/COMBAT_ABILITY_WEAPON_KATA_AND_ATTENTION_MODEL.md`;
- `docs/COMBAT_2_0_SLICE_B_IMPLEMENTATION_PLAN.md`;
- `docs/COMBAT_2_0_B1_UNIFIED_RESOLUTION.md`.

### Packet B1 — Unified Combat Resolution

Verify:
1. no second combat/world clock;
2. active battle remains encounter authority;
3. representative basic/canonical actions use one structured resolution vocabulary;
4. element is executable resistance metadata where migrated;
5. physical/magic/status accuracy and defense/resistance are deterministic;
6. activation, action recovery, and cooldown remain distinct;
7. timed canonical activation blocks overlapping basic/legacy combat actions;
8. structured resolution evidence is persisted only inside already-permitted action data;
9. no new required state family or unsupported save migration is introduced;
10. ability breadth is not inflated merely to satisfy mechanics counts.

**B1 gate result: PASS.**
- behavioral implementation freeze `20b7351a61f56203975e101ef04fd7311e110d9b`;
- Check #1860 / run `33457301272`;
- **832/832 tests**;
- Repository Audit, Census, Benchmark 3, Benchmark Sample PASS;
- Pages #1990 / run `33457300712` PASS.

Data advances 63 -> 64 because canonical ability definitions gain recovery/resolution metadata. Game State stays 15 because no new required serialized state shape was added.

### Remaining Slice B gate

Before later packets close:
- B2 **passes** only when Enmity, normalized Focus, nonlinear weighting, sticky Aggro, Fixation, decay/floors, action-driven changes, and active-battle persistence are all proven. Behavioral freeze `92e6d1623470fbc923ef9beebe148829418b7080` passed Check #1881 with 837/837 tests and the full gate.
- B3 loadout transitions **PASS**: canonical fictional time, one direct task owner, directional handling, atomic equipment reconciliation, cooldown preservation, root/battle coherence, and B2-driven armor-pressure legality are proven by `tests/combatLoadoutEngine.test.js`; behavioral freeze `3ef9a1c48f22911fe90a08a60c03a72c09d7fd67` passed 844/844 tests and the full gate.
- B4 **PASS**: one weapon-delay conversion authority, equipment-derived player/companion cadence, first-class ranged attack/ammo consumption, proficiency-gated persisted dagger/sword kata, manual reset interaction, and B3 loadout-reset consumption are proven by `tests/weaponCombatB4.test.js`; behavioral freeze `0c3ef0a2720850d362cea06dffdbfd452f5a0c19` passed 852/852 tests and the full gate.
- B5 **PASS**: real Varric instruction through capability authority, canonical Brasshaven->Redstone travel, melee cadence/kata, first-class ranged ammo, Ember Dart elemental resolution, party attention, weapon-set transition, armor-pressure blocking, hard-disable pressure release, and ordinary skill gain are proven by `tests/playerBrasshavenRedstoneCombatTrainingFlow.test.js`; behavioral freeze `764faae437f3bc58d4d55a7e46dc4921a4a85c05` passed 855/855 tests and the full gate. Game State remains 18; Data advances to 67.

### 0.9.300 Packet 1 gate — Current Melee Kata Breadth

PASS only when:
- the existing kata owner remains singular;
- axe/staff/club join dagger/sword without a new combat clock or task owner;
- every new family has distinct authored attack/recovery behavior rather than copied numbers;
- proficiency still gates 1/2/3 automatic slots;
- B3 weapon-set reset can rebind to a newly supported family;
- player kata configuration survives real current-schema save/load;
- Game State/Data/Product decisions are explicit.

**Gate result: PASS.** Behavioral freeze `ccd8d5ba6cc02928c0b93755b42c4f1f6aca0aef`; Check #1947 / run `33474558525`; **860/860 tests**; Repository Audit, Census, Benchmark 3, and Benchmark Sample PASS; Pages #2077 / run `33474558121` PASS. Game State advances 18 -> 19 and Data 67 -> 68.

### 0.9.300 Packet 2 gate — Character Affinity & Kata Substitution

PASS only when:
- affinity is one versioned character-owned authority over canonical element IDs;
- active discipline, known spells, equipment, and battle-local state do not duplicate affinity ownership;
- kata substitutions require both proficiency and earned affinity;
- physical defaults remain valid and ineligible configured substitutions fall back safely;
- at least two representative weapon-family substitutions use the existing kata and combat-resolution authorities;
- target elemental resistance appears in structured action evidence;
- affinity plus configured substitution survive current-schema save/load;
- no new combat clock or timed-task owner is introduced;
- Product/Game State/Data decisions are explicit.

**Gate result: PASS.** Behavioral freeze `cbbec82e7d908c32dcb849e13f59461c83b6637a`; Check #1956 / run `33477009897`; **867/867 tests**; Repository Audit, Census, Benchmark 3, and Benchmark Sample PASS; Pages #2086 / run `33477008886` PASS. Game State advances 19 -> 20 and Data 68 -> 69; kata configuration remains version 2 and battle kata state remains version 1.

### 0.9.300 Packet 3 gate — Novice Elemental Resolution Breadth

PASS only when:
- exactly the eight existing novice Elemental Form attacks are migrated;
- no ability/capability count inflation occurs;
- every migrated attack carries its correct canonical element, magic accuracy, magic-defense resistance, and explicit recovery;
- target elemental resistance changes structured resolution evidence and damage;
- existing activation, costs, cooldowns, potency, scaling, IDs, and capability links remain stable;
- light keeps MND scaling while the other seven preserve their existing stat choices;
- adept ring/cage/well names remain unmigrated rather than receiving misleading single-target placeholder semantics;
- no state family, geometry authority, combat clock, or task owner is introduced;
- Product/Data/Game State decisions are explicit.

**Gate result: PASS.** Behavioral/data freeze `32f0ee268525f096f40421414af180e90a724397`; Check #1981 / run `33515422352`; **870/870 tests**; Repository Audit, Census, Benchmark 3, and Benchmark Sample PASS; Pages #2111 / run `33515422056` PASS. Game State remains 20; Data advances 69 -> 70; executable ability count remains 41.

### 0.9.300 Packet 4 gate — Thunder Cage Control Foundation

PASS only when:
- Thunder Cage keeps its existing identity, capability, activation, MP cost, cooldown, potency, and scaling;
- lightning damage uses the unified magic-defense/elemental-resistance path;
- containment is a separate resistible status effect rather than an unconditional side effect of damage;
- landed containment creates a finite generic status with `cannotAct` evidence;
- the hard-disable flag vocabulary has one status-authority definition rather than loadout-local duplication;
- hard-disabled enemies cannot act through immediate response or ready-action paths;
- combat-ready interrupts defer finite disables to expiry and do not zero-time loop;
- normal enemy readiness resumes after expiry;
- existing B3 armor-pressure behavior still recognizes the shared disable fact;
- no geometry, zone state, control scheduler, new clock, or new persistence family is introduced;
- ability count remains 41;
- Product/Data/Game State decisions are explicit.

**Gate result: PASS.** Behavioral/data freeze `f2b5ca9e1936e9ef7f334de16a9fd83908323642`; Check #2006 / run `33518317562`; **875/875 tests**; Repository Audit, Census, Benchmark 3, and Benchmark Sample PASS; Pages #2136 / run `33518315622` PASS. Game State remains 20; Data advances 70 -> 71.

### 0.9.300 Packet 5 gate — Tempest Ring Geometry Foundation

PASS only when:
- Tempest Ring preserves its stable identity, capability, activation, MP cost, cooldown, potency, and scaling;
- the authored target contract carries explicit ring geometry rather than relying on name/tag convention;
- encounter-relative formation projection is deterministic from existing combatant side/order;
- target-centered radius filtering excludes enemies outside the ring and maximum-target capping is deterministic;
- every selected recipient independently resolves magic accuracy, magic defense, and wind resistance;
- one recipient's resistance does not alter another recipient's damage;
- action/event evidence records ring center, center position, radius, maximum targets, recipient IDs, distances, and derived positions;
- secondary enemies actually affected receive their own hostile attention and excluded enemies do not;
- current-schema cloned battle state reproduces identical geometry without persisted geometry state;
- executable ability count remains 41;
- no movement, LOS, line-of-fire, pursuit/search/disengagement, ground targeting, zones, or broad AoE migration is introduced;
- Product/Data/Game State decisions are explicit.

**Gate result: PASS.** The first full focused run, Check #2033, passed 878/879 tests; its only failure was an invalid manually constructed test battle sequence/ID fixture, not runtime geometry. After fixture-only repair, behavioral/data freeze `29d6da27e48850aa96307553b4c124f2598c8caa` passed Check #2034 / run `33544018110` with **879/879 tests**, Repository Audit, Census, Benchmark 3, and Benchmark Sample PASS; Pages #2164 / run `33544018073` PASS. Game State remains 20; Data advances 71 -> 72.

### 0.9.300 Packet 6 gate — Umbral Well Field Foundation

PASS only when:
- Umbral Well preserves stable identity, activation, MP cost, cooldown, direct-impact potency/scaling, and the executable ability count;
- direct impact uses explicit Dark magic accuracy, magic defense, and elemental resistance;
- ability resolution creates one durable field with deterministic center, lifetime, cadence, and cast-time source snapshot;
- `activeBattle.fields` validates strictly under current schema and malformed records are rejected rather than reconstructed;
- real current save/load preserves an in-progress Well, its next-pulse deadline, and source snapshot;
- field pulses occur exactly at +4/+8/+12 canonical world seconds and the field is removed after the final scheduled pulse;
- field pulse interrupts precede ordinary enemy readiness at the same timestamp;
- point-radius recipient selection and maximum-target capping are deterministic;
- every pulse recipient independently resolves magic accuracy, magic defense, and Dark resistance;
- later source combat/loadout changes do not alter the field's persisted offense snapshot;
- later defender Dark-resistance changes do affect subsequent pulses;
- each pulse records one structured `fieldPulse` combat action;
- area-action attention applies only to recipients with applied effects, including the case where only one secondary target lands;
- battle end clears outstanding fields;
- no direct timed-task owner, second clock, mutable combat coordinates, movement, LOS/pursuit, or general player ground-target system is introduced;
- Product/Game State/Data decisions are explicit.

**Gate result: PASS.** Check #2066 reached 878/884 tests; two failures were legacy effect-shape churn from `field: undefined` and four focused fixtures used Elemental Magic instead of Umbral Well's canonical Dark Magic requirement. Check #2068 then reached 883/884; its only failure was a test-only `structuredClone` of an injected RNG function. After fixture-only repair, behavioral/data freeze `6e4ab807c943fc94f398b86b33dba6637f215ad3` passed Check #2069 / run `33554921560` with **884/884 tests**, Repository Audit, Census, Benchmark 3, and Benchmark Sample PASS; Pages #2199 / run `33554920945` PASS. Game State advances 20 -> 21; Data advances 72 -> 73.

### 0.9.300 Packet 7 gate — Radiant Arc Propagation Foundation

PASS only when:
- Radiant Arc preserves stable identity, capability, activation, MP cost, cooldown, MND scaling, base potency, coefficient, and executable ability count;
- the authored target contract carries explicit `arc` geometry rather than relying on name/tag convention;
- the explicitly selected enemy is always recipient 1;
- each later recipient is selected from the previous recipient rather than from the original center;
- eligible jumps are bounded by the authored two-unit range;
- nearest distance wins and encounter order/stable ID resolve ties deterministically;
- already-hit recipients cannot repeat;
- the three-target cap is enforced and propagation stops early when no jump exists;
- at least one proof reaches a later recipient outside the primary target's original jump radius, proving Arc is not a Ring alias;
- every recipient independently resolves magic accuracy, magic defense, and Light resistance;
- one recipient's resistance does not alter another recipient's damage;
- result/event/action evidence records propagation order, jump origin, distance, and derived position;
- explicit per-recipient attention excludes missed and unselected enemies;
- no propagation state, timer, interrupt, mutable combat position, movement, LOS, pursuit, pathfinding, or save migration is introduced;
- Product/Data/Game State decisions are explicit.

**Gate result: PASS.** Behavioral/data freeze `65f10a96d4e479b758981f3798efbfc1ddf059ec` passed Check #2106 / run `33569913910` with **889/889 tests**, Repository Audit, Census, Benchmark 3, and Benchmark Sample PASS; Pages #2236 / run `33569912530` PASS. Validation-only PR #405 independently passed Check #2107 and was closed without merge. Game State remains 21; Data advances 73 -> 74.

### 0.9.300 Packet 8 gate — Martial Structured Resolution Breadth

PASS only when:
- exactly Guarded Cut, Barkboar Brace, and Thicket Feint are selected for this tranche;
- executable ability count remains 41 and catalog validation passes;
- stable IDs, capability links, target kind, activation, TP cost, cooldown, potency/scaling, and self-buff definitions remain unchanged;
- each selected attack declares melee/physical accuracy and physical-defense resolution with an honest weapon damage type;
- Guarded Cut and Barkboar Brace are explicitly non-critical;
- Thicket Feint is critical-eligible only through existing character critical stats;
- target physical defense changes landed damage;
- physical accuracy can miss deterministically;
- the existing independent-effect law is preserved so a missed target attack still applies the authored self-buff;
- recovery is 3 seconds for Guarded Cut, 4 for Barkboar Brace, and 2 for Thicket Feint;
- ordinary combat-action history contains the same structured resolution evidence;
- combined with Ridge Breaker and Rivet Guard, all five current executable martial techniques are structured where they deal damage;
- no movement, repositioning, reaction, combo, passive block/parry/guard/counter, new clock, task owner, or persistence family is introduced;
- Product/Data/Game State decisions are explicit.

**Gate result: PASS.** Behavioral/data freeze `4a89df88f408062aa3e90b1284c9c3497e248f6e` passed Check #2132 / run `33575392561` with **895/895 tests**, Repository Audit, Census, Benchmark 3, and Benchmark Sample PASS; Pages #2261 / run `33575391923` PASS. Game State remains 21; Data advances 74 -> 75.

### 0.9.300 maturity closure gate

PASS only when:
- Combat 2.0 B1-B5 and 0.9.300 Packets 1-8 are all closed with hosted evidence;
- the current player-facing loop includes victory/rewards and defeat recovery rather than ending at damage resolution alone;
- remaining combat items are explicitly classified as alpha blockers versus deferred depth;
- inert `battle.targetId`, `battle.actionDelay`, `battle.recasts`, and `battle.casting` are not reused as authority;
- mutable engagement geometry, LOS/line-of-fire, pursuit/search/disengagement, and explicit flee/retreat are either required now as one coherent program or explicitly deferred;
- passive shield block/parry/guard/counter/reaction execution is not implied merely because derived stats exist;
- remaining richer spell names, weapon resonance, unsupported-family breadth, and ability-count growth are not used as justification for filler packets;
- the reassessment makes an explicit Product/Package/Data/Game State decision;
- either one clearly blocking Packet 9 is selected or the track closes;
- the next independent roadmap packet is named but not silently implemented.

**Decision gate result: PASS.** `0.9.300` closes at Product 0.9.300.8 / Package 0.9.300 / Game State 21 / Data 75 / Account Save 5 / Benchmark 3 with no Packet 9. Packet 8's exact final head already passed Repository Audit, **895/895 tests**, Census, Benchmark 3, Benchmark Sample, and Pages. The maturity reassessment changes no version axis and selects `0.9.400 Packet A — Occupational Tool Conversion` as next / not started.

## Content Pack v2 gate

Before high-volume canonical content enters a family, verify it has:

1. a canonical definition authority;
2. a Pack v2 ownership collection or an explicit reason it should not have one;
3. stable-ID collision detection;
4. cross-pack dependency enforcement;
5. dangling-reference validation;
6. legacy-ID boundary validation;
7. census behavior that counts real canonical breadth without double-counting catalog refs or fixtures;
8. representative scale-fixture coverage.

Current Pack v2 owns:

```text
places / routes / transportServices
ecologyFamilies / species / populations / gatheringSources
items / npcs / npcSchedules / shops
recipes / quests / relationships
spellSchools / capabilities / abilities / companions
```

`contentCatalogRegistry` bridges ownership to existing canonical catalogs. Packs must not copy canonical definitions solely to establish ownership metadata.

### Scale proof

`tests/contentPackValidator.test.js` contains a generated Pack v2 fixture with 1,401 ownership records:

```text
1 place
200 items
200 recipes
200 NPCs
200 schedules
200 capabilities
200 abilities
200 companions
```

Fixtures are validation data only and must never contribute to canonical content census counts.

### Redstone connected-content proof

`tests/playerRedstoneForgeRoadFlow.test.js` verifies the first real Pack-v2-owned regional graph: existing Redstone field inputs become provenance-bearing forge outputs, caravan hardware satisfies a provenance-qualified commitment exactly once, and a Redstone technique executes through existing character capability/ability authority. The old Varric copper continuity remained unchanged after a real integration conflict was repaired through authored contact placement.

### Elderwood connected-content proof

`tests/playerElderwoodHuntTimberFlow.test.js` verifies a second regional graph with different stresses:

- Barkboar recovery and forest gathering become provenance-bearing tannery/woodshop outputs through existing work authorities;
- wearable field gear and trail-repair stock are real inventory outputs, not log rewards;
- Oren Vale's roadworks availability is derived from canonical fictional time rather than a social clock;
- trail-repair bundles satisfy a provenance-qualified civic commitment exactly once;
- Barkboar Brace is character-owned and executes through the existing ability engine;
- Pack v2 ownership/dependencies and the default census remain valid.

The first Elderwood integration run found no product-behavior regression: its six failures were stale pack/count assertions caused by intentional content growth. Those assertions were updated without weakening validators or runtime behavior.

### Crownfields agricultural geography proof

The pre-promotion Crownfields implementation head passed hosted Check #1294 / run `33199542741` with **731/731 tests**, Content Census, Benchmark 3, and Benchmark Sample. The final promoted PR head passed Check #1307 / run `33200172961`. PR #392 merged at `738faa5813e4aca30950b0d787f1209ae9a3d917`; post-merge main Check #1308 / run `33200236952` passed the full hosted gate.

### Regional ingredient/luxury processing proof

`tests/ingredientLuxuryProcessing.test.js` proves:
- 30 new transformations and 30 outputs resolve through the canonical production/item catalogs;
- all 11 existing luxury raw resources have real production demand;
- combined canonical raw-resource utilization reaches 33/44 (75%);
- Crown Rye -> flour -> bread is a real intermediate chain;
- Ghost Orchid + Moonlotus each become intermediate extracts before a cross-regional finished perfume;
- chained outputs preserve input provenance.

The pre-promotion implementation head passed Check #1311 / run `33202128019` with **736/736 tests**, Content Census, Benchmark 3, and Benchmark Sample. The final promoted head passed Check #1326 / run `33202537431`; PR #394 merged at `fb7a4ec0145c6072aac21525cb15e931125fc327`, and post-merge main Check #1327 / run `33202596523` also passed.

### Great Mere freshwater and item-safety proof

`tests/playerGreatMereFreshwaterFlow.test.js` proves:
- Great Mere geography/map/routes validate and Reedcrown Isle remains boat-only;
- seven plausible freshwater species remain passive/wary;
- nine resources have exact source/place/action provenance;
- every canonical food-tagged resource/production item explicitly declares consumption safety;
- every preparation-required Great Mere raw food feeds a real production path;
- Bitterflag is raw-toxic, lacks a direct consume sink, and detoxifies through leaching/boiling;
- fish processing preserves intermediate provenance into a safe prepared ration;
- the player information model exposes toxic/raw and direct-safe labels;
- both Great Mere Pack-v2 graphs validate without dangling references.

The repaired pre-promotion implementation head passed Check #1334 / run `33209084881` with **743/743 tests**, Content Census, Benchmark 3, and Benchmark Sample. Final exact-head Check #1348 / run `33212388143` passed the same full gate; PR #396 merged at `e327181fcd1e93579f335045a817de1fdae842a5`, and post-merge main Check #1349 / run `33212454122` passed with **743/743 tests**.

### Ironspine alpine geography and population-hunting proof

`tests/playerIronspineHighlandsFlow.test.js` proves:
- the lower pass admits wagons while the high trail is walk/mount only;
- cliff/scree hazards remain explicit route data rather than implicit walkable edges;
- six alpine species/populations and six gathering sources validate through the canonical ecology registry;
- Snowhorn hunting does not deplete ecology on encounter start and consumes exactly one population unit on victory;
- ordinary defeated-body recovery yields exact-provenance hide/meat rather than fake animal gathering nodes;
- every new Ironspine raw has production demand;
- raw game is marked preparation-required while player-facing language says it can cause sickness if eaten raw;
- both Ironspine Pack-v2 graphs validate.

Implementation-freeze Check #1368 / run `33215878907` passed Repository Audit, **753/753 tests**, Content Census, Benchmark 3, and Benchmark Sample.

### Ecology/geography integrity proof

`tests/ecologyGeographyIntegrity.test.js` verifies reciprocal map/place references, valid route-stop coordinates, no competing zone-edge/canonical-route authority, outbound escape paths, encounter-template resolution, population/source references, and end-to-end gathering/body provenance. Regional ecology now receives the same structural classes of validation as foundation ecology.

### Universal magic + Starfen connected-content proof

`tests/universalMagicCatalog.test.js` and `tests/playerStarfenMarshcraftFlow.test.js` verify the Packet D rules:

- all canonical spell capabilities/abilities are shared-owned rather than Redstone/Elderwood/Starfen-owned;
- canonical spells carry no regional identity tags;
- elemental magic can be learned and executed away from any supposed home region when character training/skill/resources permit;
- Veilscript sigils use the existing `ninjutsu` skill and ability/status contracts;
- external franchise material remains research-only, while canonical spell names/IDs/effects are original;
- Starfen wetland materials become provenance-bearing medicine, waterproofing and survey stock through existing production authorities;
- regional Starfen contracts do not unlock universal spells;
- Starfen Current Reading remains a qualified regional field-knowledge reward;
- Pelu/Tavi service availability derives from canonical fictional time.

## Current content progression

```text
places/localities       55 / mechanics 10
named NPCs              48 / 50
shop/service sites      37 / 20
creatures              123 / 40
resource sources       143 / 40
canonical items        408 / 200
recipes/processes      234 / 75
abilities/techniques    41 / 100
quests/contracts        20 / 30
companions               2 / 4
transport services       7 / 5
```

Infrastructure coverage:

```text
routes                                  25
spell schools                            4
capability/training definitions         44
NPC schedules                           27
regional/shared packs                   39
pack-owned records                    1325
pack-owned abilities/capabilities/
  schedules/companions              41/44/27/1
```

`0.9.100 Content Scale Gate A` is **COMPLETE** through Packet E. Permanent evidence: `docs/GATE_A_INTEGRATION_CENSUS_AUDIT.md`; implementation freeze `81b2928611a297d765eaa64f7cedeadb5fd697ee`; Check #1638 / run `33332932015` passed Repository Audit, **822/822 tests**, Census, Benchmark 3, and Benchmark Sample.

The later mechanics-scale gate remains **NOT READY**. Abilities/techniques are now the largest relative and absolute listed gap; companions improved to 2/4. Content-scale targets remain progression indicators, not ordinary Check thresholds.

## Regional distribution gate

For established economic areas, validate the local region plus reliable nearby trade partners rather than demanding local autarky. A viable basin should cover staple food/protein, structural stock, common metal access, bindings, fuel, medicine, a preservation path, and workstation access appropriate to the settlement.

Do not satisfy this gate by duplicating specialty deposits everywhere. Ordinary substitutes are preferred; premium outcomes may still require regional trade. Coppergrass is exempt from settlement-workstation expectations while it remains an authored transit wilderness rather than a staffed locality.

Permanent evidence: `docs/REGIONAL_RESOURCE_DISTRIBUTION_AUDIT.md` and `tests/regionalResourceDistribution.test.js`.

## Performance

Benchmark 3 remains comparative evidence. No hard timing thresholds are accepted. Very fast attack/tick microbenchmarks remain noise-sensitive; do not derive CI pass/fail budgets from them without a separate evidence-backed decision.

## Definition of done

A bounded implementation is complete when:

- the production/data authority is coherent;
- focused/adversarial tests cover the changed boundary;
- relevant scale validation actually ran;
- Repository Audit + Test + Census + Benchmark 3 + Sample are green when material;
- persistence/lifecycle decisions are explicit;
- Product/Package/Data/Game State/Benchmark decisions are explicit and independent;
- the exact implementation SHA is frozen before docs synchronization;
- `docs/THREAD_HANDOFF.md` is the final repository-file write;
- the next independent packet is recorded but not silently started.

Packet E closes `0.9.100 Content Scale Gate A`. `0.9.200 Adventure Vertical Slices` and `0.9.300 Advanced Combat / Training` are COMPLETE. `0.9.400 Economy / Production Depth` is next, with Packet A — Occupational Tool Conversion — selected but not started. World-edge, richer locality/UI, and optional ecology queues remain preserved independently.