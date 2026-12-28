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
