# Adaptive Scene — approved contextual main page

Status: selected by user 2026-12-13. First bounded implementation S1–S5 foundations plus S6 regression probes. Product 0.1.4-prealpha. This authority concerns presentation, not world simulation or maturity.

## Player-facing design

**ASR-02 owner decision (2026-12-24).** Develop and review desktop web with mouse and keyboard first. Preserve the ASR-01 two-region layout across all six modes. The top bar identifies the most specific known place and meaningful parent region. The main workspace owns surroundings, interactions and navigation. The right rail owns character condition. Review Light and Dark at 1920 x 1080, 1440 x 900 and 1280 x 800. Retain basic narrow access without a separate mobile design.

In settlement and wilderness, show time and safety, then a nominal 480 x 320 CSS pixel map with vertical actions and relevant navigation alongside. Reduce proportionally if needed. Keep the same viewport through discovery. Use only known addresses or explored field cells. Retain Nearby and Area when applicable. The priority table below governs other focal content.

Current Situation follows the interactive region with surroundings and the complete latest gameplay response. This supersedes the prior response-first placement. Historical Log starts collapsed and shows earlier whole responses in order. Both read transient ranges in the existing output buffer. Preserve expansion across redraws and clear it on character or account changes. Keep the 600-line budget except when the latest response alone exceeds it, until replaced. The log is separate from Journal Chronicle and makes no lifetime or save guarantee.

Use world names, consequences and actionable language across views, commands and tooltips. Preserve uncertainty, costs, progress, warnings, route familiarity and accessible labels. Keep technical IDs and accounting in structured results and diagnostics. Verify a usable name or contextual action before hiding an identifier.

Scene is the character's immediate point of view, not a dashboard of disconnected engines. Keep the existing primary navigation, world-clock header, character condition, contextual action area and mechanical feedback. Do not repeat page titles. Present one focal element with secondary observations only where meaningful. Map prominence varies with situation. Journal is the place for notices, history and optional current pursuits; no enforced quest route.

| Priority | Context | Focal element | Secondary content |
|---|---|---|---|
| 1 | Active combat | Actual combatants, condition, known readiness, existing combat actions | Immediate mechanical feedback; no ordinary distractions |
| 2 | Journey | Origin, destination, waiting/in-transit, canonical progress and remaining time | Actual finish/stop controls |
| 3 | Active work/rest | Task label, progress, completion time, existing finish/interrupt controls | Relevant effects on completion |
| 4 | Venue | Actual entered contact or service and known description | Contextual interaction, leave; knowledge-safe local leads |
| 5 | Wilderness | Existing discovered map and movement, local description | Nearby observations and field actions |
| 6 | Settlement | Authored location description and actual known people/places | Look, explore, approach, travel, local services |

Combat wins over travel/work; travel wins over timed activity; then venue/wilderness/settlement. Context is derived each render, never persisted as gameplay state. Other primary views retain their functionality and ability to finish work before browsing. Scene retains a single context-action bar and avoids duplicating the map or progress panel. Character condition remains visible. Narrow layouts stack rather than forcing horizontal scrolling.

## Authority and boundaries

* gameViewModel already assembles canonical navigation, learned locality, ability, activity, character, information, and opportunity projections. scenePresentation is a read-only display projection from those owners. No new engine, tick, task, cache, subscription, timer, or saved family.
* Time of day is from getWorldTimeParts. A label is a UI convention, not a new time-of-day rule; actual gathering/schedules remain authoritative elsewhere. Never imply weather, climate, light visibility, crowds or NPC actions unsupported by actual data. No weather simulation currently available; weather omitted, not synthesized. Later project authoritative local weather/visibility and authored variants only after those authorities exist.
* Known contacts are not automatically within sight or present. Use existing locality names, notes, availability, active venue and entrance projections. Never disclose hidden canonical POIs or exits. Field map uses the existing discovered minimap projection. No raw atlas access.
* Combat uses actual battle combatants and existing readiness records, not another attack clock. Enemy condition is qualitative; exact hostile HP/readiness stays hidden pending observation design. Current manual Attack/Wait remains unchanged until C1; no fictitious queued actions.
* Activity progress uses existing task/travel projection. Healing remains a consequence of an actual rest/treatment/etc., not a scene action that sets HP directly. No new camp, sleep, healer or potion implementation.
* Separate narrative from mechanical feedback. Chronicle derives approved templates from retained semantic events and day summary notable events, with stable event IDs, world-time labels, bounded history and deduplication. Omit unsupported event types or unknown names rather than expose raw IDs or invent consequences. No new persistence: current projection shows up to 24 entries from retained events and last five completed-day summaries; not a permanent exhaustive biography.
* Pursuits are voluntary references to up to three currently known opportunity IDs; no separate quest records, mandatory recommendation, rewards or progress. Pin/unpin through Journal, read-only projection on Scene; completed known records can show completion and be unpinned. Stale IDs hidden and removed on next selection. Initially UI-session only, cleared on character replacement; durable character-scoped preferences require an explicit later contract decision.

## Execution packets and gates

S1: derive contextual priority in scenePresentation, wire real gameViewModel and DOM renderer, preserve shell navigation and one contextual action bar. Focused tests for settlement/venue/wilderness, real travel, gathering, combat and rest; verify transitions and no duplicate controls.

S2: separate authored place description from tutorial scenePrompt; use optional guide disclosure controlled by existing Guide tips. Time-of-day label, known venue/entrance, known local POIs and actual descriptions. No fabricated weather or presence. Follow-up environmental content needs world facts and observation authority.

