// Pure planning contract. No clock, task ownership, world state, or outcome resolution.
export const ACTIVITY_CHECKPOINT_PLAN_VERSION = 1;
export const MAX_ACTIVITY_CHECKPOINTS = 64;
export const LOCALITY_CHECKPOINT_POLICIES = Object.freeze({
    observe: Object.freeze({ minimum: 1, maximum: 2 }),
    wander: Object.freeze({ minimum: 2, maximum: 4 }),
    retrace: Object.freeze({ minimum: 2, maximum: 3 }),
});
const positive = value => Number.isSafeInteger(value) && value > 0;
const validId = value => typeof value === 'string' && value.length > 0 && value.length <= 256 && value.trim() === value;
const validSeed = value => validId(value) || Number.isSafeInteger(value);
const validFamily = value => validId(value) && /^[a-z][a-z0-9.-]*$/.test(value);

// Explicit stable streams; not a substitute for domain-owned outcome RNG.
export function checkpointRoll(seed, stream, index = 0) {
    if (!validSeed(seed) || !validId(stream) || !Number.isSafeInteger(index) || index < 0) {
        throw new TypeError('Invalid checkpoint random stream');
    }
    const input = JSON.stringify(['activity-checkpoint-v1', seed, stream, index]);
    let hash = 2166136261;
    for (let i = 0; i < input.length; i++) {
        hash ^= input.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }
    // Avalanche adjacent stream/index inputs before mapping to [0, 1).
    hash ^= hash >>> 16;
    hash = Math.imul(hash, 0x85ebca6b);
    hash ^= hash >>> 13;
    hash = Math.imul(hash, 0xc2b2ae35);
    hash ^= hash >>> 16;
    return (hash >>> 0) / 4294967296;
}

export function createActivityCheckpointPlan({
    sequenceId, activityKind, durationSeconds, seed, minimum, maximum,
    intermediateFamily = 'ambient', finalFamily = 'domain-resolution',
} = {}) {
    if (!validId(sequenceId) || !validFamily(activityKind) || !positive(durationSeconds) || !validSeed(seed)
        || !positive(minimum) || !positive(maximum) || minimum > maximum || maximum > MAX_ACTIVITY_CHECKPOINTS
        || !validFamily(intermediateFamily) || !validFamily(finalFamily)) {
        throw new TypeError('Invalid activity checkpoint plan definition');
    }
    const requestedCount = minimum + Math.floor(checkpointRoll(seed, 'count') * (maximum - minimum + 1));
    // A positive integer duration cannot contain more unique second boundaries than seconds.
    const count = Math.min(requestedCount, durationSeconds);
    const checkpoints = [];
    for (let i = 0; i < count; i++) {
        const final = i === count - 1;
        // Partition into non-overlapping integer windows; jitter only within each window.
        // BigInt prevents rounding overflow for safe-integer durations.
        const lower = Number(BigInt(i) * BigInt(durationSeconds) / BigInt(count)) + 1;
        const upper = Number(BigInt(i + 1) * BigInt(durationSeconds) / BigInt(count));
        const offsetSeconds = final ? durationSeconds :
            lower + Math.floor(checkpointRoll(seed, 'offset', i) * (upper - lower + 1));
        checkpoints.push(Object.freeze({
            id: sequenceId + ':checkpoint:' + (i + 1),
            offsetSeconds, kind: final ? 'final' : 'intermediate',
            eventFamily: final ? finalFamily : intermediateFamily,
        }));
    }
    return Object.freeze({
        version: ACTIVITY_CHECKPOINT_PLAN_VERSION, sequenceId, activityKind, durationSeconds, seed,
        checkpoints: Object.freeze(checkpoints),
    });
}

export function createLocalityCheckpointPlan({ sequenceId, activityKind, durationSeconds, seed } = {}) {
    if (!Object.hasOwn(LOCALITY_CHECKPOINT_POLICIES, activityKind)) throw new TypeError('Unknown locality checkpoint activity');
    return createActivityCheckpointPlan({
        sequenceId, activityKind, durationSeconds, seed, ...LOCALITY_CHECKPOINT_POLICIES[activityKind],
        intermediateFamily: 'ambient', finalFamily: 'locality-resolution',
    });
}

// Validate untrusted serialized plans without reconstructing or rerolling them.
export function validateActivityCheckpointPlan(plan) {
    const issues = [];
    if (!plan || typeof plan !== 'object' || Array.isArray(plan)) return ['Expected activity checkpoint plan'];
    if (plan.version !== ACTIVITY_CHECKPOINT_PLAN_VERSION) issues.push('Unsupported plan version');
    if (!validId(plan.sequenceId) || !validFamily(plan.activityKind) || !positive(plan.durationSeconds) || !validSeed(plan.seed)) {
        issues.push('Invalid plan identity, duration or seed');
    }
    const entries = plan.checkpoints;
    if (!Array.isArray(entries) || !entries.length || entries.length > MAX_ACTIVITY_CHECKPOINTS) {
        return [...issues, 'Invalid checkpoint count'];
    }
    let previous = 0;
    entries.forEach((entry, i) => {
        const final = i === entries.length - 1;
        if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
            issues.push('Invalid checkpoint at index ' + i);
            return;
        }
        if (entry.id !== plan.sequenceId + ':checkpoint:' + (i + 1)
            || !positive(entry.offsetSeconds) || entry.offsetSeconds <= previous
            || entry.offsetSeconds > plan.durationSeconds || (final && entry.offsetSeconds !== plan.durationSeconds)
            || entry.kind !== (final ? 'final' : 'intermediate') || !validFamily(entry.eventFamily)) {
            issues.push('Invalid checkpoint at index ' + i);
        }
        previous = entry.offsetSeconds;
    });
    return issues;
}
