# Player Information & Locality Discovery

This document defines the pre-UI gameplay contract for what the player character knows about places, routes, services, NPC identities, and local opportunities.

It exists to prevent the player-facing interface from becoming an omniscient database or an automatic list of every authored option in the current place.

Repository/world truth and player knowledge are separate authorities.

## Implementation status

**Local Knowledge & Familiarity Foundation: COMPLETE ON `main`.**

Current runtime contract:
- Product `0.9.100.24`;
- Game State `15`;
- Data `62` unchanged;
- implementation freeze `da168ddff6cc9e3611c9b8c06165b117081ea5c0`;
- Check #1770 / run `33355620265`: Repository Audit, **823/823 tests**, Census, Benchmark 3, and Benchmark Sample green.

Implemented foundation:
- durable `localKnowledge` with place, POI, NPC, connector, guidance, and interaction facts;
- Unknown / Referenced / Sighted / Recognized / Familiar locality semantics;
- canonical-data references rather than duplicated POI/NPC definitions;
- NPC name/reference/identity linkage separation;
- familiarity-gated direct locality navigation;
- explicit sight/approach/enter/interact/leave transitions;
- immediate `Look Around` versus fictional-time deterministic/injectable `Explore`;
- save-persistent temporary guidance/search bias, including real origin-guide referrals;
- commitment disclosure requiring actual prior contact rather than mere sighting;
- knowledge-gated settlement services and scheduled transport;
- strict Game State 15 validation with legacy `discoveredPois` rejected as current authority.

Still follow-on, not part of this foundation closure:
- broad ambient/risk event catalogs such as pickpockets, scams, patrols, performers, arrests, or street incidents;
- wandering/seasonal merchant generation;
- a generalized guard/help direction dialogue catalog beyond the proven guide-referral mechanism;
- personality-varied greetings and deeper contextual conversation;
- staged stock-category conversation/browse depth beyond current shop engagement;
- any richer learned-locality graphical map presentation.

Combat 2.0 / Adventure Slice B selection does not close these enrichment items. They remain a **deferred/resumable locality circle** and should not be re-audited from zero when later selected.

Sections below remain design authority for both the implemented foundation and these future extensions. Statements using “future” or “should” may therefore describe either already-proven semantics or intentionally deferred enrichment.

## Core rule

**The world may know an entity exists. The player interface may expose it only to the extent that the character has actually perceived, learned, or been told about it.**

Entering a place does not automatically reveal:
- all districts;
- all buildings;
- all exits;
- all shops/services;
- all NPCs;
- NPC names;
- shop stock;
- quests/contracts;
- hidden or temporary opportunities.

Exploration, conversation, signage/iconography, direct introduction, directions, prior visits, maps, reputation, schedules, and contextual events are the normal ways player knowledge grows.

## Canonical world truth vs player knowledge

Canonical catalogs remain authoritative for:
- places/localities;
- routes and connectors;
- POIs/buildings/services;
- NPC definitions;
- schedules;
- shops and stock;
- commitments/relationships;
- ecology and encounters.

Durable **local knowledge/familiarity authority** now owns the character's learned projection of those records.

The UI must render from that learned projection rather than directly from canonical catalogs.

Do not duplicate canonical records into player state. Store only character-specific knowledge/familiarity facts and references to canonical stable IDs.

## This replaces binary POI discovery semantics

Current runtime has:
- atlas visit knowledge;
- `discoveredPois`;
- contextual POIs;
- same-place POI fast travel after discovery.

That one-step `discovered -> fast travel` rule is too permissive for the intended game.

Game State 15 replaces binary POI discovery with layered knowledge/familiarity. During pre-alpha, the implementation uses a clean current schema rather than preserving obsolete discovery semantics merely for save compatibility.

The schema decision is now resolved: Product 0.9.100.24 uses Game State 15 because knowledge/familiarity and temporary guidance survive save/load; Data remains 62 because canonical authored content did not change.

## Place/locality knowledge states

Place knowledge must distinguish **knowing something exists** from **being able to reliably navigate to it**.

Recommended semantic states:

1. **Unknown**
   - not player-visible;
   - no direct action;
   - no map/contact listing.

2. **Referenced / Rumored**
   - the character has heard of the place or service;
   - a name or rough description may be known;
   - no precise direct navigation;
   - exploration can receive a contextual search bonus.

3. **Sighted**
   - the character has physically seen the building, stall, entrance, district gate, or other target;
   - if currently standing before it, the player may choose to enter/interact;
   - sighting alone does not guarantee future direct navigation.

4. **Recognized**
   - repeated exposure makes the target reliably recognizable;
   - the player can distinguish it from surrounding streets/structures;
   - it may appear in remembered-locality information.

5. **Familiar**
   - the character knows how to reach it reliably from the current parent district/locality;
   - the UI may offer a direct **Go to**-class action while the character is in that parent locality.

A place can be referenced before it is sighted, or sighted before its proper name is known.

### Familiarity thresholds

Familiarity is exposure-based and data-driven.

Initial tuning defaults:

| Familiarity tier | Typical use | Default exposure points to become Familiar |
| --- | --- | ---: |
| Tier 1 | major gate, inn, guildhall, central market, common civic facility | 5 |
| Tier 2 | ordinary specialist shop, secondary district feature | 7 |
| Tier 3 | tucked-away specialist, uncommon service, minor hidden court | 10 |
| Tier 4 | obscure/secretive location intended to remain discovery-driven | 14 |

These are defaults, not universal hard-coded constants. Individual records may override them.

Exposure points need not equal raw visit count one-for-one. Examples:
- arriving at the place intentionally: +1;
- entering/using the place: +1 where appropriate;
- being personally led there: stronger familiarity gain;
- receiving clear directions: may add familiarity and/or a temporary search bonus;
- owning a useful local map: may add route/location knowledge without social knowledge;
- seeing only a distant sign/entrance: lower information gain.

Do not turn familiarity into repetitive button grinding. Strong guidance, repeated purposeful use, professional background, or appropriate maps can accelerate learning.

## Direct navigation rule

Finding something is not the same as transitioning into it.

If exploration reveals a district entrance:

> You emerge from the press of dock carts into a broader junction. Beyond an arch of soot-dark stone, hammer noise rolls down a climbing street—the entrance to the Foundry Ward.

The state change is **entrance sighted**.

The UI may then offer:

**Enter Foundry Ward**

The character does not automatically cross the boundary.

The same rule applies to:
- shops;
- inns;
- guildhalls;
- workshops;
- taverns;
- residences;
- dungeons;
- ferries/ships;
- district gates;
- hidden venues.

Once a destination is Familiar, direct navigation is allowed only within the locality scope the character actually knows.

Example:
- from Port District, a Familiar chandlery may expose **Go to Chandlery**;
- a Familiar Foundry Ward connector may expose **Walk to Foundry Ward**;
- a shop inside Foundry Ward is not directly reachable from Port District merely because the player has visited it before.

## Traversal vocabulary is contextual

Do not force one global "fast travel" label.

Player-facing verbs should reflect the fiction and movement mode:

- **Go to** — direct movement within a familiar district/locality;
- **Walk to** — adjacent known district or nearby locality;
- **Enter** — cross a discovered boundary into a district/building/dungeon;
- **Leave / Exit** — leave an interior or bounded venue;
- **Board** — ship, ferry, caravan, rail-like transport if ever authored;
- **Ride** — mount/cart/coach service where appropriate;
- **Travel** — longer route movement;
- other original setting-specific verbs where fiction calls for them.

Canonical route/passages remain the actual inter-place traversability authority.

## Town/city representation

A town does not require a visible coordinate grid.

For settlements, prefer an **abstract locality graph**:
- entry anchors;
- districts;
- junctions;
- notable streets/courts where useful;
- POI entrances;
- known connectors between them.

This supports an old labyrinth/adventure-game sense of movement without requiring directional buttons or a literal overhead city map.

Narrative movement can say the character:
- leaves a crowded pier;
- follows warehouse traffic uphill;
- crosses a parade ground;
- reaches a market junction;
- passes under a district arch;
- emerges beside a canal stair.

The player chooses semantic actions, not compass headings.

Fine coordinates remain valid where they are genuinely useful, especially wilderness, dungeon, or tightly spatial exploration.

If a locality map is rendered later, it must reveal only learned nodes/connectors. Unknown locality structure stays hidden.

## Entry/spawn anchors

First entry into a place should not drop the character into an arbitrary omniscient center.

Arrival context chooses from legal entry anchors.

Examples:
- ship/ferry arrival -> port/quay;
- overland route -> appropriate gate/roadhead;
- caravan/coach -> station/yard;
- mountain pass -> pass mouth or trailhead;
- underground route -> lift, stair, tunnel mouth;
- new-character civic origin -> plausible common public arrival point.

If several anchors are equally valid, deterministic context-aware RNG may choose among them.

Arrival mode takes priority over randomness.

## Look Around vs Explore

Both are context-aware actions but serve different scopes.

### Look Around

A low-cost immediate observation of the character's present surroundings.

It can reveal:
- obvious visible entrances;
- prominent buildings;
- nearby stalls;
- conspicuous uniforms/badges/crests;
- visible NPC descriptors;
- current crowd/weather/lighting;
- immediately readable or recognizable signage where character capability permits.

It should not automatically enumerate every authored option in the district.

### Explore

A time-consuming local movement/discovery action.

It advances fictional time and resolves a weighted contextual exploration event.

Possible results:
- reach/sight a landmark or building;
- find a district entrance;
- encounter an NPC;
- encounter a peddler or wandering merchant;
- receive directions;
- witness a local event;
- find a temporary opportunity;
- encounter crowd friction, theft, fraud, or danger;
- discover nothing unusually useful while still receiving narrative movement.

Exploration narrative should explain movement through the locality rather than outputting a naked random-result line.

Example:

> You work your way inland through stacked rope shops and fishmongers, following the flow of handcarts until the wharf noise thins. A broad stone crossing opens ahead where three streets divide around a rain-dark statue.

## Exploration RNG

Exploration is weighted by context, not uniform random selection.

Inputs may include:
- current locality/district;
- entry point;
- canonical fictional time;
- weekday/calendar cycle where authored;
- weather when a canonical weather authority exists;
- local events/harvest/festival state where authored;
- known/referenced targets;
- temporary directions;
- reputation/faction standing;
- quest/commitment state;
- player capabilities/background;
- recent exploration results;
- NPC/service schedules;
- rarity/visibility of the target.

Randomness must use the game's deterministic/injectable RNG conventions. Do not use wall-clock randomness as canonical simulation authority.

## Temporary directions and search bias

Directions do not automatically teleport the character or permanently teach a route.

A guard, innkeeper, child, porter, vagrant, merchant, or passerby may provide a temporary **search bias** toward a target.

Example:

> "Guildhall? Keep the canal on your left until the paving turns white. You'll hear the practice yard before you see the doors."

Mechanical effect:
- increases the chance that Explore finds the referenced target;
- may reveal the target name/rough district;
- expires at the next qualifying sleep/rest reset if that is the authored rule;
- must survive save/load while active.

Because temporary guidance changes future simulation probability, it is gameplay state, not presentation-only UI state.

## NPC identity knowledge

Canonical NPC names are not automatically player-facing.

A first encounter may expose only an authored descriptor:

> A short young woman sits on a stool behind the counter, sleeves rolled above her elbows. She notices your glance and smiles.

The player may learn a name through:
- direct introduction;
- another NPC's reference;
- a badge, crest, posted roster, labeled stall, office placard, or other credible identifier;
- prior acquaintance;
- a formal service interaction where the person gives their name;
- another authored source.

Do not assume every character can read ordinary text. Visual symbols, uniforms, guild crests, spoken introductions, and remembered descriptions can communicate identity without literacy. If literacy becomes a character capability later, text-only identification should respect it.

Player knowledge should distinguish at least:
- **anonymous appearance known**;
- **name/reference known**;
- **identified person** (name and encountered identity linked);
- **familiar contact**.

Knowing the name "Mara Venn" from a reference does not necessarily mean the character can identify Mara on sight until the link is established.

Underlying canonical code may always use the NPC stable ID/name. The **player-facing projection** must mask unknown identity.

## NPC greeting and conversation

Interacting with an available NPC should be narrative and context-aware.

Inside a shop, a first view might be:

> "Welcome to the Bowyer's Rest. What can I do for you?"

Contextual actions might be:

- **Greet**
- **Shop**
- **Ask**
- **Leave**

Actions are semantic. Prose may vary.

Standard greetings should have multiple personality-consistent variants so repeated visits do not return one identical line.

Future dialogue rendering may consume:
- NPC personality;
- player-selected personality/dialogue disposition;
- relationship/familiarity;
- reputation;
- time/schedule pressure;
- quest state;
- prior conversations.

Presentation variation must not silently mutate gameplay state. Semantic outcomes remain explicit and testable.

## Shop interaction

A player should not automatically receive the complete inventory list merely by being in the same district.

Typical flow:

1. discover/reach shop entrance;
2. choose **Enter** if open/accessible;
3. receive interior/NPC description;
4. choose **Greet**, **Shop**, **Ask**, **Leave**, etc.;
5. choosing **Shop** starts an NPC-mediated commerce interaction;
6. expose relevant stock categories derived from actual shop stock;
7. choose category or **Browse**;
8. then expose actual items/prices that are available now.

Example NPC response:

> "Looking for trail gear? We've bows and small blades along that wall, leather pieces behind me, and fresh arrow bundles under the counter. What are you after?"

Possible actions:

- **Blades**
- **Bows & Arrows**
- **Armor**
- **Browse**
- **Never mind**

Categories are derived from the shop's real stock/taxonomy. Do not author fake category buttons for stock the shop does not carry.

Shop specialization should remain real:
- bowyer/hunter;
- armorer;
- weaponsmith;
- farrier;
- tool smith;
- clothier;
- apothecary;
- provisioner;
- general adventurer/guild supplier;
- other setting-appropriate professions.

The UI is an abstraction of conversation and visible goods. It is not necessarily an in-world written menu.

## Closed shops and schedules

A discovered shop entrance remains known while the proprietor/service may be unavailable.

If closed:
- the player can still recognize/go to the location when familiarity permits;
- entry may be blocked, limited, or physically possible depending on authored venue rules;
- commerce/talk actions must respect schedules.

Do not make the whole building disappear merely because its NPC is off duty.

## Specialty and hidden services

Some services should require more than ordinary street familiarity.

Possible gates:
- quest/commitment completion;
- relationship or reputation threshold;
- guild/faction membership;
- referral;
- remote geography;
- schedule/time/day;
- weather/event/harvest condition;
- limited rotating stock;
- hidden entrance;
- low-probability first encounter;
- payment to a guide;
- being led there;
- illicit-network knowledge.

Examples may include:
- black markets;
- thieves' guild contacts;
- secretive specialist artisans;
- brothels or other restricted adult venues;
- slave auctions or other criminal/abhorrent institutions where appropriate to authored world conflict;
- smugglers;
- underground fighting spaces.

Discovery never implies moral endorsement or player affiliation.

## Ephemeral people and venues

Not every useful encounter becomes a permanent **Go to** destination.

Wandering merchants, itinerant healers, peddlers, seasonal laborers, festival stalls, illicit brokers, and similar entities may be **ephemeral**.

Their availability can be conditioned on:
- weekday;
- weather;
- harvest;
- season/calendar event;
- route arrival;
- market day;
- local state.

The player may learn:
- the person's identity;
- what they sell/do;
- their usual pattern or rumor;

without learning a permanent location.

This keeps Explore relevant after static landmarks are familiar.

## Ambient and risk events

Exploration should continue to produce world life, not become a dead button after map completion.

Possible events:
- crowd jostling;
- minor delays;
- accidental collisions;
- pickpocket attempts;
- fraud/scams;
- guard patrols;
- arguments;
- street performers;
- work crews;
- children;
- vagrants;
- helpful locals;
- rumors;
- temporary traders;
- local celebrations;
- arrests/chases;
- hostile ambushes where fiction supports them;
- guides who lead the character somewhere;
- guides who charge a fee;
- guides who betray the character;
- discovery of hidden or illicit places.

Consequences must use existing gameplay authorities:
- theft -> wallet/inventory authority;
- ambush -> encounter/combat authority;
- guide fee -> wallet authority;
- reputation -> relationship/reputation authority;
- location knowledge -> local knowledge authority.

Do not resolve material consequences only in prose.

## Guard/help encounters

Common civic helpers may provide bounded assistance with major Tier-1 destinations.

Example:

> A two-person watch patrol slows as you hesitate at the junction. One guard studies you for a moment.
>
> "You look turned around. What are you after?"

Player options should be generated from reasonable major destinations the character does not yet reliably know:
- inn;
- guild;
- market;
- civic office;
- major district entrance;
- transport terminal;
- other high-traffic service.

Selecting one grants directions/search bias; it does not directly teleport the player there.

More socially marginal or unusual guides can produce rarer and less reliable outcomes.

## Information projection rule

Player-facing models must expose semantic knowledge, not raw canonical truth.

Examples:

Bad:
- list every NPC in `state.npcs` by canonical name;
- list every POI in a place;
- list every route exit because it exists in data;
- expose complete shop stock before the player reaches/engages the shop.

Good:
- "A dockhand in a red cap";
- "You have heard there is a guildhall somewhere uphill";
- "An arched street to the Foundry Ward is visible ahead";
- "You know how to reach the chandlery from here";
- "The shopkeeper offers bows, arrows, and leather armor."

## UI progressive disclosure

The UI should remain small because unknown or irrelevant actions are absent.

At any moment, show only actions supported by:
- current physical/social context;
- learned knowledge;
- availability;
- current interaction stage.

Example progression:

Arrival at unfamiliar port:
- **Look Around**
- **Explore**

After sighting a district entrance:
- **Explore**
- **Enter Market Ward**

Inside a familiar port district:
- **Go to Chandlery**
- **Go to Inn**
- **Walk to Market Ward**
- **Walk to Foundry Ward**
- **Explore**

At a shop entrance:
- **Enter**
- **Leave / Continue exploring**

Inside:
- **Greet**
- **Shop**
- **Ask**
- **Leave**

This is the intended alternative to a permanent command console or omniscient action board.

## Relationship to atlas/map knowledge

Atlas and locality knowledge are related but not identical.

Atlas owns where the character has physically traveled/recorded.

Local knowledge owns what the character knows about:
- landmarks;
- POIs;
- identities;
- directions;
- familiarity;
- connectors;
- temporary guidance.

A character may:
- know a place by rumor without having visited it;
- have visited a street without knowing a shop's name;
- know a person's name without knowing where they are;
- know an entrance exists without being familiar enough for direct navigation.

