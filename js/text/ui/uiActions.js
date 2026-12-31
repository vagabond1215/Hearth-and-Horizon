import { isCommandIntent } from './uiIntentDispatcher.js';
import { DIRECTION_ARROWS, DIRECTION_ORDER } from '../data/coordinates.js';
import { canMoveDirection } from '../systems/navigationEngine.js';
import {
    CREATOR_STEPS,
    createGuidedCreatorState,
    getCreatorStep,
    getNationOptions,
    getRaceOptions,
    getSexOptions,
    getStartingJobOptions,
    validateCreator,
} from '../systems/characterCreationModel.js';

export const GLOBAL_ACTIONS = Object.freeze([
    commandAction('character', 'Character', 'character'),
    commandAction('stats', 'Stats', 'stats'),
    commandAction('job', 'Training', 'job'),
    commandAction('skills', 'Skills', 'skills'),
    commandAction('inventory', 'Inventory', 'inventory'),
    commandAction('equipment', 'Equipment', 'equipment'),
    commandAction('spells', 'Known Spells', 'spells'),
    commandAction('techniques', 'Techniques', 'techniques'),
    commandAction('abilities', 'Abilities', 'abilities'),
    commandAction('bestiary', 'Bestiary', 'bestiary'),
    commandAction('maps', 'Maps', 'maps'),
    commandAction('atlas', 'Local Atlas', 'atlas'),
    commandAction('look', 'Look Around', 'look'),
    commandAction('here', 'Nearby', 'here'),
    commandAction('battle', 'Battle Status', 'battle'),
    commandAction('help', 'Help', 'help'),
    commandAction('validate', 'Validate', 'validate'),
    commandAction('save', 'Save', 'save'),
]);

export const ACTION_CATEGORIES = Object.freeze([
    category('character', 'Character', ['stats', 'job', 'skills', 'inventory', 'equipment']),
    category('spellbook', 'Spellbook', ['spells', 'techniques', 'abilities']),
    category('codex', 'Codex', ['bestiary', 'floraFauna', 'lootIndex', 'itemCompendium']),
    category('world', 'World', ['look', 'here', 'atlas', 'maps']),
    category('crafting', 'Crafting', ['recipeBook', 'craftingWorkbench', 'processing']),
    category('combat', 'Combat', ['battle']),
    category('system', 'System', ['help', 'save']),
]);

const PLANNED_ACTIONS = Object.freeze({
    floraFauna: plannedAction('floraFauna', 'Flora & Fauna'),
    lootIndex: plannedAction('lootIndex', 'Loot Index'),
    itemCompendium: plannedAction('itemCompendium', 'Item Compendium'),
    recipeBook: plannedAction('recipeBook', 'Recipe Book'),
    craftingWorkbench: plannedAction('craftingWorkbench', 'Crafting Workbench'),
    processing: plannedAction('processing', 'Processing'),
});

export const TOP_ACTIONS = Object.freeze([
    uiAction('menu', '', 'ui.menu.open'),
]);

export function createActionList(state, uiState = null, actions = GLOBAL_ACTIONS) {
    if (Array.isArray(uiState)) {
        actions = uiState;
        uiState = null;
    }

    if (!uiState) return actions.map((item) => ({ ...item, disabled: isActionDisabled(item, state) }));

    const activeCategory = ACTION_CATEGORIES.find((item) => item.id === uiState.actionCategory) ?? null;
    if (!activeCategory) {
        return ACTION_CATEGORIES.map((item) => uiAction(`actionCategory:${item.id}`, item.label, 'ui.actions.openCategory', { categoryId: item.id }, { region: 'category' }));
    }

    const childActions = activeCategory.actionIds
        .map((actionId) => findActionById(actionId, actions) ?? PLANNED_ACTIONS[actionId] ?? null)
        .filter(Boolean)
        .map((item) => ({ ...item, region: 'categoryItem', disabled: isActionDisabled(item, state) }));

    return [
        uiAction('actionCategoryBack', `← ${activeCategory.label}`, 'ui.actions.closeCategory', {}, { region: 'categoryBack' }),
        ...childActions,
    ];
}

export function createCompassActionList(state, uiState = {}) {
    const blockedByBattle = state?.activeBattle?.phase === 'active';
    const directionActions = DIRECTION_ORDER.map((direction) => uiAction(`compass:${direction}`, DIRECTION_ARROWS[direction], 'navigation.move', { direction }, {
        region: 'compass',
        disabled: blockedByBattle || !canMoveDirection(state, direction),
        selected: uiState.activeAutoRunDirection === direction,
        title: direction,
    }));
    return [
        ...directionActions,
        uiAction('compassStop', '■', 'navigation.stop', {}, { region: 'compass', title: 'stop' }),
        uiAction('autoRun', `Auto Run: ${uiState.autoRunEnabled ? 'On' : 'Off'}`, 'navigation.toggleAutoRun', {}, { region: 'autoRun', selected: Boolean(uiState.autoRunEnabled) }),
    ];
}

