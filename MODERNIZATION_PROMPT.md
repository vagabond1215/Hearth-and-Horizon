# Repository modernization work order — Hearth-and-Horizon

**Closed locally on 2026-12-22 (M0–M6).** SAFE_PARTIAL describes the publication boundary. The original order below is retained for provenance and has no standing priority. No automatic follow-on work. See [decisions and debt](docs/EXECUTION_PIPELINE.md#decisions-and-debt) and the [handoff](docs/THREAD_HANDOFF.md).

## Adoption record

The Template conventions adopted here are those specified by this repository's modernization order and [owner decision](docs/MODERNIZATION_OWNER_DECISION_20261220.md). No external Template revision is pinned or certified. No external project state was imported.

| Convention | Local application and limits |
|---|---|
| One owner per fact | AGENTS governs execution, the profile exposes machine-readable fields, the pipeline owns selection and decisions, and the handoff records evidence. The roadmap owns acceptance. |
| Maturity by evidence | The System Catalog links stable manifest keys to consumers, saved state, tests, gaps and acceptance targets. Keep the local E0–E5 ladder and separate assisted scenarios. A separate maturity registry would duplicate these records. |
| Versions and lifecycle | Retain the accepted 0.1–1.0 SemVer progression and independent schema, data and benchmark revisions. The historical 0.9 series stays historical. No retroactive tags or compatibility pledge. |
| Work authorization | Explicit sequences share the existing session limit and per-unit validation. Direct local main remains the pre-alpha default. Protected release review and deployment automation remain deferred until stabilization and publication decisions. |
| Validation and resource use | Keep the dependency-free Node audit inside the existing Check sequence. Reuse the lifecycle guard and Benchmark 3. No new CI suite, generic policy parser or hard performance budget without demonstrated need and repeatable measurements. |
| Omitted operational modules | The current game uses local browser storage. Hosted account operations and service incident tooling lack a production service to operate. Supported-save migration tooling awaits a compatibility decision. Release rehearsal and rollback remain roadmap gates. |

Reusable lesson for a separately authorized standards review: distinguish checkout normalization from artifact changes, and test current summaries separately from historical records. No propagation is authorized.

## Archived work order

## Scope and safe-entry gate

Work only in `vagabond1215/Hearth-and-Horizon` (https://github.com/vagabond1215/Hearth-and-Horizon). Verify the live default branch, exact head, local root/worktrees, active work orders, outstanding validation, recovery/integration/deployment state and current authorities before edits. Follow existing branch and approval policy. Template (https://github.com/vagabond1215/Template) is an explicitly identified read-only standards reference, not live execution authority; never mutate another repository or import its project state. For Template itself, maintain its local standards and use other repositories only as explicitly authorized read-only evidence.

Modernization takes priority before further routine work **only if it can be completed without damaging or interrupting the current process chain**. Classify SAFE_NOW, SAFE_PARTIAL, or DEFERRED with evidence. Preserve active execution, dirty worktrees, exact validation targets, recovery branches, pending approvals, migration and publication chains. If unsafe, continue only already-authorized work to the nearest safe checkpoint; do not bypass an approval or invent authorization. Record the blocker and revisit modernization at that checkpoint. Inspection-only requests remain read-only. Ask before switching to a token-consuming model; use the least-powerful capable executor.

## Common modernization

1. Read current local instructions, profile, state, handoff, roadmap, design/architecture, version and validation authorities as applicable. Compare against the current Template standard and adopted version; identify existing coverage, actual gaps, intentional exceptions and obsolete duplication. Do not repeat completed investigations without material reason.
2. Separate permanent operating policy, current state, immediate handoff, product/version authority, roadmap, canonical design, work orders, maturity/debt/decisions and historical evidence. Reuse existing files; one owner per fact. Keep AGENTS concise and startup task-sensitive. Scale controls to actual project complexity; justify omitted modules.
3. Establish an evidence-backed technical or content baseline from actual source/data/runtime/tests where applicable. Track meaningful systems, owners, consumers, dependencies, requirements/design/content/runtime/UI/persistence/validation/release maturity, limitations, debt, milestone and next acceptance criteria. Use Template maturity conventions where compatible; do not infer implementation from documentation or counts.
4. Reconcile authoritative product/build versions and independent compatibility/schema/content versions where applicable. Preserve accepted lifecycle meanings and releases; no invented tags, retroactive releases or phase advancement. Escalate material version-policy conflicts.
5. Consolidate existing roadmap and dependency-ordered milestones, acceptance criteria, performance, deferred scope and release readiness as appropriate. No speculative dates or parallel authorities.
6. Distinguish proposed, authorized, active, blocked, implemented, validated, accepted and closed work; preserve local approval gates. Track unresolved decisions and debt. Routine authorized work need not seek repeated approval, but this prompt does not authorize product changes.
7. Reconcile lightweight governance validation, authority links, state/version consistency, evidence and authorization. Preserve executor-neutral evidence, exact validation identity and CI resource conservation; never weaken tests or claim unexecuted validation. Rerun required checks if validation inputs change.
8. Record adopted standards/modules, local exceptions and reusable lessons for a separately authorized Template work order. Do not automatically propagate changes.

## Repository-specific focus

Preserve the 0.1 Integrated Prototype rebaseline, execution pipeline and current bounded queue. First Playable is not accepted; retain fresh-profile browser and independent human evidence requirements, original-world/content policy and owner phase approval. Reconcile roadmap, versioning, runtime/content maturity and performance/resource gates without reopening historical queues.

## Completion

Use bounded coherent documentation/governance changes only when safe and authorized; preserve history and existing process chains. No product implementation, destructive actions, dependency upgrades, external repository changes, release or lifecycle advancement under this assignment. Report exact commits, checks actually run, unresolved decisions, safe-entry classification, deferred items and next bounded work order. Reconcile the local continuation note when completed; do not leave a perpetual modernization gate. If blocked, retain the pending note and precise resumption checkpoint.

## Owner-confirmed project direction (2026-12-20)

Read [the owner decision record](docs/MODERNIZATION_OWNER_DECISION_20261220.md) before implementing modernization. Reconcile it into existing canonical authorities at safe entry; preserve current gates and defer unanswered decisions.
