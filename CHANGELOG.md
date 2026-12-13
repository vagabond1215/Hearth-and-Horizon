# Changelog

## 0.1.4-prealpha — Workshop reachability and trade design

- Brasshaven guide refers the player to the forge without granting access. Deliberate searches for acquired local leads spend normal exploration time; actual approach/entry remains required.
- Journal chooses a legal forge discovery/visit/entry action; add real-path engine regression and correct merchant wallet heading assertion.
- Record approved trade, specialization, facility equipment/grade and Builder development design; deeper mechanics remain staged.

## 0.1.3-prealpha — Merchant connectivity

- Connect Nessa Woodmere to a stock catalog of existing field supplies and tools; preserve existing shop transaction and item provenance authority.
- Shop interaction provides feedback and opens Trade in Craft; Character shows the canonical wallet.
- Extend the Thornwall browser journey through purchase, gathered-material sale and save/reopen.

## 0.1.2-prealpha — Post-combat save integrity

- Detach ended combatant snapshots before awarding experience; preserve strict deterministic cache validation after equipment and livelihood changes.
- Keep current HP/MP on non-leveling experience awards; preserve existing actual level-up policy.
- Add staged Thornwall save/reload regression covering yield and no-yield resource recovery, and record guided R2 blockers.

## 0.1.1-prealpha — Activity progression repair

- Guided Thornwall play exposed missing travel and gathering completion controls, misleading active commitment feedback, and unresolved elapsed work after `/wait`.
- Expose a consistent Finish action before the primary view, preserve canonical travel/work advancement and reconcile due work from manual wait; render active commitment and suppress conflicting Journal actions during work. Exact duration in activity panel.
- Correct false-positive scripted orientation and isolate regional cards; add Thornwall fresh-profile probe and focused regression coverage. No schema or authored-content changes; First Playable not accepted.
- First implementation Check 49045402056: 939/940, all three new tests passed; updated the previous Stop-only assertion. Final validation pending.

## 0.1.0-prealpha — Integrated Gameplay Prototype (2026-12-12)

- Adopted maturity-based product versioning; previous 0.9.500.2 is an immutable historical engineering checkpoint, not a release-readiness claim.
- Account Save 5, Game State 21, Data 82, Benchmark 3 and gameplay behavior are unchanged. Existing system revisions remain; the manifest label follows product version.
- Replaced forward phase plan with player-evidence gates; R1 baseline selected, Crownfields Q2 and other breadth deferred. First Playable not accepted.
- Historical entries below use the former numbering scheme. New validation must be observed on the exact rebaseline commit.

## 0.9.300.8 — Martial Structured Resolution Breadth

- Migrated exactly three existing executable martial techniques—Guarded Cut, Barkboar Brace, and Thicket Feint—from raw fixed damage to the shared physical combat-resolution contract without adding abilities or capabilities.
- Guarded Cut now uses sword/slashing melee physical accuracy and physical defense with three-second recovery and explicit non-critical behavior while preserving its 250 TP cost, eight-second cooldown, STR potency, and 12-second defensive self-buff.
- Barkboar Brace now uses axe/slashing melee physical accuracy and physical defense with four-second recovery and explicit non-critical behavior while preserving its 300 TP cost, ten-second cooldown, STR potency, and 15-second brace self-buff.
- Thicket Feint now uses dagger/piercing melee physical accuracy and physical defense with two-second recovery and existing-character critical eligibility while preserving its 225 TP cost, eight-second cooldown, DEX potency, and 10-second mobile self-buff.
- Preserved independent authored effect order: target damage may miss while the technique's self-buff still applies. Added no combo dependency, repositioning, reaction window, or passive-defense mechanic.
- With Ridge Breaker and Rivet Guard already structured, all five current executable martial techniques now use structured damage resolution where applicable. Executable ability count remains 41.
- Added `tests/advancedCombatMartialStructuredResolution.test.js` covering exact contracts, weapon-context gates, target-defense sensitivity, deterministic misses, self-buff-on-miss semantics, critical eligibility, recovery, action-history evidence, and unchanged Game State structure.
- Advanced Product 0.9.300.7 -> 0.9.300.8 and Data 74 -> 75; Game State remains 21 and Package remains 0.9.300. Ability catalog system version advances 0.10.0 -> 0.11.0.
- Behavioral/data freeze `4a89df88f408062aa3e90b1284c9c3497e248f6e` passed Repository Audit, 895/895 tests, Census, Benchmark 3, Benchmark Sample, and Pages via Check #2132 / run `33575392561` and Pages #2261 / run `33575391923`.
- No Packet 9 is selected automatically. The next bounded unit is an explicit 0.9.300 maturity reassessment, with Occupational Tool Conversion remaining the strongest prepared 0.9.400 follow-on if combat is mature enough to pause.