export function createCreatorActionList(uiState) {
    const creator = uiState.creator ?? createGuidedCreatorState();
    const step = getCreatorStep(creator);
    const issues = validateCreator(creator);
    return [
        ...CREATOR_STEPS.map((item, index) => uiAction(`creatorStep:${item}`, stepLabel(item), 'creator.goto', { stepIndex: index }, { region: 'steps', selected: item === step })),
        ...choiceActionsForStep(step, creator),
        uiAction('creatorCancel', 'Cancel', 'creator.cancel', {}, { region: 'footer' }),
        uiAction('creatorBack', 'Back', 'creator.back', {}, { region: 'footer', disabled: creator.stepIndex <= 0 }),
        step === 'summary'
            ? uiAction('creatorCreate', 'Create Character', 'creator.confirm', {}, { region: 'footer', disabled: issues.length > 0 })
            : uiAction('creatorNext', 'Continue', 'creator.next', {}, { region: 'footer' }),
    ];
}

export function createCreatorIntroActionList() {
    return [
        uiAction('creatorBegin', 'Begin Journey', 'creator.begin', {}, { region: 'intro' }),
    ];
}

export function createMenuActionList(session, modal = null, modalPage = null) {
    if (modal === 'mainMenu') return createMainMenuActions(session);
    if (modal === 'login') return createLoginActions(session);
    if (modal === 'loginPassword') return [uiAction('confirmLogin', 'Login', 'account.login.confirm')];
    if (modal === 'createAccount') return [uiAction('confirmCreateAccount', 'Create Account', 'account.create.confirm')];
    if (modal === 'settings' && session?.loggedIn) return createSettingsActions(session, modalPage);

    if (!session?.loggedIn) {
        const accounts = session?.accounts ?? [];
        return [
            ...(accounts.length ? [uiAction('login', 'Login', 'account.login.open')] : []),
            uiAction('createAccount', 'New Account', 'account.create.open'),
        ];
    }

    const characters = session.characters ?? [];
    return [
        ...characters.map((character) => uiAction(`character:${character.id}`, `${character.name} - ${character.job} Lv.${character.level}`, 'character.select', {
            characterId: character.id,
            displayName: character.name,
        })),
        uiAction('newCharacter', characters.length ? 'New Character' : 'Create Character', 'creator.open'),
    ];
}

function choiceActionsForStep(step, creator) {
    if (step === 'identity') {
        return [
            ...getRaceOptions().map((race) => uiAction(`race:${race.id}`, race.name, 'creator.selectRace', { raceId: race.id }, { region: 'choices', detail: race.blurb, tags: race.tags, selected: race.id === creator.raceId })),
            ...getSexOptions(creator).map((sex) => uiAction(`sex:${sex.id}`, sex.name, 'creator.selectSex', { sex: sex.id }, { region: 'choices', selected: sex.id === creator.sex })),
        ];
    }
    if (step === 'nation') return getNationOptions().map((nation) => uiAction(`nation:${nation.id}`, nation.name, 'creator.selectNation', { nationId: nation.id }, { region: 'choices', detail: nation.blurb, tags: nation.tags, selected: nation.id === creator.nationId }));
    if (step === 'job') return getStartingJobOptions().map((job) => uiAction(`job:${job.id}`, job.name, 'creator.selectJob', { mainJobId: job.id }, { region: 'choices', detail: job.blurb, tags: job.tags, selected: job.id === creator.mainJobId }));
    return [];
}

function createMainMenuActions(session) {
    if (!session?.loggedIn) {
        const accounts = session?.accounts ?? [];
        return [
            ...(accounts.length ? [uiAction('login', 'Login', 'account.login.open')] : []),
            uiAction('createAccount', 'New Account', 'account.create.open'),
        ];
    }
    return [
        uiAction('settings', 'Settings', 'settings.open'),
        uiAction('characterSelect', 'Character Select', 'character.selection.open'),
        uiAction('account', 'Account', 'ui.account.open'),
        uiAction('logout', 'Logout', 'account.logout'),
    ];
}

function createLoginActions(session) {
    return [
        ...(session?.accounts ?? []).map((account) => uiAction(`account:${account.id}`, account.displayName, 'account.select', {
            accountId: account.id,
            displayName: account.displayName,
        })),
    ];
}

