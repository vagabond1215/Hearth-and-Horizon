import { getProductionDefinition } from '../data/productionCatalog.js';

// Pure evidence contract. Persistence and award authority are wired separately.
const fields = Object.freeze(['studySessions', 'successfulExecutions']);
export function emptyRecipeFamiliarity() {
    return Object.freeze({ studySessions: 0, successfulExecutions: 0 });
}
export function validateRecipeFamiliarity(records) {
    if (!records || typeof records !== 'object' || Array.isArray(records)) return ['recipeFamiliarity must be an object.'];
    const issues = [];
    for (const [id, record] of Object.entries(records)) {
        if (!getProductionDefinition(id)) issues.push('Unknown recipe: ' + id);
        if (!record || typeof record !== 'object' || Array.isArray(record)) {
            issues.push('Invalid familiarity record: ' + id);
            continue;
        }
        for (const field of fields) {
            if (!Number.isSafeInteger(record[field]) || record[field] < 0) issues.push('Invalid ' + field + ': ' + id);
        }
        if (Object.keys(record).some(field => !fields.includes(field))) issues.push('Unexpected familiarity field: ' + id);
    }
    return issues;
}

// Called only by authoritative production resolution, never by collection or projection.
export function recordSuccessfulRecipeExecution(state, id) {
    if (!getProductionDefinition(id) || !state?.player?.progression) return false;
    const progression = state.player.progression;
    const records = progression.recipeFamiliarity ?? {};
    const previous = Object.hasOwn(records, id) ? records[id] : emptyRecipeFamiliarity();
    progression.recipeFamiliarity = { ...records, [id]: {
        ...previous, successfulExecutions: Math.min(Number.MAX_SAFE_INTEGER, previous.successfulExecutions + 1),
    } };
    return true;
}
