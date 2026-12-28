import { discoverAccessibleRecipes } from '../systems/recipeDiscoveryEngine.js';
import { createCanvasUiState } from './canvasInput.js';
import { normalizePursuitIds } from './scenePresentation.js';

export const PRIMARY_UI_VIEWS = Object.freeze(['scene', 'character', 'spellbook', 'journal', 'codex', 'craft', 'world']);

export const JOURNAL_SECTIONS = Object.freeze([
    Object.freeze({ id: 'all', label: 'All' }),
    Object.freeze({ id: 'commissions', label: 'Commissions' }),
    Object.freeze({ id: 'work', label: 'Work & Training' }),
    Object.freeze({ id: 'travel', label: 'Travel & Contacts' }),
    Object.freeze({ id: 'projects', label: 'Projects' }),
    Object.freeze({ id: 'personal', label: 'Personal' }),
    Object.freeze({ id: 'history', label: 'History' }),
    Object.freeze({ id: 'chronicle', label: 'Chronicle' }),
]);

export function normalizeJournalSection(sectionId) {
    return JOURNAL_SECTIONS.some((section) => section.id === sectionId) ? sectionId : 'all';
}

export function matchesJournalSection(entry, sectionId) {
    const project = ['home', 'field-logistics', 'cultivation'].includes(entry.groupKind) || entry.category === 'ambition';
    switch (normalizeJournalSection(sectionId)) {
        case 'commissions': return entry.category === 'commitment';
        case 'work': return !project && ['livelihood', 'training'].includes(entry.category);
        case 'travel': return !project && ['orientation', 'exploration', 'service'].includes(entry.category);
        case 'projects': return project;
        case 'personal': return !project && ['preparation', 'recovery'].includes(entry.category);
        case 'history': return entry.category === 'day-review' || entry.status === 'complete';
        case 'chronicle': return false;
        default: return true;
    }
}

export const VIEW_SECTIONS = Object.freeze({
    character: Object.freeze([['all', 'All'], ['gear', 'Gear & Stats'], ['inventory', 'Inventory'], ['skills', 'Skills & Training'], ['company', 'Company']].map(Object.freeze)),
    craft: Object.freeze([['all', 'All'], ['workshop', 'Workshop'], ['trade', 'Trade']].map(Object.freeze)),
    codex: Object.freeze([['maps', 'Maps'], ['places', 'Places'], ['contacts', 'Contacts'], ['recipes', 'Recipes']].map(Object.freeze)),
});

export function normalizeViewSection(view, section) {
    return VIEW_SECTIONS[view]?.some(([id]) => id === section) ? section : view === 'codex' ? 'maps' : 'all';
}

export function createUiState(options = {}) {
    return {
        ...createCanvasUiState(options),
        activeView: PRIMARY_UI_VIEWS.includes(options.activeView) ? options.activeView : 'scene',
        craftTrade: '',
        craftSpecialty: '',
        craftStatuses: [],
        craftRecipeId: null,
        tradeScope: 'all',
        tradeShop: null,
        informationQuery: String(options.informationQuery ?? '').trim(),
        journalGuideTips: options.journalGuideTips !== false,
        journalSection: normalizeJournalSection(options.journalSection),
        pinnedPursuitIds: normalizePursuitIds(options.pinnedPursuitIds),
        viewSections: Object.fromEntries(Object.keys(VIEW_SECTIONS).map(view => [view, normalizeViewSection(view, options.viewSections?.[view])])),
    };
}

export function setActiveView(uiState, viewId) {
    const view = PRIMARY_UI_VIEWS.includes(viewId) ? viewId : 'scene';
    uiState.activeView = view;
    return view;
}

// Explicit recipe browsing, not a render or passive view-model operation.
export function discoverCraftViewRecipes(state, uiState) {
    if (uiState.screen !== 'game' || uiState.activeView !== 'craft' || uiState.viewSections?.craft === 'trade') return 0;
    return discoverAccessibleRecipes(state);
}