## 0.9.300.7 — Radiant Arc Propagation Foundation

- Added `arc` to the bounded combat-geometry vocabulary and implemented synchronous target-to-target propagation: the selected enemy is recipient 1, each later jump originates from the previous recipient, candidates must lie within two derived formation units, already-hit targets are excluded, and nearest distance with encounter-order/stable-ID tie breaking determines the next recipient.
- Converted the existing Radiant Arc adept spell from generic single-target damage into explicit Light magical resolution with three-second post-action recovery and a three-recipient propagation cap while preserving its stable identity, 6-second activation, 20 MP cost, 18-second cooldown, MND scaling, base 16, and coefficient 1.75.
- Reused the existing geometric target-expansion and per-recipient attention paths so every Arc recipient independently resolves magic accuracy, magic defense, and Light resistance and only enemies with applied effects gain action enmity.
- Added structured propagation evidence to ability results, semantic events, and combat actions: primary target, jump range, cap, repeat policy, ordering law, and per-recipient jump/origin/distance/derived position.
- Proved Arc can reach a third enemy outside the primary target's own two-unit radius, stops early when no jump exists, never repeats a target, honors deterministic tie/order rules, and does not misassign attention when the primary target misses but later recipients land.
- Kept executable ability count at 41 and added no propagation timer, field state, movement, LOS/line-of-fire, pursuit/search/disengagement, pathfinding, or persistence family.
- Advanced Product 0.9.300.6 -> 0.9.300.7 and Data 73 -> 74; Game State remains 21 and Package remains 0.9.300.
- Behavioral/data freeze `65f10a96d4e479b758981f3798efbfc1ddf059ec` passed Repository Audit, 889/889 tests, Census, Benchmark 3, Benchmark Sample, and Pages via Check #2106 / run `33569913910` and Pages #2236 / run `33569912530`. Validation-only PR #405 independently passed Check #2107 and was closed without merge.
- The first post-promotion Check #2109 failed Repository Audit before tests because eight authority surfaces still intentionally held the pre-sync 0.9.300.6/Data 73 baseline; authority synchronization followed with no runtime repair.
- No subsequent 0.9.300 packet is selected automatically.

## 0.9.300.6 — Umbral Well Field Foundation

