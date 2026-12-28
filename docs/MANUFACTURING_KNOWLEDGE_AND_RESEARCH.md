# Manufacturing knowledge and research

Owner-approved forward direction, 2026-12-27. E0 design, not shipped runtime. Supersedes mandatory per-recipe timed comprehension and rank qualification by aggregate proficiency alone. Retain existing recipe IDs, discoveries, learned keys, active orders, save contracts and historical evidence until coordinated migration.

## Independent competence layers

Trade proficiency is broad practical competence; specialization experience is practical competence in a branch or subtype; theoretical knowledge is understanding of principles, materials and methods; recipe familiarity is experience with an individual process. Occupational level/rank recognizes competence, not a universal outcome multiplier. Intelligence and relevant existing character attributes contribute through canonical stat authority. Knowledge and experience are distinct, and neither is a substitute for physical capability.

The twelve manufacturing trades retain their reference architectures. Each trade has authored core branches and subtypes, with optional advanced specialties. Subjects form a reusable knowledge network, not a mandatory linear technology tree: metallurgy can support tools, weapons and armor; plate geometry and articulation primarily support plate armor; pastry and dessert knowledge support related cooking recipes. Recipes reference relevant subjects and practical specialties. Transfer must be explicit, bounded and avoid double counting. Technology means understood methods, compatible materials, process improvements and techniques, not automatic ownership of equipment or recipe keys.

## Recipe comprehension and instruction

An accessible recipe card exposes ingredients, tools, equipment, timing constraints and process overview. Competent characters can comprehend unfamiliar related recipes immediately or with cursory review; no compulsory timed study before each recipe. Evaluate authored complexity relative to general proficiency, relevant knowledge and experience, Intelligence and instruction quality. A master reviewing a basic unfamiliar recipe should ordinarily be able to follow it; a novice facing advanced techniques may need instruction, research or practice. No arbitrary render-triggered rolls or free retry loops.

Unknown remains hidden from manufacturing until understood; reference contents may identify titles. Discovered means understood and potentially instruction-assisted eligible; Practiced permits uncertain independent attempts; Learned permits reliable independent execution, not guaranteed success. Instruction access is orthogonal; consultation is assumed during assisted work. Loss of reference access removes assisted eligibility unless independent competence permits execution. Practical work develops familiarity; reading alone does not grant Practiced/Learned or new permanent edition keys. Existing records remain valid. Mastery continues beyond Learned.

## Independent study and research

Study is a separate timed character activity, not a required manufacturing stage. Books, prints, teachers, lessons and examination of objects may expose recipes, subjects or both. Research can deepen a specialization or shared subject; practical observations and experimental work may also teach. Use canonical fictional time, access and interruption rules, persisted progress and committed RNG where applicable. Existing competence reduces redundant study. Some subjects are theory-heavy, others predominantly hands-on; author emphasis by subject rather than universal ratios. Meaningful practice improves practical experience; deliberate failure farming must not dominate.

Knowledge may improve comprehension, success, quality, waste avoidance and labor efficiency; it may reveal explicitly supported material/tool substitutions and process improvements. No arbitrary substitutions, free resources, bypass of physical constraints or automatic advanced recipe grants. Study parameter validator from E.6A is retained as an isolated structural utility, potentially reusable for subjects; no mandatory per-recipe minimum timer wiring.

## Occupational ranks and breadth

Novice, Apprentice, Journeyman, Artisan, Master remain the forward ranks. Existing proposed 0–200 occupational framework and nominal Journeyman 50, Artisan 100, Master 175 remain design targets, not new runtime balance. Every rank below Master may advance through concentrated specialty development. Master requires advanced overall proficiency AND minimum demonstrated competence in every required branch and core subtype of the trade. Both theoretical knowledge and practical experience must be represented; formal examination where applicable remains separate. Optional rare, secret, culturally restricted and legendary techniques are not automatically core requirements. Author required breadth explicitly; avoid retroactive invalidation from optional additions. No numeric branch minima or exam mechanics approved.

An Artisan plate armorsmith may outperform a broadly competent Master Smith in plate armor. Actual relevant competence, not title alone, drives outcomes. Master is comprehensive occupational recognition; Artisan is a valid specialist career destination.

## Shared production and technology interfaces

Automatic and manual modes use the same recipe eligibility, competence, resources, RNG, time and outcome authority. Equipment capability, technical grade, footprint, authorization, energy, capacity, worker availability and material compatibility remain independent. Knowledge cannot make an unavailable facility usable. Distinguish active labor, passive processing, occupancy and batch limits. Actual participating workers gain relevant experience; no automatic owner XP from delegated work. Physical quality, magical properties and professional rank remain independent.

