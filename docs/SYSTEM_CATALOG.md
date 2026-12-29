# System Catalog

> **Maturity rebaseline (2026-12-12):** 0.1 Integrated Gameplay Prototype, First Playable not accepted. Historical phase/packet labels below record engineering evidence only. The [current roadmap](ROADMAP.md), [pipeline](EXECUTION_PIPELINE.md) and [handoff](THREAD_HANDOFF.md) supersede all older next-work and maturity statements. No historical content target is a product promotion gate.

This catalog describes the current **Hearth & Horizon** runtime and planned feature state. Historical detail remains in git, roadmap, and phase-exit documents.

## Status legend

| Status | Meaning |
| --- | --- |
| `planned` | Known requirement, no canonical runtime implementation. |
| `seeded` | Canonical schema or bounded content exists, but player-facing breadth is limited. |
| `integrated` | Runtime/tooling consumes the authority across real paths. |
| `playable` | A player can exercise a meaningful end-to-end loop. |
| `scaled` | Representative larger-volume validation exists. |
| `balanced` | Tuned through sustained gameplay/accepted evidence. |

No system is marked `balanced` merely because tests are green.

## Current baseline

```text
Product:       0.1.4-prealpha
Package:       0.1.4-prealpha
Account Save:  5
Game State:    25
Data:          103
Benchmark:     3
```

## Technical maturity inventory

Package B M3 covers the production tree at 4615216c864df1dc6159ed2a83bba7d8537f17d7. The [manifest](../js/text/version.js) supplies stable SYSTEM_VERSIONS keys and engineering revisions. Each key identifies a representative subsystem within the named area. A revision describes that subsystem only. [Initial state](../js/text/gameState.js), [current schema](../js/text/systems/currentGameStateSchema.js) and [save](../js/text/save.js) distinguish stored fields from reconstructed projections. Paths show a real caller → dependency. UI controls and service consumers are named separately. Simulation, storage, UI and measurement infrastructure have no independent authored content catalog.

**How to read the evidence.** Integrated means a production consumer uses the implementation. Instrumented means a separate measurement harness exists. The linked tests passed in B0 on Node 24.14.1. E1 covers a contract and E2 covers an integrated flow, including seeded or injected scenarios. These are conservative claims for the described behavior. A field in the save model alone does not establish a successful browser reopen.

Prior E3 references are limited to the ordinary introductory hunt and unassisted T2a trade path recorded at e775a6496ef02bbd8ce58f32f3402e9ba9eef3e7, [R2 job 155608574877](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/50432315507/job/155608574877). The [workflow](../.github/workflows/fresh-character-journey.yml) separates DEV1 and T2d assisted runs, T2e natural wire and the diagnostic advanced challenge. The [browser harness](../scripts/browserBaseline.mjs) creates a fresh context. No new browser run, E4, E5, general balance or phase acceptance is claimed. Review targets below are proposed checks within the [roadmap](ROADMAP.md), without work authorization.