- Added `combatFieldEngine` as the canonical battle-local persistent-field authority with versioned `activeBattle.fields` state, stable field IDs, fictional-time pulse deadlines, persisted center points, authored radius/caps, and compact cast-time source-offense snapshots.
- Converted the existing Umbral Well adept spell from generic single-target damage into explicit Dark magical impact plus a 12-second persistent Well that pulses at +4/+8/+12 seconds with radius 2 and a four-target cap.
- Snapshotted source INT, magic accuracy, and magic attack when a field is created while reading each recipient's current magic evasion, magic defense, and Dark resistance on every pulse.
- Extended `combatGeometryEngine` with deterministic point-radius recipient selection over the existing Packet-5 derived encounter formation; no mutable combatant positions or player-selected ground-target system were introduced.
- Extended combat simulation with `combat.field-pulse` interrupts at priority 910, ahead of ordinary enemy readiness at the same timestamp, while keeping canonical world time as the only combat/simulation clock and adding no timed-task owner.
- Recorded one structured `fieldPulse` combat action per pulse and corrected area-action attention so explicit per-recipient actions never fall back to the primary target when only one secondary recipient actually lands.
- Added strict current-schema validation for durable field state and proved real save/load continuity, exact 4/8/12-second pulse timing, source snapshot stability, live defender resistance, deterministic radius/cap behavior, battle-end cleanup, and malformed-state rejection.
- Kept executable ability count at 41 and did not add movement, knockback, LOS/line-of-fire, pursuit/search/disengagement, moving/friendly fields, generic zone scripting, or broad adept migration.
- Advanced Product 0.9.300.5 -> 0.9.300.6, Game State 20 -> 21, and Data 72 -> 73; Package remains 0.9.300.
- Check #2066 reached 878/884 tests because of legacy effect-shape churn plus a Dark-Magic fixture mismatch; Check #2068 reached 883/884 with only a non-cloneable test RNG remaining. Behavioral/data freeze `6e4ab807c943fc94f398b86b33dba6637f215ad3` then passed Repository Audit, 884/884 tests, Census, Benchmark 3, Benchmark Sample, and Pages via Check #2069 / run `33554921560` and Pages #2199 / run `33554920945`.
- No subsequent 0.9.300 packet is selected automatically.

## 0.9.300.5 — Tempest Ring Geometry Foundation

- Added `combatGeometryEngine` as a stateless encounter-relative geometry projection/query authority, deriving deterministic ally/enemy formation coordinates from existing combatant side/order rather than storing mutable battle positions.
- Converted the existing Tempest Ring adept spell from generic single-target damage into a target-centered ring with radius 2, maximum 4 targets, explicit wind magical resolution, and three-second post-action recovery.
- Updated `abilityEngine` so geometric target effects resolve independently for every selected recipient and record structured geometry evidence on the ordinary ability result, semantic event, and combat action.
- Updated `combatAttentionEngine` so multi-recipient actions add enmity to each enemy actually affected based on that enemy's applied effects; enemies outside Tempest Ring receive no area-spell damage enmity.
- Proved deterministic radius exclusion, maximum-target capping, independent target wind resistance, per-recipient attention, and current-schema clone/save-load stability without `activeBattle.geometry` or another persistence family.
- Kept executable ability count at 41 and did not add movement, LOS/line-of-fire, pursuit/search/disengagement, ground targeting, zones, cone/line/arc/chain geometry, or broad AoE migration.
- Advanced Product 0.9.300.4 -> 0.9.300.5 and Data 71 -> 72; Game State remains 20 and Package remains 0.9.300.
- The first full focused run, Check #2033, passed 878/879 tests; its sole failure was an invalid manually constructed test battle sequence/ID fixture. Fixing that fixture required no runtime change. Behavioral/data freeze `29d6da27e48850aa96307553b4c124f2598c8caa` passed Repository Audit, 879/879 tests, Census, Benchmark 3, Benchmark Sample, and Pages via Check #2034 / run `33544018110` and Pages #2164 / run `33544018073`.
- No subsequent 0.9.300 packet is selected automatically.

## 0.9.300.4 — Thunder Cage Control Foundation

- Converted the existing Thunder Cage adept spell from generic single-target damage into explicit lightning magical damage plus a separately resistible six-second containment status.
- Added `cannotAct` / `caged` status evidence while keeping damage and control independent, so a target may take lightning damage while resisting containment.
- Centralized the existing hard-disable flag vocabulary in `statusEngine` instead of leaving duplicate control semantics inside combat loadout code.
- Updated enemy action selection and fictional-time readiness interrupts to suppress hard-disabled enemies and resume them at the latest active disable expiry without a second timer, task owner, or control scheduler.
- Preserved existing B3 armor-pressure behavior through the shared hard-disable status authority.
- Kept Thunder Cage single-target; no area geometry, zone state, general crowd-control taxonomy, new ability/capability, or persistence family was added. Executable ability count remains 41.
- Advanced Product 0.9.300.3 -> 0.9.300.4 and Data 70 -> 71; Game State remains 20 and Package remains 0.9.300.
- The first hosted Packet 4 run exposed only a detached resistance-fixture issue; the repaired source-status proof required no runtime change. Behavioral/data freeze `f2b5ca9e1936e9ef7f334de16a9fd83908323642` passed Repository Audit, 875/875 tests, Census, Benchmark 3, Benchmark Sample, and Pages via Check #2006 / run `33518317562` and Pages #2136 / run `33518315622`.
- No subsequent 0.9.300 packet is selected automatically.