## Revised bounded delivery

- E.6A: inspect existing proficiency, familiarity, classification, stat and reference authorities; define stable subject/specialization relationships and core-branch membership with validation, without unapproved numeric defaults.
- E.6B: competence-based comprehension and reference eligibility contract; preserve legacy records and coordinate all UI/command/production paths.
- E.6C: independent timed study/research with persistence and canonical activity authority.
- E.6D: instruction-assisted manufacturing and practical recipe familiarity transition.
- E.6E: knowledge/experience outcome integration and occupational breadth qualification, then automatic manufacturing, labor/capacity, installed equipment and manual operations. Advanced substitutions and experimental research later.

No subject taxonomy, transfer weights, XP rates, probabilities, thresholds, save schema or new runtime permissions approved by this design publication.


## Illustrative recipe card and implementation acceptance

Noncanonical example: a medium-difficulty braised poultry dish with a reduced pan sauce. The card presents ingredients and quantities, authorized substitutions, required knife/board/vessel/hearth, yield and batch limit, active labor versus elapsed simmering/resting time, critical timing and process overview, current reference availability, comprehension/independent execution status, and estimated success and quality. Expanded details explain relevant Cooking branches (savory meals, meat preparation, sauce/reduction as illustrative specialties), shared subjects (heat control, food safety, seasoning, reduction), and practical experience. A dessert-focused Artisan can follow an accessible savory recipe using transferable fundamentals but may be slower or less consistent than a savory specialist. A knowledgeable novice may understand why a sauce splits yet lack the practiced control to prevent it; a competent cook can glance at a new recipe and proceed without a research session. Research improves transferable understanding and may reveal authored alternatives; actual cooking improves practical competence and recipe familiarity. No numerical estimates, taxonomy IDs, ingredient quantities or new recipe records are approved by this example. UI should show actionable requirements and estimates first, with expandable competence explanations rather than exposing all backend variables in every compact row.

Implementation acceptance: distinguish high general competence with unfamiliar recipe, narrow specialist versus broad practitioner, high theory/low practice and low theory/high practice, relevant versus unrelated transfer, accessible versus lost instructions, and Master breadth versus aggregate level. No automatic XP for reading, no mandatory study for routine competent crafting, no double counting shared subjects, no unapproved substitutions or bypass of equipment. Smithing and Cooking are proposed representative pilot domains; validate against actual catalog anchors before authoring taxonomy. Keep the isolated recipeStudyParameters utility dormant until a legitimate research use is selected.

## E.6B evidence boundary

Existing authored minProficiency is an operation execution requirement, not a measure of instructional complexity. Do not derive comprehension difficulty from duration, material count, occupational title or edition name. Recipe complexity describes the demands of understanding a method; instruction quality describes how effectively an authorized source explains it. Keep these independent of physical requirements and source access. Missing authored values remain unknown, not a default difficulty or automatic denial. A future policy must explicitly define their domains and competence comparison before changing any eligibility. Legacy learned keys and existing execution rules remain authoritative during this transition.

### Proposed qualitative authoring vocabulary (E.6B)

Recipe complexity has independent conceptual, procedural and practical demands. Instruction quality has independent clarity, completeness and practical guidance. Each dimension can be low, moderate, high or unknown; absent profiles remain null. This is a proposed authoring vocabulary, not a rank scale or numeric balance decision. A clear concise blueprint may be complete for an expert while providing little practical guidance for a novice. A detailed manual may explain theory without replacing hands-on practice. Quality belongs to the specific instructional source and recipe coverage, not to the character or edition title. Do not sum dimensions, convert them into study time or grant eligibility without a separately approved policy. No existing authored recipe or source is assigned a value in this checkpoint.

## Cross-craft sanity check refinements (owner authorized continuation)

Retain six dimensions and three qualitative levels. Distinguish comprehension, independent recall, execution readiness and mastery; none implies another. Practical demand must identify relevant techniques (strength/endurance, precision, coordination, sensory judgment as applicable), not imply a universal physical skill. Source reliability and prerequisite subjects are separate from clarity/completeness/guidance; missing evidence is unknown. Shared theory transfers only through relevant subjects, not occupational titles. Study, active labor and elapsed manufacturing time remain distinct. Preserve equipment, workforce and material constraints. Unclassified Other activities require review before manufacturing profiling. Eleven named trades reviewed qualitatively, not simulated in runtime. Four initial Smithing/Cooking profiles are descriptive pilot authoring, not balance thresholds. No numerical mapping or persistent skill taxonomy approved.