If a city map is ever shown, it should be a learned locality graph layered over acquired knowledge, not an automatically complete coordinate board.

## Planned durable authority

Implementation should introduce one clean character/world knowledge authority rather than spreading booleans across UI models.

Conceptual shape only:

```text
localKnowledge
  places/pois
    canonicalId
    knowledgeState
    familiarityPoints
    learnedName
    knownConnectors
    firstSeenAtWorldSeconds
    lastSeenAtWorldSeconds
  npcs
    npcId
    appearanceKnown
    referencedNameKnown
    identityLinked
    familiarity
  temporaryGuidance
    targetId
    sourceId
    searchWeightBonus
    expiresOnSleep/rest rule
```

Exact field names are deferred to implementation.

Do not serialize generated prose, button lists, or duplicated canonical definitions.

## Version/persistence decision for this planning pass

This document is planning/design authority only.

No runtime or canonical authored-data change occurs here:
- Product remains 0.9.100.23;
- Package remains 0.9.100;
- Account Save remains 5;
- Game State remains 14;
- Data remains 62;
- Benchmark remains 3.

When local knowledge/familiarity is implemented, reassess Game State. A durable replacement for binary `discoveredPois` plus save-persistent temporary guidance is a genuine serialized-state contract change and should not be hidden inside UI code.

## Pre-UI implementation order

Before broad player-facing UI work:

1. define/implement local knowledge/familiarity state;
2. mask NPC identity in player-facing projections;
3. split sighting from familiarity/direct navigation;
4. implement Look Around / Explore semantic actions;
5. implement entry/exit transition gates;
6. implement locality-aware direct navigation;
7. implement temporary directions/search bias;
8. implement contextual exploration event resolver;
9. adapt shop interaction to staged NPC-mediated commerce;
10. only then build/polish the broader player-facing UI around these semantics.

Player personality/dialogue disposition may be added as a separate bounded player-identity feature and then consumed by dialogue presentation. Do not block core locality discovery on it.

## Non-goals

This contract does not authorize:
- a global city coordinate simulation;
- automatic procedural generation of all dialogue;
- wall-clock merchant schedules;
- omniscient minimaps;
- direct travel to merely sighted POIs;
- automatic NPC name disclosure;
- filler random events with no semantic effect;
- a new parallel route authority;
- a second simulation clock.

The goal is a world that must be **learned**, not a database that is displayed.


## R4 remembered navigation repair (Data96 / State23)

World now projects all previously sighted/recognized local POIs and district crossings (never unknown or merely referred). Remembered nonfamiliar entries expose Find again, timed 120s via existing interruptible explore authority; connector target must be already sighted and valid here, POI leads preserve existing targeted Journal behavior. No crossing/entry/service until separate normal action; familiar direct routes retain existing guards. While engaged/inside, remembered options stay visible but external travel actions are unavailable until Leave. Context reserves Leave/Known Places, prioritizes the immediate anchor, and allows Look from a sighted entrance. No-op Look preserves anchor and costs no time. Generic Explore selects only meaningful nonfamiliar candidates with existing deterministic weighted roll, no empty ambient result; when exhausted, no time/event/sequence advance and generic Explore hidden. Shorter discovery feedback, no person/venue semantic changes. No new persistent state, authored data or migration; State23/Data96 unchanged. System revisions localityNavigation0.5.2 and playerInformation0.3.3.

The memory projection is not omniscient and does not grant direct navigation. The World/Codex actions distinguish remembered, reached and familiar routes. General exploration currently has no implemented meaningful ambient event pool; remove the empty ambient roll rather than simulate empty activity. Ambient events may return when authored and meaningful, without replacing remembered choices. See [human observation and repair evidence](R2_HUMAN_LOCALITY_OBSERVATION.md). Exact hosted validation pending.


## R4b: Character-earned locality memory and schematic map (user direction, 2026-12-15)

The user's next UI direction supersedes the R4 guaranteed targeted re-find behavior. Keep discovery, physical access and lasting route knowledge separate. This is a staged change, not a claim of implemented or validated new memory rules.

### Implemented first presentation slice (validation pending)
- World view draws a small schematic of the current district and only the already-sighted adjacent crossings and local points in the existing player-facing projection. Undiscovered nodes and edges are absent, not placeholders. Faint/dashed nodes are not reliably locatable; current district is emphasized. SVG titles provide known information and selecting a node links to its existing information card; clicking cannot dispatch movement. Diagram is intentionally not a physical compass or a complete settlement graph yet.
- Removed mechanical “Remembered · find again”, “Familiar route” and similar route-state subtitles from World cards, and remembered search badges. Targeted search buttons read “Retrace your steps toward …”. The underlying R4 re-find remains guaranteed until the next engine slice.
- Separate regression recovery: browserJourney.mjs contained a duplicated suffix and broken regex; reconstructed the complete script and restored transport slots in the contextual model (including dense hubs). Existing semantic travel and service guards remain in force. Hosted CI must establish the exact successor result.

### Next engine slice: learning by actual visits
- Starting character sees the current place only; a referral is a lead, not map discovery. Do not reveal the target identity, adjacency, or an unvisited remote connection via UI, search or map.
- Proposed initial tuning: 7 distinct in-world visit days for ordinary public districts/crossings; 10 for individual businesses, guilds and contacts; 14 for hidden/restricted routes if applicable. Existing point tiers are not equivalent to distinct visit days. First sighting reveals the node; exposure/inspection, greeting, repeated entry and departure, and targeted search attempts must not be repeatable mastery gains. Only actual qualifying arrival/approach/entry/crossing can earn a credit, at most once per target per world day. Familiar paths remain usable without a roll. On a qualifying reverse traversal distinguish actual crossing from merely seeing the reverse entrance.
- Keep a persistent per-target qualifying-visit count and last credited world day (canonical worldTime, not browser date), separate from mutable lastSeenAtWorldSeconds. Establish explicit backward-compatible policy for State23 knowledge before deploying; preserve earned familiar routes and existing valid saves unless a documented migration is authorized. Do not quietly reset old characters or promote old exposure totals into claimed visit days.
- Retrace of a sighted but not familiar target is an ordinary interruptible exploration action. Proposed starting curve: min(95%, 35% + 8 percentage points per qualifying visit day), with direct movement only at threshold; numbers are tunable internal rules, not player-facing badges. Preserve existing deterministic RNG/sequence and guidance without multiple rerolls. On a failed targeted attempt, resolve the same lawful general local exploration candidate pool excluding the intended target; if no meaningful alternate is available, ordinary ambient wandering/no find. Consume only one action and one time budget. Do not grant target familiarity, movement, entry or service on a miss. A successful re-find reaches an entrance/anchor, not entry/crossing itself.
- No daily ban on exploration itself: players must be able to find new things and use previously discovered paths. Look should reveal at most one immediate locally connected target; meaningful look costs proposed 30 fictional seconds, explore/retrace the existing 120 fictional seconds. A no-op look preserves the anchor. To address actual rapid button spam, use the existing activity/timing authority to prevent concurrent input and instant repeats while a discovery action resolves; measure real ordinary-browser pacing, do not merely add a fictional instant clock jump or a second simulation clock. Do not strand players with exhausted options or require repeated empty actions.
- Candidate pool must originate from current place POIs or canonical outgoing walk connections, never from arbitrary same-region/remote places. Crossings continue to require an actual legal edge and current sighting or familiarity. Inside/engaged, travel requires leaving. Reopen must not bypass timing or daily credit.
- Add tests for initial no-omniscience, distinct-day mastery, repeated same-day entry/use/look/retrace not awarding more credit, next-day recovery, deterministic successful and failed targeted rolls, no target grant on failure, only local alternate outcomes, interrupt/clock and persisted save/reopen. Existing test helpers may grant fixture knowledge but must not be used to demonstrate ordinary player mastery. Refactor browser journeys that intentionally loop entry/exit to reach familiarity; do not weaken their gameplay assertions or use developer grants in ordinary journeys.

### Next presentation slice: typed story actions
- Introduce one shared player-facing action/venue description authority for Scene, World, Journal, command results, and discovery narrative. Keep stable POI/connection IDs and semantic intents separate from text; browser selectors should prefer semantic IDs where the test concerns mechanics, with focused wording assertions for user presentation.
- Venue and person are not interchangeable. Goldsmithing guild entrance is a place; Selka Aurum is a person. Before identification use the known venue/role without leaking the NPC name. Examples: “Step inside the goldsmiths’ guild”, “Ask Selka Aurum about goldsmithing”, “Browse the merchant’s wares”, “Follow the lane into the Market Ring”, “Retrace your steps toward the Foundry Hall”. Public crossings and stalls need no invented door. “Knock” only when authored access requires a door/private invitation; directions only when grounded in authored orientation, otherwise “Follow the lane…” or “Continue into…”.
- Gate greeting/talk on actual person capability, never a travel marker or route exit; preserve real guides, travel desks, availability and scheduled booking. Vary short narrative results by action/outcome and local context without inventing NPC identities or false geography.
- Expand the map after initial visual retest to show learned connections between multiple previously visited districts with only explicitly sighted edges (do not infer a hidden link just because both endpoint nodes are known). Tooltip/click shows known location information, never teleports or unlocks it.
- Acceptance: ordinary player can discover a district and a guild, leave, see dim map nodes, attempt a return with both success and failure, revisit across days, gain familiarity slowly, and save/reopen without losing knowledge. Human play validation required; no economy reprioritization or First Playable promotion.


## R4c: Contextual nonlinear route familiarity (2026-12-15)

This tuning supersedes the proposed fixed 7/10/14 thresholds and linear retrace probability in R4b. It is a design decision for the pending memory engine, not a runtime change.

Use two related but distinct concepts: the probability of successfully retracing a sighted route and a stable hidden mastery threshold. A prominent public crossing should be much easier to learn than a small shop buried in a crowded, visually repetitive market.

| Route profile | Initial retrace chance after sighting | Qualifying visit-day threshold (inclusive) |
| --- | ---: | ---: |
| Major public landmark or obvious district entrance | 75% | 2–3 |
| Ordinary neighboring district or public lane | 65% | 3–5 |
| Distinctive shop, guildhall or public service | 45% | 5–8 |
| Small, inconspicuous shop or crowded market side passage | 20% | 8–12 |
| Hidden, winding or deliberately concealed route | 10% | 12–16 |

These are initial balancing defaults, not authored facts about particular named venues. Choose the profile from route prominence, signage, access, local density and navigational complexity; type alone is insufficient. A prominent market guild and an unmarked guild entrance need not use the same profile. Secret routes must still satisfy all authored discovery and access conditions.

Let n be the number of credited actual visit days, T the stable threshold, and b the profile's starting probability (fraction). Before mastery:

```text
p(n) = b + (0.95 - b) * (n/T)^1.6, for 0 <= n < T
p(n) = 1, for n >= T
```

This mildly convex (accelerating) power curve deliberately gives smaller gains on early qualifying visit days and progressively larger gains as the character learns the route. The exponent 1.6 is an initial tuning default: 1 is linear and higher exponents delay improvement further. The final visit grants full mastery; until then the route remains uncertain. This reverses the earlier logarithmic diminishing-returns proposal at user direction. Temporary guidance may improve a nonmastered attempt (initial proposal: up to +0.15 absolute probability with a 0.95 cap); guidance does not increment visit days or permanently master the route. Fully learned paths remain reliable and still require legal movement, availability and separate access/entry actions.

Assign T once per character and directional connector/POI, using an explicitly stable character-specific seed and canonical target identifier, or persist the assigned threshold when first revealed. Never use fresh randomness on every visit, reload, or rendering. Support a bounded explicit authored override for a particularly easy or hard location; keep the assignment in the existing local knowledge authority and preserve legitimately earned familiarity under the R4b compatibility policy. A new location is not navigable simply because its threshold has been assigned. Do not use a mastery roll that can grant permanent mastery early; this guarantees at least 2 distinct qualifying days even for the most obvious public routes. Merely spotting the reverse entrance does not credit traversal of the reverse direction.

Only a completed qualifying physical visit can earn one credit per target per in-world day. Failed retraces become normal exploration in the same current locality, excluding the intended target for that action; ordinary ambient outcome is acceptable if no alternate is available. Neither attempting nor sighting nor consulting the map grants a visit credit. Keep probabilities and counters internal; communicate progress through the map's visual state and natural prose. Existing familiar routes are grandfathered, not reclassified into an uncertain state.

Acceptance additions: representative probability values at n=0,1,T-1,T; monotonic convexity (nondecreasing per-visit probability increments) before mastery; thresholds bounded and reproducible across reloads; two otherwise similar shop profiles may differ by context; public crossing learns sooner than obscure venue; no early certainty or repeat-day gain; deterministic miss/fallback and no remote leakage. Balance by ordinary human journeys, particularly busy Market Ring versus nearby district crossings. Do not promote the phase based on the design alone.


## R4d: Independent discovery and permanent route-memory rolls (2026-12-15)

User direction supersedes R4c's fixed mastery threshold and its use of a familiarity curve as the retrace probability. R4b's daily credit, local scope, pacing, failed-search fallback, access guards, presentation and compatibility requirements still apply. This is a design change only.

- Y is the conditional probability of encountering a specific location during a single lawful exploration/look action, not the probability of mastering its route. Derive it from the existing local candidate resolver, visibility, prominence/traffic, local density, action and context, including authored access/discovery constraints. Use normalized candidate weights and one encounter selection, not independent rolls for every candidate that could reveal multiple locations at once. A purely illustrative Y can vary from action to action; do not assign universal per-type percentages or expose a static chance to the player. Known but unmastered targets remain eligible for random encounters. Do not guarantee that general exploration discovers something merely because the pool is nonempty if an appropriately meaningful no-find outcome is supported.
- X is the separate chance of permanently learning the route on a qualifying encounter. Assign a stable per-character/per-target base X in the inclusive 1–50% range, contextual to navigational distinctiveness, route complexity, signage and surroundings, with bounded authored overrides. Finding the target does not imply passing the X roll. Distinctive but rarely encountered locations can have low Y and high X; busy but visually repetitive stalls can have high Y and low X. Neither number is derived from the other.
- A first physical encounter reveals the map node and can earn the first qualifying visit-day credit. Merely hearing a lead, seeing a distant sign, consulting the map, or attempting a search without arriving does not qualify. Actual physical arrival/approach or legal traversal qualifies once per target per canonical in-world day. Repeat same-day finds, entry/exit, greetings, reloading and UI refresh never earn another credit or another mastery roll. Preserve separate directional crossing knowledge; seeing a reverse entrance is not reverse traversal.
- Each profile has a minimum M credited visit days before a mastery roll is allowed. Before M, X is a latent base propensity, not a usable mastery chance; no roll is banked. On the Mth qualifying encounter roll at the assigned base X; on subsequent credited encounters use the accelerating power curve below. Success permanently learns the route immediately, failure keeps it discovered but uncertain. Do not require a fixed randomized number of visits to master; the actual number varies with the independent memory roll. Proposed balancing defaults (not canonical facts about venues):

| Route profile | Base X range | Minimum qualifying days M | Provisional guaranteed-learning cap H |
| --- | ---: | ---: | ---: |
| Prominent landmark or adjacent public district | 35–50% | 2–3 | 5–6 |
| Recognizable guildhall or public business | 20–35% | 3–4 | 7–9 |
| Small obscure shop / visually repetitive market | 5–20% | 5–7 | 11–14 |
| Hidden, complex or deliberately concealed route | 1–10% | 7–10 | 15–18 |

Choose M and H consistently within profile bounds, with H > M; stable contextual assignment, no reroll on load. Ordinary public lanes can interpolate between prominent district and recognizable business profiles. A distinct hidden entrance need not be hard to memorize merely because it was hard to find; use explicit context overrides without bypassing the minimum visits or access constraints. H is a proposed anti-frustration cap, not the normal mastery threshold, and needs playtesting.

For n credited distinct visit days, b = base X as a fraction, and provisional H > M:

```text
eligibleMemoryChance(n) = 0,                                    n < M
eligibleMemoryChance(n) = b + (0.95 - b)*((n-M)/(H-M))^1.6,      M <= n < H
eligibleMemoryChance(n) = 1,                                    n >= H
```

Roll only once on the newly credited day, using a separate deterministic memory-roll channel/domain from the encounter-selection RNG, keyed to character, target and credited visit day (or equivalent existing persisted deterministic authority); do not reuse the discovery random draw. The chance is conditional on still being unmastered; it is not cumulative mastery probability. At H, the route becomes learned on that qualifying encounter if it has not already been mastered. No credit or roll while merely targeting the location or failing to reach it. Preserve mastered routes and grandfather previously earned familiar knowledge. Existing exposure points must not be reinterpreted as actual credited visit days.

- Retracing a known but unmastered route is a purposeful search: bias the target's Y within the lawful current-location search pool (temporary NPC directions can also influence Y); do not use X as the retrace chance and do not guarantee arrival. On failure select a lawful local alternate excluding the intended target, or ordinary no-find if no alternate is available, within the same action/time budget. No extra mastery chance for the intended target on a miss; an actually reached alternate may qualify for its own daily credit/independent roll. A successful search reveals/reaches an anchor, never bypasses a required entry or legal crossing. Full mastery enables reliable direct navigation under the usual guards.
- UI exposes unknown (absent), encountered (visible/dim, retrace), and learned route (normal/direct) rather than numerical X/Y, counters, or “remembered” badges. A currently reached entrance can be used normally before mastery. NPC identity and hidden adjacency remain separately gated.

Acceptance: show examples of low Y/high X and high Y/low X; verify discovery and learning RNG channels are independent, no mastery below M, mastery possible at M and at variable subsequent days, monotonic accelerating eligible X, hard-cap behavior if retained, no second roll/credit per target per day (including save/reopen), successful alternate discovery after failed retrace with no intended-target credit, no remote discovery or illegal entry, preservation of existing familiar knowledge, and ordinary-browser pacing. Do not claim runtime implementation or phase advancement on this design alone.


## L2a canonical address knowledge projection

L2a canonical address projection implemented in spatialKnowledgeProjection.js and consumed by live grid minimapModel.js. Uses existing atlas visits and actual current position; filters invalid numeric addresses; does not expose internal address keys in minimap presentation. No new persistent owner or schema change. Topology/level behavior unchanged. Two regression tests authored; hosted successor pending. Stable address references are not sector IDs: sector registry, street and occupation knowledge remain future work requiring reviewed mapping. Prior 547b489 Check, Spatial Preview Browser (desktop/mobile), R1, Mistmere and Pages PASS; R2 pending at inspection. Screenshot human review unavailable.

Next L2b: verify exact successor CI; establish independently reviewed stable sector/address registry and explicit street/occupation evidence contract within existing localKnowledge, with deliberate versioning and save/load tests before live sector navigation. No generated geometry adoption or ecology expansion.


