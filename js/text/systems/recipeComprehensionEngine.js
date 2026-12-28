import { readManufacturingEvidence } from './manufacturingProgression.js';
import { projectRecipeCompetence } from './recipeCompetenceEngine.js';
import { evaluateRecipeComprehension } from './recipeComprehensionPolicy.js';
import { projectInstructionSourceEvidence } from '../data/manufacturingInstructionSources.js';
import { getManufacturingInstructionProfile } from '../data/manufacturingInstructionProfiles.js';
import { getProductionDefinition } from '../data/productionCatalog.js';
import { getManufacturingRecipeRelationship } from '../data/manufacturingRelationships.js';
import { getWorkProficiency } from './workProficiencyEngine.js';
import { calculateAttributes } from './statEngine.js';
import { listRecipeAwareness } from './recipeAvailabilityEngine.js';

// Evidence only: no comprehension thresholds, learning grants or execution permissions.
export function getRecipeComprehensionEvidence(state, recipeId) {
    if (!state?.player || !getProductionDefinition(recipeId)) return null;
    const awareness = listRecipeAwareness(state).find(entry => entry.recipeId === recipeId);
    if (!awareness) return null;
    const definition = getProductionDefinition(recipeId);
    const relationship = getManufacturingRecipeRelationship(recipeId);
    const player = state.player;
    const practice = readManufacturingEvidence(player.progression?.manufacturingProgression, recipeId);
    const profile = getManufacturingInstructionProfile(recipeId);
    // Stat synchronization assigns statState on its argument, not on nested records.
    const intelligence = calculateAttributes({ ...player }).int;
    const proficiencyId = definition.proficiencyId;
    const tradeProficiencyId = relationship?.tradeProficiencyId ?? null;
    return Object.freeze({
        recipeId, awareness, relationship, intelligence,
        // Existing authored requirement is execution evidence, not a comprehension threshold.
        minimumOperationProficiency: definition.minProficiency ?? null,
        operationProficiency: Object.freeze({ id: proficiencyId, value: getWorkProficiency(player, proficiencyId, { readOnly: true }) }),
        tradeProficiency: tradeProficiencyId === null ? null : Object.freeze({
            id: tradeProficiencyId, value: getWorkProficiency(player, tradeProficiencyId, { readOnly: true }),
        }),
        // Missing models are unknown, not zero competence.
        theoreticalKnowledge: practice?.studies ?? null,
        subjectScores: practice?.scores ?? null,
        specializationExperience: practice?.operations ?? null,
        techniqueExperience: practice?.applications ?? null,
        recipeComplexity: profile?.complexity ?? null,
        techniqueDemands: profile?.techniqueDemands ?? null,
        instructionQuality: null, // No aggregate across different sources.
        instructionSources: projectInstructionSourceEvidence(recipeId, awareness.sources),
        comprehension: 'unevaluated',
    });
}

// Read-only composed preview; production eligibility remains unchanged.
export function getRecipeComprehensionPreview(state, recipeId) {
    const evidence = getRecipeComprehensionEvidence(state, recipeId);
    if (!evidence) return null;
    const competence = projectRecipeCompetence(evidence);
    return Object.freeze({ evidence, competence, decision: evaluateRecipeComprehension(evidence, competence.assessments) });
}
