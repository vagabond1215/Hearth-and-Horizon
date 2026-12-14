// T1: explicit classifications of existing operations and installed capabilities.
// Unclassified recipes deliberately retain their existing station contract until T2.
import { getPointOfInterest } from './pointsOfInterest.js';
import { getFurniture } from './homeFurnishings.js';

export const TRADE_WORKSHOP_CATALOG_VERSION = 6;
const freeze = value => {
    if (value && typeof value === 'object' && !Object.isFrozen(value)) {
        Object.values(value).forEach(freeze);
        Object.freeze(value);
    }
    return value;
};

export const TRADE_DEFINITIONS = freeze({
    smithing: { name: 'Smithing', family: 'manufacturing', practitioner: 'Smith', branches: { smelting: 'Smelting' }, focuses: { 'silver-refining': 'Silver refining', copper: 'Copper', recycling: 'Recycling' } },
    jewelcraft: { name: 'Jewelcraft', family: 'manufacturing', practitioner: 'Jeweler', branches: { gemcutting: 'Gemcutting' }, focuses: { 'gem-setting': 'Gem setting' } },
    carpentry: { name: 'Carpentry', family: 'manufacturing', practitioner: 'Carpenter', branches: { timberworking: 'Timberworking' }, focuses: { joinery: 'Joinery', 'resin-finishing': 'Resin finishing', 'field-gear': 'Field gear', 'road-repair-stock': 'Road repair stock' } },
    leatherworking: { name: 'Leatherworking', family: 'manufacturing', practitioner: 'Leatherworker', branches: { tanning: 'Tanning' }, focuses: { 'hide-binding': 'Hide binding', 'field-gear': 'Field gear', garments: 'Garments', 'weatherproof-gear': 'Weatherproof gear' } },
    building: { name: 'Building', family: 'development', practitioner: 'Builder', branches: { surveying: 'Surveying', 'site-preparation': 'Site preparation' }, focuses: { residential: 'Residential' } },
});

export const FACILITY_GRADES = freeze(['Hand crafting', 'Field workshop', 'Apprentice workshop', 'Journeyman workshop', 'Master workshop', 'Grandmaster facility']);
export const FACILITY_CAPABILITIES = freeze({
    'metal-heating-shaping': { name: 'Metal heating and shaping', tradeIds: ['smithing'] },
    'crucible-melting': { name: 'Crucible melting', tradeIds: ['smithing'] },
    'metal-recovery': { name: 'Metal recovery', tradeIds: ['smithing'] },
    'wire-drawing': { name: 'Wire drawing', tradeIds: ['smithing'] },
    'controlled-refining': { name: 'Controlled refining', tradeIds: ['smithing'] },
    'precision-setting': { name: 'Precision setting', tradeIds: ['jewelcraft'] },
    'stone-polishing': { name: 'Stone polishing', tradeIds: ['jewelcraft'] },
    'timber-shaping': { name: 'Timber shaping', tradeIds: ['carpentry'] },
    'resin-heating': { name: 'Resin heating', tradeIds: ['carpentry'] },
    'wood-sealing': { name: 'Wood sealing', tradeIds: ['carpentry'] },
    'repair-stock-assembly': { name: 'Repair stock assembly', tradeIds: ['carpentry'] },
    'composite-fitting': { name: 'Composite fitting', tradeIds: ['carpentry'] },
    'weatherproof-assembly': { name: 'Weatherproof assembly', tradeIds: ['leatherworking'] },
    'hide-curing': { name: 'Hide curing', tradeIds: ['leatherworking'] },
    'tanning-vats': { name: 'Tanning vats', tradeIds: ['leatherworking'] },
    'leather-stitching': { name: 'Leather stitching', tradeIds: ['leatherworking'] },
});

function operation(tradeId, branchId, focusId, proficiencyId, minGrade, capabilityIds) {
    return { classification: 'pilot', tradeId, branchId, focusId, proficiencyId, minGrade, capabilityIds };
}

