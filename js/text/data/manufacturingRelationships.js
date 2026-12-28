// E.6A: read-only pilot relationships, not eligibility, XP or rank authority.
import { getProductionTradeOperation, TRADE_DEFINITIONS } from './tradeWorkshopCatalog.js';
import { recipeTrade } from './recipeTrades.js';

function freeze(value) {
    if (value && typeof value === 'object' && !Object.isFrozen(value)) {
        Object.values(value).forEach(freeze);
        Object.freeze(value);
    }
    return value;
}
const subject = name => ({ name });
const specialty = (name, kind, parentId, core, subjectIds) => ({ name, kind, parentId, core, subjectIds });

// A shared subject has one stable identity, even when relevant to multiple specialties.
// Pilot core membership is illustrative of the required breadth contract, not a complete syllabus.
export const MANUFACTURING_RELATIONSHIPS = freeze({
    subjects: {
        metallurgy: subject('Metallurgy'),
        'metal-thermal-control': subject('Metal thermal control'),
        'metal-recovery': subject('Metal recovery'),
        'metal-forming': subject('Metal forming'),
        'edge-geometry': subject('Edge geometry'),
        'armor-geometry': subject('Armor geometry'),
        'wire-forming': subject('Wire forming'),
        'food-safety': subject('Food safety'),
        'food-heat-control': subject('Culinary heat control'),
        'ingredient-preparation': subject('Ingredient preparation'),
        'grain-processing': subject('Grain processing'),
        'dough-structure': subject('Dough structure'),
        'moisture-control': subject('Food moisture control'),
        seasoning: subject('Seasoning'),
        'sauce-reduction': subject('Reduction'),
    },
    trades: {
        smithing: {
            proficiencyId: 'metalworking', classification: 'Metalworking', breadthComplete: false,
            specialties: {
                smelting: specialty('Smelting', 'branch', null, true, ['metallurgy', 'metal-thermal-control']),
                copper: specialty('Copper', 'subtype', 'smelting', false, ['metallurgy']),
                'silver-refining': specialty('Silver refining', 'subtype', 'smelting', false, ['metallurgy']),
                recycling: specialty('Recycling', 'subtype', 'smelting', true, ['metal-recovery']),
                forging: specialty('General forging', 'subtype', null, true, ['metallurgy', 'metal-thermal-control', 'metal-forming']),
                weaponsmithing: specialty('Weaponsmithing', 'subtype', 'forging', true, ['edge-geometry']),
                armorsmithing: specialty('Armorsmithing', 'subtype', 'forging', true, ['armor-geometry']),
                toolmaking: specialty('Toolmaking', 'subtype', 'forging', true, ['edge-geometry']),
                'wire-drawing': specialty('Wire drawing', 'subtype', null, false, ['metallurgy', 'metal-forming', 'wire-forming']),
            },
        },
        cooking: {
            proficiencyId: 'cooking', classification: 'Provisioning', breadthComplete: false,
            specialties: {
                'food-processing': specialty('Food processing', 'branch', null, true, ['food-safety', 'ingredient-preparation']),
                preservation: specialty('Preservation', 'subtype', 'food-processing', true, ['moisture-control']),
                milling: specialty('Milling', 'subtype', 'food-processing', false, ['grain-processing']),
                'prepared-meals': specialty('Prepared meals', 'subtype', null, true, ['food-safety', 'ingredient-preparation', 'food-heat-control', 'seasoning']),
                'meat-preparation': specialty('Meat preparation', 'subtype', 'prepared-meals', false, ['ingredient-preparation']),
                baking: specialty('Baking', 'subtype', null, true, ['food-safety', 'food-heat-control', 'dough-structure']),
                reduction: specialty('Reduction', 'subtype', null, false, ['food-safety', 'food-heat-control', 'sauce-reduction']),
            },
        },
    },
    // Explicit recipe mapping; never infer occupational ownership from an old proficiency alone.
    recipes: {
        'process-redstone-copper-ingot': { tradeId: 'smithing', specialtyId: 'copper', proficiencyId: 'metalworking' },
        'process-material-silver-ingot': { tradeId: 'smithing', specialtyId: 'silver-refining', proficiencyId: 'metalworking' },
        'process-copper-scrap-remelt': { tradeId: 'smithing', specialtyId: 'recycling', proficiencyId: 'metalworking' },
        'salvage-copper-trail-clasp': { tradeId: 'smithing', specialtyId: 'recycling', proficiencyId: 'salvage' },
        'craft-copper-trail-clasp': { tradeId: 'smithing', specialtyId: 'forging', proficiencyId: 'metalworking' },
        'process-material-copper-wire': { tradeId: 'smithing', specialtyId: 'wire-drawing', proficiencyId: 'metalworking' },
        'craft-bronze-sword': { tradeId: 'smithing', specialtyId: 'weaponsmithing', proficiencyId: 'metalworking' },
        'craft-bronze-cap': { tradeId: 'smithing', specialtyId: 'armorsmithing', proficiencyId: 'metalworking' },
        'craft-field-knife': { tradeId: 'smithing', specialtyId: 'toolmaking', proficiencyId: 'metalworking' },
        'cook-silverfin-sweetroot-stew': { tradeId: 'cooking', specialtyId: 'prepared-meals', proficiencyId: 'cooking' },
        'cook-starfen-fen-duck': { tradeId: 'cooking', specialtyId: 'meat-preparation', proficiencyId: 'cooking' },
        'process-crownfields-rye-flour': { tradeId: 'cooking', specialtyId: 'milling', proficiencyId: 'cooking' },
        'cook-crownfields-rye-loaf': { tradeId: 'cooking', specialtyId: 'baking', proficiencyId: 'cooking' },
        'process-waymeet-dry-whortleberries': { tradeId: 'cooking', specialtyId: 'preservation', proficiencyId: 'cooking' },
        'cook-material-silvermaple-syrup': { tradeId: 'cooking', specialtyId: 'reduction', proficiencyId: 'cooking' },
    },
});