[Character and world](#character-and-world) · [Materials and livelihoods](#materials-and-livelihoods) · [Community and home](#community-and-home) · [Application and operations](#application-and-operations)

### Character and world

#### Character progression — `progression` 0.8.1

**Integrated** · E2 · [playerDangerRecoveryFlow](../tests/playerDangerRecoveryFlow.test.js)

player.jobs and player.progression retain discipline XP. skillProgressionEngine owns skills against skillCaps.

[rewardEngine](../js/text/systems/rewardEngine.js) → [progressionEngine](../js/text/systems/progressionEngine.js) with [expTables](../js/text/data/expTables.js). Victory awards XP. playerInformationEngine projects effective skills. Use still depends on gear and capability.

**0.2 review.** A numeric gain may go unnoticed. Have a player explain an earned change after reopening and use it.

#### Simulation and timed work — `activityAdvance` 0.8.0

**Integrated** · E2 · [activeTaskPersistenceMatrix](../tests/activeTaskPersistenceMatrix.test.js)

worldTime.totalSeconds supplies the clock. simulation holds controls and tasks retain deadlines. timedTaskEngine supplies task identity.

[domApp](../js/text/ui/domApp.js) → [activityAdvanceEngine](../js/text/systems/activityAdvanceEngine.js). Finish advances to a work, travel or hands-on boundary via simulationInterruptEngine. The domain reconciles the result. [Research](../js/text/systems/researchEngine.js) binds public collection access to one subject task. Only successful resolution awards the unit and score.

**0.2 review.** Boundary coverage varies by activity. Pause mid-work, reopen and finish once without time drift or a retained task.

#### Navigation and transport — `transport` 0.4.2

**Integrated** · E2 · [transportEngine](../tests/transportEngine.test.js)

currentPlaceId, position, atlas and travel retain location and journey state. places defines endpoints.

[domApp](../js/text/ui/domApp.js) → [travelEngine](../js/text/systems/travelEngine.js) with [routeCatalog](../js/text/data/routeCatalog.js). Start travel or book through transportEngine. Time, carried load and fare constrain arrival. World reads known destinations.

**0.2 review.** Pilot geometry grants no movement. Complete a disclosed round trip and recover from an unaffordable departure.

#### Locality and discovery — `localityNavigation` 0.5.2

**Integrated** · E2 · [currentSchemaDiscoveryPersistence](../tests/currentSchemaDiscoveryPersistence.test.js)

localKnowledge, atlas and activePoiId retain observations and entry context. localKnowledgeEngine owns knowledge.

[uiIntentDispatcher](../js/text/ui/uiIntentDispatcher.js) → [localityEngine](../js/text/systems/localityEngine.js) with [pointsOfInterest](../js/text/data/pointsOfInterest.js). Search and entry feed gameViewModel and minimap. Availability depends on place and learned facts.

**0.2 review.** Discovery, arrival and entry can be confused. Revisit a learned service after reload without exposing unknown addresses.

#### Combat and defeat — `battleEngine` 0.14.0

**Integrated** · E2, prior E3 introductory hunt · [playerDangerRecoveryFlow](../tests/playerDangerRecoveryFlow.test.js)

activeBattle and combatSequence own encounters. activeBattlePersistence validates snapshots. seedEntities and equipped weapons constrain actions.

[combatActionEngine](../js/text/systems/combatActionEngine.js) → [battleEngine](../js/text/systems/battleEngine.js). domApp starts encounters and attacks. combatTurnEngine advances readiness. Victory feeds rewards and defeat leads to recovery.

**0.2 review.** The advanced loss is diagnostic. Explain a tactical choice, survive or retreat and resume a goal after a setback.

### Materials and livelihoods

#### Ecology and gathering — `ecologyState` 0.4.0

**Integrated** · E2 · [ecologyEngine](../tests/ecologyEngine.test.js)

ecology.populations and ecology.gatheringSources retain independent balances. resourceItemRegistry defines outputs.

[gatheringWorkEngine](../js/text/systems/gatheringWorkEngine.js) → [ecologyEngine](../js/text/systems/ecologyEngine.js) with [ecologyRegistry](../js/text/data/ecologyRegistry.js). domApp starts gathering or a population encounter. Time replenishes stock. rewardEngine consumes population evidence.

**0.3 review.** One hunt cannot establish sustainable supply. Observe depletion and timed renewal across a reload with existing sources only.

#### Resource recovery — `resourceRecoveryWork` 0.4.0

**Integrated** · E2, prior E3 introductory hunt · [playerDangerRecoveryFlow](../tests/playerDangerRecoveryFlow.test.js)

resourceOpportunityEngine owns resourceOpportunities. Persist the task and its outcome with source identity.

[domApp](../js/text/ui/domApp.js) → [resourceRecoveryWorkAdapter](../js/text/systems/resourceRecoveryWorkAdapter.js) with [resourceItemRegistry](../js/text/data/resourceItemRegistry.js). Body recovery checks tool tags, proficiency and activity conflicts. activityAdvanceEngine reconciles into physical material.

**0.2 review.** Tool refusals risk a dead end. Acquire a valid tool normally, recover once and trace the material into storage after reopen.

#### Inventory and load — `carriedInventory` 0.2.0

**Integrated** · E2 · [t2bProductionLots](../tests/t2bProductionLots.test.js)

player.inventoryState.containers owns stacks and lots. save rebuilds inventory aliases. itemSchema defines item shape.

[shopEngine](../js/text/systems/shopEngine.js) → [inventoryEngine](../js/text/systems/inventoryEngine.js) with [inventoryContainers](../js/text/data/inventoryContainers.js). Trade adds or removes quantity. Production consumes lots and the equipment UI uses containers. carriedLoadEngine constrains travel.

**0.2 review.** Capacity and reservations can strand output. Resolve a full bag and verify lot ancestry and quantity after reopening.

#### Economy and trade — `shopTransactions` 0.7.0

**Integrated** · E2, prior E3 trade · [t2aLeatherTrade](../tests/t2aLeatherTrade.test.js)

player.wallet.coin and inventoryState retain balances and goods. currencyCatalog defines denominations.

[domApp](../js/text/ui/domApp.js) → [shopEngine](../js/text/systems/shopEngine.js) with [shopCatalogs](../js/text/data/shopCatalogs.js). Buy and sell at the current shop. walletEngine and inventory checks guard transfers. The service board reads offers.

**0.2 review.** A single sale cannot establish balance. Show affordable resupply after delivery and unchanged balances after a refused purchase.

#### Production — `production` 0.4.0

**Integrated** · E2, prior E3 trade, assisted copper · [t2dCopperRecycling](../tests/t2dCopperRecycling.test.js)

Work records, tasks and inventory preserve input lots, bound tools and outputs. tradeWorkshopCatalog describes operations. PSE-03 adds [study records](../js/text/systems/recipeKnowledge.js) in player key items, [fixed recipe editions](../js/text/data/recipeEditionCatalog.js), [contextual reference collections](../js/text/data/recipeReferenceCatalog.js) and [trade filters](../js/text/data/recipeTrades.js). See [knowledge checks](../tests/recipeKnowledge.test.js).

[domApp](../js/text/ui/domApp.js) → [productionEngine](../js/text/systems/productionEngine.js) with [productionCatalog](../js/text/data/productionCatalog.js). Start or claim via DOM. Facility, workstation and proficiency checks constrain work. activityAdvanceEngine reconciles output.

**0.2 review.** Assisted recycling leaves acquisition open. Source materials through play, finish a timed job and use or sell its output once.

### Community and home

#### Commitments — `commitments` 0.11.0

**Integrated** · E2 · [commitmentContinuity](../tests/commitmentContinuity.test.js)

commitments retains acceptance, resolution and follow-up independently of Journal display.

[uiIntentDispatcher](../js/text/ui/uiIntentDispatcher.js) → [commitmentEngine](../js/text/systems/commitmentEngine.js) with [commitments](../js/text/data/commitments.js). Journal accept and resolve actions evaluate location, delivery provenance and eligibility. Rewards feed relationships.

**0.2 review.** Supplier discovery can delay acceptance. Find a contact without hints, deliver, reopen and verify one reward and a visible next goal.

#### Relationships — `relationships` 0.2.0

**Integrated** · E2 · [commitmentContinuity](../tests/commitmentContinuity.test.js)

relationships holds NPC-specific records. socialRequirementEngine evaluates thresholds.

[commitmentEngine](../js/text/systems/commitmentEngine.js) → [relationshipEngine](../js/text/systems/relationshipEngine.js) with [socialRequirements](../js/text/data/socialRequirements.js). Commitment outcomes update standing. Follow-up and party eligibility consume it through Journal and recruitment actions.

**0.3 review.** Threshold changes may be invisible. Revisit on a later day and identify which interaction changed and why.

#### NPC schedules and presence — `npcSchedules` 0.9.0

**Integrated** · E2 · [playerHouseholdCommunityFlow](../tests/playerHouseholdCommunityFlow.test.js)

seedEntities plus party participation rebuild npcs via npcWorldProjection. Availability derives from worldTime.

[localityEngine](../js/text/systems/localityEngine.js) → [npcScheduleEngine](../js/text/systems/npcScheduleEngine.js) with [npcSchedules](../js/text/data/npcSchedules.js). Local services, commitment checks and recruitment query authored windows against place and POI. No independent NPC clock.

**0.2 review.** Closed services may strand a player. Recognize a closed contact, return during its window after reload and find one correct presence.

#### Companions — `companions` 0.4.0

**Integrated** · E2 · [partyCombatIntegration](../tests/partyCombatIntegration.test.js)

party retains recruitment and participation. NPC projection derives from seeds and membership.

[uiIntentDispatcher](../js/text/ui/uiIntentDispatcher.js) → [partyEngine](../js/text/systems/partyEngine.js) with [companions](../js/text/data/companions.js). Recruit, join, leave and set approach through intents. Relationship and schedule checks precede participation. Combat consumes active allies.

**0.3 review.** Roster integration leaves comprehension open. Recruit, travel, fight, dismiss and reload without duplicate allies or NPCs.

#### Home infrastructure — `homeInfrastructure` 0.5.0

**Integrated** · E2 · [playerHomeInfrastructureFlow](../tests/playerHomeInfrastructureFlow.test.js)

Existing projects retain contributions and labor. inventoryState holds container unlocks and placed furniture. New home plans are held pending physical item and placement support. A return locality grants no accommodation.

[uiIntentDispatcher](../js/text/ui/uiIntentDispatcher.js) → [homeInfrastructureEngine](../js/text/systems/homeInfrastructureEngine.js) with [homeInfrastructure](../js/text/data/homeInfrastructure.js). Journal starts a project and contributes carried materials. projectEngine and activityAdvanceEngine reconcile benefits for storage and work.

**0.4 review.** No ordinary multi-day study. Build from gathered inputs and verify one lasting benefit on return from another place.

#### Cultivation — `cultivation` 0.3.1

**Integrated** · E2 · [playerCultivationStewardshipFlow](../tests/playerCultivationStewardshipFlow.test.js)

The cultivation record preserves established beds. An empty record grants no land. Digging capability is required for preparation. Work and tasks track effort. resourceProvenance constrains harvest.

[uiIntentDispatcher](../js/text/ui/uiIntentDispatcher.js) → [cultivationEngine](../js/text/systems/cultivationEngine.js) with [resourceItems](../js/text/data/resourceItems.js). Prepare, plant, tend and harvest depend on home access, inventory, Coin and fictional days. Produce feeds household commitments.

**0.4 review.** Sweetroot demonstrates a narrow loop. Leave home, return after growth, harvest once and deliver produce across saves.

### Application and operations

#### Account and character persistence — `accountSaves` 0.7.1

**Integrated** · E2 · [activeTaskPersistenceMatrix](../tests/activeTaskPersistenceMatrix.test.js)

Account 5 and Game State 23 use localStorage. currentGameStateSchema and validation constrain loads. Derived projections rebuild.

[domApp](../js/text/ui/domApp.js) → [save](../js/text/save.js). Profile selection and gameplay saves encode character state. Reload feeds the DOM and restores inventory links.

**0.2 review.** Local credentials are reversible and old saves unsupported. Use disposable credentials, close and reopen, compare identity, time, tasks, items and commitments.

#### Player interface — `domUi` 0.10.10

**Integrated** · E1, prior E3 trade · [uiArchitecture](../tests/uiArchitecture.test.js)

uiState owns transient selection. gameViewModel derives presentation from state and known content. Save authority stays in save.

[domApp](../js/text/ui/domApp.js) → [gameViewModel](../js/text/ui/gameViewModel.js). main mounts domRoot. domRenderer presents actions. domApp routes events through uiIntentDispatcher or domain handlers.

**0.2 review.** Script success leaves usability open. Complete the ordinary path by keyboard and on a narrow viewport with readable refusal feedback.

#### Resource lifecycle — `lifecycleHarness` 0.13.0

**Integrated** · E1 mount and E2 engine · [longSessionLifecycle](../tests/longSessionLifecycle.test.js)

Root owns app and enhancement teardown. domApp owns listeners and movementTimer. Handles stay outside saves.

[main](../js/main.js) → [domRoot](../js/text/ui/domRoot.js). Mount installs the DOM and onboarding. Unmount disposes enhancements and destroys the app. Domain owners release timed tasks.

**0.3 review.** Engine retention checks omit browser heap trends. Repeat mounts, play and reopen cycles with one input response and no retained timers or growing task backlog.

#### Performance — `performanceHarness` 0.3.0

**Instrumented** · E1 · [benchmarkProtocol](../tests/benchmarkProtocol.test.js)

Benchmark 3 owns workload setup and measurements. Samples are external evidence with no gameplay or save authority.

[benchmark](../scripts/benchmark.js) → [benchmarkSuite](../scripts/benchmarkSuite.js). The command line exercises runtime workloads including ticks, routes and attacks. DOM responsiveness requires separate observation.

**0.3 review.** No approved hard threshold. Compare repeated like-for-like samples and browser input latency during the representative session, documenting regressions.

Additional checks cover [NPC projection rebuild](../tests/currentSchemaNpcWorldProjection.test.js), [DOM teardown](../tests/domRootLifecycle.test.js) and [wallet atomicity](../tests/combatCashAuthority.test.js). Apply the [resource lifecycle](RESOURCE_LIFECYCLE.md) and [performance budget](PERFORMANCE_BUDGET.md) when interpreting results.

## T2c composite woodwork and weatherproof gear

Data 86: [T2c](T2C_ELDERWOOD_COMPOSITE.md) adds five occupational classifications and fixed capabilities while retaining recipe contracts and home sealing. Integrated tests, Check and assisted composite browser pass. COMPLETE at bounded engineering evidence level.

## T2b lot-aware production and garments — integrated

Data 85: [T2b](T2B_LEATHER_GARMENTS.md) shares atomic indexed inventory removal with carried delivery, allocates canonical inputs across separate lots, preserves actual source ancestry and matches board quantities. Leather Vest/Trousers classified grade 2 stitching. Runtime 2ad0add Check 965/965; QA garment production and save/reopen PASS; T2a normal market PASS; no E4/maturity change.

## T2a leatherworking and market connectivity — integrated

Data 84: [T2a](T2A_ELDERWOOD_LEATHERWORK.md) classifies binding/tanning/gloves, explicit Southgate and Headwater capabilities, optional canonical paid hide offer with commerce provenance. Exact runtime 6190d59 Check 962/962; actual fresh-profile market manufacturing and save/reopen PASS, natural personal hunt FAIL retained. Static repeatable stock, no E4 or maturity change.

## T1 occupational and facility pilot — integrated

Data 83 adds [trade/workshop catalog and facility check](T1_TRADE_WORKSHOP_PILOT.md) across five existing recipes, eight POIs, one installed home furnishing and two existing Builder projects. Grade and actual capability independent; known physical access required, no generic station/tool overrides for classified recipes. Unclassified recipes retain existing station rules. Existing work proficiency and project/task owners remain authoritative; independent mastery and ranks not implemented. Runtime 5e50b63 Check 960/960; R1 and Brasshaven presentation PASS, assisted Thornwall PASS; natural hunt unresolved. No maturity promotion.

## 0.9.400 production/item authority

### A0 — Production & Item Authority Hardening — COMPLETE

A0 adds a non-owning canonical resolver across resource, production, and equipment item definitions; production output resolution to existing equipment IDs; canonical shop materialization with commerce provenance; and physical production-tool bindings.

### A1 — Existing Field-Tool Conversion Proof — COMPLETE

A1 proves the authority with authored production content:
- six recipes target existing `field-knife`, `prospector-pick`, `woodsman-hatchet`, `digging-spade`, `reed-sickle`, and `marsh-rod` equipment IDs;
- `occupationalFieldToolProductionCatalog` owns the six process definitions only;
- `equipmentCatalog` remains the physical/equipment behavior authority;
- `pack-occupational-field-tools` owns six existing item refs plus six recipe refs;
- existing material-foundation stocks/components supply all inputs;
- Marsh Fishing Rod assembly requires `cutting`, proving a crafted Field Knife can unlock and bind into downstream production;
- crafted equipment identity and production provenance survive current-schema save/load.

A1 advances Data 75 -> 76, recipes/processes 234 -> 240, packs 39 -> 40, and pack-owned records 1,325 -> 1,337. Canonical items remain 410 and Game State remains 21.

Implementation freeze `d4de8f25204a46f54ccecd905b4a2144e19e96b4` passed Check #2200 / run `33663456804` with **906/906 tests** and the full gate.

### A2 — Bronze Martial Conversion Proof — COMPLETE

A2 extends the same authority into starter martial equipment:
- `starterBronzeMartialProductionCatalog` owns three process definitions only;
- outputs are existing `bronze-sword`, `bronze-cap`, and `bronze-harness` equipment IDs;
- shared material-foundation bronze, wood, textile, and hardware stocks supply all inputs;
- `pack-starter-bronze-martial-equipment` owns three existing item refs plus three recipe refs;
- Bronze Harness assembly requires `cutting`, so the A1 Field Knife binding participates in a separate production chain;
- crafted Bronze Sword drives melee cadence;
- crafted armor changes the canonical combat profile;
- crafted loadout identity/provenance survives current-schema save/load.

A2 advances Data 76 -> 77, recipes/processes 240 -> 243, packs 40 -> 41, and pack-owned records 1,337 -> 1,343. Canonical items remain 410 and Game State remains 21.

Implementation freeze `f4ae20cce0a3a735d13b6df537deeb3f9ea8360d` passed Check #2220 / run `33665699974` with **911/911 tests** and the full gate.

### A3 — Caster / Offhand Starter Conversion Proof — COMPLETE

A3 extends canonical production into the remaining compact starter caster/offhand cluster:
- `starterCasterOffhandProductionCatalog` owns four process definitions only;
- outputs are existing `ash-staff`, `maple-wand`, `iron-buckler`, and `brass-ring` equipment IDs;
- Elderwood/Silvermaple/common-component/brass/Redstone iron supply chains provide all inputs;
- `pack-starter-caster-offhand-equipment` owns four existing item refs plus four recipe refs;
- Ash Staff and Maple Wand require `cutting`, extending A1 Field Knife physical-tool binding;
- crafted Ash Staff blocks offhand equipment while crafted Maple Wand permits the crafted Iron Buckler;
- crafted Brass Ring contributes through normal accessory/stat authority;
- crafted identities and production provenance survive current-schema save/load.

A3 advances Data 77 -> 78, recipes/processes 243 -> 247, packs 41 -> 42, and pack-owned records 1,343 -> 1,351. Canonical items remain 410 and Game State remains 21.

Implementation freeze `d672f3ab90ec46c6ca9ef4beb85cef1fbfe5353d` passed Check #2240 / run `33671247638` with **916/916 tests** and the full gate.

### A4 — Remaining Bronze Starter Set Conversion Proof — COMPLETE

A4 closes canonical production coverage for the established bronze starter equipment family:
- `remainingBronzeStarterProductionCatalog` owns five process definitions only;
- outputs are existing `bronze-axe`, `bronze-dagger`, `bronze-pick`, `bronze-subligar`, and `bronze-mittens` equipment IDs;
- the established A2 bronze/wood/textile/hardware graph supplies all inputs;
- the existing `pack-starter-bronze-martial-equipment` is extended to eight item refs plus eight recipe refs rather than adding a duplicate bronze pack;
- Bronze Pick remains a combat weapon and does not gain `mining`;
- Bronze Subligar/Mittens require `cutting`, extending A1 Field Knife binding;
- crafted weapons retain canonical cadence and crafted armor retains normal combat-stat behavior;
- current-schema save/load preserves crafted identities and provenance.

A4 advances Data 78 -> 79, recipes/processes 247 -> 252, and pack-owned records 1,351 -> 1,361. Canonical items remain 410, regional/shared packs remain 42, and Game State remains 21.

Implementation freeze `d371ff9f54a2b28dbda2d533a17f00de9aaa70fd` passed Check #2259 / run `33672932856` with **921/921 tests** and the full gate.

### A5 — Basic Leather Garment Conversion Proof — COMPLETE

A5 closes the explicit basic-leather-garment conversion debt:
- `basicLeatherGarmentProductionCatalog` owns two process definitions only;
- outputs are existing `leather-vest` and `leather-trousers` equipment IDs;
- recipes consume the canonical Elderwood tanned-hide/hide-binding supply chain;
- `pack-basic-leather-garments` owns two existing item refs plus two recipe refs and depends on `pack-elderwood-hunt-timber`;
- both recipes use existing `crafting` proficiency at `tannery` and require physical `cutting`;
- A1 Field Knife bindings, canonical light-armor stats, and current-schema save/load provenance are proven.

A5 advances Data 79 -> 80, recipes/processes 252 -> 254, packs 42 -> 43, and pack-owned records 1,361 -> 1,365. Canonical items remain 410 and Game State remains 21.

Implementation freeze `ff238f7aef29f2229cd35f2d77ea9ba0b8faa847` passed Check #2277 / run `33675272069` with **926/926 tests** and the full gate.

Post-A5 inspection found no established canonical workshop-tool equipment IDs beyond the six field tools.

### A6 — Shared Workshop Tool Authority Audit — COMPLETE

A6 closes that authority question without manufacturing workshop-tool filler:
- `productionRequirementAuthority` centralizes recognized workstation tags and canonical portable/contextual production-tool authority;
- `workstationEngine` consumes the shared station vocabulary instead of owning a duplicate list;
- `validateProductionCatalog()` rejects unknown station tags and required-tool tags without a canonical portable provider or explicit contextual authority;
- the live graph currently requires only `cutting` and `woodcutting`;
- Field Knife / Reed Sickle provide `cutting`; Woodsman Hatchet provides `woodcutting`;
- no hammer/saw/awl/cooking/measurement tool identity is added because current station context already owns ordinary fixed workshop implements.

A6 advances Product 0.9.400.6 -> 0.9.400.7 while Data remains 80 and Game State remains 21.

Implementation freeze `4583b405e85dd91266c05c30b9ae3cfb05a00f14` passed Check #2297 / run `33677766982` with **930/930 tests** and the full gate.

`0.9.400 Economy / Production Depth` is COMPLETE after A0-A6.

### Q0 — Social Relationship Eligibility Foundation — COMPLETE

Q0 opens `0.9.500 Quest / Social Depth` with one shared relationship-eligibility contract:
- `socialRequirements` owns relationship requirement shape and canonical dimension validation;
- `socialRequirementEngine` evaluates existing NPC-specific familiarity/respect/trust/obligation state without durable ownership;
- commitment acceptance composes resolved commitment prerequisites with relationship thresholds;
- player-continuity commitment opportunity projection uses the same eligibility authority;
- companion recruitment composes flags, resolved commitments, relationship requirements, place, and NPC presence;
- Sable Renn's second field test now requires trust 1;
- Sable companion recruitment now requires trust 3 / respect 1 plus both existing commitments.

Q0 advances Product 0.9.400.7 -> 0.9.500.1, Package 0.9.400 -> 0.9.500, and Data 80 -> 81 while Game State remains 21.

Implementation freeze `61227536f7683401de047474ace4eec5160aaef3` passed Check #2315 / run `33685651230` with **934/934 tests** and the full gate.

Q1 Ironspine Watchpost Trust & Warden Companion Slice is selected / not started.

### Q1 — Ironspine Watchpost Trust & Warden Companion Slice — COMPLETE

Q1 turns existing Ironspine production and NPC roles into a three-person social circuit:
- Vara Kell takes a canonically crafted High-Pass Survey Compass and awards respect/trust;
- Dain Rove's field-readiness offer requires Vara's prior commitment plus Vara relationship thresholds, then consumes a canonically crafted Frost Lichen Tallow Salve;
- Mara Fell's lodge-continuity offer requires Dain's prior commitment plus Dain relationship thresholds, then consumes a canonically crafted High-Pass Bearhide Bedroll;
- Dain Rove becomes an earned companion after all three commitments and Dain trust/respect requirements are satisfied.

Dain retains his existing warden/guild POI; explicit companion metadata adds a companion action without changing the POI's service identity.

Q1 also hardens scheduled/mobile NPC composition:
- companion recruitment checks canonical schedule availability;
- scheduled locality interaction checks physical backing-NPC presence;
- schedules do not teleport recruited or left-behind NPCs back to service POIs.

Q1 advances Product 0.9.500.1 -> 0.9.500.2 and Data 81 -> 82 while Game State remains 21.

Implementation freeze `702d06bd123e1f6f85eebf7f0fdb02dd7b394359` passed Check #2338 / run `33687994124` with **936/936 tests** and the full gate.

Q2 Crownfields Grange Allocation Choice & Social Consequence is selected / not started.

## Data 57 regional authority

Waymeet Marches composes existing geography, route, ecology, resource, production, service, schedule, and Pack-v2 systems.

- 3 places; 2 routes with a real wagon-limit transition at Cairnward;
- 8 plateau populations; 7 exact-provenance raws; 10 processes/outputs;
- 3 relay NPCs; 2 schedules; 4 service POIs;
- `pack-waymeet-marches-ecology` and `pack-waymeet-marches-cairnward`;
- raw production utilization **124/135**;
- Historical note: this Waymeet Marches tranche predated later combat/persistence revisions. The Game State 21 / Data 82 snapshot retained this Data 57 regional composition evidence.

Measured current breadth: **55 places, 48 named NPCs, 37 service sites, 123 creatures, 143 sources, 410 items, 254 recipes/processes, 25 routes, 27 schedules, 43 packs, and 1,365 pack-owned records**.

Promoted system/catalog versions include `npcSchedules 0.9.0`, `productionCatalog 0.14.0`, `productionItems 0.15.0`, `ecologyRegistry 0.11.0`, `resourceItemRegistry 0.12.0`, `routeCatalog 0.9.0`, and `regionalContentPacks 0.16.0`. Waymeet Marches modular catalogs begin at `0.1.0`.

## Data 62 ecology repair authority

Cross-Biome Family Breadth closes the five-part location flora/fauna diversity repair sequence.

- new families: **Ground Squirrel** and **Finch**;
- new species/populations: 7 / 7;
- Ground Squirrel spans Coppergrass Steppe, Waymeet South Marches, and Crownfields;
- Finch spans Coppergrass, Crownfields, East Elderwood, and Slatewater Foothills;
- no recovery source, body-resource, item, recipe, or production output was added;
- all new species are passive/wary and have no encounter template;
- predator-family link metadata remains unchanged pending actual mechanical need;
- ordinary seedgrass, hedges, thistles, coppice understory, and burrow evidence remain descriptive rather than inventory-node filler.

Implementation freeze Check #1634 / run `33331659415` passed **822/822 tests** plus Repository Audit, Census, Benchmark 3, and Benchmark Sample.

Promoted aggregate versions include `ecologyRegistry 0.16.0`, `regionalContentPacks 0.21.0`, and `places 0.11.5`. `crossBiomeFamilyBreadthEcology` begins at `0.1.0`.

## Data 61 ecology repair authority

Wetland / Island Distribution Repair is a population-only distribution pass across existing Starfen, Great Mere, and Starfen Delta habitat.

- East Starfen gains Mirecrest Heron, Reed Eel, Reed Crab, and Great Mere Glasswing Dragonfly populations.
- Reedcrown Isle gains Great Mere Silver Perch, Glasswing Dragonfly, and Starfen Fen Duck populations.
- Starfen Lower Delta gains Delta Saltflat Mud Crab presence.
- Crown Grebe now has same-place Lake Perch prey overlap at Reedcrown.
- No new family, species, gathering source, raw resource, process, production output, geography, or durable state family is introduced.
- Population presence remains distinct from player-authorized recovery: Westshore remains the Silver Perch fishery and Brackish Coast remains the Saltflat Mud Crab trap ground.

Implementation freeze Check #1626 / run `33325861973` passed **817/817 tests** plus Repository Audit, Census, Benchmark 3, and Benchmark Sample.

Promoted aggregate versions include `ecologyRegistry 0.15.0`, `regionalContentPacks 0.20.0`, and `places 0.11.4`. `wetlandIslandDistributionRepairEcology` begins at `0.1.0`.

## Data 60 ecology repair authority

Headwater / Highland Transition Repair strengthens distribution across existing upper-valley, saddle, foothill, and alpine habitats without adding geography or durable state.

- Headwater Upper Vale gains Grouse, Bee, upper-tributary Trout presence, Bilberry recovery, and richer descriptive meadow/shrub layers.
- Windscar gains existing South March Grey Grouse overlap.
- Slatewater gains Brush Hare and Thyme Bee presence without new recovery nodes.
- Ironspine gains Snow Hare, Sorrel Bee at Lower Pass and High Meadow, plus High Meadow Snow Grouse overlap.
- Five new species variants and ten populations reuse established Hare, Bee, Grouse, and Trout authority; no new ecology family is introduced.
- One new raw, Upper Vale Bilberries, feeds one Bilberry-Meadowsweet Preserve transformation using existing dried Meadowsweet.
- Existing Lynx prey-family metadata remains unchanged so this bounded repair does not rewrite older pack-owned species records merely to mirror distribution changes.

Implementation freeze Check #1618 / run `33325161966` passed **812/812 tests** plus Repository Audit, Census, Benchmark 3, and Benchmark Sample.

Promoted aggregate versions include `productionCatalog 0.17.0`, `productionItems 0.18.0`, `ecologyRegistry 0.14.0`, `resourceItemRegistry 0.15.0`, `regionalContentPacks 0.19.0`, and `places 0.11.3`. Headwater/highland transition repair ecology/resource/production modules begin at `0.1.0`.

## Data 59 ecology repair authority

Dry Upland & Saltpan Ecology Repair strengthens existing dryland/saline ecology without adding geography or durable state.

- South Redstone gains common grass/fiber, culinary/medicinal herb, and woody-resin shrub recovery.
- North Redstone gains juniper/yarrow and existing-family Ibex/Lizard/Grouse transition spread.
- Emberwash Saltpan gains edible, fiber, and decorative/dye halophyte recovery while retaining its existing fauna structure.
- Eight new raws feed eight transformations; Juniper-Millet Pot also activates demand for existing Ridge Millet.
- Decorative/background grasses, scrub, lichen, succulents, seedheads, and seasonal forbs remain descriptive where harvesting would add no real loop.

Implementation freeze Check #1610 / run `33322534675` passed **807/807 tests** plus Repository Audit, Census, Benchmark 3, and Benchmark Sample.

Promoted aggregate versions include `productionCatalog 0.16.0`, `productionItems 0.17.0`, `ecologyRegistry 0.13.0`, `resourceItemRegistry 0.14.0`, `regionalContentPacks 0.18.0`, and `places 0.11.2`. Dry-upland/saltpan repair ecology/resource/production modules begin at `0.1.0`.

## Data 58 ecology repair authority

Legacy Elderwood Ecology Repair strengthens existing location ecology without adding geography or a new durable state family.

- East Elderwood gains understory food, medicine/alchemy, decorative flower/dye, and ordinary forest-fauna spread.
- Timbercross gains a lower-river fish family plus waterfowl, amphibian, riparian food/herb/fiber vegetation, and exact fishing provenance.
- Thornwall Old Gaol gains restrained bat/spider/moss/fungus substrate.
- Ten new raws feed eleven production transformations; raw production utilization is **135/145**.
- Decorative/background vegetation remains descriptive where harvesting would add no gameplay loop.

Implementation freeze Check #1601 / run `33314083287` passed **802/802 tests** plus Repository Audit, Census, Benchmark 3, and Benchmark Sample.

Promoted aggregate versions include `productionCatalog 0.15.0`, `productionItems 0.16.0`, `ecologyRegistry 0.12.0`, `resourceItemRegistry 0.13.0`, and `regionalContentPacks 0.17.0`. Elderwood repair ecology/resource/production modules begin at `0.1.0`.

## Core simulation, persistence, and tooling

| System | Status | Notes |
| --- | --- | --- |
| Canonical fictional world time | playable | One deterministic second count drives elapsed gameplay time. |
| Simulation control / interrupts | playable | Pause/speed and deterministic advance-to-event behavior. |
| Timed tasks | playable | Shared substrate with explicit domain owners and terminal release. |
| Day cycle/review | playable | Structured end-of-day summaries. |
| Persistent projects | playable | Materials + labor + exactly-once completion. |
| Semantic events | integrated | Persisted typed observation history. |
| ActionResult | integrated | Canonical structured result contract. |
| Current-schema persistence | playable | Account Save 5 / Game State 23; strict pre-alpha current-schema-only. Active-battle attention, loadout/kata state, affinity-owned player progression, and outstanding combat fields persist when present. |
| Raw current-state gate | integrated | Required authority validates before normalization. |
| NPC/enemy projections | integrated | Rebuilt from canonical authority; not serialized authority. |
| Command presentation log | integrated | Session-only. |
| Repository contract audit | integrated | Keeps runtime/package/profile/docs/hosted Check synchronized. |
| Content-scale census v2 | integrated | Runs in Check; target shortfalls are informational. |
| Benchmark harness | integrated | Benchmark 3 + repeatable sample. |
| Long-session lifecycle harness | integrated | Multi-day save/load/resource-retention coverage. |
| Hosted Check | integrated | Repository Audit + Test + Census + Benchmark 3 + Sample on Node 24; Lower Deepvein implementation freeze Check #1577 and promoted Data 56 Check #1580 both passed 791/791 tests with Repository Audit, Census, Benchmark 3, and Benchmark Sample green. |

## Content infrastructure and regional packs — historical snapshot through Data 82

| System | Status | Notes |
| --- | --- | --- |
| Content catalog registry | integrated | Pack ownership resolves through existing canonical catalogs; item references now share `canonicalItemRegistry` across resource/production/equipment authorities. |
| Content Pack schema v2 | integrated | Covers geography, ecology, items, NPCs, schedules, services, recipes, quests, relationships, training/abilities, and companions. |
| Regional/shared pack ownership | integrated | Forty-three current packs; 1,372 current ownership records. |
| Pack dependency validation | scaled | Detects cross-pack references without declared dependencies. |
| Stable-ID ownership validation | scaled | Detects duplicate ownership and cross-collection ID collisions. |
| Catalog-ref validation | integrated | Canonical domain records resolve without definition duplication. |
| Canonical commitment ref validation | integrated | Catalog-referenced commitments validate giver/place/item/source/capability relationships and dependencies. |
| Canonical item authority | integrated | Resource, production, and equipment IDs resolve through one non-owning registry with cross-authority collision validation; production/shop paths reuse the same physical identity. |
| Production tool binding | playable | Production resolves equipped/portable/contextual tool capability and reserves physical bound tools for the lifetime of active work. |
| Occupational field-tool production | playable | Six established field equipment IDs now have canonical production definitions using existing material-foundation stocks; no duplicate equipment item authority. |
| Population-backed encounter discovery | playable | Passive/wary/territorial encounter-backed populations can be deliberately located; population depletion occurs only after victory and existing body recovery remains authoritative. |
| Ironspine alpine geography/economy | integrated | Wagon-limited pass, walk/mount high trail, alpine ecology, hunted body resources, preservation, hide/fur work, remedies, and survey craft. |
| Headwater Vale geography/economy | playable | Timbercross headwaters, wagon-limited warden lodge, upper trail, coldstream fishing, red-deer hunting/body recovery, alder/willow work, preservation, and bridge-repair production form the first overland Waymeet approach. |
| Starfen Delta / Brackish Coast | playable | Great Mere outflow, lower delta levees, Tideglass pilot port, packet-boat service, tidal coast ecology, seafood/salt/shell/reed production, and explicit non-walkable Eastern Sea boundary. |
| Gloamwood & Oldbough Refuge | playable | Old-growth barrier beyond West Elderwood, wagon-limited refuge, foot/mount deepwood trail, eight-species ecology, seven exact-provenance raws, and ten connected food/fieldcraft/timber/mineral outputs with no onward Lethari route. |
| Emberwash Badlands & Cinderwell Station | playable | Northern arid frontier beyond South Redstone, wagon-limited caravan well, preparation-sensitive saltpan foretrail, eight-species ecology, seven exact-provenance raws, and ten connected food/cordage/salt/pigment/plaster/repair outputs with no farther-desert, strait, or Veyra route. |
| Lower Deepvein & Lantern Sump Station | playable | First controlled Deep World frontier below Deepvein Mine with walk-only tunnel/cavern routes, safe delver station, eight-species cave ecology, seven exact-provenance raws, and ten connected food/lampwork/survey/repair outputs with no farther deep-road or Korren route. |
| Scale-family validation | scaled | Abilities/capabilities/schedules/companions receive structural and reference checks. |
| Generated scale fixture | scaled | 1,401 ownership records validate across one place + 200 each of seven major families. |
| Legacy-leak boundary | integrated | Canonical packs reject legacy IDs absent explicit adapters. |
| Shared universal magic ownership | playable | Four schools / 33 spell capabilities / 33 executable spells are shared-owned; regional packs do not own spells. |
| Redstone Forge-Road pack | playable | Child Pack v2 graph joins Redstone ecology to forge production, equipment, martial techniques, and Brasshaven commitments. |
| Elderwood Hunt-Timber pack | playable | Child Pack v2 graph joins Barkboar/forest inputs to tannery/woodshop production, contacts, civic work, equipment, commitments, and non-spell field techniques. |
| Starfen Marshcraft pack | playable | Child Pack v2 graph joins wetland materials to medicine, waterproofing, survey gear, contacts, schedules, and community/research commitments. |
| Coppergrass Steppe ecology pack | integrated | Neutral steppe transition on the Forge-Mere corridor with preserved route geometry, five fauna niches, and staple/luxury resource provenance. |
| Slatewater Foothills ecology pack | integrated | Mixed-wood foothill transition with four fauna families, six gathering sources, exact resource provenance, and physical pass/cliff geography. |
| Slatewater Waylodge pack | playable | Safe road lodge with functional field exchange, field guild, campaign-recovery-backed lodging, stableyard/travel services, staff schedules, and foothill caravan. |
| Crownfields agricultural ecology | integrated | Managed cattle, sheep, poultry, crop pests, pollinators, and six exact-provenance crops broaden ecology into a human-shaped production landscape without inventing a second farming authority. |
| Crownfields Grange pack | playable | Produce exchange, growers’ hall, safe lodging, wagon yard, staff schedules, Southfield Farm Road, and scheduled produce transport connect field goods to Thornwall. |
| Regional ingredient/luxury processing pack | playable | Shared Pack-v2 graph owns 30 new outputs + 30 transformations and converts 33/44 raws, including all 11 luxury raws, into real production demand through intermediate-first chains. |
| Great Mere freshwater ecology | integrated | Westshore/Reedcrown lake graph adds seven passive/wary species, nine sources, nine exact-provenance raws, and declared reuse of canonical turtle/mussel families. |
| Great Mere & Merewatch pack | playable | Merewatch service hamlet, shore/water routes, ferry, fishery staff, 22 transformations / 23 outputs, preservation, lakecraft, and pearl work. |
| Item consumption safety metadata | integrated | Canonical food-tagged resources/production items explicitly state direct-vs-processing-required safety plus pathogen/toxic/irritant hazards; labels surface in player information. |
| Ecology/geography integrity validation | integrated | Canonical raw duplicate detection, reciprocal map/place references, ordered route/service topology, regional ecology parity, provenance validation, and no-trap geography are regression-guarded. |
| High-volume canonical regional content | seeded | Real authored breadth is growing; remaining historical mechanics-floor gaps are diagnostic only. |

### Pack v2 collections

```text
places / routes / transportServices
ecologyFamilies / species / populations / gatheringSources
items / npcs / npcSchedules / shops
recipes / quests / relationships
spellSchools / capabilities / abilities / companions
```

`contentCatalogRegistry` intentionally prevents packs from becoming a second canonical gameplay catalog. A `catalogRef` claims ownership/dependency context while resolving the real existing definition.

## World, travel, and knowledge

| System | Status | Notes |
| --- | --- | --- |
| Original-world identity | integrated | Hearth & Horizon canon is authoritative. |
| Places/routes/maps | playable | 55 current places/localities; reciprocal map/place and route-stop integrity is validated. |
| Safe-locality navigation | playable | Abstract locality movement is filtered through learned connectors/familiarity; unknown adjacency is not enumerated and sighted boundaries require explicit transition. |
| Wilderness exploration | playable | Discovery-relative movement/minimap. |
| Acquired map knowledge | playable | Presentation reveals acquired knowledge only. |
| Player locality knowledge/familiarity | playable | Game State 15 persists layered Unknown/Referenced/Sighted/Recognized/Familiar knowledge, POI interactions, NPC identity linkage, learned connectors, and temporary guidance without duplicating canonical definitions. |
| Contextual Look Around / Explore resolver | playable foundation | Look Around performs immediate observation; Explore advances fictional time and deterministically/injectably resolves weighted POI/connector/ambient discovery. Richer ambient-risk event catalogs remain follow-on. |
| Direct travel | playable | Route authority + fictional time. |
| Scheduled transport | playable | Deterministic departures/fares/cargo limits. |

## Character, abilities, combat, and companions

| System | Status | Notes |
| --- | --- | --- |
| Continuous player entity | playable | One persistent person across disciplines. |
| Disciplines/capabilities/skills | playable | Learned capability and mastery stay character-owned. |
| Universal magic catalog | playable | 33 shared spells span eight elemental families, restoration/support/warding, and Veilscript sigils. |
| Elemental Form | playable | Universal fire/earth/wind/water/lightning/ice/light/dark attack families; no region ownership. |
| Vital Weave / Ward Lore | playable | Universal healing and defensive/support spell families. |
| Veilscript | playable | Original seal-magic tradition using the existing `ninjutsu` skill for debuff/guard sigils. |
| Ability/spell engine | playable / martial structured-resolution breadth implemented | Learned abilities, activation, costs, cooldowns, interruption, recovery, structured resolution, bounded control/ring/field/arc semantics, and current martial techniques work. All five executable techniques now use structured damage resolution where applicable; Packet 8 adds no new execution owner. |
| Ability/training pack ownership | integrated | Four schools / 44 capabilities / 41 abilities are represented through Pack v2; all spells are shared-owned. |
| Regional martial/field training | playable | Redstone/Elderwood/Starfen packs own only non-spell techniques or field knowledge. |
| Equipment/tool context | playable B3 foundation | Gear/tools constrain real capability. Active-combat equipment changes now use timed atomic loadout transitions with directional stow/draw/ready handling, cooldown preservation, root/battle coherence, and hostile-pressure armor locks. Named presets and partial stowed/not-ready state remain deferred. |
| Combat 2.0 | playable / 0.9.300 complete | Unified resolution, hostile attention, loadout transitions, cadence/ranged/kata, affinity substitutions, elemental control/ring geometry, persistent fields, arc propagation, and all five current executable martial techniques share canonical authorities. The maturity reassessment closes 0.9.300 with no Packet 9; engagement/LOS/flee, passive reactions, stale-placeholder cleanup, and remaining semantic breadth are deferred depth. |
| Combat field engine | playable / P6 foundation | Versioned battle-local fields persist center/source snapshots and fictional-time pulse deadlines. Current authored proof is Umbral Well only; general zones, moving/friendly fields, and player ground targets are deferred. |
| Active-battle persistence | integrated / Game State 23 | Encounter authority survives save/load, including required active field state; RNG remains transient. |
| Campaign recovery | playable | Field/defeat/safe-settlement recovery. |
| Persistent companions | playable | NPC-backed recruitment/travel/combat continuity. |
| Companion pack ownership | integrated | Current companion catalog resolves through Pack v2 without copy authority. |
| Companion breadth | seeded | Census counts three recruitable companions at Data 82. |

## Economy, ecology, production, and life systems

| System | Status | Notes |
| --- | --- | --- |
| Inventory/containers/transfers | playable | Capacity/access/stacking rules. |
| Carried load / Field Satchel | playable | Derived portable logistics. |
| Shops/buy/sell | playable | Wallet/inventory transactions. |
| Resource provenance | playable | Physical/economic/social/exceptional origins. |
| Resource opportunities/recovery | playable | Defeat/world opportunities become materials through real recovery work. |
| Ecology/species/populations | playable | Deterministic habitat/population hooks now include managed agricultural livestock/pest/pollinator niches. |
| Gathering sources | playable | 143 current sources with place/tool/capacity/provenance; later regional tranches include fishing, hunting-backed recovery, logging, forage, mineral, wetland, alpine, coastal, old-growth, and arid-frontier sources. |
| Production | playable | 254 current processing/crafting/cooking/salvage definitions; regional substitutes and connected preservation/fieldcraft/material chains prevent basic production dead ends without duplicating specialty resources everywhere. |
| Ingredient/component chaining | playable | Food/textile/luxury intermediates now extend into standardized alloys, sheet/wire, hardware, tool blanks, planks/beams/handles, cordage grades, canvas/net webbing, industrial binders/abrasives, and glass batch. |
| Luxury production depth | playable | All 14 current luxury raws feed production demand. |
| Freshwater processing safety | playable | Raw fish/shellfish remain preparation-required; Bitterflag is explicitly toxic raw and has a detoxification chain; prepared outputs become direct-safe food with provenance. |
| Redstone forge chain | playable | Existing iron/sunstone/Ridge Ibex inputs feed flux, tempered iron, rivets, work gear, and caravan hardware through existing forge/work authorities. |
| Elderwood hunt-timber chain | playable | Barkboar hide recovery, Duskcap, amber resin and hardwood feed tanned hide, bindings, resin products, field gear and trail-repair stock through existing tannery/woodshop/work authorities. |
| Starfen marshcraft chain | playable | Reed fiber, Bluekelp, Marrowleaf, Bogberry and Mirecrest Heron recovery feed cord, extract, medicine, waterproofing and survey gear through existing production/work authorities. |
| Crownfields agricultural loop | playable | Managed crops move through timed gathering/provenance to the Grange exchange, safe recovery, and scheduled produce wagon; livestock products remain deferred to a deliberate husbandry model. |
| Material foundations | playable | Data 50 established shared stock/components; Data 51 adds six common regional raws and five substitute/fallback processes. Wool remains deferred to husbandry authority. |
| Regional trade resilience | playable | Local + reliable-trade basins cover ordinary food, structures, metal access, bindings, fuel, medicine, and preservation without duplicating premium regional resources. |
| Workstations | playable | Locality/home context; Data 51 exposes light kitchen/workshop support at Slatewater, Ironspine, and Mistmere where existing fiction already implied it. |
| Home/storage/workshop | playable | Durable life infrastructure. |
| Cultivation/stewardship | playable | Multi-day Sweetroot crop using canonical world time. |
| Earned delegation | playable | Paid bounded tending visit after manual mastery. |
| Quality/HQ depth | planned | Add only when it creates material/tool/proficiency decisions. |

## NPCs, schedules, commitments, and relationships

| System | Status | Notes |
| --- | --- | --- |
| NPC seed definitions | integrated | 47 runtime seed NPCs; census counts 48 named NPC definitions across canonical sources. |
| NPC recurring schedules | playable | Twenty-seven current schedules derive availability from fictional time. |
| NPC schedule validation | integrated | Stable schedule lookup + structural validation. |
| Player-facing NPC identity disclosure | planned | Canonical names remain internal until introduction/reference/credible visual identification links identity for the character. |
| Contextual greeting/dialogue presentation | planned | Semantic actions with NPC/player-personality-aware prose variants; presentation RNG must not silently mutate gameplay state. |
| Commitments | playable | 23 current persistent contracts. Data 63 adds two chained Slatewater field contracts with canonical prerequisite enforcement, provenance requirements, and ordinary accept/resolve/follow-up/reward state. |
| Commitment capability reward seam | integrated | Optional qualified character capability instruction exists; Starfen regional contracts deliberately do not gate universal spells. |
| Redstone Forge-Road commitments | playable | Three provenance-qualified Brasshaven orders consume real forged output. |
| Elderwood Hunt-Timber commitments | playable | Three provenance-qualified Thornwall orders consume real Elderwood production output. |
| Starfen Marshcraft commitments | playable | Four Mistmere contracts consume real wetland production output; Starfen Current Reading is regional field knowledge, not magic. |
| Relationships | playable | Persistent NPC-specific continuity. |
| Journal/information projection | playable | Decision-first guidance over canonical state; future locality/NPC rendering must consume player knowledge rather than raw canonical lists. |
| Staged NPC-mediated shop interaction | planned | Reach/enter first, then greet/shop/ask/leave, then stock-derived categories/browse; no omniscient same-district stock listing. |
| Broad branching narrative | seeded | Contract breadth is growing but remains below mechanics-scale target. |
| Romance/deep social life | planned | Requires broader authored people/goals/boundaries first. |

## Content-scale status

Historical gameplay breadth at Data 82:

```text
places/localities       55 / mechanics 10
named NPCs              48 / 50
shop/service sites      37 / 20
creatures              123 / 40
resource sources       143 / 40
canonical items        410 / 200
recipes/processes      254 / 75
abilities/techniques    41 / 100
quests/contracts        23 / 30
companions               3 / 4
transport services       7 / 5
routes                   25
NPC schedules            27
regional/shared packs    43
pack-owned records     1372
```

The creature catalog clears the playable-alpha planning lower bound of 120. Mechanics-scale readiness remains **NOT READY** because abilities, quests, companions, and named NPCs remain below their mechanics floors.

## Current decision boundary

First Playable is not accepted. R1 and FJ-06 closed at engineering level. See the [handoff](THREAD_HANDOFF.md) for current selection and evidence. Former Q2 and additional content expansion are deferred. The system status labels describe engine/integration evidence, not independent human play or product maturity. See [ROADMAP.md](ROADMAP.md).

## T2d introductory copper and recycling

Data 87: [T2d](T2D_INTRODUCTORY_COPPER_RECYCLING.md) classifies four existing operations and explicit metal recovery at three existing facilities. Canonical facility access and existing lossy ratios retained. The [pipeline](EXECUTION_PIPELINE.md) records assisted T2d checks at 13747cb and the separate natural hunt failure.

## Monetary ownership at introduction (Data93 / Game State22)

One persisted `wallet.coin` non-negative safe integer; no separate denomination or inherited reward currency balances. Common item schema6 uses `valueCoin`; quotes `npcPurchaseCoin`/`npcSaleCoin`, shop prices `priceCoin`, rewards `coin`, fare currencyId `coin`, cultivation wage `wageCoin`. Coin/Finger display unchanged; `walletEngine` pure debit/credit preflight. Current validation pending; historical source files are not a second live currency authority. [Monetary authority](MONETARY_SYSTEM.md).

## Staple purchasing power (Data94)

[Monetary calibration](M2_STAPLE_CURRENCY_CALIBRATION.md) adds 12 existing commodity quotes. At introduction, wallet schema22, safe integer authority, no new saved state or content. Wage/lodging and banking remain design targets, not paid systems.


Data95 cultivation revision0.3.1: new local tending hires cost4 Coin; existing paid12 assignments remain valid without repricing or additional debit. Existing crop, delegation and save shape unchanged. See [M2 service audit](M2_SERVICE_INCOME_CALIBRATION.md).


Data96 / State23: enemyEntity0.5.0, battleRewards0.8.0, activeBattlePersistence0.7.0. Enemy coinValue required nonnegative safe integer in encounter snapshots; four authored raiders9/15/9/9, default0. Settled reward Coin must equal defeated snapshot sum. No automatic level payout, extra currency or migration. [Cash authority](M2_COMBAT_CASH_SOURCE_AUDIT.md). Exact CI pending.


R4 remembered locality navigation (State23/Data96 unchanged): localityNavigation0.5.2, playerInformation0.3.3; remembered projection and timed targeted re-find, separate crossing/entry, no-op anchor, finite general discovery. Exact successor validation pending. [Human locality repair](R2_HUMAN_LOCALITY_OBSERVATION.md).