## L2b2 occupation evidence

L2b2 additive optional POI occupationEvidence persisted on existing localKnowledge entry; absence means unknown, no reconstruction or default grant. Actual recordPoiInteraction caller supplies service evidence for vendor/shop/guild/storage only; getKnownPoiOccupation reads independent of name. Existing presentation labels intentionally unchanged until directory integration; NPC occupation evidence not implemented. Validator rejects malformed evidence; real save/load regression authored. System versions localKnowledge 0.2.0/discoveryPersistence 0.3.0; Game State 23 unchanged because optional evidence extends existing entry without invalidating existing saves. Exact 48cfd5f Check 50204499400, Spatial Preview 50204499438, Pages 50204497658 PASS; other journeys pending at inspection. No local execution.

Next L2b3: verify successor Check and journeys, integrate evidence-filtered directory labels without breaking ordinary discovery actions; review stable sector mapping before street persistence. Ecology deferred.


## Geography-aware locality learning (04b preparation, 2026-12-29)

Owner raised settlement size as a factor in learning locations: a one-road settlement should be easier to navigate than a city with several neighborhoods. This preparation refines the existing R4d X/Y separation, not a runtime authorization or replacement of the current route-memory owner.

### Source findings

At d61f4b11196e27abab20768c91c98bbdf2cd398e, localityEngine.js uses a weighted pool of nonfamiliar POIs in the current place and canonical local walk connections; referenced/sighted/recognized status, visibility and guidance influence weights; targeted retrace multiplies the intended candidate weight by four. Look prioritizes the immediate logical coordinate (sixfold weight) but can still select other current-place candidates. Explore currently adds an ambient weight of two. This is current code, not the older design's claim that all empty ambient rolls were removed. The pool's size implicitly affects Y, but neither physical area nor street topology is consulted. Larger settlements composed of several canonical districts must not pool remote POIs into a single lottery.

localKnowledgeEngine.js currently selects crowded=true for POI localities with >=6 shop/vendor records; routeMemoryEngine.js then classifies vendor/shop/NPC routes as obscure unless higher-priority authored hidden/obscure/prominent rules apply. This is a density proxy, not geography. Current public/business/obscure/hidden base X ranges are 35–50/20–35/5–20/1–10%, minimum qualifying days 2–3/3–4/5–7/7–10, caps 5–6/7–9/11–14/15–18. Existing memory settings are assigned once and persisted, with a deterministic separate daily roll and guaranteed cap. Preserve the minimum two distinct days, bounded X, acceleration 1.6, one credited physical visit per target per world day, earned familiarity and no roll from sight alone. Do not change these numbers without separate balance approval.

### Proposed model: effective local route complexity, not municipal population

- Settlement scale is a default prior, not a linear multiplier. A hamlet with one obvious road and short visible approaches is simple; a large settlement may contain a simple main street and a confusing back lane. A compact maze may be harder than a spacious grid. Consider number of meaningful junctions/turns, alternative or similar-looking lanes, neighborhood transitions, distance/travel effort, visibility, landmarks, signage and concealed approaches. Counts of authored POIs, legacy logical grid dimensions, exact parcel area, unapproved candidate geometry and population alone are insufficient.
- Y (encounter selection): first preserve current lawful place, anchor/entry, discovery and schedule constraints; as approved geography becomes available, weight eligible targets by local reach/visibility, approach distance or coarse effort, prominence, known guidance and intended retrace. On a single road, nearby public services should have high relative weights and little irrelevant searching. In a large city, search a current street/neighborhood or a legitimately directed route, never all districts globally. Apply relative target factors before normalizing weights: multiplying every weight by the same settlement-size coefficient cancels out. No extra arbitrary no-find rolls to simulate size; meaningful alternatives/no-find only within existing action/time budget. Observe should eventually use immediate plausible sight scope; geometry does not reveal unknown POIs just by rendering.
- X (permanent route memory): use coarse approved route-complexity classification (simple / ordinary / intricate) plus destination distinctiveness, authored visibility and route-specific exceptions to select or adjust existing profile parameters within current validator bounds. This can replace the coarse vendor-count proxy when supported. Do not make all merchants in a city obscure or all hamlet locations public. Distinctive civic buildings/gates remain easy even in a large city; a concealed location in a tiny village stays hard to discover and access. A hard-to-find route can be easy to remember after a genuine visit. Separate concealment/access from memorability; no grant of knowledge, identity, tenure or services.
- Unapproved geography: retain existing candidate eligibility, weights and memory profile behavior where no approved complexity metadata exists. Prefer a small authored or reviewed deterministic complexity input over new runtime pathfinding, street graph, state owner or generated geometry import. Review G3b scale profiles as development inputs only; do not treat provisional generation classes as canonical settlement scale. Derive complexity from approved routes only once those exist. No global size penalty, no double-counting density, no dependence on mobile viewport or real elapsed time. Preserve established route memory and assigned parameters on reload; any retuning of existing unmastered records requires explicit policy.
- Keep route learning separate from 04b candidate parcel associations and 04c movement. Same physical sample or shared parcel does not grant another POI's knowledge. No state/data/version or runtime change in this preparation. Future design may allow street-level knowledge and signage/maps to reduce the work of learning related routes, but only with explicit evidence and an authorized knowledge contract; no automatic neighbor mastery.

### Illustrative behavior (not new tuning values)

| Setting | Encounter behavior (Y) | Memory behavior (X) |
|---|---|---|
| One-road hamlet, visible inn or smithy | Strong nearby/obvious weighting; few lawful alternatives | Easier existing profile, still qualifying visits on distinct days |
| Market town, branching streets | Search current street or legitimately accessible local area; guided target bias | Ordinary profile for ordinary premises |
| Multi-neighborhood city, distinctive main gate | Public approaches prominent; other districts not in current local pool | Public route remains easy despite overall city size |
| City, similar back lanes or indoor maze | Local ambiguity and lawful alternatives | Obscure/intricate route when warranted |
| Hidden cellar in small village | Concealment/permission still gates discovery | Distinctiveness after real arrival may be independent of hidden discovery |

### Separately authorized implementation acceptance

First audit current browser journey pacing and authored locality metadata. Use paired synthetic one-road vs branching fixtures with comparable destinations, a conspicuous urban gate vs ordinary rural business, and concealed rural vs public urban destinations. Verify deterministic reproducibility, relative normalized encounter probabilities (including same-factor cancellation), scope/nearby observation, purposeful direction benefit, distinct X/Y streams, monotonic eligible memory curve and guaranteed cap, no credit or service on miss, no same-day reroll, preserved established profiles/familiar routes, save/reopen, valid fallback, no map/property leakage. Compare median and tail qualifying visits and ordinary action/time cost; do not force large-city grinding or require learning whole districts before use. Native focused tests, full Check and unassisted human/browser validation must precede adoption. Numeric tuning, actual geometry authority and any schema changes remain separately gated. This proposal does not authorize 04b runtime, 04c or First Playable promotion.


### Settlement-learning readiness and measurable geography (2026-12-29)

Owner proposed counting street intersections, street count, sprawl and density. Use measurable geography rather than a blanket population/size multiplier; numerical cutoffs and coefficients are not yet selected. Inspected source main b0f416d16d9fb53ac01a27be060b421ee2e2a78a. Exact Check 52548950645, R1 52548950680 and Spatial 52548951054 passed; R2 52548950461 and Mistmere 52548950664 running at inspection. Source review and connector arithmetic only; no native execution.

**Classification gap:** localityClassificationEngine.js accepts safe city, cityInterior and travelHub (not external placeholders), but excludes village. Merewatch Landing and Tideglass Landing are safe villages and getNavigationMode selects general exploration; Crownfields Grange (compact farm-market hamlet) and Oldbough Refuge (small forester refuge) are travelHub and already select locality navigation. Changing this predicate affects grid movement, known POI projection, service board, walk connection classification, and exposure versus distinct-day route memory. Treat village adoption as a separate bounded compatibility packet with ordinary village services, ferry access, discovery, movement, save/reopen and earned familiarity coverage. Do not assume a bug in every existing village interaction or change the predicate in preparation. Crownfields and Market Ring both have 5x5 logical grids; Merewatch and Tideglass have 6x6. Grid dimensions are gameplay addresses, not street counts or physical area.

**Geometry metric proposal:** keep a versioned development-side metric report derived from an explicitly scoped approved street graph and actual occupied/constructed footprints when available. The existing geographic architecture already defines road segments with stable references, centerlines and same-level validated junctions; G4a public graph excludes private gates as through routes. No new geometry engine required. Revision 1 Brasshaven reference index contains only five source route relationships, not an exhaustive street/junction network; 04a approved outdoor marker coordinates only. Do not calculate a live complexity rating from those five links, street reserves, unbuilt footprints, or unapproved geometric crossings.

| Metric | Operational definition | Effect |
|---|---|---|
| Intersections | Unique traversable same-level public decision nodes of degree >=3; count a T or X once; no bend, raster vertex, private doorway, bridge overpass or unapproved contact | Choice/ambiguity prior |
| Street count | Distinct stable continuous street/corridor IDs when authored; otherwise report simplified graph links separately, not as named streets | Breadth of route network |
| Branching | For a reviewed approach, count actual decision nodes and sum log2(degree-1) at traversed junctions as an optional diagnostic; degree-2 bends contribute zero to this measure | Route-specific decision burden; not a mandatory runtime formula |
| Connectivity | Connected components and independent loops E-V+C after graph simplification; optional dead ends | Alternative paths and potential confusion, not automatically harder if clearly signed |
| Sprawl | Public street network extent/length and route travel distance in metres, optionally occupied settlement envelope; exclude external regional road legs, water and unrelated reserve | Search effort and fictional travel cost; not automatically memory difficulty |
| Density | Actual occupied/constructed destinations or buildings per relevant developed area or public street frontage; distinct logical POI groups rather than raw contacts for destination density; mark unknown if occupation absent | Search ambiguity/visibility; do not infer occupancy or double count the same factor |
| Neighborhoods | Count actual approved functional neighborhoods and transitions along an approach, not raw sectors, grid cells or provisional blocks | Settlement breadth and route scope |
| Distinctiveness | Authored signs, landmarks, distinctive entrances, known street guidance and concealment/access rules | Contextual adjustment, independent of raw size |

Graph metrics count unique undirected physical public links for structural diagnostics, retaining directed/mode-specific access for actual gameplay. Split at real traversable junctions, contract purely representational degree-2 points for branching counts while retaining metric lengths and street IDs; do not merge separate levels. Do not treat missing graph/occupation data as zero. Use geometry revision and scope provenance; no geometry grant of legal movement, knowledge, or property. A public dead-end approach can still be a destination, not a shortcut.

**Two axes instead of one size score:** search effort (extent, approach distance, locally eligible alternative destinations, visibility) informs encounter weights Y and eventually existing fictional-time budgeting; decision complexity (junction choices, similar routes and distinguishing landmarks) informs stable memory profile X. Density and street count contextualize these, not independently multiply all weights. Scope to present street/district and actual destination approach once approved. Use settlement-wide measures only as coarse fallback prior, never penalize every urban route or make hidden rural sites public. No final arithmetic formula, tuning thresholds or new RNG bounds approved. Existing fallback applies for unavailable data.

**Synthetic controls (design fixtures, not world geometry):** one straight 300m street = 0 junctions; the same 300m spine with one T branch = 1 junction (one binary forward decision); a four-way crossing = 1 junction (three forward choices); 3x3-node orthogonal grid = 5 degree>=3 nodes and 4 independent loops (12 links, 9 nodes, one component). Lengthening the straight spine changes search effort but not junction count. Densifying frontage without changing roads changes destination ambiguity, not street branching. A grade-separated crossing without access counts no junction. Verify invariance to inserting shape vertices, subdivision and duplicate directional edges; distinguish missing metadata from a true zero.

**Pilot and existing curve diagnostic:** Crownfields Grange (four authored POIs, one vendor/shop) versus Market Ring (11, seven) are already-locality-mode comparison candidates, not proof of actual street count. For controlled one-road versus branching cases use synthetic fixtures until actual route metadata is approved. Enumerating every integer combination of current R4d base/minimum/cap ranges with equal independent parameter weights and independent eligible visit-day probabilities gives approximate expected/median/90th-percentile qualifying visit days: public 3.43/3/5; business 5.07/5/7; obscure 8.73/9/11; hidden 12.22/12/15. This is an analytical diagnostic, not empirical browser outcomes or a claim that the deterministic hash produces exactly independent draws. No new tuning. Existing profiles already produce meaningful separation; initially consider selecting appropriate profiles from reviewed route complexity rather than introducing another probability multiplier. Preserve earned familiarity and persisted settings.

**Next gate:** select a bounded development-only graph metric extractor and synthetic regression review, or explicitly authorize the prepared 04b property association subset separately. Before runtime learning changes, approve actual metric sources/route classification and numeric tuning, audit ordinary village/hamlet and city journeys, and preserve access, daily credit, RNG channel separation, saves and map knowledge. Native tests not run. No 04b adoption, 04c movement, schema, runtime or phase change.


### Development street metrics extractor (2026-12-29)

Implemented scripts/settlementStreetMetrics.mjs and tests/settlementStreetMetrics.test.js for the owner-selected geographic metrics preparation. Implementation 6ee80aad556f40781f1fc9c4b9e6267295d83e9a; regression checkpoint fa81e7b472267d15516988c33e893d37baa82218. Exact inspected parent 9a687345e4a6bcbb02a030686e4947d6206ff417: Check 52549903487, R1 52549903231 and Spatial 52549903373 passed; R2 52549903201 and Mistmere 52549903211 running; no open PRs at inspection. All eight synthetic cases executed in connector JS against the functions serialized into the committed module and test cases. Native Node suite, full Check and ordinary browser outcomes for this successor not yet verified.

Contract: measureSettlementStreets(graph) takes a noncanonical, explicitly scoped graph with scopeId, sourceRevision, complete/partial coverage, node IDs/metric points/level IDs, and physical segment IDs, endpoint references, metric centerlines, optional stable streetId and kind (public-street/private-access/regional/unresolved). Public links only are measured. The caller must supply an already reviewed physical topology: no intersection snapping, road generation, legal edge inference or pathfinding. Identical physical IDs with reversed records are deduplicated; conflicting records fail. Level-separated coincident nodes remain separate by ID. Explicit cross-level physical connections require external review, not automatic intersection. Missing graph is invalid; empty complete graph is a true zero; partial results are measured subset only. Unnamed/partial street count and absent occupancy remain null rather than zero. Optional occupancy evidence must already be scoped and must represent actual occupied destinations/buildings, not candidate plots or raw NPC counts.

Output: unique degree>=3 junctions, dead ends, components, cycle rank, simplified links (degree-2 contraction, pure cycle counted as one), known distinct street IDs and complete street count where supported, public centerline length and bounding extent; optional per-hectare occupied destination/building density and per-km destination density where complete road coverage supports it. measureStreetApproach(graph,startNodeId,physicalSegmentIds) measures a supplied contiguous sequence, not a route search; distance, internal decision occurrences and log2(degree-1) diagnostic. No turn-angle formula, route score, density estimate, population estimate or RNG changes selected. Shape vertices and subdivision of the same street do not add decision nodes. Outputs explicitly canonical:false/legalEdge:false. No new runtime dependency, persistent state, task or timer.

Synthetic proof: 300m spine zero junctions and one simplified link; T one junction and one decision bit; four-way one junction and log2(3) bits for a through approach; 3x3 grid five junctions, four loops, six named street IDs, eight simplified links, 1200m total. Grade-separated coincident points remain disconnected; private/regional links excluded; ring, duplicate reverse record, degree-2 subdivision, input order, lengthening, occupancy density, incomplete/unknown inputs and invalid references checked. This is not a report on actual Brasshaven or village geometry.

Next bounded development action: review existing public graph sources (G4a/G4b and Brasshaven candidate road data) for a small explicit adapter to this contract; retain partial/unresolved evidence and compare synthetic plus one existing development-only graph, without assigning canonical street counts or importing candidate geometry into runtime. Before actual learning profile selection, review approved physical street coverage and village compatibility as separate work, then owner-approved balance and native/browser validation. 04b property association subset approval and 04a independent human visual gate remain separate; no 04c, version or phase promotion.


### Inland development graph adapter and six-scale comparison (2026-12-29)

Previous extractor checkpoint cac61c83d3983270069509f8b00b1eff208a0d6d now has all five exact hosted workflows green: Check 52551179690, R1 52551179429, R2 52551179407, Spatial 52551179436, Mistmere 52551179401. No open PRs. New development-only adapter scripts/settlementStreetMetricsAdapter.mjs (6f1f0b94f04a50ce8140668d49bc2c7361acd840), retained docs/map-pilots/inland-street-metrics-comparison.json (9c01db16e0ed9e97fe94f18d2ae15a7bfb053a86), and tests/settlementStreetMetricsAdapter.test.js (aa41e79fb227f841a1250c40081afbfe050549c3).

Reuse existing generateSpatialEnvelopePilot and validateSpatialEnvelopePilot, not a second growth or road generator. Adapter consumes the full G4b development model with explicit revision. G4a graph edges are the sole source of connectivity, not polygon contact. Measure edges whose endpoints both belong to G4b nonregional functional sectors (including agricultural); exclude both-regional edges and mark mixed-boundary edges unresolved. All reports are partial because sector roles and scope are provisional, not a comprehensive city street inventory. Sample-center coordinates converted once using the source cell size. The explicit bridge is retained only if both ends are within scope. No new link, private gate, direction, geometry-based entry or legal permission. No inferred street IDs, occupancy, building density or canonical neighborhood count. No runtime import.

Connector-side execution of the repository's existing pure JS generator modules (imports explicitly wired) and new adapter passed all five new regression cases. Reproduced all six retained growth fixtures, common terrain fixture, aggregate G4a/G4b comparisons including role counts, and exact retained town graph, sectors, portals, entrances, exits and functional areas. Verified edge partition, private gate exclusion, full retained metrics report equality, null density/street count, and rejection of tampered source role/authority/missing revision. This is not native Node execution; new successor Check/browser evidence outstanding.

Seed 5905836, scope as above:

| Scale | Candidate lots | Scoped edges | Junctions | Local length m | Components | Boundary edges unresolved |
|---|---:|---:|---:|---:|---:|---:|
| Homestead | 1 | 23 | 1 | 230 | 1 | 2 |
| Hamlet | 8 | 36 | 4 | 360 | 1 | 2 |
| Village | 34 | 87 | 13 | 870 | 2 | 4 |
| Town | 78 | 168 | 29 | 1790 | 2 | 2 |
| City | 160 | 325 | 62 | 3360 | 1 | 1 |
| Capital | 233 | 443 | 76 | 4540 | 7 | 8 |