## 0.9.300.3 — Novice Elemental Resolution Breadth

- Migrated the eight existing novice Elemental Form attacks—Cinder Bolt, Stone Shards, Gale Cutter, Tide Needle, Storm Jolt, Rime Splinters, Sunlance, and Gloam Spike—to explicit unified combat-resolution metadata.
- Each migrated spell now uses its canonical element, magic accuracy, magic-defense resistance, `elementSource: ability`, and 2-second post-action recovery while retaining existing activation, MP cost, cooldown, potency, scaling, capability, and stable IDs.
- Preserved Sunlance MND scaling and the existing INT scaling of the other seven novice attacks.
- Kept executable ability count at 41; no new ability/capability, state family, combat clock, task owner, or target-geometry system was added.
- Deliberately left Tempest Ring, Thunder Cage, Umbral Well, and the rest of the adept elemental tranche unmigrated because their names imply richer geometry/control/field semantics than single-target damage metadata can honestly provide.
- Advanced Product 0.9.300.2 -> 0.9.300.3 and Data 69 -> 70; Game State remains 20 and Package remains 0.9.300.
- Behavioral/data freeze `32f0ee268525f096f40421414af180e90a724397` passed Repository Audit, 870/870 tests, Census, Benchmark 3, Benchmark Sample, and Pages via Check #1981 / run `33515422352` and Pages #2111 / run `33515422056`.
- No subsequent 0.9.300 packet is selected automatically.

## 0.9.300.2 — Character Affinity & Kata Substitution

- Added versioned character-owned elemental affinity ranks under `player.progression.affinities` for the eight canonical elements, independent of active discipline and spell knowledge.
- Added explicit affinity gain/set/read/validation operations without introducing a separate affinity XP economy, clock, or task owner.
- Added Rimepoint Thrust (Ice dagger) and Cinder-Braced Drive (Fire staff) as two authored affinity-gated kata substitutions requiring both weapon proficiency and earned affinity.
- Kept physical kata defaults viable and made runtime selection fall back safely when a configured substitution is no longer affinity-eligible.
- Widened the existing melee attack profile only enough to pass structured element/channel/resistance metadata into `combatResolutionEngine`; no duplicate elemental-kata resolver was added.
- Advanced Game State 19 -> 20 for required durable affinity state and Data 68 -> 69 for authored substitution definitions. Kata configuration remains version 2; battle kata state remains version 1; Package remains 0.9.300.
- Behavioral freeze `cbbec82e7d908c32dcb849e13f59461c83b6637a` passed Repository Audit, 867/867 tests, Census, Benchmark 3, Benchmark Sample, and Pages via Check #1956 / run `33477009897` and Pages #2086 / run `33477008886`.
- No subsequent 0.9.300 packet is selected automatically.

## 0.9.300.1 — Current Melee Kata Breadth

- Opened `0.9.300 Advanced Combat / Training` with a bounded extension of the already-proven weapon-kata authority.
- Added original automatic kata families for axe, staff, and club, bringing current equipped melee kata coverage to dagger, sword, axe, staff, and club.
- Gave the new families distinct accuracy, penetration, coefficient, and recovery profiles without adding ability/capability filler or new equipment.
- Advanced weapon-kata configuration version 1 -> 2 and Game State 18 -> 19 because player progression now requires durable selections for the additional families; encounter-local kata record shape remains version 1.
- Advanced Data 67 -> 68 for authored kata definitions and Package 0.9.200 -> 0.9.300; no supported-save migration was added.
- Behavioral freeze `ccd8d5ba6cc02928c0b93755b42c4f1f6aca0aef` passed 860/860 tests plus the full hosted gate and Pages.
- Packet 2 — Character Affinity & Kata Substitution Foundation — remains queued/not started.