export const PILOT_PRODUCTION_OPERATIONS = freeze({
    'process-redstone-copper-ingot': operation('smithing', 'smelting', 'copper', 'metalworking', 2, ['crucible-melting']),
    'craft-copper-trail-clasp': operation('smithing', null, 'copper', 'metalworking', 2, ['metal-heating-shaping']),
    'salvage-copper-trail-clasp': operation('smithing', 'smelting', 'recycling', 'salvage', 2, ['metal-recovery']),
    'process-copper-scrap-remelt': operation('smithing', 'smelting', 'recycling', 'metalworking', 2, ['crucible-melting']),
    'process-material-copper-wire': operation('smithing', null, 'copper', 'metalworking', 3, ['wire-drawing']),
    'process-material-silver-ingot': operation('smithing', 'smelting', 'silver-refining', 'metalworking', 3, ['controlled-refining']),
    'craft-material-silver-setting-kit': operation('jewelcraft', null, 'gem-setting', 'metalworking', 3, ['precision-setting']),
    'process-ironspine-polished-cloud-quartz': operation('jewelcraft', 'gemcutting', null, 'crafting', 2, ['stone-polishing']),
    'craft-material-oak-plank': operation('carpentry', 'timberworking', null, 'crafting', 2, ['timber-shaping']),
    'craft-material-maple-fine-board': operation('carpentry', 'timberworking', null, 'crafting', 3, ['timber-shaping']),
    'craft-elderwood-hide-binding': operation('leatherworking', 'tanning', 'hide-binding', 'crafting', 2, ['hide-curing']),
    'process-elderwood-tanned-hide': operation('leatherworking', 'tanning', null, 'crafting', 2, ['tanning-vats']),
    'craft-elderwood-forester-gloves': operation('leatherworking', null, 'field-gear', 'crafting', 2, ['leather-stitching']),
    'craft-leather-vest': operation('leatherworking', null, 'garments', 'crafting', 2, ['leather-stitching']),
    'craft-leather-trousers': operation('leatherworking', null, 'garments', 'crafting', 2, ['leather-stitching']),
    'craft-elderwood-resin-board': operation('carpentry', 'timberworking', 'resin-finishing', 'crafting', 2, ['wood-sealing']),
    'process-elderwood-resin-pitch': operation('carpentry', 'timberworking', 'resin-finishing', 'crafting', 2, ['resin-heating']),
    'craft-elderwood-trail-repair-bundle': operation('carpentry', null, 'road-repair-stock', 'crafting', 2, ['repair-stock-assembly']),
    'craft-elderwood-hunters-bracer': operation('carpentry', null, 'field-gear', 'crafting', 2, ['timber-shaping', 'composite-fitting']),
    'craft-elderwood-waywarden-mantle': operation('leatherworking', null, 'weatherproof-gear', 'crafting', 2, ['leather-stitching', 'weatherproof-assembly']),
});
const UNCLASSIFIED = Object.freeze({ classification: 'unclassified' });
export function getProductionTradeOperation(processId) {
    return Object.hasOwn(PILOT_PRODUCTION_OPERATIONS, processId) ? PILOT_PRODUCTION_OPERATIONS[processId] : UNCLASSIFIED;
}

export const PILOT_PROJECT_OPERATIONS = freeze({
    'home.infrastructure.joiners-workbench': { classification: 'pilot', tradeId: 'building', branchId: null, focusId: 'residential', owner: 'project', proficiencyId: null },
    'home.infrastructure.storage-chest': { classification: 'pilot', tradeId: 'building', branchId: null, focusId: 'residential', owner: 'project', proficiencyId: null },
});
export function getProjectTradeOperation(projectKind) {
    return Object.hasOwn(PILOT_PROJECT_OPERATIONS, projectKind) ? PILOT_PROJECT_OPERATIONS[projectKind] : UNCLASSIFIED;
}

function facility(id, name, grade, capabilityIds) {
    return { id, name, grade, capabilityIds, tradeIds: [...new Set(capabilityIds.flatMap(id => FACILITY_CAPABILITIES[id].tradeIds))] };
}

// A facility is an explicitly selected existing installation, not a grant from a generic POI tag.
export const POI_FACILITIES = freeze({
    'poi-sandoria-n-mevreauche': facility('facility-crownward-smithy', 'Crownward Smithy', 2, ['metal-heating-shaping', 'crucible-melting', 'metal-recovery']),
    'poi-bastok-markets-reinberta': facility('facility-market-ring-fine-metal', 'Market Ring Fine-Metal Studio', 4, ['metal-heating-shaping', 'crucible-melting', 'metal-recovery', 'wire-drawing', 'precision-setting', 'stone-polishing']),
    'poi-metalworks-cid': facility('facility-foundry-hall-metallurgy', 'Foundry Hall Metallurgy Works', 3, ['metal-heating-shaping', 'crucible-melting', 'metal-recovery', 'controlled-refining']),
    'poi-sandoria-n-cheupirudaux': facility('facility-crownward-woodshop', 'Crownward Woodshop', 3, ['timber-shaping', 'resin-heating', 'wood-sealing', 'repair-stock-assembly', 'composite-fitting']),
    'poi-oldbough-workyard': facility('facility-oldbough-workyard', 'Oldbough Workyard', 2, ['timber-shaping', 'resin-heating', 'wood-sealing', 'repair-stock-assembly', 'composite-fitting']),
    'poi-headwater-riverworks-yard': facility('facility-headwater-riverworks', 'Headwater Riverworks Yard', 2, ['timber-shaping', 'hide-curing', 'tanning-vats', 'repair-stock-assembly']),
    'poi-sandoria-s-faulpie': facility('facility-southgate-tannery', 'Southgate Tannery', 2, ['hide-curing', 'tanning-vats', 'leather-stitching', 'weatherproof-assembly']),
    'poi-lantern-sump-lampworks': facility('facility-lantern-sump-lap-bench', 'Lantern Sump Polishing Bench', 2, ['stone-polishing']),
    'poi-ironspine-common-hearth': facility('facility-ironspine-survey-bench', 'Ironspine Common Repair Bench', 2, ['stone-polishing']),
});
export const FURNITURE_FACILITIES = freeze({
    'joiners-workbench': facility('facility-home-joiners-bench', "Joiner's Workbench", 2, ['timber-shaping', 'wood-sealing']),
});