All six full G4a graphs have E=V-1 and connected topology, so they are trees. Scoped subgraphs retain zero independent loops; candidate dead ends are 3/6/19/39/75/108. Increased branching and route extent are demonstrated for this seed, not the distribution of generated settlements generally. Some apparent dead ends/components result from scoping, not real blocked streets; candidate lots are reservations, not occupied premises. Regional boundaries and bridges must not be inferred from sector adjacency. Do not tune learning rates from these numbers alone; city/capital morphology currently has no alternate public circulation loops, named street network or occupancy evidence. Unknown count remains null.

Brasshaven source review: scripts/settlementRoadNetwork.mjs is an existing development metric projection with source-route IDs, explicit split candidate segments, overlap diagnostics, candidate secondary roads and legalEdge:false. Preview generator writes a development-only report to a fresh output directory. Reference index revision 1 has only five source relationships, including interior/mine/regional thresholds, not full streets. It cannot serve as an approved scoped street graph. Do not label projected source-route IDs as named streets or treat all candidate intersections/secondary proposals as traversable. Next bounded action: evaluate existing candidate secondary circulation and overlap/scope evidence in a development-only comparison, retaining unknowns and no new road-engineering gate. Compare representative routes rather than force a city-wide penalty. Then separate reviewed geography, village compatibility and owner-selected memory-profile calibration; 04b property and 04a human acceptance gates unchanged. No runtime, schema, version or phase change.


### Brasshaven candidate circulation and scope review (2026-12-29)

Parent a8eb391adbc26bbe37ab400d76abe19dee74ac02: all five exact hosted workflows passed, Check 52557416472, R1 52557416399, R2 52557416425, Spatial 52557416417, Mistmere 52557416520; no open PRs. Added development diagnostic scripts/brasshavenCirculationComparison.mjs (3bcacd8da4ff757b9c2ca7d88686fc1db376a703), retained docs/map-pilots/brasshaven-circulation-comparison.json (6f0dd60c0760e6cb54e8c05d6cb911812c10c226), and three regression cases (4d9a4cddf2c02aa93f1e46b79b5f3077c21ae136). Connector JS executed the existing generator modules with explicit import wiring, reproduced the retained spatial projection exactly and passed all three new cases. New native/hosted successor not yet verified.

Reuse projectRoadNetwork, planSecondaryRoads and measureSettlementStreets; no new road construction, engineering threshold or runtime dependency. Reference index five primary routes match retained spatial portal identities and kinds exactly. Distinguish raw geometric projection (all source centerlines, not public street authority) from conservative district-approach scope (only the two district-crossing primary route IDs). Exclude whole interior/mine/regional source routes and all unreviewed secondary links from the latter; this deliberately undercounts possible local portions of threshold approaches and is not a complete city street inventory. Both outputs partial, streetCount/density null, no inferred legal edges. Suppress metrics on unresolved overlap diagnostic; unchanged existing generator screening. Raw topology can contain geometrically joined candidate paths, not proof of traversability. No imported geometry in runtime.

| Diagnostic | Raw primary | Raw with candidate secondary | Scoped primary | Scoped with secondary held out |
|---|---:|---:|---:|---:|
| Junctions | 1 | 2 | 0 | 0 |
| Independent loops | 0 | 1 | 0 | 0 |
| Centerline m | 1068.649638 | 1118.649638 | 494.366398 | 494.366398 |
| Segments | 37 | 38 | 11 | 11 |

Seed 5905836, Broad Bench, existing default proposal policy. One Market Ring candidate, secondary:brasshaven-market-ring:0, 50m straight chord, existing geometric path 188.763571m, savings 138.763571m (73.51%). Six other proposal trials rejected as redundant corridor (not six distinct streets). No unresolved overlap diagnostics in either projection. One endpoint [375,245] belongs to Market Ring–Delvers' Ward district approach; other [375,295] belongs only to Market Ring–Foundry Hall interior-threshold approach. Hence candidate is explicitly held as endpoint-outside-district-approach-scope, not a new outdoor shortcut or evidence of an actual public loop. Neither approval nor rejection of the physical approach itself is implied. Three cases verify full retained report, scope/threshold exclusions and rejection of altered identity/classification/authority. No numeric learning tuning selected.

**Next bounded action:** prepare a development-only circulation suitability/learning calibration fixture using actual explicit public street graphs with matched simple and looped layouts, compare approach-specific branch decisions and search distance against existing R4d profiles without applying new probability thresholds. Preserve current village compatibility gap and geographic approval gates; avoid more fine-grained road engineering unless specific gameplay need arises. 04b property subset and 04a independent human review still separate, no 04c or phase promotion.


### Matched route learning and existing memory baseline (2026-12-29)

Parent 931ea4e6befb4278dc43ccddd6d8447ab762d4cb exact Check 52575660241, R1 52575660199, Spatial 52575660189, Mistmere 52575660178 passed; R2 52575660368 running at inspection; no open PRs. Development-only scripts/routeLearningComparison.mjs (efb39c02bb450cb53fb52a0b6ac80c401d8e420b), retained docs/map-pilots/route-learning-comparison.json (5d8fda1813a12ef6d3ea271954e1c05c4ec81f65), six regression cases (a14421fe32581694089f0cdf54475039d2204514). Connector-side JS ran the actual repository street metric and route memory functions with explicit imports wired, all six tests passed. Native Node/hosted successor unverified. No runtime changes.

Seven controlled route contexts on five explicit synthetic graphs: 300m straight road (zero internal decisions), 120m branching route (two decisions), identical 300m approach with adjacent 6-junction/4-loop neighborhood (zero decisions on approach), same geometry labeled already-familiar as a control only, 480m pre-expansion path (zero decisions), same 480m post-expansion path (two decisions), and 240m new shortcut (three decisions). All synthetic graphs are noncanonical, supply the actual edge sequence, no inferred movement, no pathfinding. Internal decision bits count log2(degree-1), not turn angles, start/end choices or visibility. Already-familiar case is a context label, not an exercised live mastery bypass. No profile assigned to a route and no RNG weight or fictional-time adjustment. Distances are approach lengths, not simulated search actions or time.

Using existing ROUTE_MEMORY_PROFILES, createRouteMemory, getRouteMemoryChance, creditRouteMemoryVisit and getRouteMemoryProfile from routeMemoryEngine.js, analytical expected distinct qualifying visit days under equally weighted integer parameter combinations and independent visit probabilities: public 3.428833 / median 3 / P90 5 / max 6; business 5.069231 / 5 / 7 / 9; obscure 8.731574 / 9 / 11 / 14; hidden 12.219439 / 12 / 15 / 18. Separate deterministic fixed-key sample 2048 per profile (8192 simulated records) means 3.411133, 5.139648, 8.722656, 12.253418; every record learned by its cap, duplicate-day credit rejected before learning. This invokes actual memory functions on isolated development records, not a live browser journey or actual RNG independence proof. Current classification controls: ordinary rural shop business, crowded ordinary shop obscure, prominent crowded shop public, urban landmark public, rural unmarked shop obscure, hidden rural shop hidden. No new thresholds selected. No changed profile, runtime owner, saved state, or version.

Next bounded work: source audit of actual village compatibility (Merewatch/Tideglass) and current ordinary navigation/transport/service browser coverage, prepare an explicit compatibility acceptance matrix and safe rollout order before any runtime predicate changes. Keep geographic calibration separate until approved representative street metadata and owner-selected balance policy exist. Consider existing route memory profiles before adding formulas; current profile selection and existing familiar routes remain unchanged. 04b property subset and 04a independent visual gate remain separate; no 04c or maturity promotion.


### Village locality compatibility audit and acceptance plan (2026-12-29)

Inspected main 7089242e505ecdba4b4fb9c349f4613e3e16676c: exact Check 52578413753, R1 52578413787, R2 52578413626, Spatial 52578413604, Mistmere 52578413741 all passed, no open PRs. Source audit only, no native execution or runtime change in this packet. Do not treat green unrelated browser journeys as village evidence.

**Authored inventory:** localityClassificationEngine.js accepts city/cityInterior/travelHub, danger 0, not external placeholder; both Mistmere village records are danger 0, 6x6 numeric grids, services shops/guilds/travel. Merewatch starts (3,3), Tideglass (2,3). Actual authored POI source coordinates mapped with the existing pointsOfInterest.js projection (round((column-65)/12*5), round((row-1)/13*5)); not physical streets:

| Village | POI | Type | Grid x,y | Schedule |
|---|---|---|---|---|
| Merewatch | poi-great-mere-fishery-exchange / Essel Wren | vendor | 3,2 | 05:00–15:00 |
| Merewatch | poi-great-mere-lakesmens-hall / Jory Tamm | guild | 2,2 | 07:00–19:00 |
| Merewatch | poi-great-mere-ferry-landing / Nara Veil | travel | 3,3 | no dedicated schedule found in inspected NPC schedule records |
| Merewatch | poi-great-mere-smokehouse-loft | landmark | 2,2 | not a named keeper in the POI |
| Tideglass | poi-tideglass-exchange / Lessa Venn | vendor | 3,2 | 06:00–16:00 |
| Tideglass | poi-tideglass-pilot-house / Orin Cade | travel | 3,3 | 05:00–18:00 |
| Tideglass | poi-tideglass-smokehouse / Maela Thorne | landmark contact | 2,2 | no dedicated schedule found |
| Tideglass | poi-tideglass-tideworks | landmark | 1,2 | scenery/workyard |

Merewatch Hall and smokehouse co-located; do not infer shared occupancy/entry/knowledge. Existing explicit shop catalogs sell Marsh Fishing Rod for 106/108 coin respectively, with existing food-safety tags, no new stock required. WorkstationEngine maps cooking to kitchen and craftSupport to workshop, obtains contextual tags, and requires active POI for shop/guild/storage entry types. Landmarks do not require separate entry. Explicit food-preparation surface pilot is separate: great-mere-westshore (0,4), plus the existing authored POI. No new prep surface, lodging, guild lesson, facility or specific recipe inferred from descriptive prose. Source audit of ecologyRegistry imports (ecology catalog, regional expansions, material foundations and named ecology modules) found no literal merewatch-landing/tideglass-landing entries; this is a source search, not exhaustive runtime ecology enumeration. Nearby field ecology remains essential; no confirmed loss of an actual village-specific gathering source.

**Travel inventory:** no explicit ZONE_CONNECTIONS for either village; both use routeCatalog legs, not named settlement walk crossings. Merewatch shore track stop (1,3), westshore (0,4), 1200s adjacent leg, walk/mount; onward East Starfen 3600s. Tideglass Coast Track stop (5,3), brackish coast (0,4), 2400s, walk/mount. Ferry stops: both Merewatch services (4,3), Tideglass packet (1,3), not equal to travel POI (3,3). Great Mere Ferry service-great-mere-ferry: Reedport–Merewatch 2400s, Merewatch–Reedcrown Isle 1800s, 7200s cadence, 8+6 coin per segment formula, 14 cargo units, 180s lead. Mere-Delta Packet Boat service-mere-delta-packet: Merewatch–Lower Delta 3600s, Lower Delta–Tideglass 2400s, 10800s cadence, 10+7 coin per segment formula, 16 cargo, 180s lead. All bidirectional; no new walk across water or open sea. Keep existing travel mode, canonical stops, fares, schedule, cargo and events.

**Seams and risks (source-confirmed, not live regressions):** getNavigationMode changes to locality, UI gameViewModel uses known POIs rather than contextual, removes directional controls, switches minimap projection and fieldActions (gather/hunt/recover) only in exploration branch; separately inspect other player opportunity routes before asserting loss of access. NavigationEngine itself has no classifier guard, so ordinary intent/command callers must be traced before changing; never use UI hiding alone as authority. travelEngine.requireRouteStopPosition explicitly bypasses coordinate requirement for settlement mode; preserve village land-route readiness by an explicit reviewed approach/stop policy, not an accidental bypass or impossible hidden coordinate. findTravelRoute defaults walk, ferry-only legs do not qualify; transportEngine.startScheduledTransport validates service/current place/journey, cargo, fare and schedule and rolls back fare if begin fails, but does not itself check stop position or travel POI; do not mistake UI knowledge filter for boarding authorization. Transport board filters known travel point or familiar place, UI currently gates board by contextual travel point in exploration; locality adds board while outdoors. Decide intended booking/boarding context explicitly, preserve existing valid transport and avoid granting remote service by changing mode alone. Arrival setPositionAndDiscover clears activePoiId and currentAnchor; existing route stops differ from travel POI coordinates. Avoid teleport-to-POI on arrival or auto-grant route familiarity. Settlement service board only lists local known POIs and uses approach/entry/retrace actions. localKnowledgeEngine preserves existing familiar records, routes new qualifying physical exposures through distinct-day memory, ordinary interactions do not qualify. Existing points must not be converted into fabricated days; validate current-schema saves without unnecessary migration. No numeric balancing selected.

**Acceptance matrix before any adoption (native focused and ordinary QA-off browser tests):**

| Case | Required evidence |
|---|---|
| Baseline reachability | Fresh ordinary character travels Reedport to Merewatch, then Tideglass, using real earned/available fare, no injected state or developer actions; separately approach via westshore and coast track. Capture current mode, actions, costs, elapsed time and route/arrival coordinates. |
| Discovery and movement | Observe/wander/retrace reveal only local eligible targets; no names or services leaked by other point sharing cell; at-entrance vs entered explicit; unknown destination not directly reachable; ordinary directional command policy coherent with UI. |
| Commerce | Both exchanges reachable, correct keeper/stock and current schedule; buy/sell permitted items with real funds and inventory; off-hours, remote, insufficient funds and wrong vendor blocked; no duplicate debit. |
| Guild/workshops | Merewatch hall entry/leave and available authored guidance; both smokehouses and Tideworks tags/context; correct local station only, no fabricated services or remote production; no implicit shared property rights. |
| Land routes | Departure policy permits legitimate exit to westshore/coast and return, canonical coordinates retained, no hidden impossible stop, no new local connector/water walk or route discovery by geometry. |
| Ferry | Find appropriate boat service from ordinary UI; preserve legal boarding context, quote/cadence/lead, fares and cargo blockers; valid booked/waiting/in-transit/arrival, insufficient coin/cargo rejection, one debit/event, no inappropriate remote booking expansion; Reedcrown boat-only; packet both directions. |
| Field activity | Nearby Great Mere/Starfen Delta field opportunities, fishing gear/equipment and food safety preserved; test eligible gathering/recovery where actually authored, no lost access or fabricated sources; no village-wide harvesting permission. |
| Knowledge and persistence | Save/reopen before discovery, entered venue, waiting/in-transit and arrival; familiar entries remain familiar, unmastered profile stable once assigned; distinct-day qualifying visit only, no same-day duplicate, no credit from remote listing; pending activity and atlas intact. |
| Regression | Existing Mistmere fishing route is Canal Ward–Reedport–West Starfen, not these villages; R4 locality repair is Brasshaven. Run these plus R1/R2, Spatial, Check; new independent village journey needed. Human review before broader acceptance, no phase promotion. |

**Proposed rollout order (not implemented):** (1) add explicit native baseline assertions and a dedicated ordinary QA-off village journey against existing exploration behavior; report genuine reachability blockers first, no gameplay changes to force passage. (2) Agree departure/booking context and field-action parity, trace command/intent callers and current knowledge initialization; implement only the needed compatibility seams after separate selection. (3) Adopt safe village type through existing classifier with focused Merewatch then Tideglass verification; preserve nonsettlement wilderness/dungeon/placeholder and existing cities/hubs. Do not retag villages as cities, add a parallel movement engine or use provisional street metrics. (4) Only after acceptance, consider geographic learning profile selection separately. No runtime, save/schema/version, 04b property, 04c movement or maturity changes in this source audit.

Next bounded action: implement development/native regression baseline and dedicated QA-off village journey preparation under current classification, beginning with transport route/stop parity and discovery/commerce reachability. Native repository-capable execution required for behavior claims; no approval or manual action needed for baseline preparation, but runtime classification remains gated on evidence and separate selection.


### Village navigation regression baseline and browser journey preparation (2026-12-29)

Inspected parent 9fc56bce3fa3e892551683990617461895c20176: Check 52618342892, R1 52618342693, Spatial 52618342707 passed; R2 52618342711 and Mistmere 52618342779 in progress at inspection; no open PRs. Implemented tests/villageNavigationCatalog.test.js (4849b494ea6069173d558c3cdaac0339b632b82b) and tests/villageNavigationBaseline.test.js (8849104c725e4232ea910dee23f16d2d22b8ed93). Four catalog tests executed successfully in connector JavaScript using the actual repository coordinate, legacy identity, topology, place, map, POI, route, NPC schedule and classifier modules with imports explicitly wired. Five native behavior tests authored and committed, not yet executed on a repository-capable environment. Native Check/browser evidence pending. No runtime or data edits.

Catalog cases lock the two safe village records, 8 contextual POIs, exact numeric coordinates, absence of direct ZONE_CONNECTIONS, both bidirectional land stops and durations, ten directional ferry legs (five paired journeys), fares/cargo/cadence/boarding lead, no walk leg over ferry-only paths and four NPC schedule windows. Behavior tests use established createIsolatedTestState, actual movement/travel, contextual POI, commerce, semantic events, transport, timed-task and save/load authorities: (1) directional movement from current village start to land-route stop, rejection from wrong position, return arrival; (2) remote shop rejection, in-context fishing rod purchase/sale, wallet, inventory and event correlation; (3) current point-based familiarity through repeated ordinary contact, then visible ferry board; (4) invalid journey, insufficient fare and excess cargo, no debit or booking; (5) actual current-schema account save/load while waiting, in transit and after arrival, one fare, retained task identity and released task. These are test fixtures with explicit placement, time and wallet setup, not ordinary-player evidence. Do not claim off-hours direct purchase enforcement from schedule/catalog assertions; inspect command/intent authorization independently.

Browser journey implementation plan, existing exploration mode only:

- Reuse scripts/browserBaseline.mjs and scripts/browserJourney.mjs conventions, fresh local account/character, QA disabled, ordinary clicks/commands only, public UI checkpoint evidence; independent variant, not part of the existing Mistmere fishing journey. No developer hooks, direct state inspection/mutation, free equipment, forced RNG or clock injection. Keep bounded action budgets and record first genuine blockage rather than changing gameplay to force passage.
- Start Mistmere Canal Ward; establish real funds and carried-cargo headroom using existing ordinary livelihood/trade flow (not an assumed starting balance), then discover and reach Reedport. Record actual place, visible travel contact/board, fare and cargo. Great Mere Ferry to Merewatch costs 14 coin, return same; through packet Merewatch to Tideglass costs 24, return same. Reserve 76 coin for this four-leg loop alone, plus actual optional purchases and other journeys. A fishing rod costs 106/108 respectively; purchase only if legitimately funded, otherwise test a cheaper authored trade and record the constraint. No mandatory rod purchase if already owned.
- On arrival at Merewatch (4,3), reach travel contact (3,3) with directional movement; current board knowledge filter may require familiarity, not just co-location. Use ordinary contextual interaction within bounded actions, record how it becomes accessible and any actual blockage. Reach vendor (3,2), inspect actual available stock/schedule, buy/sell a legitimately affordable item; visit hall and smokehouse (2,2) without assuming common entry or authority. Record knowledge and field-action visibility.
- Reach shore track departure (1,3), attempt wrong-position departure as negative case, then walk to Great Mere Westshore and return via canonical stop; verify ordinary field/food-preparation controls remain available where authored and no boat-only route appears as walk. Preserve existing schedule and fictional time; no fabricated gathering source.
- At travel contact, book Mere-Delta Packet to Tideglass using visible departure, save/reopen waiting if available, advance ordinary journey, capture in-transit/reopen where interface permits, verify arrival (1,3). Reach pilot contact (3,3), vendor (3,2), smokehouse (2,2), Tideworks (1,2). Repeat commerce/schedule/context checks. Reach coast track stop (5,3), walk to brackish coast and return if accessible, verify actual field opportunities and no open-sea walk. Return by packet to Merewatch and ferry to Reedport. Record wallet, positions, arrival/return, and save/reopen evidence; no hidden-state assertions as browser proof.
- If ordinary board visibility or route discovery blocks this sequence, isolate earliest reproducible symptom with screenshot/action log and compare native engine result; do not misclassify fixture reachability as E3. Existing browser harness must be extended before this journey is executable; this plan is preparation, not a new executed journey.

Next bounded action: inspect exact hosted Check on this test-bearing checkpoint; diagnose any genuine native baseline failure, then implement dedicated QA-disabled village browser variant and establish current ordinary reachability before considering classification. If a runtime fix is necessary, isolate it and obtain separate scope selection. Preserve geometry profile tuning, 04b property subset and 04a independent visual gate separately. No runtime, save/schema/version, movement or maturity change.


### Ordinary village browser journey implementation (2026-12-29)

Parent c25578650790645fc3c57739eef167026c345d02: native Check 52619643959, job 162830589141, passed repository audit, test suite, content census, benchmark and benchmark sample. Decoded job log explicitly confirms all nine new village cases passed (five behavior, four catalog), including actual save/load. R1 52619645012, Spatial 52619644193 and Mistmere fishing 52619643978 passed; R2 52619644056 was running at initial inspection and subsequently cancelled, not a confirmed failure or pass. No open PRs.

Implemented scripts/browserVillageJourney.mjs (03124de600c88a07a75eb8532ebf768695605274), integrated it with existing scripts/browserJourney.mjs (76b820298ed7b59f9025052c5da22a585301ee2c), registered independent --mistmere-villages option in scripts/browserBaseline.mjs (a3383ad6eaf2c4416a3a900c06b94a3ad5422034), package command npm run browser:mistmere:villages (4ca137bca18f1b6fd21b9ac9840dc9c9757d59e9). All three modules parsed in connector JS after stripping ESM import/export wrappers; package JSON parsed; verified existing fishing 13-stage list unchanged and new village 14-stage list. This is syntax/registration evidence, not native Playwright execution.

New variant reuses existing fresh Mistmere origin sequence (Marrowleaf commission, 22 naturally collected Bluekelp, 22 ordinary sales, target 112 earned Coin). Village branch reserves funds rather than buying rod. Separate variant is mutually exclusive with fishing, QA, trade and other journeys. Uses existing browser helper for observation, action log, checkpoint screenshots and failure capture, a page getter after save/reopen, ordinary visible controls and a narrow public slash-command allowlist for land travel, waiting and two contextual buy/sell pairs (Lake Cress and Flask of Water). Current exploration merchant view lacks the settlement trade model, so public commerce commands are deliberately included rather than silently granting services. The expected four scheduled ferry legs cost 76 Coin total; two merchant buy/sell pairs, two land-route round trips with wrong-stop negatives, contact discovery, save/reopen waiting/in-transit/arrival, final return to Reedport. Directional sequences are authored fixture expectations; browser proof uses rendered actions/arrival/wallet, not hidden coordinates or direct state. Nearby field availability recorded in observations; does not yet exercise additional gathering/fishing in this variant. No injected money, equipment, state, time, RNG or developer interventions. Does not prove ordinary access until executed. Preserve existing fishing journey behavior separately; no runtime or catalog edits.

Added path-scoped .github/workflows/mistmere-villages.yml at 866248fb0c7a82ee04b8d648065fda0f11faaafe, same isolated Node24/Playwright/Chromium tooling as existing fishing workflow, 20-minute limit, upload report/screenshots even on failure. No schedule, monitoring, reminders or polling; push triggers only edits to the three browser scripts or this workflow, plus manual dispatch. Exact first village run 52621424582 in progress at inspection, associated with the executable checkpoint rather than later docs-only head. Existing workflows at this checkpoint: Check 52621424692, R1 52621424789, R2 52621424701, Spatial 52621424629, Mistmere fishing 52621424603 pending/running at inspection. Do not assume docs-only successor has a village workflow (path filter).

Next bounded action: inspect exact village run 52621424582 at ordinary development checkpoint, inspect first failing stage/action/diagnostics if any, distinguish harness selectors or assumptions from real gameplay blockers (including merchant UI availability, ferry discovery, budget, departure and wait phase). If pass, review actual report for the 14 stages, four ferry legs, four land legs, two trade pairs and save/reopen; otherwise narrow reproduction and fix only harness defects within scope, document runtime blockers separately for selection. Do not change village classification, route authority or learning RNG until ordinary baseline evidence and compatibility decision. Existing 04a human visual review, 04b property subset, geographic calibration and 04c remain separate. No runtime, schema/version or phase changes.


### Ordinary village browser baseline accepted as scripted evidence (2026-12-29)

Exact executable checkpoint 866248fb0c7a82ee04b8d648065fda0f11faaafe, Mistmere Village Journey run 52621424582, job 162836651834: success. Parsed complete report JSON from decoded job log, not just workflow conclusion. Artifact 18186914266 uploaded successfully (report/screenshots; retention 14 days); [run](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/52621424582), [artifact](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/52621424582/artifacts/18186914266). Native Node 24.22.3, Chromium 141.0.7390.37, 21/21 checkpoints (7 shell + 14 journey), 251 logged ordinary actions including view changes, zero developer interventions, zero report diagnostics, normal account/session storage keys. Existing settlement, venue and wilderness scene checks passed desktop 1440x900 and narrow 390x844, no overflow; action reachability/focus passed. Human playtest NOT RUN. The browser probe is E3 current exploration baseline only, not acceptance of proposed village settlement mode or First Playable.

Ordinary economy: 24 Coin commission, 22 Bluekelp gathered and sold at 4 Coin, 112 earned; first ferry 14 (112->98); Merewatch Lake Cress 11 purchase/5 resale (98->87->92); packet 24 (92->68); Tideglass Flask of Water 8 purchase/4 resale (68->60->64); return packet 24 (64->40); return ferry 14 (40->26). All four ferry arrivals verified without second debit. Four land legs: Great Mere Westshore, Merewatch Landing, Starfen Brackish Coast, Tideglass Landing. Two wrong-stop attempts blocked. Waiting and in-transit save/reopen verified, final return to Reedport and wallet 26 persisted. Day 2 07:49:50 funding complete; Merewatch arrival 09:40, shore return 10:20, Tideglass arrival 12:10, coast return 13:30, Reedport return/reopen 19:40. 23 ordinary one-hour waits in whole journey, not solely ferry waits. 145 logged actions through funding and 106 thereafter (includes UI views, not only gameplay). No harness changes needed.

Contact evidence: Jory Tamm, Merewatch Smokehouse and Common Loft, Maela Thorne and Tideglass Tideworks Yard were reached; five repeated Nara Veil contacts and five repeated Orin Cade contacts exposed packet departures. This is actual same-day current point-based learning behavior, not desired new settlement memory behavior. Browser trade used contextual public buy/sell commands and rendered shop context, not settlement merchant cards. Thus baseline proves reachability, not optimal discovery usability, not ordinary UI-only trade parity, not comprehensive guild/workshop access, not village gathering/fishing execution, and not schedule-negative purchase enforcement. Current village mode remains exploration. No observed gameplay blocker in this probe. Preserve the proven journey as immutable pre-change evidence; do not rewrite it to imply new mode was tested.

Inspected documentation successor main 5a130e25f3fa6898ee71169dd2fa3d38ddc8b4ce: Check 52621607044, R1 52621606988, Spatial 52621606721, Mistmere fishing 52621606694 passed; R2 52621606850 in progress at initial inspection, no open PRs. Other five runs on the executable village SHA were cancelled on successor pushes; do not infer failures. Exact native nine-case result retained from c25578650790645fc3c57739eef167026c345d02. No native execution performed in this review turn beyond reading hosted results.

**Next bounded action:** prepare the first village compatibility runtime packet for owner selection: trace ordinary intent and command callers for transport, commerce, departure access, field actions and movement; specify how existing route stops remain meaningful without forcing hidden grid coordinates in settlement mode. Keep immediate contextual booking separate from mastered destination navigation so valid ferry access does not require multiple distinct fictional days of visiting a dock. Preserve fares, stop IDs, canonical arrival, schedules, task/event ownership and current familiar records. Compare native and QA-disabled baseline with an explicitly scoped village-only adoption candidate; separate current behavior assertions from desired new behavior, preserve old evidence and do not bypass discovery. No numeric RNG calibration, parallel movement engine, unapproved physical graph, property/movement integration, or broad city policy change. Actual runtime edits require separately selected compatibility scope after this preparation. 04a independent human visual review and 04b property subset remain open. No runtime, test harness, save/schema/version or phase changes in this evidence closeout.


### Village settlement navigation integration packet V1 (2026-12-29)

**Status: prepared for owner selection, not implemented.** Parent 9990f115c6c555f274caddbec7b0843375e1df52: Check 52624666149, R1 52624666196, Spatial 52624666113, Mistmere fishing 52624666220 passed; R2 52624666121 in progress at inspection, no open PRs. Prior village E3 report 866248fb0c7a82ee04b8d648065fda0f11faaafe/run 52621424582 is immutable evidence (21/21, 251 logged actions, zero interventions). No native execution or changed runtime in this preparation.

**Production caller trace and ownership:** domRenderer renders contextual buttons; domApp.dispatch handles locality visit/enter/leave/action, travel.start -> startTravel, transport.start -> startScheduledTransport, shop.buy/sell -> buyFromCurrentShopAction/sellToCurrentShopAction, gathering.start -> startGatheringWork. dispatchChoice checks displayed blockers, not domain authority. Other intents fall through uiIntentDispatcher.dispatchUiIntent; navigation.move -> moveNavigation -> moveInDirection; command.route -> routeCommand -> slashRouter/commandRouter. commandRouter /move -> moveInDirection, /travel -> startTravel, /talk -> talkAtCurrentGrid, /shop and other POI service commands -> performPoiAction, /buy and /sell -> same shop engine. Both command and semantic paths need shared domain guards rather than UI-only restrictions. poiEngine.fastTravelToPoi independently checks familiarity and positions the character; inspect that public route and all other direct coordinate callers before acceptance. atlasEngine.setPositionAndDiscover owns position, visited atlas and clearing activePoiId/currentAnchor. A Look can set a sighted POI anchor without physically changing position; Wander sets position and credits qualifying visit. visitLocalityPoi performs actual approach to a sighted or familiar POI, sets activePoiId for non-entry POIs; enterLocalityPoi establishes canonical position and active context for shop/guild/storage types. Village vendor is non-entry by existing type policy, not an invented interior.

**Proposed staged implementation, each separately bounded:**

V1a (first implementation candidate): add explicit contextual village passenger access policy and regression cases while keeping current village exploration classification and existing exploration booking behavior intact until V1b/V1c. Introduce a small read-only shared access evaluator with explicit opt-in for the adopted village mode, keyed to the existing village IDs; do not widen all cities. Existing bindings: Merewatch Nara Veil, poi-great-mere-ferry-landing, Great Mere Ferry and Mere-Delta Packet Boat; Tideglass Orin Cade, poi-tideglass-pilot-house, Mere-Delta Packet Boat. In locality mode require the actual active approached travel POI, matching place/coordinate and available scheduled contact (including backing NPC location where applicable). A sighted anchor, remembered route, familiar place, other co-located point or remote board is insufficient. The POI is the service desk, NOT the boarding stop: Merewatch desk (3,3), ferry/packet stops (4,3); Tideglass desk (3,3), packet stop (1,3). Booking through a desk continues to abstract passage to the actual scheduled departure; retain existing stop IDs/arrival coordinates and do not teleport the character to a different local cell when browsing. Allow booking on the first legitimate approach without learned route mastery; do not grant familiarity, new map knowledge, or daily learning credit just by quoting/buying passage. A scheduled contact's availability controls new booking, not cancellation of a previously valid ticket when their shift ends. Board visibility and engine booking must share the same local access decision; remote historical information must not produce a bookable action. Internal diagnostic ignoreLocalKnowledge may inspect catalog, never authorize mutation. Preserve other settlements' existing rules, fares, cargo, lead/cadence, busy/combat/travel guards, task ownership, exactly-once debit and rollback. Do not introduce permanent duplicate stop state. V1a can be implemented/tested as isolated policy with injected fixture mode argument for tests, not a player override, and adoption remains gated.

V1b: route-stop approach, merchant/workstation and field-action/command parity before switching mode. Land stop inventory: route-starfen-great-mere-shore / stop-merewatch-shore-track (1,3), Great Mere Westshore (0,4) 1200s, onward East Starfen canonical through leg; route-tideglass-brackish-coast-track / stop-tideglass-coast-track (5,3), Starfen Brackish Coast (0,4) 2400s. Recommended explicit two route approach landmarks in existing POI/knowledge/atlas machinery, with reviewed stable POI IDs, exact canonical stop coordinates, and one-to-one binding to route stop IDs. They are signposted land approaches, not new transport vendors, settlements, ZONE_CONNECTIONS, buildings or physical roads. Do not use generic travel POI type if that opens unrelated scheduled services; existing landmark + explicit reviewed route-stop association is narrower. Author and validate association from actual route catalog; no invented geometry or permissions. This is an authored-data addition (data version implications must be assessed under release protocol); alternative new anchor type would expand saved-state contract and is not preferred. At arrival at a land stop, expose the immediate local approach without needing a new RNG roll to leave from that exact spot; preserve existing position, clear unrelated active context and avoid granting mastery. A sighted approach elsewhere is not physical presence. Expose lawful approach/retrace through localityEngine, then travel.start uses existing startTravel/findTravelRoute with strict village stop-position and outdoor context check BEFORE generic settlement bypass. Leaving a stop is independent of learning the route back to it. A first local departure should be discoverable through the actual signpost's authored route identity even if destination atlas has no entry; disclose only routes from the reached stop, use existing canonical route duration and restrictions. Do not turn multi-stop through legs into new local shortcuts or add a water walk; preserve existing direct-leg policy unless separately selected. If route marker uses activePoiId as an examined landmark, explicitly allow only that matched outdoor stop context; block unrelated active venues. No extra anchor enum or saved route-readiness flag proposed. Never require hidden numeric coordinate input.

Merchant access: shopEngine.findCurrentShopPoi currently filters raw getContextualPois and falls back to first vendor; transaction functions do not check schedule directly. In adopted villages require matching active reached vendor (or entered shop when entry required), canonical position, valid local availability and backing NPC presence; use one evaluator in service board and both transactions, with precise blocked reasons, no debit/credit on rejection. Existing vendor non-entry semantics remain; no hidden shop interior. /talk, /shop, /guild and related ordinary commands in adopted mode must resolve only an active authorized point and delegate to performLocalityPoiAction or equivalent shared guard; avoid raw grid lookup bypass and co-located venue leakage. /buy and /sell must use same access guard as semantic buttons. Existing familiar /go/fastTravelToPoi should use the canonical approach/entry sequence and busy checks in adopted mode rather than a second direct positioning route. Keep command read-only diagnostic catalogs separate from normal knowledge views. Adopt only explicit village scope, leave broader command policy separate. Block ordinary directional movement/autorun in adopted village through moveInDirection/canMoveDirection shared guard (not merely hide movement pad), without altering wilderness, topology movement elsewhere or low-level atlas arrival. Audit any public moveWithinCurrentPlace caller. Preserve field work using actual source eligibility, not village-wide permission: expose existing fieldActions only outdoors or at the exact authorized work context where applicable, existing gathering/recovery/population checks remain authoritative, no invented ecology. Co-located smokehouse/ Hall station access must not imply joint ownership or access; workstationEngine currently collects contextual tags and checks entry only for shop/guild/storage, so validate active landmark vs unintended co-location for adopted villages. Retain home and Great Mere Westshore food-preparation pilot unchanged. No specific recipe, guild training or property grants from tags.

V1c: adopt safe village settlement navigation for the two reviewed villages only via existing classifier (not city retagging or global village inclusion before inventory review). Current place grid, all canonical routes/POIs/schedules, actual approach and knowledge machinery retained. Existing learned names, familiar records and assigned profiles preserved; no old familiarity points converted to fictional visit days. Nonfamiliar legacy points remain useful recognition only; future qualifying approaches use current distinct-day logic. No change to existing R4d probability profiles or Y weights beyond adding the two reviewed local approach targets; no map geometry integration. Use explicit tests for classifier, safe/dangerous/placeholder controls, no unknown direct navigation, no extra same-day memory, no remote service. Do not promise unchanged data/schema versions in implementation before inspection; preparation alone changes none.