### Source-specific pilot evidence

Author quality by source ID and recipe ID. Existing Basic Provisioning stew coverage and individual bronze sword/fen duck patterns are the first descriptive profiles. Do not infer quality from edition titles or aggregate sources into a fictitious composite manual. Only currently authorized sources contribute consultation evidence; learned and remembered recipes remain independent. Reliability and prerequisite subjects remain null until authored. No source access or permanent knowledge is granted by profile metadata.

### Comprehension decision contract

Assess conceptual and procedural gaps relative to each authorized source separately. Explicit gap categories are none, consultation, study and unknown. No gap permits cursory consultation; consultation requires careful reference use; study requires substantial study. Unknown remains unevaluated. These are descriptive outcomes, not timed tasks or execution gates. Practical demand belongs to execution readiness and hands-on training, not an automatic reading penalty. Independent recall remains separate. Actual competence assessment requires a canonical subject/experience authority; raw proficiency and Intelligence must not be silently converted into gap categories. No source ranking, numerical thresholds or permanent learning grants introduced.

### Character competence coverage boundary

The read-only preview joins disclosed recipe evidence, deduplicated relevant subject and technique coverage, and per-source comprehension decisions. Missing subject and technique competence remains null, not zero; no assessed gaps are emitted until canonical knowledge and experience records and comparison policy exist. General proficiency, Intelligence and familiarity remain separate evidence. Next design must identify persistent record ownership, progression events, schema/version impact and transfer rules before enabling live eligibility. Avoid further evidence-only scaffolding without resolving that dependency.

## Canonical manufacturing progression proposal

### Ownership and storage

Character progression owns manufacturing knowledge and experience, not the account, workplace, recipe catalog or UI. Proposed single versioned manufacturingProgression record under player.progression: version, subjects (global subject ID to knowledge evidence), specialties (trade ID to specialty ID to practice evidence), techniques (canonical technique ID to practice evidence). Existing workProficiencies and recipeFamiliarity remain their own authorities; do not duplicate them in the new record. Technique labels in pilot profiles must be reviewed into canonical IDs before persistence; generic thermal-control must not imply equal metal and culinary execution skill. Subject IDs already have an explicit shared catalog. Specialty IDs are trade-scoped.

Use sparse maps with validated stable IDs and finite nonnegative safe integer evidence counters. Proposed initial evidence fields: subjects.completedStudies; specialties.completedOperations; techniques.completedApplications. These are counts of distinct authoritative completion events, not competence levels, XP weights or mastery percentages. An absent entry in an initialized valid record means no recorded events, not proof of no knowledge; an absent record means unavailable evidence. Do not infer historical subject or specialty counts from aggregate work proficiency or recipe familiarity. Do not introduce parallel mutable totals for ancestor specialties: derive ancestor coverage from direct specialty records and count each operation once.

### Advancement and transaction ownership

Research completion owns subject study evidence; merely opening a book or viewing a preview grants nothing. Explicitly selected study targets must be relevant and authorized at completion under the activity authority. Manufacturing resolution owns practical evidence for the actual participating character, not the property owner. Record the directly performed specialty and only techniques actually applied; deduplicate IDs per completion. A batch or delegated job must define its credited operation unit before awarding evidence; do not multiply by output stack size by default. Existing production and activity completion guards must prevent duplicate credit across retries, save/load and automatic/manual modes. No new event ledger unless existing guards prove insufficient. Failure/partial success credit and practice-to-theory gains require separate policy; do not assume all failures are worthless or all practice teaches every subject. Preserve existing familiarity and work proficiency grants until their integration is explicitly reviewed.

### Assessment and qualification

Use subject evidence once per relevant subject; use direct specialty evidence and derived ancestor coverage without adding overlapping totals. Practical technique transfer requires explicit shared technique identity or authored relationship, not matching labels. Intelligence influences learning/comprehension but cannot fabricate prior study. Recipe familiarity contributes recall independently; neither knowledge nor successful executions alone establish mastery. A specialist may exceed a broad practitioner in the specialty; Master requires overall proficiency plus theory and practical breadth across every required core branch. No numeric comparison, transfer weights, rank minima, study durations or XP rates are established by this proposal.

### Implementation acceptance and version boundary