## 0.9.200.6 — Brasshaven Redstone Combat Training

- Added Marshal Varric Stone's bounded Forge-Road training service at the existing Brasshaven Market Ring contact, delegating technique learning to the existing capability authority.
- Added player-facing Training / Learn actions and command adapters without a new training state family, clock, or timed-task owner.
- Added the playable B5 Brasshaven -> South Redstone integration proof across B1 unified resolution, B2 party attention, B3 loadout/armor pressure, and B4 cadence/kata/ranged ammunition.
- Fixed current-schema persistence for partially consumed stackable ammunition in the canonical ammo equipment slot while retaining strict non-stackable invariants for ordinary equipment.
- Fixed locality action presentation so an active POI remains visible and distinct same-POI/capability actions are not incorrectly deduplicated.
- Advanced Data 66 -> 67 for authored Varric/POI training metadata; Game State remains 18 and no supported-save migration was added.
- Behavioral freeze `764faae437f3bc58d4d55a7e46dc4921a4a85c05` passed 855/855 tests plus the full hosted gate and Pages.
- Closed `0.9.200 Adventure Vertical Slices`; `0.9.300 Advanced Combat / Training` remains queued/not started.

## 0.9.200.5 — Weapon Cadence, Ranged Action, and Minimal Kata

- Added one weapon-delay conversion authority and routed player/companion basic-attack recovery through equipped weapon cadence.
- Added first-class ranged attacks using ranged attack/accuracy, equipped ranged weapon/ammunition, structured action evidence, and exactly one ammo unit per attempted shot.
- Added original Braided Sling and Rounded Sling Stones as the minimum ranged proof.
- Added persisted proficiency-gated dagger/sword kata configuration, encounter-local sequence cursors, a configurable dagger opening, and Recenter Cut manual reset interaction.
- Consumed B3 weapon-set sequence-reset intent after successful loadout transitions.
- Advanced Game State 17 -> 18 and Data 65 -> 66 independently; no supported-save migration was added.
- Behavioral freeze `0c3ef0a2720850d362cea06dffdbfd452f5a0c19` passed 852/852 tests plus the full hosted gate and Pages.

## 0.9.200.4 — Combat Loadout Transitions

- Added `combatLoadoutEngine` as the canonical active-combat equipment transition owner using fictional-time tasks and exactly-once reconciliation.
- Added directional stow/draw/ready handling metadata for representative equipment and distinguished weapon-set from full-equipment transitions.
- Blocked direct in-combat equipment mutation, attacks, legacy combat actions, and canonical ability activation during a transition while preserving ability cooldown timestamps.
- Added B2 Aggro/Focus/Fixation armor-pressure legality, conservative handling for nonexistent LOS/pursuit state, hard-disable cancellation, and root/battle equipment coherence validation.
- Advanced Game State 16 -> 17 and Data 64 -> 65 independently. Behavioral freeze `3ef9a1c48f22911fe90a08a60c03a72c09d7fd67` passed 844/844 tests plus the full hosted gate and Pages.

## 0.9.200.3 — Enemy Attention Foundation

- Added durable active-battle enemy attention with hostile-specific Enmity, normalized Focus, nonlinear target-selection weighting, sticky Aggro, Fixation/Priority, and fictional-time decay/floors.
- Routed representative combat-action pressure into the shared attention contract without creating a second battle authority.
- Advanced Game State 15 -> 16 because attention affects resumable battle outcomes; Data remains 64 and no supported-save migration is added.
- Added deterministic three-actor, stickiness, fixation, decay/floor, and persistence-link coverage; behavioral freeze passed 837/837 tests plus the full hosted gate.


All notable reset-branch changes are tracked here.