**Required regression evidence (separate pre/post mode):** retain exact pre-change test files and browser report in commit history. Native updated-mode cases must exercise first approach booking before familiarity, sighted anchor without position, wrong/co-located POI, away/closed/absent contact, stale quote, funds/cargo, busy/combat/active travel, current familiar record with remote booking rejected, two stop approaches, first departure without previsited destination, correct stop arrival/reopen, off-position and inside venue rejection, no new water travel, same domain guards for direct semantic/command paths, merchant price and event parity, guild entry/leave, explicit landmark/workstation context, eligible actual field options, current save and distinct-day behavior. Preserve nonvillage native controls. Add adopted-mode browser variant using fresh ordinary earnings and same 76 Coin ferry loop plus two merchant trades and both land returns. Discovery/retrace/approach/leave instead of hidden directional commands; no repeated greetings needed to unlock present ferry; use rendered merchant cards, not slash command substitution, test blocked premature departure and off-hours controls, waiting/transit/final reopen, no grants or injected state. Reuse existing bounded browser helper, record first genuine blocker; do not overwrite the old baseline result or claim all future villages supported. Native focused/full Check, existing R1/R2/Spatial/Mistmere fishing and exact changed-mode village journey required; path-scoped village workflow currently only watches harness edits, so explicitly include relevant changed runtime paths or run exact workflow via supported dispatch; no scheduled checks. Independent human review before broad acceptance.

**Decision requested:** select V1a contextual village passenger-access policy as the first implementation packet, with classifier unchanged until V1b/V1c. V1b marker identities/data version and contextual movement/trade changes remain separate, as do 04a independent visual review, 04b property association approval and geographic learning calibration. The current development checkpoint is a source-backed plan, not a runtime release or confirmed defect fix. No runtime, test, content, save/schema/version or maturity changes.


### V1a contextual village passenger access implemented (2026-12-29)

Authorized by owner continue. Parent ee0959f250b28ee8a2142430961fc47f5b1f704f Check 52627700585/R1 52627700572/Spatial 52627700574/Mistmere 52627700488 passed; R2 52627700483 was running at initial inspection and later cancelled, no failure inferred; no PRs. Read quality, performance and resource lifecycle authorities. Added js/text/systems/villagePassengerAccessEngine.js (8d3317256704fa8250deb8b0aadfff865c07b9ce), wired transportEngine.js before fare debit (16ca3c9f4f1d1894421598f44f62dde14d613ebd) and transportServiceBoardEngine.js before service quote exposure (bc617b61575f45c8a71a633864940ec27afeb186). usesVillagePassengerAccess is the reviewed village ID set intersected with the canonical settlement classifier; both villages still exploration, so both production callers retain existing behavior. evaluateVillagePassengerAccess exposes the strict proposed rule for fixture tests, not an override of production activation. No player mode flag or new persisted state.

The read-only evaluator binds Nara's existing POI/backing NPC to Great Mere Ferry and Mere-Delta Packet Boat and Orin's existing POI/backing NPC to the packet alone. Requires local place and position identity, exact canonical desk coordinate and active approached POI, available schedule, backing NPC present, no active combat/travel; invalid world time fails without initialization. Nara's unscheduled backing NPC is explicitly checked, not given invented hours. Orin's existing 05:00–18:00 window is authoritative. No local knowledge/route mastery condition; no new discovery, memory or map credit. Shared policy rejects stale/remote context before debit; future adopted-mode board omits inaccessible desk services even with ignoreLocalKnowledge, preserving other settlements' existing diagnostic behavior. Fare, cargo, hands-on busy, timing, journey restrictions, task/event and rollback remain owned by existing engines. Board/booking are wired but their new strict branches are dormant until V1c; this is not actual changed-mode browser evidence. Existing stop identities and arrival coordinates are untouched; no booking-time relocation, no cancellation on subsequent shift changes, no new timers/cache/lifecycle resources.

Added six native tests in tests/villagePassengerAccessEngine.test.js (adc5d7a4eecd664374cb828ac2ccb8d716d4257f). Coverage includes first approach without knowledge, repeat read-only evaluation, narrow service and stop bindings, anchor without active POI, wrong POI/stale position/remote place, schedule boundaries, absent/moved NPC, combat/travel/invalid time, and current-mode fare/stop/board behavior. Connector execution loaded actual coordinate, place, POI, schedule, world-time, classifier and access source modules with imports wired; 33 fixture access assertions and five inactive classifier controls passed, including no input mutation. Three edited modules parsed connector-side. This is isolated JS policy execution, not native Node full-state tests or a browser run. Exact test-bearing Check 52630714045/R1 52630713848/R2 52630713869/Spatial 52630713891/Mistmere 52630713912 running at inspection; dedicated village path-scoped workflow not triggered by these runtime edits. Prior ordinary village baseline remains immutable at 866248fb0c7a82ee04b8d648065fda0f11faaafe/run 52621424582. No classifier, content, RNG, save/schema/version or phase changes.

Next bounded action upon continue: V1b.1 prepare and implement explicit two land-route approach identities tied to existing canonical stop IDs and coordinates, preserving strict departure checks for future adopted villages without hidden grid movement. Assess exact data version and authored metadata approach before edits; separate remaining merchant/workstation/field/command parity into bounded V1b follow-ups. Check exact native results at ordinary development checkpoint; fix confirmed V1a defects first if needed. No village adoption, physical graph integration or probability tuning until respective gates. No human acceptance or 04a/04b approval implied.


### V1b.1 canonical village land approaches implemented (2026-12-29)

Authorized by owner continue. Parent 268cb03aca80029a25e475ef7e44f1e5dc7e0262: Check 52630916702/R1 52630916671/Spatial 52630917180/Mistmere fishing 52630916710 passed; R2 52630916726 initially running then cancelled, no failure inferred. Native Check job 162868793751 log explicitly confirms all six V1a cases passed. No open PRs.

Implemented derived approach catalog js/text/data/villageLandApproachCatalog.js (37f54e473ad8679ab6e1e8543e44f97512c6e3f6), departure policy js/text/systems/villageLandApproachEngine.js (818fcc638c7ede8d6b4b15956e7e7fba52c39039), POI projection (c2b8d879d512b64f4020024f63d54c0fe016808a), strict travel check before generic settlement bypass (12f8c8138e6153ad0d40245059fd8bbb5bdba515), contextual first-visit route actions (177acc293f833a12af99a4a639eab09827b6df0d).

| Derived landmark identity | Existing route | Canonical stop | Actual stop coordinate |
|---|---|---|---|
| poi-stop-merewatch-shore-track | route-starfen-great-mere-shore / East Fen Shore Track | stop-merewatch-shore-track | (1,3) |
| poi-stop-tideglass-coast-track | route-tideglass-brackish-coast-track / Tideglass Coast Track | stop-tideglass-coast-track | (5,3) |

The projection uses existing canonical route name and frozen stop coordinate object, not invented source-grid coordinates or a duplicate road/stop. Validates reviewed route/stop/place and walk mode on module initialization; landmark/talk produces existing scenery Examine action under locality rules, never generic scheduled travel desk. Explicit derived marker IDs are not in active POINTS_OF_INTEREST until the canonical locality classifier admits the reviewed village; both still exploration, four active POIs each, no new connections, routes or active authored content. Decision: Data remains 103 now because the active catalog and saved-data contract are unchanged; adoption must explicitly assess and advance Data for the newly active stable POI identities, reconcile catalog consumers (sourcePosition is route-stop, actual coordinate authoritative), tests, profile and version authority. No schema extension, parallel anchor type, persisted readiness flag, new timer or cache.

Strict departure uses current place, actual canonical stop position, route/stop identity, outdoor context (or matching examined approach), no combat/active travel; sighted or remembered remote anchor cannot grant travel. Existing travelEngine remains route, restriction and journey authority; hands-on busy and task lifecycle remain owned by existing journey creation. listReachedVillageLandDestinations is read-only and reveals only canonical reachable land destinations from reached approach, no atlas or route mastery prerequisite, no credit or relocation. Adopted-mode UI invokes existing findTravelRoute for each candidate, including an arrival with no discovered marker and an examined active marker; the existing generic remembered-place route list remains elsewhere. Merewatch-Westshore 1200s, Merewatch-East Starfen through-leg 4800s, Tideglass-coast 2400s; preserve original mode, stops, restrictions and durations. No water crossing, new local connector, route shortcut or physical geography integration. All live behavior remains unchanged pending V1c.

Six native tests added tests/villageLandApproachEngine.test.js (af363b4340969148551cb19fad22b5aa412d9f48): projection identity and dormant active catalog, immediate stop departures without atlas/mastery, wrong position/anchor/venue, unrelated/ferry route rejection, combat/travel and unchanged exploration. Five edited/new source modules parse connector-side. Executed 65 assertions using eleven actual repository source modules, with a second fixture-only classifier wiring simulating reviewed village adoption; verifies both actual dormant and hypothetical adopted POI projection and findTravelRoute branches, read-only results, exact coordinates/durations and blocked cases. This is isolated connector JS, not native full-state test execution, UI rendering or changed-mode browser evidence; native suite pending. Exact test checkpoint Check 52633153333/R1 52633153361/R2 52633153294/Spatial 52633153328/Mistmere 52633153492 pending/running at inspection. Existing village E3 baseline immutable; path-scoped village workflow not triggered by runtime edits.

Next bounded action upon continue: reconcile native V1b.1 Check, fix confirmed defects if any, then V1b.2 contextual village merchant access: shared active approached vendor/entered shop, canonical position, schedule/backing NPC availability and same domain guards for board and buy/sell commands; preserve current exploration and other settlements. Remaining workshop/field/command movement parity and V1c adoption separate. No physical map/property/learning balance/phase promotion; 04a independent visual review and 04b subset approval remain open.


### V1b.2 contextual village merchant access implemented (2026-12-29)

Authorized by owner Continue. Parent 886cc2c072b73eb4ff0c1b795a0bb2712a5a66a7: all five hosted workflows passed (Check 52633441288, R1 52633441387, R2 52633441347, Spatial 52633441344, Mistmere fishing 52633441308); Check job 162877323633 decoded log confirms six V1b.1 tests and 1354/1354 full native suite, zero failures. No open PRs.

Added js/text/systems/villageMerchantAccessEngine.js (bfe3b93aaea386c79617169da7922fd1a23a2a5d); wired shopEngine.js purchase/sale and current shop lookup before any inventory/wallet/knowledge/event mutation (11662c7ca6b4839f62601109b3a74113666dc871), settlementServiceBoardEngine.js current trade projection (335d11411330dd9b9127cf75947ec00f104b5c20), poiEngine.js ordinary shop browsing and description (4fd41de67a0a6a1db7569cf9a1d57aeb4efdffec), localityEngine.js merchant interaction guard before knowledge recording (8e32fc34561f1becb23e4c72c23fa73f5a4d88e0).

Reviewed merchant binding: Merewatch Fishery Exchange, poi-great-mere-fishery-exchange / npc-great-mere-essel-wren, existing hours 05:00–15:00; Tideglass Delta Exchange, poi-tideglass-exchange / npc-tideglass-lessa-venn, existing hours 06:00–16:00. Both are outdoor vendor-type POIs at canonical (3,2), not invented interiors. Proposed adopted-mode policy requires exact active approached merchant, matching place and canonical position, existing schedule and actual backing NPC presence, no active battle, journey or hands-on work. Uses existing hands-on task authority and NPC schedule authority. No route mastery prerequisite; no discovery/time/stock/wallet/task mutation by access evaluation on valid state. Query may select only the reviewed local merchant, no fallback to another co-located point; rejection before price lookup and mutation. /buy and /sell wrappers and DOM semantic transactions share shopEngine guard; /shop browsing uses same policy before recording interaction and direct description; locality shop action also checks before knowledge. Settlement board currentShop uses same guarded lookup for adopted villages; other settlements retain prior board rules. Existing pricing, item eligibility, capacity, provenance, work tool locks, wallet, semantic events and commerce discovery remain owned by current engines. No new stock, inferred premises, ownership or catalog changes. No player override: activation intersects reviewed IDs with canonical settlement classifier, currently false. Live exploration behavior remains unchanged. General /talk, guild, fastpoi and movement parity deferred to V1b.3, not covered by this merchant-only scope.

Added six native tests tests/villageMerchantAccessEngine.test.js (ebab201ce8d693fea6169d30e3bbf84e5f08d889). Cover initial access without memory, wrong merchant/anchor/coordinate, schedule boundary and NPC absence, combat/travel/work/time, classifier and current exploration prices/events, blocked nonlocal purchase/sale unchanged state. Five edited/new modules parsed connector-side. Executed 234 connector JS assertions with 20 actual source modules and fixture-only substituted classifier: access policy, future current-shop lookup and blocked actual buy/sell/browse domain branches, unchanged input state, legacy coordinate lookup. This is not full native transaction/UI integration or real adopted-mode browser validation; native hands-on task and positive trade cases pending hosted execution. Exact test-bearing Check 52636996778/R1 52636996780/R2 52636996746/Spatial 52636996943/Mistmere 52636996668 pending/running at inspection. Prior 21/21 ordinary village evidence immutable; path-scoped village workflow not triggered by these edits.

Next bounded action upon Continue: reconcile native V1b.2 results and fix confirmed defects, then V1b.3a workshop context parity for the two villages (active authorized landmark/entered guild versus co-located station-tag leakage, retain existing explicit field food-preparation and home surfaces). Inspect production/facility/workstation callers and actual service projection; no new facilities/recipes or ownership. Field opportunity parity and remaining public POI/movement command guards follow separately before V1c activation. Data 103 remains; active approach identities deferred to V1c data reconciliation. No classifier, active content, save/schema/version, physical geometry, property, probability or phase changes. 04a independent visual review and 04b property subset approval remain open.


### V1b.3a contextual village workshop access implemented (2026-12-29)

Authorized by owner Continue. Parent d602d1a0f3a57a22ad19c2d76c31661bde11723d: all five exact hosted workflows passed (Check 52637245629, R1 52637245753, R2 52637245705, Spatial 52637245646, Mistmere fishing 52637245632); Check job 162889956667 decoded log confirms six V1b.2 tests and 1360/1360 native suite. No open PRs.

Source audit: productionEngine.checkProductionRequirements uses hasWorkstationTags for unclassified operations, checkFacilityRequirement for classified pilot operations, and independently checks learned recipe/access, tools, proficiency, inputs, combat, travel and hands-on task. Existing workstationEngine.collectAvailableWorkstationTags combines contextual POI tags except unentered shop/guild/storage. Thus Merewatch co-located hall and smokehouse share kitchen/workshop availability even when only hall is active; board marks generic workshop current by overlapping station tags, so distinct workshops can appear current. Existing facilityEngine requires active POI; no classified village facility in tradeWorkshopCatalog. recipeReferenceAccessEngine already requires active contextual point, entered-public-consultation policy and no busy/combat/travel; no new collection authorization in this packet. Explicit food-preparation authority only Tavi Meren and Great Mere Westshore (0,4); generic kitchen does not imply this pilot capability.

Implemented villageWorkshopAccessEngine.js (2d02a18148683b21316d3ff4f19c8c1ca0a1431b), workstationEngine.js (20553529cac1d9aaec4810bd94490f69f8dbbb48), facilityEngine.js (339ae2a8702d1c87e47b0bf897907e83705d7779), settlementServiceBoardEngine.js (9b100daa34d5d5cdc3a09eb31dfef62f33e49082). Scope only reviewed village IDs intersected with canonical settlement classifier, currently false. Read-only listReachedVillageWorkshopPois selects only exact active canonical POI in matching place and coordinate, no combat or active travel. An active guild is existing entered context; an active landmark is approached context. Sighted anchor, same tile, different vendor or venue, and remembered route do not grant station. Board current flags now match reached POI identity (or actual classified facility when applicable), not generic tag overlap. Generic station and facility paths share reached POI list; no parallel production engine. Retain existing station tag mapping:

| Reviewed POI | Canonical position | Existing tags resolved |
|---|---|---|
| Lakesmen’s Hall (Jory Tamm) | Merewatch (2,2) | workshop |
| Merewatch Smokehouse and Common Loft | Merewatch (2,2) | kitchen, workshop |
| Tideglass Smokehouse (Maela Thorne) | Tideglass (2,2) | kitchen, workshop |
| Tideglass Tideworks Yard | Tideglass (1,2) | workshop |

Deliberate policy decision: shared physical work surfaces are not staffed merchant transactions. Preserve existing guild entry rules, no invented workshop hours or attendant requirement; existing staffed interactions still check authored schedules/availability. Production start retains independent busy checks. No new ownership, interior, station tag, recipe, classified facility, tool or reference collection; explicit home furnishings, classified home facilities and outdoor food-preparation surfaces retain existing independent authority. Existing exploration and other settlements unchanged. No player override, new state/cache/timer or active content changes. No version changes during dormant implementation.

Added six native tests tests/villageWorkshopAccessEngine.test.js (dfb2ac15201b8b3d24a744a390fea48734cace61): exact four reached identities/tags, co-located split, stale/remote/merchant/battle/travel rejection, no new classified or food-preparation capabilities, current exploration and production station compatibility, existing outdoor and installed home authority. Four new/edited source modules parsed. Executed 157 connector JS assertions with 16 actual source modules, including fixture-only classifier substitution, actual workstation and facility resolver branches, no mutation and home/outdoor controls. Native production/board integration and changed-mode browser not executed here; native full-state tests awaiting hosted Check. Exact test-bearing Check 52643109241/R1 52643109237/R2 52643109153/Spatial 52643109190/Mistmere 52643109251 running at inspection. Prior 21/21 ordinary village baseline remains immutable; path-scoped village workflow not triggered by these runtime changes.

Next bounded action upon Continue: reconcile V1b.3a native evidence and fix confirmed defects, then V1b.3b field opportunity parity in adopted villages. Trace existing gameViewModel fieldActions, resource eligibility, population, gathering and recovery authorities and ordinary intents; expose only actual eligible local outdoor options without inventing village sources, preserve explicit shore and home contexts, keep settlement and wilderness behaviors elsewhere. Remaining general POI service command, fastpoi and directional movement parity separately before V1c. Data 103 retained; assess Data increment at activation of derived land markers, reconcile authority summaries. No classifier switch, property, geography, numerical route-learning calibration or maturity change. 04a independent visual and 04b subset approval remain open.


### V1b.3b contextual village field opportunities implemented (2026-12-29)

Authorized by owner Continue. Parent 986990e2ddc54a980320587f20615248cdbfbec1: Check 52643370236, R1 52643370345, Spatial 52643370208 passed. Check job 162910422966 decoded log confirms all six V1b.3a workshop cases and 1366/1366 full native suite, zero failures. R2 52643370237 and Mistmere fishing 52643370245 initially pending/running and later cancelled on subsequent pushes; neither a failure nor pass. Prior executable workshop SHA dfb2ac15201b8b3d24a744a390fea48734cace61 R1 52643109237/Spatial 52643109190 passed, Check/R2/Mistmere cancelled. No open PRs.