Before changing state, inspect player initialization, save validation/serialization, activity completion and production resolution, including automatic/manual paths. Introduce one canonical validator and read/write authority, explicit initialization, and the required Game State version bump under the release protocol; inspect Account Save and Data implications rather than assume they change. No migration from aggregate historical values. Tests must cover round-trip, invalid IDs/values, missing vs initialized records, shared subject deduplication, specialty ancestry, technique context, exactly-once completion, actual worker ownership, and read-only preview nonmutation. Use native repository execution for schema and production integration; connector-only publication of this proposal does not implement persistence or authorize balance.

### State 24 implementation

[Manufacturing progression](../js/text/systems/manufacturingProgression.js) owns the v1 counters above. One successful character work resolution is one operation for mapped recipes. The work record binds the player ID within that character save. The first pending output commits practice alongside familiarity. Storage and claims retain their existing proficiency boundary. The preview shows inclusive counts per specialty. Never sum overlapping rows.

Explicit applications cover Redstone copper smelting (smithing-thermal-control), bronze sword forging (smithing-precision-shaping), Silverfin stew (cooking-thermal-control) and dressing and cooking Fen Duck (cooking-ingredient-preparation and cooking-thermal-control). Generic instruction labels grant nothing. Unmapped applications remain unavailable.

The study transition takes selected and authorized subjects for one recipe and returns a proposed record without writing it. No current activity supplies this authorization. Existing reference study cannot stand in for completed subject research. Future research must recheck access and commit once under its own completion guard.

## E.6C research activity contract

Initial scope: supervised-by-system, hands-on fictional-time research using an existing authorized public reference, independent of manufacturing and permanent recipe keys. A subject may be studied even when the associated recipe is already learned. Recipe ID is a coverage anchor, not the learning target. Later standalone treatises, instructors and experiments require explicit source/access authorities.

### Selection and coverage

Select one subject per initial activity, a specific source ID and recipe coverage anchor. Require explicit authored source/recipe/subject coverage, intersected with the canonical recipe relationship. A recipe listing or quality profile alone does not prove subject coverage. Unknown coverage grants nothing. Show only currently accessible options. Shared subjects use the same global ID regardless of trade or source. Do not use the legacy availableLessons filter (which excludes learned recipes). No permanent key, recipe familiarity, practical experience or proficiency award from independent subject study by default.

### Lifecycle and ownership

Use the existing character hands-on timed task and fictional clock; no separate timer or UI-owned completion. Proposed task kind research.subject, payload worker identity, source ID, recipe ID, subject ID, original collection/POI identity and resolved duration; actual payload and schema require native implementation review. Start checks source coverage, access, worker, location, combat/travel and blocking task, then resolves duration under approved timing/repetition policy. Store the chosen target immutably; never switch sources silently. Interrupted advancement retains elapsed fictional time and remaining task duration if the activity remains valid. Explicit cancellation or loss of required access terminates the activity without a completed-study award; elapsed time remains spent. No partial credit in initial proposal.

Current recipeReferenceAccessEngine rejects every blocking hands-on task. Completion must use a narrowly scoped access check that excludes only the exact research task being resolved, while preserving all other location, collection, travel, combat and blocking checks. Do not globally relax public consultation. Revalidate original source, coverage, worker and location at completion, not merely at start. A source with the same ID in a different collection is not automatically the same authorized session.

activityAdvanceEngine currently selects only recovery/project standalone tasks and dispatches work by domain; add explicit research selection and resolution rather than masquerading as production. Manual clock reconciliation and finish-activity must converge on the same research resolver. Completed timed task is not equivalent to committed research: use durable domain completion ownership, validate transition via afterSubjectStudy, commit evidence and terminal resolution together under existing save semantics. Repeated reconciliation, reload, cancellation and failed access must not award again. Inspect timed task retention and save validators before selecting the durable resolution marker. Legacy recipeKnowledge study functions remain unchanged; they are not research completion owners.

### Acceptance and open policy

Tests: accessible vs inaccessible sources, learned recipe still eligible, unrelated/unknown subject rejected, no award on viewing/start/cancel/interruption, access loss at completion, exact own-task exclusion without bypassing another task, worker mismatch, manual vs automatic resolution, reload/replay, shared subject identity and no other progression mutation. No live grants until timing and repetition rules are approved. Proposed repetition principle: meaningful further research can revisit a subject, but repeated identical material must not yield unlimited useful knowledge; distinguish source depth and prior coverage from raw completion count. Proposed timing principle: subject demand, relevant existing competence, Intelligence and instructional quality influence fictional study duration; no fixed duration, curve, cap or gain rate selected. Native execution required for activity and persistence integration.