## Unreleased

### Added
- Text-only browser shell with command input/output.
- Canvas-first browser shell with one visible `#game-canvas` host.
- Canvas-rendered title/status bar, command sidebar, output log, context/history panel, and bottom command input.
- Pure canvas UI action registry, layout, hit-testing, keyboard input, command history, and renderer modules.
- Legacy DOM slim top bar with compact branding, active character/job/location status, last-command feedback, and quick action buttons.
- Legacy DOM sidebar panels for active character, resources, location/status, wallet/title, character slots, command chips, main menu actions, and full menu buttons.
- Slash-command UI wrapper requiring `/` commands in the browser shell.
- `/menu`, `/commands`, `/help`, `/newcharacter`, `/characters`, `/load`, `/save`, `/account`, and `/reset` commands.
- Prompt-based character creation from `/newcharacter`, with natural non-slash answers while prompts are active.
- Slash-router tests for FFXI macro-style browser commands such as `/macrohelp`, `/ma`, `/ws`, and `/item`.
- Encoded local account/character save model under `ffxiTextRpgAccounts` with active session state under `ffxiTextRpgAccountSession`.
- Multiple local character save slots with character summaries and last-active-character tracking.
- Legacy raw `ffxiTextRpgSave` migration into the encoded account save model.
- Account/save tests for encoding, slot listing, character loading, active character restore, save clearing, and inventory reference relinking.
- Slash-router tests for bare-command rejection, menu/help output, gameplay forwarding, account commands, and character creation prompts.
- Argument-aware command parser with aliases, quoted arguments, positional args, and `--named=value` args.
- Explicit version manifest fields for app, account save, game state, data, benchmark, and system versions.
- Baseline benchmark harness for stat profile calculation, enemy profiles, battle attacks, tick dispatch, and direct travel route lookup.
- Database registry covering players, NPCs, enemies, places, zone connections, travel, quests, achievements, items, key items, magic, abilities, loot, leveling, trusts, crafting, mounts, status effects, and ticks.
- Live tick engine scaffold with subscriptions, manual ticks, start/stop, enabled state, and standard tick channels.
- Three starter city clusters: San d’Oria, Bastok, and Windurst.
- Starter city maps, starter outdoor-region maps, and starter dungeon-hook maps.
- San d’Oria alphanumeric coordinate topology for Southern San d’Oria, Northern San d’Oria, Port San d’Oria, Chateau d’Oraguille, and required connected placeholders.
- Direction-aware navigation engine with movement timing metadata, topology edges, exit transitions, and stop behavior.
- Canvas 3x3 compass rose with arrow buttons, center stop/rest action, direct navigation intents, and Auto Run toggle state.
- Seeded places, coordinate grids, map IDs, start coordinates, departure coordinates, arrival coordinates, and zone connections for San d’Oria/Ronfaure, Bastok/Gustaberg, and Windurst/Sarutabaruta.
- Starter NPC guard seeds for San d’Oria, Bastok, and Windurst.
- Starter-region enemy seeds and grid spawn hooks for Ronfaure, Gustaberg, Sarutabaruta, Ghelsba, Zeruhn Mines, and Outer Horutoto Ruins.
- World-data validation for map references, place references, connection endpoints, connection grids, spawn grids, place start coordinates, POIs, shop catalogs, guild services, quest hooks, and inventory containers.
- `maps` and `map <id>` commands for starter map inspection.
- Zone atlas discovery where unvisited grids are unknown until visited and visited grids become visible through the atlas.
- Text HUD/control metadata for HP/MP/TP resource bars, visual tick timer bar, 8-button navigation keypad, and action control groups.
- Grid movement commands using 8-way navigation.
- Foot-travel aggro scaffold based on grid spawn rules, count, and aggro type such as sight or sound.
- Seed aggressive enemies for grid-spawn testing.
- Direct travel engine with connection lookup, restrictions, active travel state, manual time advancement, arrival coordinates, atlas recording, and zone descriptions.
- Starter-city points of interest with current-grid contextual actions.
- POI discovery and same-zone POI fast travel.
- Starter shop catalogs, guild service hooks, and quest/mission hooks.
- Shop buying into Inventory through the container system.
- Runtime item behavior helpers for conservative sell eligibility/value, latent metadata, enchantment metadata, charge metadata, and ranged/ammo metadata inspection.
- Conservative shop selling from Inventory with current-shop requirements, `noSell`/key-item/zero-value rejection, stack quantity removal, and wallet credit after successful removal.
- Inventory container framework for Inventory, Mog Safe, Mog Safe 2, Storage, Mog Locker, Mog Satchel, Mog Sack, Mog Case, and Mog Wardrobes 1-8.
- Mog House-only access rules for Mog Safe and Storage.
- Furniture-derived Storage capacity for Mog House furniture.
- Common item schema helpers for item kinds, normalization, stackability, max stack, source, flags, modifiers, and item display.
- Expanded item/equipment schema helpers for static template metadata, family/archetype/subtype, allowed slots, weapon category/delay, requirements, normalized flags, effects, latent/enchantment/augment scaffolds, charges, and confidence/source notes.
- Stack-aware inventory insertion and transfer stacking for stackable consumables, materials, and misc items.
- Split-stack overflow protection so failed partial stacks do not mutate existing quantities.
- Atomic item transfer command between containers with access, capacity, item-kind, and stack-rule checks.
- Equip/unequip commands using Inventory and accessible Wardrobes.
- Equipment eligibility validation for kind, slot, main-job level, allowed jobs, allowed races, allowed sexes, simple key item/quest flag requirements, two-handed/offhand conflicts, and ranged/ammo slot constraints.
- Text-first `item <query>` and `inspect item <query>` commands for accessible inventory, wardrobe, and equipped item inspection.
- Starter equipment catalog with conservative stat modifiers, placeholder weapon delay metadata, and intentional-simplification requirement notes.
- Sparse skill rank/cap foundation with `getSkillCap` and `getEffectiveSkill` helpers for later combat and magic skill work.
- Character-owned skill progression storage under `player.progression.skills[skillId]`.
- Conservative skill-gain resolver helpers for main-hand, ranged/ammo, and placeholder spell skill inference.
- Deterministic +1 learned skill hooks for basic attacks, placeholder weapon skills, and placeholder spell casts, with concise battle-log output only when a skill increases.
- Text-first `skills`, `skill <id>`, `inspect skills`, and `inspect skill <id>` command output.
- Validation for flat character-owned skill ids and non-negative integer skill values, including explicit rejection of nested job-keyed skill maps.
- Equipment catalog validation for requirement shapes, unknown jobs/races/slots, array-based flags/effects, modifier keys, and required confidence/source metadata.
- Equipped gear modifiers feeding into the stat/combat profile.
- Core constants for attributes, resources, elements, derived stats, skills, equipment slots, currencies, entity types, and status categories.
- Race seed definitions for Hume, Elvaan, Tarutaru, Mithra, and Galka.
- Job seed definitions for all standard FFXI player jobs through Rune Fencer.
- Player, NPC, and enemy entity factories.
- Conservative stat engine for attributes, resources, skills, derived stats, equipment modifiers, and resistances.
- Simple battle-state engine with combatants, HP/MP/TP, deterministic RNG injection, hit chance, basic physical damage, victory/defeat state, and battle log.
- Combat action command layer for attack, placeholder weapon skills, and placeholder casting.
- Starter loot table data and seed enemy loot table references.
- Battle reward resolution for victory EXP, gil, deterministic loot rolls, Inventory insertion, failed loot storage reporting, and duplicate payout prevention.
- Status effect engine with apply/remove/advance behavior and basic tick support.
- Game-state and entity validation helpers.
- Seed NPCs and enemies for early command-shell verification.
- `inspect <target>` command for player, stats, inventory, NPC, enemy, state, log, version, systems, database, maps, zone, atlas, grid, travel, controls, and storage inspection.
- `validate` command for current state validation.
- `version`, `systems`, `databases`, `tick`, `maps`, `map`, `zones`, `zone`, `atlas`, `grid`, `move`, `controls`, `travel`, `wait`, `containers`, `container`, `transfer`, `equip`, `unequip`, `equipSources`, `here`, `talk`, `shop`, `buy`, `guild`, `quest`, `discovered`, `fastpoi`, and `zonefast` commands.
- Node test coverage for command parsing, validation, entity factories, stat calculations, baseline pipeline, versioning, database registry, tick dispatch, zone graph, starter maps, world-data validation, travel flow, atlas discovery, controls, aggro checks, POI discovery, shop transactions, inventory transfers, equipment commands, save accounts, slash commands, UI panel helpers, deterministic RNG, battle rewards, item schema/stacking, basic battle flow, and conservative skill gains from combat actions.
- Node test coverage for canvas UI action mapping, clickable layout bounds, hit testing, command dispatch, keyboard input, and command history.
- Node test coverage for equipment eligibility rejections, atomic failed equips, two-handed/offhand conflicts, item inspection, equipment catalog validation, and skill cap helpers.
- Architecture, roadmap, baseline pipeline, system catalog, research reference, and thread handoff documents for the rebuild.