Source audit: gameViewModel.createContextualActions returns combat controls, pending-locality-search empty controls, or active journey/work completion controls before ordinary actions. Existing fieldActions uses canonical gathering sources at current place, active availability (shows legitimate tool/proficiency/quantity blockers), trackable active nondepleted local populations, and available recorded resource opportunities filtered by place; gathering preview clones ecology. Existing locality branch suppressed this whole field menu; Journal fallback deliberately excludes gathering/recovery/population actions. domApp dispatches gathering.start to startGatheringWork, population.encounter to startPopulationEncounter, resource.recovery.start to startCharacterResourceRecovery; /hunt and /track use same population start authority. No direct gather/fish/recover slash commands found in inspected commandRouter/slashCommandRouter. GatheringWorkEngine uses source/place/availability/tool/proficiency/busy checks and existing work lifecycle; ecologyEngine harvest is the materialization authority. ResourceRecoveryWorkAdapter and ResourceOpportunityEngine start paths previously did not themselves compare recorded opportunity place to current place (UI filters locally); new guard is limited to contexts involving the reviewed adopted villages, not a global recovery redesign. CampaignRecoveryEngine independently uses canonical classifier to choose existing settlement vs field rest (3600s vs 600s), no change to this authority; V1c must explicitly test resulting mode and preserve legitimate personal recovery. Existing shore and coast gathering sources include source-great-mere-silver-perch-shoal and source-delta-tide-oyster-bed; no new village-specific source inferred from settlement name or prose.

Implemented villageFieldContextEngine.js (ec4d9ce66488ab1dda3cc0ecf5cc61845478f80b); gameViewModel.js existing field menu reuse in reviewed adopted outdoor village (73a82877b43c8d4bdb3c9907d5e36479611c494a); gatheringWorkEngine.js shared guard before starting work (6aa4bb0b6359f7617bfe16e37c91f2855d967859); populationEncounterEngine.js before starting deliberate encounter (000570a8e14072146dd6dd9ea5f85ea05b0b22bb); resourceRecoveryWorkAdapter.js eligibility (afcdc9ad7b78a3099fbf662dcd065d1f30ae21c3); resourceOpportunityEngine.js task start authority (0676158b81f8e419f17964959a143663c7f328a2); ecologyEngine.js actual harvest authority (0b7e47b2ddd3193c14fd92bb07129cb3c58ec328).

Outdoor context requires matching current place and bounded canonical coordinate, no active battle/journey, no active venue except matching reached canonical outdoor land marker. A sighted marker alone does not create a source. Ordinary empty outdoor context remains eligible for actual place-level ecology; merchant, entered guild, shared workshop and other active venue contexts do not imply field collection rights. Explicitly reached land marker is outdoor, not a building. Same blocker rejects remote source/opportunity when either source or current place is a reviewed adopted village, including direct harvest/recovery paths. Existing ecology and work engines continue to own source identity, pools/conditions, tool/proficiency/quantity, work and task/event/output lifecycle; no coordinate-level ecology model, fabricated wildlife, source grants, duplicate resource or new persisted state. Outside these two future adopted villages the new guard returns null; current classifier still excludes villages. Do not interpret lack of a new field button as proof of missing content; actual eligibility decides. Existing explicit shore food-preparation and home/workshop authority unchanged.

Five native tests added tests/villageFieldContextEngine.test.js (7f3a7b375a30628b28a929ac32b45203e63e96df): proposed valid outdoor/land approach, venue/out-of-bounds/stale/combat/travel negatives, dormant classifier and field rest, current village menu canonical source/population and controlled actual resource record filtering with read-only ecology preview, existing shore source/population menus and wrong-place rejection. Seven new/edited source modules parsed connector-side. 122 assertions executed against ten actual source modules with fixture-only classifier substitution: bounds, actual land marker, venue/battle/travel, remote source scope and unchanged legacy guard, input immutability. Native full-state and future adopted UI/domain integration not executed in connector; awaiting hosted validation. Exact test-bearing Check 52644067390/R1 52644067354/R2 52644067283/Spatial 52644067300/Mistmere 52644067327 running at inspection. Prior 21/21 ordinary village baseline remains immutable, path-scoped village workflow not triggered.

Next bounded action upon Continue: reconcile native V1b.3b evidence and fix confirmed defects, then V1b.3c ordinary POI command parity (active reached context, matching canonical coordinate, availability, no co-located service bypass; shared locality action path without recursion/duplicate interaction events). Inspect /talk, /guild, /shop, /storage, /quest, /companion and fastpoi caller ownership; keep ordinary exploration and other settlements unchanged. If needed split fastpoi/directional movement guard into separate bounded packet before V1c. V1c still requires adopted-mode native/browser cases for field and rest, including outdoor vs venue and actual source availability, Data reconciliation for newly active approach identities. No current classifier, active authored content, data/save/schema/version, physical map/property, probability or maturity change. 04a independent visual review and 04b property subset approval remain separate.


### V1b.3c ordinary village POI command parity implemented (2026-12-29)

Authorized by owner Continue. Parent 23cc0d494ea4edacd9246a7053064000b651ae96: Check 52644355815, R1 52644355883, Spatial 52644355888 passed. Check job 162913827245 decoded log confirms five V1b.3b field cases and 1371/1371 native tests, zero failures. R2 52644355836 and Mistmere fishing 52644355866 initially running/pending and subsequently cancelled on successor pushes, not confirmed failures. No open PRs.

Caller audit: commandRouter /talk delegates to talkAtCurrentGrid; /shop, /guild, /quest, /storage, /companion delegate to performPoiAction; domApp locality.poi delegates to performLocalityPoiAction. Existing locality action records interaction then invokes coordinate-based talk/perform helper, which records again and can choose another co-located POI if queried. Village policy fixes this only within reviewed adopted villages, not an unselected global refactor. /training and /train retain existing trainingServiceEngine authority; none of these reviewed village POIs grants combat training. /fastpoi is still a separate movement authority and is next, not included in this pass.

Implemented villagePoiAccessEngine.js (288ecfe89890c88ff6d9474f8b0fd045ad4d5f91), poiEngine.js shared mutation path (018a846d3ee128cb7566f840dc2bd5f7d007a855), localityEngine.js delegation (0bd060fc335e0f8e0126b7e10ec3edb7b8cc16a6), gameViewModel.js contextual button blocker (17a7c05c73ead109251daa339be7ec16a1d5ef4a). Canonical classifier intersection remains false until V1c. Read-only proposed-mode evaluator requires exact active reached/entered POI, canonical current position and matching optional text query, no combat, travel or hands-on activity; valid time, authored action, existing schedule and actual backing NPC presence. Explicit named residents: Essel Wren, Jory Tamm, Nara Veil, Lessa Venn, Orin Cade, Maela Thorne. Unscheduled Nara and Maela require actual NPC presence without invented hours. Scenery (Merewatch common smokehouse, Tideworks Yard and eventual derived land markers) supports existing inspect behavior rather than granting staff interaction; scenery inspection records name only. Shared merchant access remains authority for shop browsing. Unsupported action, wrong active point, co-located venue and companion query cannot invoke unrelated services/recruitment. No new service or property permissions.

Both direct ordinary POI helper functions and semantic action now delegate to performVillagePoiInteraction in adopted mode. Semantic caller requires exact matching active POI ID (not optional substring). Shared mutation records one POI interaction, one NPC identification and one locality.poi-used event; no recursive command delegation, no qualifying visit or route-memory grant, no fictional time change. Existing scenery inspection remains name-only, not a staffed service event. Existing guide referral/description helpers reused. Contextual buttons use shared evaluator to reflect blockers, not establish authority. Other settlements and existing village exploration behavior unchanged; no new task/state/listener/timer, content or schema changes.

Five native tests added tests/villagePoiAccessEngine.test.js (b2b5196a76ab7bc2ab0c1f85624dc64cd007fbef): six named contacts and authored actions, co-located hall/scenery, schedule and actual presence, invalid context/busy/battle/travel/time, dormant mode and legacy command interaction counts. Four new/edited source modules parsed connector-side. 275 assertions executed against 17 actual modules with minimal NPC fixtures, covering read-only proposed policy and current inactive classification, existing authored schedule/POI data, invalid cases and input immutability. An attempted wider connector run exceeded the per-script tool-call limit before execution; actual adopted-mode shared mutation/event-count and button integration have not been executed here. Native test suite pending; V1c must verify exactly one interaction and one event for each successful command and semantic action, no mutation for rejection, no route-memory visit credit, and correct displayed availability. Do not claim changed-mode browser evidence. Exact test-bearing Check 52645008938/R1 52645008942/R2 52645008957/Spatial 52645008980/Mistmere 52645009044 pending/running at inspection. Prior 21/21 exploration village baseline remains immutable; path-scoped village workflow not triggered by runtime edits.

Next bounded action upon Continue: reconcile native V1b.3c and fix confirmed defects; V1b.3d public movement parity, tracing /fastpoi, directional commands, semantic navigation.move/autorun and direct coordinate callers. For reviewed adopted villages route familiar fastpoi through existing visitLocalityPoi approach/entry semantics, preserve discovery restrictions and activity/busy checks, and prevent direct directional coordinate movement from bypassing locality navigation. Leave internal canonical atlas arrival and wilderness/other-settlement behavior intact. Then V1c reviewed classifier activation, Data reconciliation for active approach identities, exact native and separate adopted-mode QA-off browser journey. No classifier, active content, Data/Save/Schema/version, physical geometry/property, learning calibration or maturity changes this pass. 04a independent visual review and 04b property subset approval remain separate.


### V1b.3d public village movement parity implemented (2026-12-29)

Authorized by owner Continue. Parent b5eced903687b5fa8ac629b86538a932c171a809: Check 52645376028, R1 52645376022, Spatial 52645376024, Mistmere fishing 52645375977 passed; R2 52645376125 initially running and subsequently cancelled on successor pushes, not a confirmed failure or pass. Native Check job 162917257520 decoded log explicitly confirms all five V1b.3c POI command tests and 1376/1376 full suite, zero failures. No open PRs.

Caller trace: commandRouter /move -> describeMove -> navigationEngine.moveInDirection, with aggro evaluated only on success; UI buttons, keyboard and auto-run frame callbacks in domApp dispatch navigation.move -> uiIntentDispatcher.moveNavigation -> same authority. getMovementEdge is the shared edge/availability projection; canMoveDirection/getAvailableDirections delegate to it. moveWithinPlace and moveThroughExit are private navigationEngine helpers; internal atlasEngine.setPositionAndDiscover remains the canonical low-level position/visited owner, used by existing locality approach/entry and transport arrival, not a public directional action. commandRouter /fastpoi -> poiEngine.fastTravelToPoi previously checked familiarity then positioned directly, without locality visit activity/leave restrictions or reached event. No separate /go alias found in commandRouter/slashCommandRouter. This trace covers the inspected public entrypoints, not exhaustive repository-wide code search (connector has no code search). Keep developer-only placement outside ordinary player evidence.

Implemented classifier scope predicate usesVillageLocalityMovement in localityClassificationEngine.js (a5d609e494ddf39f40bb64dc5b800cb3d3e8f61f), directional edge and mutation guards in navigationEngine.js (2b477f2d96a807a08acd66734ea647e7164cbe67), familiar shortcut delegation in poiEngine.js (e83d7b9dddf8e8f8f1c957e8a2f2ad28c095104a), UI cleanup and auto-run guard in uiIntentDispatcher.js (a4217e30faa7667ea4ec4fd05fac85d5528d0245), command help clarification in commandRouter.js (22e2e52aab53be349b05671cb0d23a261a977ed9). Predicate intersects the explicit reviewed village IDs with canonical safe settlement classification; currently false. Adopted mode getMovementEdge returns null, canMoveDirection false and moveInDirection rejects before position, time or discovery changes. Existing battle/hands-on checks retained. Public familiar shortcut remains familiar-only (sighted/recognized is insufficient), then delegates to visitLocalityPoi rather than direct coordinate positioning. Canonical locality action owns combat/travel/work/active-venue checks, reached event, qualifying visit, actual approach coordinate and separate entry for guilds. No raw co-located coordinate descriptions added after shortcut. No new movement timing, paths, RNG, memory authority or automatic entry. Function-level import cycle poiEngine/localityEngine is used only during calls; native ESM execution pending.

UI dispatch clears stale held direction, active auto-run direction, queued move and cooldown using existing stopUiMovement before pending-search or cooldown early return for adopted villages; does not arm auto-run while there. Auto-run toggle reports unavailable and clears motion, preserves existing global auto-run preference rather than silently modifying it. No new timers/listeners/caches, no new movement state. Internal atlas positioning, travel arrivals, current village exploration, topology movement elsewhere and other settlements' existing directional policy remain unchanged. Help text now accurately describes familiar-only approach globally.

Added five native current-mode tests tests/villagePublicMovement.test.js (98de83a25f3f67df7c18461406356217335b76cc): dormant classifier and directions, shortcut familiarity and sighted rejection, separate guild entry, current auto-run/cooldown, internal arrival. Five edited source modules parsed connector-side. Executed 83 assertions on seven actual source modules with fixture-only classifier source substitution: both villages, all eight directions, blocked edge/mutation/no state changes, outdoor and active POI, legacy availability and unrelated locality controls. Wider connector run exceeded tool-call limit before execution; actual adopted fastpoi/locality delegation, UI lifecycle and native ESM integration not yet executed in this pass. Native hosted Check 52647689557, R1 52647689466, R2 52647689614 running, Mistmere 52647689524 pending; Spatial 52647689586 passed on exact test-bearing SHA. Prior ordinary village E3 21/21 remains immutable. No active content, data/schema/version changes or classifier activation.

Next bounded action upon Continue: reconcile V1b.3d native results and fix confirmed defects, then V1c.1 reviewed village classifier adoption and native regression reconciliation. Activate only Merewatch Landing and Tideglass Landing through canonical classifier (safe/danger/placeholder guards intact), activate the two derived land marker IDs; assess Data 103 -> 104 in runtime manifest and all current version authorities, reconcile current-mode assertions without deleting immutable pre-change evidence. Before or within adoption inspect actual localKnowledge update and arrival marker handling, service board, gameViewModel, canonical movement/entry and all prior V1 gates; add adopted-mode native positive and negative cases including exact one interaction/NPC credit/event, distinct-day visit credit, no same-day route mastery, first contextual ferry purchase, strict land departure, merchant prices and schedule, workstation identity, field/rest context, fastpoi/active-venue restrictions, blocked directions/auto-run and current-schema save/reopen. Preserve existing familiar knowledge and no invented visit days; no additional geometry, property or numeric RNG tuning. Split V1c.2 independent adopted-mode QA-off browser variant if necessary; retain old journey as historical evidence, update existing path-scoped workflow to exercise actual changed-mode variant and relevant runtime paths, not scheduled polling. Independent human acceptance and broader village expansion remain gated. 04a visual review and 04b subset approval separate. No maturity promotion.


### V1c.1 reviewed village settlement adoption (2026-12-29)

Reviewed village adoption V1c.1: Merewatch Landing and Tideglass Landing only, via the existing safe settlement classifier; danger and external-placeholder exclusions retained. Two derived landmark IDs (poi-stop-merewatch-shore-track, poi-stop-tideglass-coast-track) enter the active POI catalog from existing canonical stops. Data 104; Product/Package 0.1.4-prealpha, Account Save 5, Game State 25, Benchmark 3 unchanged. Reconciled nine village native regression files to the adopted mode, retaining the immutable pre-adoption source at 98de83a25f3f67df7c18461406356217335b76cc and E3 browser run 52621424582 at 866248fb0c7a82ee04b8d648065fda0f11faaafe. Parent movement Check 52647689557 job 162925111485 passed 1381/1381 (all five V1b.3d), R1 52647689466 and Spatial 52647689586 passed, R2/Mistmere cancelled; no open PRs. Current adopted native Check not yet confirmed; check exact published adoption SHA and fix confirmed stale assertions or real regressions. Existing old exploration browser script is historical and must not be represented as adopted-mode evidence. Next V1c.2 implement dedicated ordinary adopted-mode browser journey: observation/wandering/approach and entry, first-approach ferry, land markers, rendered merchant cards, field/rest and workshop separation, save/reopen, no developer grants or hidden coordinates. No broad village adoption, numeric RNG tuning, physical geometry, property or maturity changes. Independent human review and 04a/04b gates separate.

The classifier remains a single authority, with reviewed village IDs admitted only when type is village, danger is zero and no external placeholder flag exists. Existing locality approach, entry, distinct-day learning, transport, merchant, workshop, field and movement policies activate together. Existing data identities, routes, fares, geometry, ecology and save structure are unchanged. Adopted tests check real service mutation and event counts, first contextual quote, remote quote rejection including ignoreLocalKnowledge, canonical land departure/arrival, prices and events, workshop/field/rest and stale motion. Fixtures may seed observed or familiar knowledge for focused native tests, not browser evidence. No native run claimed in this staged checkpoint.


### V1c.2 adopted village browser journey implementation and version reconciliation (2026-12-29)

V1c.2 adopted-mode browser journey implemented; execution outstanding. Adoption SHA 350d79448fac26cff23ca3b834d637f7284a3133 Check 52649652570/job 162931522119 passed audit and 1381/1382 tests, including all adopted village cases; sole failure stale Data 103 assertion in tests/pipeline.test.js. R1 52649652674, Spatial 52649652675, Mistmere fishing 52649652683 passed; R2 52649652633 cancelled. First correction b474ba7498e6538d8c3971e6c43817633dc1e0bb Check 52651754302/job 162938449992 exposed second stale formatted Data 103 assertion in same test, again 1381/1382. Both assertions corrected through 1e475b3920ad2c46e1ade118f3b15a6b4aef2909; exact actual manifest test passed 87 connector assertions (not native Node). New scripts/browserVillageAdoptedJourney.mjs and registration/report/workflow changes 96e539ae4b2ff08ad56e91f6bc5943343c611c7d; final workshop group label corrected at 1e475b3920ad2c46e1ade118f3b15a6b4aef2909. Reuses ordinary fresh Mistmere funding loop, existing bounded World discovery helper, contextual first-approach ferry quotes (no repeated contacts to unlock), authored hours, rendered trade cards with exact prices, four workshop visits/Craft controls, two wrong-stop negatives, four canonical land legs, waiting/in-transit/final reopen, settlement/wilderness scene checks, final 26 Coin target. Captures actual shore/coast observations; workshop control evidence is not full production or station-tag proof (native coverage separate), personal rest execution not exercised. No new gameplay runtime/content/schema/version changes. Old browserVillageJourney.mjs retained as historical exploration source; E3 baseline 21/21 at 866248fb0c7a82ee04b8d648065fda0f11faaafe unchanged. New variant syntax parsed, not executed in connector. Existing push-scoped village workflow now includes relevant runtime paths and adopted harness, no schedule. Exact corrected SHA Check 52652236734, adopted village 52652236740, R1 52652236764, R2 52652236705, Spatial 52652236778, Mistmere 52652236693 pending/running at inspection. No open PRs at pass start. Next bounded action upon Continue: reconcile exact Check and adopted village journey, inspect first failed ordinary action or missing evidence, distinguish harness selector/timing defect from gameplay bug and fix within scope. Do not claim E3 adopted journey until actual pass; human review and 04a/04b gates separate. Data 104, Product/Package 0.1.4-prealpha, Account Save 5, State 25, Benchmark 3.