S3: central existing minimap and movement for wilderness; current activity progress in focal panel for travel/work; actual battle combatants and readiness in combat; no duplicate progress/map. Retain real context actions, preserve active task finish before other-view content. Richer route diagrams, battle formations, interruption details, and precise contextual site atmosphere require actual owner data and targeted validation.

S4: deterministic recent experiences and Journal Chronicle section for arrived journeys, completed gathering/production, resolved commissions and rest/retreat events. Verify dedupe, time labels, no RNG, no raw debug or unknown IDs; maintain mechanical event feed for immediate feedback. Follow-up expand supported event families (actual battle outcome, social events, project completion and item use) and long-horizon narrative summaries via existing day/history owners. Do not treat truncated event history as exhaustive.

S5: optional current pursuits (pin/unpin, max 3, no default pins, known records only, no hidden progress, no domain writes, reset on replaceState). Ensure ordinary Journal action selectors distinguish pin controls. Future persistent preferences only after explicit account/character ownership and schema review.

S6: full Check; R1 ordinary settlement and navigation, pin/unpin, Chronicle, desktop/narrow controls; R2 journeys exercise actual gameplay actions. Add targeted browser Scene travel, wilderness, work, venue and combat assertions as evidence permits; capture screenshot artifacts and check overflow/readability, keyboard/focus, repeated transitions and save/reopen. Engine fixtures E2, browser E3, independent human E4 not interchangeable. Never waive pre-existing journey blocker or claim unexecuted later stages.

S7: after representative Scene validation, enrich weather, camps, sleep, treatment, actual NPC schedules and combat continuous-clock integration through the corresponding approved gameplay packets. Reuse existing resource lifecycle. No parallel systems or unsourced prose. S7 is deferred, not part of current runtime change. T1 remains gated by R4.4b.

## Session evidence

Starting runtime 63e2bc5d9cc8e070aaea2848aaf8b38ea0f4438f: Check 49148626785 PASS 949/949, audit/census/benchmarks; R1 49148626758 PASS; R2 49148626834 Brasshaven PASS and Thornwall FAIL at inactive Duskcap Ring. Current slice S1–S5 foundation committed together, S6 targeted tests and browser controls added; final-head CI pending. No local runtime, Pages exact-head or independent play evidence. No version or schema changes. Next: inspect exact head, resolve directly related regression, complete contextual browser validation and review S2/S4 breadth. R4.4b ordinary-player Duskcap and glove chain remains separately blocked. No C1 or T1 implementation.

## Validation follow-up

Initial implementation a3d471050a68b37267e85c76e0d62477ca4a95ac: Check [49151620816](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/49151620816) PASS 952/952 including 3 Scene tests, audit/census/benchmarks (mechanics-scale diagnostic NOT READY); R1 [49151620798](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/49151620798) PASS adaptive Scene/pin/Chronicle and desktop/narrow zero horizontal overflow; R2 [49151620778](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/49151620778) Brasshaven PASS, Thornwall FAIL at unchanged inactive Duskcap Ring after merchant continuity. Follow-up corrects stale pin capacity rendering, adds entrance/venue and stale pin tests, and instruments actual R2 UI transitions for Scene mode, unique controls, focal content, desktop/narrow screenshots/overflow and reopened Chronicle. Final head pending Check/R1/R2. No domain/contract changes; no new maturity acceptance. If a follow-up probe reveals actual layout overflow, fix only that scope; do not bypass gathering schedule to claim R2.


## S6 evidence and stabilization follow-up

Runtime `6df4157aafdd3ea1d344332c2f094b35f9e65668`: Check 49151922529 audit PASS, tests 953/954 FAIL (Nessa vendor fixture incorrectly required separate entrance); census/benchmarks skipped. R1 49151922509 PASS. R2 49151922526 Brasshaven PASS, Thornwall FAIL only at inactive Duskcap Ring (Day 1 10:46:57). Both journeys recorded all six Scene contexts PASS, desktop 1440×900 and narrow 390×844, zero horizontal overflow; reopened commission Chronicle assertion passed. Manually inspected all twelve Brasshaven Scene screenshot artifacts (16691793491): narrow fixed omnibox overlays content and wilderness actions in the full-page capture; work displayed secondary inactive map/movement. Follow-up uses actual Edrin guild entrance fixture, checks outdoor vendor approach/leave, guards entrance narration by requiresEntry, removes irrelevant exploration column during Scene travel/work, puts narrow command box in document flow, adds actual Playwright trial-click and focus checks for each contextual control. No domain authority, schema, data or version change. Fresh exact-head Check/R1/R2 and visual retest pending; no local runtime due to unavailable GitHub DNS. Duskcap schedule preserved. No C1/T1 or maturity promotion.


S6 closed at representative E2/E3 on runtime `aedcf4b1056d5515d6a3127fa7b8d285228ced21`: Check [49154107876](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/49154107876) PASS 954/954 plus audit/census/benchmarks; R1 [49154107966](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/49154107966) PASS; R2 [49154107929](https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/49154107929) Brasshaven PASS, Thornwall all six Scene modes PASS but manufacturing blocked at inactive Duskcap. Both viewport sizes passed actual action trial-click/focus and zero overflow. Manually inspected new Brasshaven artifact 16693271269 against prior captures: narrow command overlay and inactive work map resolved. No E4, phase promotion or new simulation authority. R4.4b is next, T1 gated; S7 remains authority-dependent.