export function getPoiFacility(poiId) {
    return Object.hasOwn(POI_FACILITIES, poiId) ? POI_FACILITIES[poiId] : null;
}
export function getFurnitureFacility(furnitureId) {
    return Object.hasOwn(FURNITURE_FACILITIES, furnitureId) ? FURNITURE_FACILITIES[furnitureId] : null;
}
export function facilityMatchesOperation(facility, operation) {
    return Boolean(facility && operation?.classification === 'pilot' &&
        facility.grade >= operation.minGrade && facility.tradeIds.includes(operation.tradeId) &&
        operation.capabilityIds.every(id => facility.capabilityIds.includes(id)));
}

export function describeTradeOperation(operation) {
    if (operation?.classification !== 'pilot') return null;
    const trade = TRADE_DEFINITIONS[operation.tradeId];
    return [trade.name, trade.branches[operation.branchId], trade.focuses[operation.focusId]].filter(Boolean).join(' · ');
}

export function validateTradeWorkshopCatalog(productionDefinitions, homeDefinitions = null) {
    const issues = [];
    const production = new Map(productionDefinitions.map(def => [def.id, def]));
    const facilities = [...Object.values(POI_FACILITIES), ...Object.values(FURNITURE_FACILITIES)];
    const facilityIds = new Set();
    for (const [id] of Object.entries(POI_FACILITIES)) if (!getPointOfInterest(id)) issues.push('Unknown facility POI ' + id);
    for (const [id] of Object.entries(FURNITURE_FACILITIES)) if (!getFurniture(id)) issues.push('Unknown facility furniture ' + id);
    for (const entry of facilities) {
        if (facilityIds.has(entry.id)) issues.push('Duplicate facility ' + entry.id);
        facilityIds.add(entry.id);
        if (!Number.isInteger(entry.grade) || !FACILITY_GRADES[entry.grade]) issues.push('Invalid grade ' + entry.id);
        for (const id of entry.capabilityIds) if (!Object.hasOwn(FACILITY_CAPABILITIES, id)) issues.push('Unknown capability ' + id);
    }
    for (const [id, operation] of Object.entries(PILOT_PRODUCTION_OPERATIONS)) {
        const recipe = production.get(id);
        if (!recipe) issues.push('Unknown pilot recipe ' + id);
        else if (recipe.proficiencyId !== operation.proficiencyId) issues.push('Pilot proficiency mismatch ' + id);
        issues.push(...validateOperation(id, operation, 'manufacturing'));
        if (!Number.isInteger(operation.minGrade) || !FACILITY_GRADES[operation.minGrade]) issues.push('Invalid minimum grade ' + id);
        for (const cap of operation.capabilityIds) if (!FACILITY_CAPABILITIES[cap]?.tradeIds.includes(operation.tradeId)) issues.push('Invalid trade capability ' + id + ': ' + cap);
        if (!facilities.some(entry => facilityMatchesOperation(entry, operation))) issues.push('No capable facility for ' + id);
    }
    for (const [id, operation] of Object.entries(PILOT_PROJECT_OPERATIONS)) {
        issues.push(...validateOperation(id, operation, 'development'));
        if (operation.owner !== 'project' || operation.proficiencyId !== null) issues.push('Builder project must retain existing project owner ' + id);
        if (homeDefinitions && !homeDefinitions.some(def => def.projectKind === id)) issues.push('Unknown Builder project ' + id);
    }
    return issues;
}

function validateOperation(id, operation, family) {
    const trade = TRADE_DEFINITIONS[operation.tradeId];
    if (!trade || trade.family !== family) return ['Invalid trade for ' + id];
    const issues = [];
    if (operation.branchId !== null && !Object.hasOwn(trade.branches, operation.branchId)) issues.push('Invalid branch ' + id);
    if (operation.focusId !== null && !Object.hasOwn(trade.focuses, operation.focusId)) issues.push('Invalid focus ' + id);
    return issues;
}
