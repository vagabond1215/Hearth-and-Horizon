import { RESEARCH_LEARNING_UNITS } from '../data/researchLearningUnits.js';
import { MANUFACTURING_RELATIONSHIPS as catalog, getManufacturingRecipeRelationship, lineage } from '../data/manufacturingRelationships.js';

// Explicit operations only. Instruction demands (including coordination and
// material assessment) do not establish what was actually performed.
// Persisted IDs remain valid independently of changes in recipe coverage.
const techniques = new Set([
    'smithing-thermal-control', 'smithing-precision-shaping',
    'cooking-thermal-control', 'cooking-ingredient-preparation',
]);
const applications = {
    'process-redstone-copper-ingot': ['smithing-thermal-control'],
    'craft-bronze-sword': ['smithing-precision-shaping'],
    'cook-silverfin-sweetroot-stew': ['cooking-thermal-control'],
    'cook-starfen-fen-duck': ['cooking-ingredient-preparation', 'cooking-thermal-control'],
};

export function createManufacturingProgression() {
    return { version: 2, subjects: {}, specialties: {}, techniques: {} };
}

function map(value) {
    return value !== null && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype;
}

function validCounts(records, known, field) {
    return map(records) && Object.entries(records).every(([id, entry]) =>
        known(id) && map(entry) && Object.keys(entry).length === 1 && Object.hasOwn(entry, field)
        && Number.isSafeInteger(entry[field]) && entry[field] >= 0);
}

function coverage(trade, records, id) {
    return Object.entries(records).reduce((sum, [direct, entry]) =>
        sum + (lineage(trade, direct).includes(id) ? entry.completedOperations : 0), 0);
}

export function validateManufacturingProgression(record) {
    if (!map(record) || record.version !== 2 || Object.keys(record).length !== 4
        || !['version', 'subjects', 'specialties', 'techniques'].every(key => Object.hasOwn(record, key))) {
        return ['expected version 2 with subjects, specialties and techniques'];
    }
    const issues = [];
    if (!map(record.subjects) || !Object.entries(record.subjects).every(([id, entry]) =>
        Object.hasOwn(catalog.subjects, id) && map(entry) && Object.keys(entry).length === 3
        && Number.isSafeInteger(entry.score) && entry.score >= 0 && entry.score <= 10000
        && Array.isArray(entry.completedUnitIds) && entry.completedStudies === entry.completedUnitIds.length
        && new Set(entry.completedUnitIds).size === entry.completedStudies
        && entry.completedUnitIds.every(key => RESEARCH_LEARNING_UNITS.some(unit => unit.id === key && unit.subjectId === id)))) {
        issues.push('subjects invalid');
    }
    if (!validCounts(record.techniques, id => techniques.has(id), 'completedApplications')) issues.push('techniques invalid');
    if (!map(record.specialties)) issues.push('specialties invalid');
    else for (const [id, records] of Object.entries(record.specialties)) {
        const trade = catalog.trades[id];
        if (!Object.hasOwn(catalog.trades, id)
            || !validCounts(records, key => Object.hasOwn(trade.specialties, key), 'completedOperations')
            || Object.keys(trade.specialties).some(key => !Number.isSafeInteger(coverage(trade, records, key)))) {
            issues.push(`specialties.${id} invalid`);
        }
    }
    return issues;
}

function increment(records, ids, field) {
    const next = { ...records };
    for (const id of new Set(ids)) next[id] = { [field]: (records[id]?.[field] ?? 0) + 1 };
    return next;
}

// A unit, not an edition copy or recipe anchor, identifies one study event.
export function afterSubjectStudy(record, unitId, sourceId, recipeId) {
    const unit = RESEARCH_LEARNING_UNITS.find(entry => entry.id === unitId);
    if (!unit || validateManufacturingProgression(record).length
        || !unit.coverage.some(anchor => anchor.sourceId === sourceId && anchor.recipeId === recipeId)
        || !getManufacturingRecipeRelationship(recipeId)?.subjectIds.includes(unit.subjectId)) return null;
    const previous = record.subjects[unit.subjectId];
    const ids = previous?.completedUnitIds ?? [];
    const score = previous?.score ?? 0;
    if (ids.includes(unit.id) || score >= unit.ceiling) return null;
    const entry = {
        completedStudies: ids.length + 1,
        completedUnitIds: [...ids, unit.id],
        score: Math.min(unit.ceiling, score + unit.gain),
    };
    return { ...record, subjects: { ...record.subjects, [unit.subjectId]: entry } };
}

// Only production resolution commits this transition, once per work record.
export function afterManufacturingOperation(record, recipeId) {
    if (validateManufacturingProgression(record).length) return null;
    const relation = getManufacturingRecipeRelationship(recipeId);
    if (!relation) return record;
    const { tradeId, specialtyId } = relation;
    const direct = increment(record.specialties[tradeId] ?? {}, [specialtyId], 'completedOperations');
    const next = {
        ...record,
        specialties: { ...record.specialties, [tradeId]: direct },
        techniques: increment(record.techniques, applications[recipeId] ?? [], 'completedApplications'),
    };
    return validateManufacturingProgression(next).length ? null : next;
}

export function readManufacturingEvidence(record, recipeId) {
    const relation = getManufacturingRecipeRelationship(recipeId);
    if (!relation || validateManufacturingProgression(record).length) return null;
    const { tradeId, specialtyIds, subjectIds } = relation;
    const direct = record.specialties[tradeId] ?? {};
    const project = (ids, read) => Object.freeze(Object.fromEntries(ids.map(id => [id, read(id)])));
    return Object.freeze({
        scores: project(subjectIds, id => record.subjects[id]?.score ?? 0),
        studies: project(subjectIds, id => record.subjects[id]?.completedStudies ?? 0),
        // Each row includes its descendants. Never sum overlapping rows.
        operations: project(specialtyIds, id => coverage(catalog.trades[tradeId], direct, id)),
        applications: applications[recipeId]
            ? project(applications[recipeId], id => record.techniques[id]?.completedApplications ?? 0) : null,
    });
}