### V1c.2 adopted village browser and native evidence accepted as scripted validation (2026-12-29)

V1c.2 adopted village scripted E3 gate passed. Main inspected 4a27197b925bfb183168e53e36970d0070674c54; no open PRs. Exact Check 52652354729/job 162940576904 passed repository audit, 1382/1382 native tests (zero failures), content census, benchmark and benchmark sample. Exact main R1 52652354801, Spatial 52652354758 and Mistmere natural fishing 52652354739 passed; R2 52652354850 in progress at inspection. Corrected executable SHA 1e475b3920ad2c46e1ade118f3b15a6b4aef2909 adopted Mistmere Village Journey run 52652236740/job 162940199771 passed; decoded report explicitly confirms commit and Data 104, 21/21 checkpoints, 319 ordinary actions, zero developer interventions, no diagnostics, humanPlaytest NOT RUN. Artifact 18200248034 (26 files, uploaded 3532819 bytes, SHA256 a76bae1b508d66435887f3c281cf2d32ab3891519c253e8b9c11bd1ea3c0e33f), retention 14 days. Earned 112 Coin; Great Mere Ferry 14, packet 24, packet 24, Great Mere Ferry 14, total 76; no extra fare on arrival. Essel rendered Lake Cress purchase 11/sale 5; Lessa rendered Flask of Water purchase 8/sale 4; final 26 Coin at Reedport after final reopen. All four land legs, two wrong-stop rejections, four reached workshop/Craft contexts, first contextual village ferry quotes without repeated unlocking contacts, waiting and in-transit booking reopen, settlement/wilderness scenes passed. Actual Westshore and Brackish Coast observations display Gather (7)/(4) and local hunt controls; not execution of those activities in this journey. No full production, personal recovery execution, independent human or broader village coverage claimed. Pre-adoption exploration E3 21/21 remains immutable at 866248fb0c7a82ee04b8d648065fda0f11faaafe/run 52621424582; adopted report is distinct. Corrected executable Check/R1/R2/Mistmere cancelled on successor pushes, not failures; identical runtime/test source at documentation successor passed full Check. No runtime/content/schema/version changes in this evidence-only pass. Product/Package 0.1.4-prealpha, Account Save 5, State 25, Data 104, Benchmark 3. **Next bounded action upon Continue: return to geography-aware locality learning readiness, development-only.** Compare newly validated village compatibility evidence with existing matched route-learning diagnostic and development street metrics; inventory what representative approved public street/approach metadata actually exists (unknown is not zero), identify remaining gaps and propose a bounded calibration fixture/decision packet for simple, ordinary and intricate local approaches. Keep Y search and X route familiarity independent, daily credit and existing familiarity intact; do not infer actual street counts from grid/POI counts or candidate geometry, do not tune live probabilities or add runtime geometry until representative source and balance policy approved. No broader village adoption or automatic maturity promotion. Independent human acceptance remains outstanding; 04a visual review and 04b proposed seven-POI commercial subset remain separately gated.


### Post-V1c.2 geography learning readiness (2026-12-29)

Inspected main b39e350708c35f1831c22a401d7e37de3cd33a72; no open PRs. Exact Check 52654646577, R1 52654646424, Spatial 52654646605 and Mistmere 52654646456 passed; R2 52654646632 in progress. V1c.2 adopted village evidence establishes ordinary contextual access (21/21, 319 actions, zero developer interventions), not actual street geometry or a controlled distinct-day learning sample.

Source inventory: revision 1 brasshaven-reference-index.json has 91 addresses (75 outdoor, 39 distinct outdoor cells; 16 interior), five road relationships, five portal records, 45 reserved plots and candidate entrances, zero structures in that index, 19 POIs and three stop records. 04a approval is presentation-only; candidate entrances are unapproved, road relationships are not a complete public street graph, no occupancy inference. Merewatch/Tideglass canonical land stops and ferry contexts are approved gameplay approaches, not metric street sequences. Crownfields and Market Ring are comparison localities, not verified hamlet/city street counts. No representative approved complete public street graph or occupied frontage source identified in inspected sources. Actual junctions, street count, approach distance, sprawl and density remain unknown, not zero. G4b retained inland comparison is partial, noncanonical: homestead/hamlet/village/town/city/capital junctions 1/4/13/29/62/76, lengths 230/360/870/1790/3360/4540m, components 1/1/2/2/1/7; all streetCount and density null, measured loops zero. Do not calibrate urban loops from these branching-only samples.

Retain existing route-learning-comparison.json seven route contexts and 8192 fixed-key records, analytical median/P90/cap public 3/5/6, business 5/7/9, obscure 9/11/14, hidden 12/15/18. New matched design fixtures hold approach length constant: ground nodes a,b,c,d,e at (0,0),(100,0),(200,0),(300,0),(400,0); public segments s0..s3 along main street; simple no branch, ordinary branch at b to (100,50), intricate branches at b,c,d to respective y=50 nodes, distinct street IDs for branches. All complete synthetic graphs canonical:false, legalEdge:false; supplied approach a via s0..s3. Actual repository measureSettlementStreets and measureStreetApproach functions executed in connector JS, three cases passed assertions for 400m length, 0/1/3 internal decisions and bits, 0/1/3 network junctions. Network lengths 400/450/550m, street counts 1/2/4, loops zero. No native tests or browser run in this pass. Labels are fixture descriptions, not thresholds.

Decision packet: compare matched ordinary visible destinations with identical eligibility/guidance; vary only branch count for X, then independently vary length, local eligible alternatives and visibility for Y. Add paired prominent urban landmark vs ordinary rural business, concealed rural vs visible urban, dense adjacent neighborhood not on approach, unknown/partial graph fallback, and already-familiar/persisted-profile controls. For Y require relative normalized weights (uniform multiplier cancels), no remote targets or access grants, no new arbitrary misses. For X retain existing deterministic separate roll, distinct-day credit, caps, assigned parameters and earned familiarity; no same-day reroll or sight-only credit. Record median/P90 qualifying days and ordinary action/time costs separately; no threshold, profile assignment, new formula or live tuning approved. Existing diagnostics already demonstrate profile separation; prefer evaluating profile selection before extra multipliers. Next bounded action: prepare a small representative public approach metadata review packet with explicit stable endpoints, public segment IDs, level, coverage, source revision and destination distinctiveness for candidate simple/ordinary/intricate routes; distinguish missing from measured zero and request approval before any canonical use. Synthetic calibration may continue independently; no runtime geometry, 04b property subset adoption, 04c, broader village adoption or maturity promotion. Independent 04a visual and human acceptance remain outstanding. Product/Package 0.1.4-prealpha, Account Save 5, State 25, Data 104, Benchmark 3 unchanged.


### Representative public approach metadata review packet (2026-12-29)

Parent ea8cd0baefd1ad4e191680f86239f132774be502: all five exact push workflows passed (Check, R1, R2, Spatial, Mistmere fishing); no open PRs. Source review only. Review IDs below are development labels, not canonical route IDs or new movement edges.

| Review ID | Scope and existing endpoint evidence | Proposed review purpose |
|---|---|---|
| M1 | Merewatch Landing ferry arrival (4,3) to poi-great-mere-fishery-exchange (3,2) | Ordinary business, candidate simple approach |
| M2 | Merewatch Landing shore track stop (1,3) to poi-great-mere-ferry-landing (3,3) | Land arrival to travel contact; do not conflate with ferry stop |
| T1 | Tideglass Landing packet arrival (1,3) to poi-tideglass-exchange (3,2) | Matched ordinary business, candidate comparison |
| T2 | Tideglass Landing coast track stop (5,3) to poi-tideglass-tideworks (1,2) | Workyard landmark, candidate longer local approach |
| B1 | Brasshaven Market Ring south road stop (2,4) to address group (2,3), parcel-3116 candidate | Urban commercial comparison; parcel and entrance not approved |
| B2 | Brasshaven Market Ring south road stop (2,4) to district-crossing portal brasshaven-market-ring->brasshaven-delvers-ward | Public transition comparison; reference relationship is not street segment |
| B3 | Brasshaven Market Ring to Foundry Hall threshold (reference portal fromCell 2821, toCell null) | Negative control: interior threshold not outdoor through street |

Sources: village catalog audit and adopted V1c.2 ordinary journey in this document/handoff; Brasshaven revision 1 reference index (sourceCommit 55ac2c6e19571abcaf7bc47bd30acf3c3756e7b4), 04a presentation contract. For every row physical start/end node IDs, level IDs, ordered public segment IDs, metric centerlines, junction count, length, street count, density and route complexity are null (unknown); physical coverage unverified. Logical coordinates and reference cells are not metric paths. Destination distinctiveness is a review question, not an inferred visibility tag: business/landmark/travel roles above are authored context, actual signage, sightlines and entrance ambiguity require review. Crownfields Grange remains a useful reserve comparator but no endpoint pair selected in this packet. No synthetic geometry assigned to a named settlement.

Proposed review record contract (development only): reviewId, placeId, sourceRevision, start/end logical references and endpoint roles; physicalEvidence {status: missing|candidate|reviewed, coverage: partial|complete|null, startNodeId, endNodeId, levelIds, orderedPublicSegmentIds, graphSourceRef}; destinationEvidence {authoredRole, prominenceEvidence, concealmentEvidence, guidanceEvidence}; explicit approval scope and unresolved issues. Missing physical evidence must not be serialized as an empty complete graph. Candidate graph must use stable node and physical segment IDs, explicit public/private/regional kinds, metric centerlines, reviewed same-level junctions and contiguous supplied route. Validate with existing measureSettlementStreets/measureStreetApproach only after evidence exists; do not invent path or use nearest parcel as access. Partial coverage cannot establish complete street counts or absence of alternatives. Endpoint choice and review IDs are proposed by this pass, not owner-approved.

Review order: M1/T1 matched businesses first; M2/T2 access/landmark contrasts; B1/B2 urban contrast; B3 exclusion. For each obtain a small reviewed local street sketch or graph, confirm actual public approach, endpoint visibility and alternate lanes, record provenance and coverage, then run existing metric diagnostics. Keep canonical travel, POI access, discovery and memory authorities unchanged. No new geometry generation required to approve a record if existing source suffices. Do not use actual locality learning profile until representative sources and balance policy separately approved. Next bounded action: inspect candidate source geometry for B1/B2 and prepare a scoped public graph review extract where explicit junction evidence exists; otherwise document missing edges and use synthetic controls. No runtime, content, schema/version, property adoption, 04c or maturity change. Native tests not run for this documentation pass.


### Brasshaven B1/B2 scoped candidate graph review (2026-12-29)

Parent 8a427cd79a6eee6f5bb025e27e64dcbc1c3a31e1; no open PRs. Exact Check 52659667660, R1 52659667661, Spatial 52659667656, Mistmere 52659667678 passed; R2 52659667633 running at inspection. Inspected brasshaven-consolidated.json (sourceCommit 40827f10bf71b5cad32773f2357dd3dd46188468, broad-bench), revision 1 reference index, circulation comparison, practical roads, local connection revision and shared-street review. Do not mix practical-roads coordinates with consolidated broad-bench frame. Existing circulation comparison explicitly excludes interior/mine/regional and unreviewed secondary links.

Reproducible partial graph extract: canonical:false, legalEdge:false, scopeId brasshaven-primary-district-subset, sourceRevision 40827f10bf71b5cad32773f2357dd3dd46188468, coverage partial. Retain only consolidated primaryRoads IDs brasshaven-market-ring->brasshaven-delvers-ward and brasshaven-market-ring->brasshaven-iron-quay as development public-street diagnostic segments. Nodes market [455,315], delvers [285,185], quay [655,355] metres, levelId candidate-ground (diagnostic assumption, not approved level evidence). Convert each source point [x,y] to [10*x+5,10*y+5] in reference cell-center frame. Shared explicit source endpoint market is degree 2 within scope, not a confirmed decision junction. No streetId supplied; source relationship IDs are not named streets. No intersection snapping or private/regional edge inference. Actual repository measureSettlementStreets and measureStreetApproach executed in connector JS: 494.366398m total, one component, two dead ends, zero measured junctions/loops, one simplified link, streetCount null, density null; matches retained circulation comparison. Market anchor to Delvers anchor supplied segment 285.026923m, zero internal decisions in partial subset. This is NOT B2 stop-to-portal distance. Native tests not run.

B1: south road stop logical Market Ring (2,4) maps cell 2246 [38,23]; commercial group (2,3) maps cell 3020 [44,31]. Both occur in Delvers corridor indexCells, but nearest centerline distances 3.429972m and 6.585046m respectively (clamped point-to-segment projection, 10m/sample). Raster membership is not endpoint attachment. Parcel-3116 candidate entrance is unapproved, references Foundry threshold relationship, roadPoint [44.294118,30.823529], doorPoint [44,32]. Do not substitute parcel entrance for logical group or route along excluded threshold. B1 actual physical path remains null.

B2: same south stop cell 2246 is also reference portal fromCell for Market Ring->Delvers Ward; toCell 2150 [38,22] is 1.714986m from candidate centerline. Shared logical source cell does not establish zero physical distance, nor does full anchor-to-anchor corridor establish stop-to-portal route. Both cells occur in corridor indexCells. Need explicit endpoint attachment and crossing semantics, including whether the approach ends at local threshold or crosses to destination district. B2 actual physical path remains null.

B3 excluded Foundry threshold; regional and mine relationships excluded. Secondary 50m circulation candidate ends on excluded Foundry relationship, so raw extra loop is not scoped evidence. Compact A unresolved connection and Compact C geometric contact do not establish junctions; no new engineering study required. No actual settlement street count, approved junction, occupancy, route class or RNG assignment inferred. Next bounded action: prepare explicit endpoint attachment and crossing semantics review for B1/B2, with candidate-only alternatives and missing evidence; compare against existing canonical movement authority without changing it. Keep village source gaps and synthetic controls independent. No runtime, schema/version, property adoption, 04c or maturity changes.


### B1/B2 endpoint attachment and crossing semantics (2026-12-29)

Parent e2b9fd887722efa2d36c42ba0d426706c38f30a1; all five exact push workflows passed: Check 52662297026, R1 52662297067, R2 52662297042, Spatial 52662297027, Mistmere 52662297070. No open PRs. Source-only audit of places.js, localityEngine.js, localKnowledgeEngine.js, atlasEngine.js, navigationEngine.js, travelEngine.js, POI and presentation contracts.

**Canonical distinction:** places.js lines 814–815 authors reciprocal Market Ring/Delvers Ward walk connections, 20s each, depart/arrive (2,4)/(2,0) forward and reverse. Both district starts are (2,2). localityEngine.moveWithinLocality selects canonical same-nation safe settlement walk connection, requires familiar connection or current matching anchor, blocks active venue/battle/travel/hands-on work, advances authored duration with interruption handling, then positions at destination coordinateSystem.start (not connection.arriveAt), synchronizes party, records qualifying forward exposure and nonqualifying reverse exposure, sets reverse anchor if available. revealConnection sets connection anchor and exposure without qualifyingVisit and without relocating to departFrom. travelEngine.requireRouteStopPosition bypasses coordinate check for settlement locality; this is not permission to attach a physical road. atlasEngine.setPositionAndDiscover validates canonical coordinate, clears context unless explicitly preserved, marks visited. Do not silently change arrival to portal or add movement cost/eligibility based on geometry. Existing arrival/anchor distinction is a deliberate compatibility requirement for this packet, not a confirmed bug.

**B1:** visitLocalityPoi requires same-place POI and sighted anchor or familiar route, positions at canonical POI coordinate, records qualifying exposure, and sets entrance anchor; separate entry required for applicable POIs. enterLocalityPoi requires matching anchor and shop availability, ensures canonical coordinate, sets activePoiId and records qualifying exposure (existing distinct-day gate prevents duplicate day credit). canUsePoiNow requires active POI and matching place. Four commercial POIs share logical address but retain individual IDs, knowledge and entry rules. Candidate parcel-3116 entrance references Foundry relationship; cannot treat as approved outdoor connector. Proposed options: (A) explicit shared public approach node for address group with per-POI terminal/entry evidence; (B) separately reviewed public frontage attachments if source supports them; (C) leave physical attachment missing and use existing logical behavior. Prefer C until evidence reviewed; A/B are alternatives, not approved mappings. No requirement for separate geometric door per POI unless actual gameplay distinction warrants it.

**B2:** separate local search/reach of departure crossing, authored interdistrict traversal, and destination arrival/context. South road stop and departure portal share logical cell 2246; destination portal cell 2150 differs from canonical destination start. Candidate full 285m corridor is anchor-to-anchor, not a measured local approach. Proposed alternatives: (A) shared physical attachment for stop and portal only with explicit review; (B) distinct nearby attachments if evidence supports them; (C) retain logical co-location without physical attachment. Prefer C pending review. For future calibration, distinguish departure recognition from successful crossing and reverse recognition; do not count the entire district corridor as local search effort or credit reverse traversal that did not occur. Do not require physical arrival at departFrom or change current destination start in this packet.

Proposed development attachment record: stable logicalRef (placeId plus coordinate and POI/stop/connection role ID), referenceRevision, physicalNodeId or segmentId plus reviewed attachment point, levelId, attachmentKind (public-approach, venue-threshold, district-threshold, arrival-context), evidenceStatus, provenance, approvalScope. Missing values null; no nearest-road fallback. A shared attachment can have several logical refs without merging their access/knowledge. Directional crossing record references canonical connection separately from departure and arrival attachments; keep authored arrival coordinate and actual locality landing context distinct. No new schema/runtime contract adopted.

Review cases for future native tests: same-cell different POIs, unapproved frontage, sighted versus familiar destination, closed venue, active venue blocking crossing, unknown connector, sighted connector without relocation, interrupted crossing no qualifying arrival, successful forward crossing retains 20s/start/reverse anchor, reverse sighting no qualifying visit, same-day entry/reach no extra day, missing geometry and old familiar saves unchanged. These are planned cases, not executed tests. Existing 04a presentation remains read-only; 04b/04c separately gated.

Next bounded action: prepare synthetic attachment/approach calibration controls that isolate shared logical address, distinct physical attachment, unknown geometry and directional crossing, using existing metric diagnostics and no live profile selection. No new engineering gate, runtime/content/schema/version changes or native execution.
