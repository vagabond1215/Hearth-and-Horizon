import { normalizeRecipeComplexity } from './manufacturingInstructionContract.js';

// Bounded authored pilot. These are descriptive demands, not execution gates.
// Technique labels describe demands; they do not establish a skill taxonomy.
const profiles = Object.freeze({
    'process-redstone-copper-ingot': profile('moderate', 'moderate', 'moderate', ['thermal-control', 'material-assessment']),
    'craft-bronze-sword': profile('moderate', 'high', 'high', ['thermal-control', 'precision-shaping', 'coordination']),
    'cook-silverfin-sweetroot-stew': profile('low', 'moderate', 'moderate', ['ingredient-preparation', 'thermal-control']),
    'cook-starfen-fen-duck': profile('low', 'moderate', 'moderate', ['ingredient-preparation', 'thermal-control', 'precision-cutting']),
});
function profile(conceptualDemand, proceduralDemand, practicalDemand, techniqueDemands) {
    return Object.freeze({
        complexity: normalizeRecipeComplexity({ conceptualDemand, proceduralDemand, practicalDemand }),
        techniqueDemands: Object.freeze(techniqueDemands),
    });
}
export function getManufacturingInstructionProfile(recipeId) {
    return Object.hasOwn(profiles, recipeId) ? profiles[recipeId] : null;
}
export function listManufacturingInstructionProfileIds() {
    return Object.freeze(Object.keys(profiles));
}