const own = (record, id) => Object.hasOwn(record, id) ? record[id] : undefined;

export function lineage(trade, specialtyId) {
    const ids = [];
    let id = specialtyId;
    while (id !== null) {
        if (ids.includes(id) || !own(trade.specialties, id)) return null;
        ids.push(id);
        id = trade.specialties[id].parentId;
    }
    return ids;
}

export function getManufacturingRecipeRelationship(recipeId) {
    const entry = own(MANUFACTURING_RELATIONSHIPS.recipes, recipeId);
    if (!entry) return null;
    const trade = MANUFACTURING_RELATIONSHIPS.trades[entry.tradeId];
    const specialtyIds = lineage(trade, entry.specialtyId);
    return freeze({
        recipeId, tradeId: entry.tradeId, specialtyId: entry.specialtyId,
        currentProficiencyId: entry.proficiencyId, tradeProficiencyId: trade.proficiencyId,
        specialtyIds,
        subjectIds: [...new Set(specialtyIds.flatMap(id => trade.specialties[id].subjectIds))],
    });
}

// A shared subject is a candidate for transfer, never a grant of XP or recipe familiarity.
export function getSharedManufacturingSubjects(fromRecipeId, toRecipeId) {
    const from = getManufacturingRecipeRelationship(fromRecipeId);
    const to = getManufacturingRecipeRelationship(toRecipeId);
    return freeze(from && to ? from.subjectIds.filter(id => to.subjectIds.includes(id)) : []);
}

// Required membership only. No numeric minima, rank award or complete Master eligibility.
export function getMasterBreadthContract(tradeId) {
    const trade = own(MANUFACTURING_RELATIONSHIPS.trades, tradeId);
    if (!trade) return null;
    return freeze({
        tradeId, breadthComplete: trade.breadthComplete,
        requiredSpecialtyIds: Object.keys(trade.specialties).filter(id => trade.specialties[id].core),
        evidenceKinds: ['theoreticalKnowledge', 'practicalExperience'],
        requiresAdvancedOverallProficiency: true,
    });
}

export function validateManufacturingRelationships(definitions, catalog = MANUFACTURING_RELATIONSHIPS) {
    const issues = [];
    const recipes = new Map(definitions.map(definition => [definition.id, definition]));
    const stable = id => typeof id === 'string' && /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(id);
    for (const [id, value] of Object.entries(catalog.subjects)) {
        if (!stable(id) || !value.name) issues.push('Invalid manufacturing subject ' + id);
    }
    for (const [tradeId, trade] of Object.entries(catalog.trades)) {
        if (!stable(tradeId) || typeof trade.breadthComplete !== 'boolean') issues.push('Invalid manufacturing trade ' + tradeId);
        if (tradeId !== 'cooking' && !own(TRADE_DEFINITIONS, tradeId)) issues.push('Unknown manufacturing trade ' + tradeId);
        if (!Object.values(trade.specialties).some(value => value.core && value.kind === 'branch')) issues.push('Missing core branch ' + tradeId);
        for (const [id, value] of Object.entries(trade.specialties)) {
            const path = lineage(trade, id);
            if (!stable(id) || !value.name || !['branch', 'subtype'].includes(value.kind) || typeof value.core !== 'boolean') issues.push('Invalid manufacturing specialty ' + tradeId + '/' + id);
            if (!path || (value.kind === 'branch' && value.parentId !== null)) issues.push('Invalid manufacturing specialty lineage ' + tradeId + '/' + id);
            if (path && value.core && path.some(ancestor => !trade.specialties[ancestor].core)) issues.push('Core specialty under optional ancestor ' + tradeId + '/' + id);
            if (!Array.isArray(value.subjectIds) || !value.subjectIds.length || new Set(value.subjectIds).size !== value.subjectIds.length || value.subjectIds.some(subjectId => !own(catalog.subjects, subjectId))) issues.push('Invalid manufacturing subjects ' + tradeId + '/' + id);
        }
    }
    for (const [recipeId, entry] of Object.entries(catalog.recipes)) {
        const recipe = recipes.get(recipeId);
        const trade = own(catalog.trades, entry.tradeId);
        if (!recipe) { issues.push('Unknown manufacturing recipe ' + recipeId); continue; }
        if (!trade || !own(trade.specialties, entry.specialtyId)) { issues.push('Unknown recipe specialty ' + recipeId); continue; }
        if (recipe.proficiencyId !== entry.proficiencyId || recipeTrade(recipe).parent !== trade.classification) issues.push('Manufacturing recipe authority mismatch ' + recipeId);
        const operation = getProductionTradeOperation(recipeId);
        if (operation.classification === 'pilot' && (operation.tradeId !== entry.tradeId || (operation.branchId && !lineage(trade, entry.specialtyId)?.includes(operation.branchId)))) issues.push('Manufacturing operation authority mismatch ' + recipeId);
    }
    return issues;
}