### Changed
- Moved the earlier DOM browser shell into an app frame with a slim top bar above the sidebar/terminal grid.
- Replaced the active browser entry path with a canvas-first shell; previous DOM panel helpers are no longer the core visible UI.
- Preserved FFXI macro-style slash commands through the browser slash router so the FFXI command adapter can handle them.
- Aligned character-creation docs and slash-router tests with the current name-first, confirmation-based creator flow.
- Clarified version naming with `VERSION.accountSave` and `VERSION.gameState`; `VERSION.save` remains a temporary alias for account save version.
- Replaced the old graphical/menu-heavy entry path with a minimal text-first foundation.
- Replaced the UI-facing bare-command model with slash commands.
- Updated legacy sidebar buttons to emit slash commands and include main menu, new character, characters, save, containers, and commands actions.
- Updated shell intro text to guide users toward `/menu`, `/newcharacter`, `/commands`, and `/help`.
- Rebuilt initial game state around structured player, NPC, enemy, place, coordinate, atlas, map, travel, inventory, item, POI, and account-save state.
- Refactored command routing to operate on parsed command objects instead of whole-command strings.
- Updated app/package version to `0.4.4`, account save version to `4`, game state version to `3`, data version to `13`, and codename to `Conservative Skill Gains`.
- Replaced San d’Oria placeholder numeric city grids with alphanumeric topology coordinates and direction-aware exits.
- Updated data/system version tracking for item schema, item behavior, equipment catalog, equipment eligibility, item inspection, shop transactions, validation, skill caps, skill progression, and combat actions.
- Added `canvasUi` system version tracking.
- Updated `getEffectiveSkill` to read character-owned skill values and report missing skills as current value `0` against the active job cap.
- Refreshed README, roadmap, and handoff documentation for the current post-0.5 foundation state.

### Removed
- Active panzoom dependency from the text-only branch.
- Active map/image/popup/scale/orientation hooks from the reset entry path.
- Duplicate `docs/PIPELINE.md` after merging its checklist guidance into `docs/BASELINE_PIPELINE.md`.
- UI reliance on bare commands for normal gameplay input.

### Notes
- Backwards compatibility with the old browser UI and old save shape is intentionally not preserved beyond the current raw-save migration path.
- `base64-json-v1` save storage is encoded, not strong encryption.
- Current formulas are conservative approximations until exact researched formulas are migrated deliberately.
- `skillCaps.js` remains formula-scaffold-only: skill gains can clamp against current job caps, but learned/effective skill values are not wired into combat or magic calculations.
- Current recommended next pass is conservative formula and item behavior application planning: skill-cap formula wiring and metadata behavior application should remain scoped and tested. Latent/enchantment/charge/ranged-ammo behavior remains metadata-only until action semantics are explicit.
