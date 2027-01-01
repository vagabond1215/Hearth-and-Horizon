# Development Direction

## Owner-directed lightweight functional interiors (2026-12-30)

For the text-first game, interior detail exists to support contextual actions, NPC/service contacts, and meaningful location choices, not exhaustive floor plans. Use a single functional space where sufficient; represent additional rooms, upper floors, basements, stairs and passages only when they serve gameplay or explicit authored relationships (for example, an inn's common room and rentable guest rooms). A scenic building need not have a simulated interior. Do not automatically generate every room, furniture layout, wall or detailed walking path. Exterior footprints and screened approaches are distinct from interior semantic topology; a logical address or exterior threshold does not prove a physical attachment. Preserve unknown versus explicitly absent floors/rooms. Resolve available actions, NPC presence, discovery, service and travel authority through their existing runtime owners, not geometry or candidate topology. Explicit new spaces and links are development candidates until reviewed/adopted; do not infer NPCs, services, access rights or construction. This supersedes the detailed floor-plan emphasis in earlier G4 research descriptions.

## Owner-approved fantasy-first transportation policy (2026-12-29)

Shared streets are the default: pedestrians, horses, pack animals and occasional wagons share dirt, gravel, cobbled or paved routes. Sidewalks are not a standard generated layer or a required property-access feature. Raised walks, arcades, steps and dedicated footpaths are optional local architectural or functional features. Use inns, shops, yards, stables, markets and organic settlement growth as the design context, not modern motor traffic or zoning standards.

Generate approximate route geometry, width or capacity class, surface, supported modes, broad terrain difficulty, obstacles and destination connections. Use lightweight generation-time suitability; do not require exact junction radii, swept paths, continuous grade optimization, curbs, lane separation, traffic simulation or detailed earthworks. Retain existing engineering pilots as optional diagnostics, not integration gates. Investigate specific physical obstructions only when they affect believable access or gameplay. Preserve water crossings, protected land, irregular terrain-following property boundaries, distinct indoor/outdoor topology, canonical movement authority and character knowledge. Land use describes function and compatible mixed uses, not mandatory modern zoning. No new runtime simulation or schema change authorized by this policy.


This document is the design north star for the project. It defines the product laws that should survive implementation changes and the architectural direction that future work should follow.

The project is an **original text-first persistent fantasy life RPG**, currently using the working title **Hearth & Horizon**. Earlier FFXI-derived code and data remain useful research/reference material, but inherited world identity, proper nouns, class terminology, and content catalogs are not the target product.

`docs/WORLD_IDENTITY_AND_CONTENT_POLICY.md` is authoritative for original-setting nomenclature, legacy-data boundaries, content provenance, scale targets, and content-pack rules.

## General character knowledge

[General character knowledge](GENERAL_CHARACTER_KNOWLEDGE.md) records owner-directed cross-domain knowledge architecture, deferred beyond the active manufacturing pilot and basic player-loop priorities.

## Occupational and facility design

[Trade, workshop and construction architecture](TRADE_AND_WORKSHOP_ARCHITECTURE.md) records the user-approved trade/branch/focus model, independent facility capability and grade, and Builder development/project role. It is the forward design authority for this subsystem; its staged implementation is governed by the execution pipeline and maturity gates. Existing runtime mechanics are not represented as already implementing that design.

## Activity execution and tactics

[Activity checkpoints, tactics and character-directed execution](ACTIVITY_CHECKPOINTS_AND_TACTICS_PLAN.md) defines the proposed sequence/decision architecture: manual and character-directed decisions share canonical domain resolution, perception limits and fictional time. Staged E0 design, not an implemented capability; execution pipeline and handoff govern selected work.

## Geography and settlement generation

Owner direction: one reusable terrain-aware settlement engine, with Brasshaven as a pinned instance. Local metric topography and hydrology constrain district placement, roads, land use and structures before geometry is produced. Profiles express requirements, not guaranteed footprints; infeasible or unknown requirements remain explicit. Inherited, seeded and reference terrain modes support controlled comparisons. See integrated generation plan DEV.WG.2a–e; preserve G1–G6 and candidate-only authority.

Developer Tools is accessible from the logged-out landing page as a separate World Builder workspace. Candidate generation and inspection are isolated from character saves, QA grants and canonical adoption; see integrated plan for staged tooling.

Owner-selected refinement: use a seeded world/continent foundation, regional inventory, reusable composable settlement profiles, world integration coordinator and specialized on-demand local generators. Establish world relationships before detailed geometry; persist adopted results and independent domain seeds/revisions. Existing authored world and Brasshaven remain pinned inputs. See [integrated generation plan](INTEGRATED_WORLD_GENERATION_PLAN.md#seeded-hierarchical-generation-and-profile-driven-integration-owner-selected).

Owner-directed 2026-12-31: [Integrated regional world and settlement generation](INTEGRATED_WORLD_GENERATION_PLAN.md) is the forward architecture and staged plan. Regional geography, overlapping polity/culture, ecology/resources, demography and economy feed settlement requirements and the existing physical map engine; contextual naming and functional content follow. Population and district density drive housing, sprawl, roads and infrastructure; local exceptions to regional influence are expected. Preserve original ancestries, mixed capitals, aggregate population, deterministic adopted geography and existing runtime authorities. Brasshaven is the first bounded integration; full coupled simulation is deferred, not a First Playable prerequisite.

[Geography-first settlement generation and starting-world options](GEOGRAPHY_AND_STARTING_WORLD_PLAN.md) establishes terrain and hydrology as the constraints for urban growth, with unbuilt land as a first-class feature and visual geometry separate from legal navigation and player knowledge. Generated starting-world mode is a proposal, not a shipped capability. The [procedural geography reference ledger](PROCEDURAL_GEOGRAPHY_REFERENCES.md) preserves the region-to-room architecture and reference provenance.

## Product identity

The player develops one continuous person and one persistent life across a connected fantasy world.

The game combines:

- meaningful preparation, travel danger, mastery, equipment choice, and earned accomplishment;
- life-building through livelihood, property, tools, relationships, reputation, and infrastructure;
- long-horizon progress without requiring avoidable real-world waiting;
- a sandbox world where cities, smaller settlements, roads, wilderness, dungeons, caravans, ferries, resources, creatures, and economies belong to the same simulation;
- tabletop-style presentation where prose and imagination render most of the world while restrained maps, icons, cards, meters, tokens, and diagrams make state legible;
- [Adaptive Scene](ADAPTIVE_SCENE_IMPLEMENTATION_PLAN.md): the primary gameplay surface follows current circumstances (settlement, venue, wilderness, travel, work/rest, combat); narrative is grounded in actual knowledge and simulation events, with optional player-pinned pursuits.
- deterministic, testable systems capable of supporting thousands of cross-linked content records without tying game logic to the UI.

The game should not feel like several disconnected minigames joined by menus. Hunting, gathering, work, crafting, trade, quests, relationships, travel, combat, and home-building should continually feed one another.

## Core progression law

```text
effort -> mastery -> efficiency -> capability -> larger ambition
```

Progression should not primarily be:

```text
effort -> arbitrary larger denominator -> identical activity again
```

Repeated work may consume substantial fictional time and resources, but it should leave residue:

- improved proficiency;
- learned capabilities;
- better tools or equipment;
- improved infrastructure;
- stronger relationships/reputation;
- better maps and route knowledge;
- reduced labor or safer travel;
- better yield/quality;
- access to more ambitious projects, regions, services, or training.

Earlier chores should eventually demand less player attention because the character has earned ways to perform them more efficiently.

## Long-duration play without real-time punishment

Simulation time and wall-clock time are separate concepts.

A four-hour fictional task consumes four hours of world time whether the player watches it, fast-forwards, advances directly to completion, or advances until a meaningful interrupt occurs.

The player pays with character time, resources, risk, preparation, fatigue/opportunity cost, and world consequences. The player should not be forced to pay with needless real-world waiting.

The simulation should support:

- normal-speed progression;
- pause;
- configurable fast-forward;
- advance-to-task-completion;
- advance-to-next-event;
- day-boundary review;
- meaningful interrupts such as combat, exhaustion, tool failure, dangerous weather, project completion, NPC events, transport arrival, or important discoveries.

Hardcore modes may restrict saving, injury tolerance, pause behavior, or information, but should not simply turn fictional duration into mandatory wall-clock waiting.

## End-of-day review

Standard play defaults to an end-of-day pause/review.

A useful day summary can include:

- work and travel completed;
- resources acquired/spent/processed;
- skill/proficiency/capability gains;
- project progress;
- notable encounters/discoveries;
- relationship/reputation changes;
- injuries, fatigue, tool/equipment wear, shortages, or failed work;
- newly available opportunities;
- reminders or commitments for the next day.

The player can inspect, plan, save/quit, or continue.

## The world is larger than the home base

The player may build a meaningful foothold, home, workshop, room, farm, camp, or property, but that location is not the entire game.

The world should support:

- multiple major cities and regional hubs;
- smaller towns, villages, camps, forts, mines, ports, monasteries/colleges, farms, and roadside services;
- wilderness routes and landmarks;
- caves, ruins, dungeons, resource sites, and dangerous regions;
- caravan roads and scheduled transport;
- ferries and other waterways;
- mounts, hired transport, pack animals, or equivalent logistics where appropriate;
- trade and production differences that create real reasons to travel.

A home base creates storage, preparation, social, production, and recovery advantages. Travel expands what the character can know, acquire, learn, sell, build, and become.

## Internal world partitions are not mandatory player-facing zones

The engine may partition geography into places, regions, route segments, cells, maps, encounter populations, or streaming/content units. These boundaries are implementation and navigation tools.

Player-facing transitions should usually be expressed naturally through geography and prose rather than artificial level-loading language.

Example:

A paved road narrowing into forest track, a ridge opening onto dry uplands, or cultivated outskirts giving way to marsh can mark an internal dataset transition without announcing a gamey `ZONE CHANGE`.

Hard boundaries remain appropriate where the fiction calls for them: gates, ferries, passes, locked doors, border controls, dungeon entrances, magical barriers, etc.

## Macro geography is not a global tile grid

The world should be geographically continuous and irregular rather than forced into one global square or hex tessellation.

Use separate authorities for separate scales:

- macro geographic envelopes describe relative placement, approximate extent, climate, drainage, and boundaries;
- canonical routes/passages own actual inter-place traversability, distance, fictional travel time, hazards, and allowed modes;
- local grids or topology coordinates support fine exploration inside a place.

A local rectangular grid does not mean the represented forest, marsh, valley, or mountain basin is rectangular in world geography. Two regions touching on a map do not automatically create a walkable edge.

Approximate regional length/width may be tracked for scale, but physical barriers and authored routes remain authoritative.

A specialized local hex coordinate system may be introduced later if a specific place benefits from six-way uniform movement; this is not a reason to convert the entire world to hexes.

See `docs/WORLD_MACRO_TOPOLOGY.md`.

## Maps are knowledge

Maps are not merely menus containing automatically known coordinates.

A character may:

- own or borrow maps;
- discover routes without owning a formal map;
- buy incomplete regional maps;
- learn landmarks from NPC directions;
- reveal terrain/routes through exploration;
- annotate resource sites, hazards, shortcuts, camps, ruins, and services;
- know that a destination exists without knowing the safest/fastest route.

Map knowledge should improve navigation, planning, route confidence, and transport decisions without requiring graphical terrain rendering.

### Localities must be learned, not enumerated

Player-facing locality information follows `docs/PLAYER_INFORMATION_AND_LOCALITY_DISCOVERY.md`.

The **Local Knowledge & Familiarity Foundation is implemented** at Product 0.9.100.24 / Game State 15 / Data 62. The rules below are current runtime constraints; richer ambient events, wandering merchants, personality dialogue, and deeper shop-category conversation remain follow-on work rather than prerequisites to the foundation.

Entering a town, district, port, wilderness area, or other place must not automatically expose every authored POI, NPC, exit, shop, service, or interaction. The character learns the world through observation, exploration, directions, introductions, signage/iconography, maps, repeated purposeful visits, and contextual events.

Important consequences:
- seeing an entrance is not the same as entering it;
- sighting a POI is not the same as knowing how to reliably return to it;
- canonical NPC names are not automatically player-facing;
- direct same-locality navigation is earned through familiarity rather than one binary discovery;
- temporary directions should bias exploration rather than teleport the character;
- wandering/conditional merchants and events can remain exploration-only even after static landmarks are familiar;
- town navigation may use an abstract learned locality graph instead of a literal city coordinate grid;
- player-facing controls should progressively disclose only actions supported by current context and learned knowledge.

`Look Around` should represent immediate observation. `Explore` should represent fictional-time local movement plus context-weighted discovery/event resolution. Transition verbs such as **Enter**, **Go to**, **Walk to**, **Board**, **Ride**, and **Travel** should reflect the actual boundary or movement mode rather than one universal fast-travel command.

## Resource provenance is gameplay

Rewards should normally have a physical, economic, or social explanation.

Combat against a creature can create access to a body; it does not automatically manufacture finished crafting materials in inventory.

Depending on creature and context, the player may need to:

- search carried belongings;
- skin or flay;
- butcher/dress meat;
- recover bone, horn, teeth, feathers, shell, glands, venom, organs, or other useful parts;
- dismantle/salvage a construct;
- spend tools and fictional time;
- possess enough knowledge/proficiency to recover delicate material;
- choose which outputs are worth weight, time, spoilage, or inventory space.

Likewise, environmental resources come from places that support them:

- plants/fungi through foraging/harvesting;
- timber through logging;
- ore/stone/clay through mining/quarrying/digging;
- fish/shellfish through fishing/trapping/shore gathering;
- salvage through ruins, machinery, containers, wrecks, and discarded equipment.

Exceptional magical creation is allowed when the world explicitly supports it, but unexplained reward confetti should not be the default economy.

## Materials circulate through the world

The economy spine is transformation and use:

```text
world source
  -> raw material
  -> processing
  -> component/ingredient
  -> finished good
  -> use/wear/consumption
  -> repair/recycling/salvage or replacement
```

A raw resource should ideally participate in multiple decisions rather than one recipe.

Example:

```text
small game carcass
  -> meat -> meals/preservation/bait/contracts
  -> hide -> tanning -> leather -> equipment/tools
  -> bone -> craft components/glue/medicine/decorative goods
```

Items need sources and sinks. Regional economies need demand beyond vendors buying infinite junk.

## Gathering and crafting are world systems, not menu checklists

Gathering depends on:

- geography/habitat;
- tool suitability;
- proficiency;
- time;
- resource condition/quality;
- depletion/regeneration or population logic where useful;
- danger/weather/time-of-day where meaningful;
- storage/encumbrance/logistics.

Crafting/processing depends on:

- real ingredients/components;
- tools/stations/facilities;
- time and labor;
- proficiency/knowledge;
- recipe/process discovery or instruction where appropriate;
- quality and byproducts where they create useful choices;
- regional access to materials and services.

Cooking, medicine/alchemy, smithing, woodworking, leatherwork, textiles, construction, repair, and other disciplines should exchange materials rather than live in isolated inventories.

## Construction and resource economy

Construction costs follow physical/economic logic rather than arbitrary exponential repetition penalties.

A second comparable barn should cost approximately what a comparable barn physically requires. Costs legitimately change because of:

- size/design;
- material choice;
- terrain;
- transport distance;
- regional scarcity;
- labor availability;
- specialized machinery/magic;
- renovation constraints;
- structural upgrades;
- capacity and prestige requirements.

Long-term resource sinks come from larger ambition:

- more/larger buildings;
- roads and bridges;
- irrigation;
- carts/wagons/boats;
- workshops and specialized facilities;
- storage and warehouses;
- repairs and maintenance;
- hired labor;
- civic/regional projects;
- prestige and high-complexity work.

## Disciplines are training traditions, not magical transformations

The final design does not treat a selected class/job as a magical state that rewrites the character.

A discipline is a recognized school, profession, guild tradition, martial method, magical curriculum, or social classification.

The character remains one person. Equipping a sword does not transform them into another identity; removing a focus does not erase learned magic.

Use these concepts distinctly:

| Term | Meaning |
| --- | --- |
| Discipline | Recognized training school/profession/archetype. |
| Capability | Learned spell, technique, recipe knowledge, practical skill, trait, or action. |
| Proficiency | Degree of practice/competence in a domain. |
| Loadout | Equipment and immediately ready tools/supplies. |
| Preparation | Ammunition, reagents, focus, stance, memorization, tools, mounts, provisions, companions, route plans, etc. |

Core rule:

```text
Disciplines describe.
Capabilities enable.
Loadouts and preparation constrain and enhance.
```

### Capability eligibility

A capability check may consider:

- whether the character learned it;
- proficiency/mastery;
- hard equipment/tool requirements;
- preferred/enhancing equipment;
- free hands, weapon family, shield, focus, ammunition, reagent, station, mount, etc.;
- MP/TP/stamina/charges/material resources;
- silence, injury, fatigue, encumbrance, statuses;
- terrain, workshop, travel, mounted, underwater, social, or other context;
- formal certification/training when the fiction requires it.

### Hard, soft, and enhancing requirements

**Hard requirement:** the action makes no sense without the prerequisite.

**Soft requirement:** the action is possible but inefficient, slower, weaker, riskier, or more expensive without preferred preparation.

**Enhancer:** optional preparation improves the result without enabling the basic action.

These relationships should be data-driven and testable.

### Cross-discipline use

A character may combine capabilities associated with several disciplines if they know them and satisfy actual prerequisites.

Balance comes from equipment slots, action economy, resources, encumbrance, preparation, proficiency, context, and opportunity cost—not from pretending learned knowledge disappears when a class toggle changes.

Advanced training can still require mentors, guild standing, certification, quests, reputation, prerequisite proficiencies, facilities, or difficult accomplishments.

## Combat mastery, action language, and attention

Permanent advanced-combat authority:
- `docs/COMBAT_ABILITY_WEAPON_KATA_AND_ATTENTION_MODEL.md`.

Combat progression should visibly change **how** a character fights, not only increase damage numbers.

Design direction:
- ordinary melee/ranged attacks evolve into weapon-specific automatic sequences on the canonical combat timeline;
- weapon proficiency unlocks additional sequence stages and selectable slot techniques;
- physical defaults remain viable;
- elemental affinity can unlock substitutions/mutations without forcing every weapon attack to become elemental; the Packet 2 foundation now persists ranked character-owned affinities and proves two such substitutions;
- individual weapons may supply an element or resonate with one, but weapon-family identity is not a universal hard-coded element;
- manual techniques such as bashes, cleaves, feints, backstabs, volleys, and reactions sit above the automatic sequence;
- spells, techniques, ranged attacks, auras, stances, zones, channels, and reactions should share one structured action-resolution vocabulary.
- Packet 3 brings all eight novice Elemental Form attacks onto the structured resolution vocabulary. Packet 4 makes Thunder Cage the first bounded adept control semantic, Packet 5 gives Tempest Ring honest radial behavior, Packet 6 gives Umbral Well a durable persistent-field semantic, Packet 7 gives Radiant Arc deterministic target-to-target propagation, and Packet 8 brings the remaining Guarded Cut / Barkboar Brace / Thicket Feint damage paths onto structured physical resolution. All five current executable martial techniques are now structured where they deal damage. Packet-5 formation remains derived rather than mutable positioning; passive defenses/reactions, generalized zone scripting, movement/engagement geometry, LOS/pursuit, and broader action families remain deferred until they can be represented honestly.
- The post-Packet-8 maturity reassessment closes `0.9.300 Advanced Combat / Training` for the current Phase 0.9 target. No Packet 9 is selected. Engagement/LOS/flee, passive reactions, stale-placeholder cleanup, resonance, and richer spell semantics remain future depth; current priority returns to item/tool/equipment and production coherence through `0.9.400`.

Ability names should describe visible form/motion/element/result honestly. A name that implies a ring, chain, cage, well, rain, breaker, or similar behavior should eventually execute that behavior rather than remain decorative terminology.

Prepared combat loadouts may package equipment, weapon sequence configuration, techniques, stance/aura choices, and affinity substitutions. Switching loadouts in combat is a timed, interruptible action:
- compact weapons handle faster than cumbersome weapons;
- directional stow/draw time matters;
- cooldowns belong to canonical abilities and never reset because a loadout changed;
- armor cannot be swapped while the character remains under meaningful active hostile pressure.

Enemy attention uses distinct concepts:
- **enmity** = absolute accumulated hostility/pressure;
- **focus** = normalized relative attention;
- **aggro** = sticky current target;
- **fixation/priority** = exceptional targeting override.

Focus share is not literal attack probability. Retargeting should use nonlinear focus concentration plus reachability/perception/tactical/current-target modifiers, and should occur only at meaningful reassessment points rather than every tick.

Race/faction/species antagonism may influence baseline hostility, decay, focus floors, or priority without reducing all behavior to a hard scripted target.

## Origins and starting circumstances

Character creation should center on **where this person begins in life**, not merely a starting combat class.

**PSE-03 (2026-12-25).** Manufacturing is a choice. Discover and enter facilities in Area, study references and make goods in Craft, and consult learned work in Character. Journal may carry a commission without granting the pattern. Keep knowledge, ability, physical access and ownership distinct. A starting city establishes a return locality only. See [trade and property boundaries](TRADE_AND_WORKSHOP_ARCHITECTURE.md).

**PSE-02 (2026-12-25).** Keep immediate actions beside the desktop map and essential exits available. Use named groups for additional choices. A compact nearby list or recommended pursuit must never cap the complete set of known, reachable interactions. Respect discovery, presence, schedules and requirements. The UI presents choices and blockers while existing handlers validate execution. Keep browsing state transient.

**PSE-01 (2026-12-24).** Backstory is a freely chosen formative experience independent of ancestry, starting power and discipline. Unwritten Past leaves earlier life open. Use the existing three origins, actual possessions and time, and the established guide referral without revealing a contact's location. A local can recognize the sounds of home without gaining map knowledge. Backstories affect prose and identity only. The possibilities below are longer-term design considerations.

Confirmation saves the character once. Begin Journey transfers the introduction to Current Situation as one response. Earlier responses belong to the transient Historical Log. An interrupted introduction resumes from the saved character without replay or another grant. The existing State 23 identity object accepts optional `player.identity.backstoryId` from the [creator catalog](../js/text/data/characterCreationContent.js). Absence remains absence. Reject invalid values through the existing identity validator. This adds no required field, renamed identifier, migration or independent storage.

Origins may provide different:

- lodging/property/camp context;
- equipment and tools;
- food/seeds/materials;
- beginner capabilities;
- relationships/contacts;
- debts/obligations;
- reputation;
- starting proficiencies;
- local maps/route knowledge;
- introductory opportunities.

Origins alter the opening without permanently locking later play.

## Preparation is gameplay

Before an expedition, workday, caravan trip, dungeon descent, hunting run, gathering route, delivery, or construction job, the player should decide what they are trying to accomplish.

Different goals naturally favor different:

- equipment;
- tools;
- food/water/medicine;
- ammunition/reagents;
- containers and carrying capacity;
- maps and route knowledge;
- companions;
- transport;
- weather/time planning;
- spare equipment/repair supplies.

This creates value for homes, storage, workshops, equipment collections, crafting, mounts, pack animals, caravans, local services, and relationships without turning preparation into pointless inventory micromanagement.

## NPCs are persistent world participants

Important NPCs should eventually have some combination of:

- home/work locations;
- schedules/availability;
- profession/services;
- relationships/faction ties;
- goals/needs;
- dialogue state;
- quest/contract involvement;
- reputation reactions;
- companion/romance eligibility where appropriate.

The world needs broad service populations and a smaller set of deeply authored social characters.

## Relationships and romance

Social progression should not collapse every person into one universal affection meter.

Possible dimensions include trust, respect, familiarity, attraction, rivalry, gratitude, fear, obligation, shared history, or faction/community standing when useful.

Romance-capable characters should:

- have goals and routines outside the player;
- have boundaries and preferences;
- react to meaningful choices and shared experiences;
- not require identical gift-spam loops;
- remain useful/interesting characters even if romance is never pursued.

## AI party systems

Companions are persistent characters, not summoned combat vending machines.

A party member can have:

- tactical role/preferences;
- learned capabilities/proficiency;
- equipment and consumables;
- resource management;
- injury/KO/recovery;
- relationship state;
- personal goals/quests;
- willingness/availability constraints;
- progression and changing behavior.

Combat AI and relationship state should be separate systems that interact deliberately.

## Content scale is part of architecture

The target game requires hundreds to thousands of interconnected records. A subsystem validated only against five toy records is not necessarily validated for the product.

Mechanics and content therefore grow together.

Examples:

- a crafting engine is tested against enough recipes to reveal categorization, lookup, dependency, and balance problems;
- an ecology engine is tested against multiple families/habitats/variants rather than two starter enemies;
- quest validation is tested across real cross-region objectives;
- shops and regional economies are tested with meaningful inventories and resource chains;
- relationship and companion systems are tested with multiple distinct behavior/personality patterns.

See `WORLD_IDENTITY_AND_CONTENT_POLICY.md` for planning-scale ranges.

## Content-pack architecture

Author dense regional content packs that cross-link:

- geography/routes/maps;
- NPCs/services/shops;
- ecology/resources;
- items/recipes;
- quests/contracts/rewards;
- relationships/companions;
- lore/descriptive text;
- transport/economy.

Do not build one enormous global hand-edited file for each category if regional ownership and validation can keep data more comprehensible.

## Original setting and legacy research

Canonical runtime content is original.

Historical FFXI-derived data may remain temporarily for research, migration, formula comparison, or candidate-data normalization, but:

- new canonical stable IDs must not be inherited FFXI proper nouns;
- player-facing content must not present the world as FFXI;
- imported structures require original names/context and review;
- legacy modules must be clearly bounded from canonical data sources.

The identity/stable-ID migration is intentionally scheduled before high-volume content expansion so this separation does not become prohibitively expensive later.

## Visual presentation policy

The game remains text-first and imagination-led.

Useful restrained visuals include:

- icons/tokens;
- status/resource meters;
- equipment silhouettes;
- cards;
- node/route diagrams;
- schematic/cartographic maps;
- project progress;
- day/time indicators;
- relationship/reputation markers;
- simple party/tactics displays.

The project does not require full graphical terrain, sprite animation, cinematic rendering, or a large art-asset pipeline to deliver its core promise.

## Architecture direction

The separation of data, state, systems, and UI remains appropriate. Continue evolutionary change rather than another broad rewrite.

Priorities:

- ordered save migrations before persistent state proliferates;
- deterministic canonical world time;
- common timed-action/task/project contracts;
- structured action results and semantic events;
- stable canonical IDs;
- content-pack boundaries and cross-reference validation;
- resource provenance and item source/sink validation;
- ecology/population data separated from encounter instances;
- UI/command input as adapters into shared gameplay actions;
- formulas/values carrying confidence/provenance metadata when uncertain;
- avoid full event sourcing unless a later requirement demonstrates its necessity.

## Transitional systems

Current systems that should not be mistaken for final commitments include:

- legacy FFXI world/place/race/job/currency terminology;
- `mainJobId` and job-switch assumptions;
- current sparse job skill-cap tables;
- Combat 2.0 / advanced-combat depth beyond the closed 0.9.300 foundation remains transitional/future: mutable engagement geometry and flee/disengagement, unsupported weapon-family kata, passive/aura/stance/reaction families, weapon resonance, richer semantic spell breadth, and broader legacy catalog migration;
- automatic battle loot behavior that predates provenance/body-processing design;
- wall-clock tick scheduling as distinct from canonical simulation time;
- small starter item/shop/monster catalogs;
- legacy `data/` modules and recovered FFXI reference datasets.

Replace these incrementally behind tested interfaces and explicit migrations.

## Current priority order

1. complete deterministic time/tasks/interrupt/day-boundary foundation;
2. migrate canonical runtime identity/stable IDs to the original setting;
3. add provenance/projects/body processing;
4. add ecology/gathering/spawn substrate;
5. integrate timed routes and scheduled caravans/transport;
6. establish regional content packs, import-normalization tools, and validators;
7. complete character stats/proficiencies/disciplines/capabilities;
8. build magic/ability and Combat 2.0;
9. expand item/tool/equipment and production systems at meaningful data scale;
10. add AI party/companions;
11. expand into multiple connected regions/cities with real NPC populations/economies;
12. add systemic quests/contracts/reputation;
13. deepen relationships and romance;
14. expand infrastructure/life systems and late adventure depth;
15. release hardening at thousands-of-record scale.

## Decision test for substantial features

Before adding a major feature or content family, ask:

1. Does it help the player build persistent life, capability, relationships, knowledge, or infrastructure?
2. Does it create a meaningful decision, risk, preparation need, tradeoff, or long-term ambition?
3. Does mastery make repeated use more efficient, expressive, reliable, or valuable?
4. Does it connect to at least one other world system?
5. Does it fit a text-first UI without requiring a graphical-engine pivot?
6. Can its state/behavior be tested deterministically?
7. Can it scale to the content volume the final game needs?
8. Does it belong to this original world rather than merely reproduce another game's proper nouns/content?

If the answer to several is no, redesign or defer it.

## Monetary system authority (2026-12-14)

[Monetary system](MONETARY_SYSTEM.md) selects Cold Iron (3g) as integer accounting unit, Brass5, Silver50, Rose Gold500, Gold Finger10000 and Mythril Crown5000000 Coin. Commoners principally use Iron/Brass, established tradespeople Brass/Silver, upper class Silver/Rose Gold, Gold for major business/property/government, Mythril for bank/treasury reserves. No class locks; resource value independent of denomination, coin minting and physical/banking mechanics deferred. Data91 introduces denomination authority and scoped player-facing display, provisional 1:1 numeric interpretation of existing Gil amounts with no new balance/schema. Full legacy field and term removal, staple/wage calibration and resource chain continuation remain bounded follow-ups. No recipe expansion or maturity promotion.


**Current monetary revision (Data92):** Coin is the unit of account (one 3g Cold Iron coin); Brass5, Silver50, Rose Gold500, Gold Finger10000 (20 Rose Gold), Mythril Crown5000000 (500 Fingers). Commercial display uses Coin below 10000 and Fingers plus remainder Coin above; Crown reserved for institutional/equivalent denomination breakdown. This supersedes Data91's 50000/12500000 CI values without changing numeric prices/balances. Gold finger75g is a conditional bullion estimate only. [Monetary authority](MONETARY_SYSTEM.md).

## Current monetary calibration (Data94)

Canonical Coin wallet validated at Data93; [M2 staple evidence](M2_STAPLE_CURRENCY_CALIBRATION.md) sets existing bread10, water8, ration20 and grain/meal quote anchors. Wage, service fees, household and lodging feasibility remain calibration work. Historical currency-only reference entries pruned as encountered; no broad legacy purge. No physical currency or automatic class wage.


Data95 monetary continuation: existing tending fee4 Coin for new hires (paid historical12 retained), no salary or paid lodging introduced. [Service authority](M2_SERVICE_INCOME_CALIBRATION.md). Combat monetary-source review follows before resource/gear pricing resumes.


Data96/State23: explicit carried cash for four authored raider encounters, other enemies default zero; materials and social payments preserve independent provenance. No implicit level-generated money. Exact validation pending. See [combat cash audit](M2_COMBAT_CASH_SOURCE_AUDIT.md).

## Near-term delivery priority (owner direction 2026-12-27)

Deliver the [conclusive First Playable goal](ROADMAP.md#owner-selected-conclusive-first-playable-goal-2026-12-27) after the active research pilot. Favor connected ordinary character, town, NPC, quest, combat, hunting, gathering, crafting, exploration and trade play over isolated subsystem depth. Preserve long-term vision and deferred designs; observed player blockers determine near-term repairs. ROADMAP owns acceptance and EXECUTION_PIPELINE owns bounded sequencing.