function createSettingsActions(session, modalPage) {
    const settings = session.settings ?? {};
    if (modalPage === 'general') {
        return [
            uiAction('settingsBack', 'Back', 'settings.page.root'),
            uiAction('uiScale', `Page scale: ${settings.uiScale ?? 'auto'}`, 'settings.cycleUiScale'),
            uiAction('layoutMode', `Layout: ${settings.layoutMode ?? 'auto'}`, 'settings.cycleLayoutMode'),
            uiAction('layoutProportion', `Proportion: ${settings.layoutProportion ?? 'standard'}`, 'settings.cycleLayoutProportion'),
            uiAction('resourceHud', `Resource values: ${settings.resourceHud ?? 'hidden'}`, 'settings.cycleResourceHud'),
            uiAction('clockPage', 'Clock', 'settings.page.clock'),
        ];
    }
    if (modalPage === 'clock') {
        const manual = settings.timeZoneMode === 'manual';
        const offset = Number(settings.gmtOffset ?? 0);
        return [
            uiAction('settingsBack', 'Back', 'settings.page.general'),
            uiAction('clockToggle', `Clock: ${settings.showClock === false ? 'Hidden' : 'Shown'}`, 'settings.toggleClock'),
            uiAction('clockFormat', `Clock format: ${settings.clockFormat ?? '12h'}`, 'settings.toggleClockFormat'),
            uiAction('timeZoneMode', `Time zone: ${settings.timeZoneMode ?? 'auto'}`, 'settings.toggleTimeZoneMode'),
            ...(manual ? [
                uiAction('gmtDown', 'GMT -', 'settings.gmtDown'),
                uiAction('gmtValue', `GMT ${formatOffset(offset)}`, 'settings.noop'),
                uiAction('gmtUp', 'GMT +', 'settings.gmtUp'),
            ] : []),
            uiAction('daylightSavings', `Daylight savings: ${settings.daylightSavings ?? 'auto'}`, 'settings.cycleDaylightSavings'),
        ];
    }
    if (modalPage === 'account') {
        return [
            uiAction('settingsBack', 'Back', 'settings.page.root'),
            uiAction('accountName', `Account: ${session.displayName ?? 'Unknown'}`, 'settings.noop'),
            uiAction('characterCount', `Characters: ${session.characterCount ?? 0}`, 'settings.noop'),
            uiAction('logout', 'Logout', 'account.logout'),
        ];
    }
    return [
        uiAction('generalSettings', 'UI / General', 'settings.page.general'),
        uiAction('accountSettings', 'Account', 'settings.page.account'),
    ];
}

export function findActionById(actionId, actions = GLOBAL_ACTIONS) {
    return actions.find((item) => item.id === actionId) ?? null;
}

export function dispatchAction(actionId, routeCommand, actions = GLOBAL_ACTIONS) {
    const actionRecord = typeof actionId === 'object' ? actionId : findActionById(actionId, actions);
    if (!actionRecord) return { ok: false, reason: `Unknown action: ${actionId}` };
    if (actionRecord.disabled) return { ok: false, action: actionRecord, reason: `${actionRecord.label} is unavailable.` };
    if (!isCommandIntent(actionRecord.intent)) return { ok: false, action: actionRecord, reason: `${actionRecord.label} is not a command action.` };
    const response = routeCommand(actionRecord.payload.command, actionRecord);
    return { ok: true, action: actionRecord, command: actionRecord.payload.command, response };
}

function commandAction(id, label, command, payload = {}) {
    return Object.freeze({ id, label, command, intent: 'command.route', payload: Object.freeze({ command, ...payload }), kind: 'command' });
}

function uiAction(id, label, intent, payload = {}, extra = {}) {
    return Object.freeze({ id, label, command: payload.command ?? id, intent, payload: Object.freeze(payload), kind: 'ui', ...extra });
}

function plannedAction(id, label) {
    return Object.freeze({ id, label: `${label} · planned`, command: id, intent: 'ui.actions.placeholder', payload: Object.freeze({}), kind: 'ui', disabled: true });
}

function category(id, label, actionIds) {
    return Object.freeze({ id, label, actionIds: Object.freeze([...actionIds]) });
}

function stepLabel(step) {
    if (step === 'identity') return 'Ancestry';
    if (step === 'nation') return 'Origin';
    if (step === 'job') return 'Discipline';
    if (step === 'summary') return 'Review';
    return step;
}

function isActionDisabled(actionRecord, state) {
    if (actionRecord.disabled) return true;
    if (actionRecord.id === 'battle') return state?.activeBattle?.phase !== 'active';
    if (actionRecord.intent === 'settings.noop') return true;
    return false;
}

function formatOffset(offset) {
    return offset >= 0 ? `+${offset}` : String(offset);
}
