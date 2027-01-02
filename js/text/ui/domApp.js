import {parseSandboxExport,runSandboxCandidate} from './developerSandboxRun.js';
import {readSandboxControls,validateSandboxControls,updateSandboxControls} from './developerSandboxControls.js';
import {updateSandboxMap} from './developerSandboxMap.js';
import {candidateSummary} from './developerSandboxResult.js';
import { inspectGeneratorConfig } from './developerGeneratorWorkspace.js';
import { startResearch, cancelResearch } from '../systems/researchEngine.js';
import { discoverRecipeReference } from '../systems/recipeDiscoveryEngine.js';
import { getProductionDefinition } from '../data/productionCatalog.js';
import { studyRecipeSource } from '../systems/recipeKnowledge.js';
import { getPlace } from '../data/places.js';
import { getRetainedLocalityCheckpointLines } from '../systems/activityCheckpointCatalog.js';
import { getShopCatalogForPoi } from '../data/shopCatalogs.js';
import { createCommandRouter } from '../commandRouter.js';
import { createInitialState, replaceState } from '../gameState.js';
import {
    clearSave,
    createAccountWithPassword,
    listCharacters,
    loadAccountSession,
    loadActiveCharacter,
    loadCharacter,
    loginAccount,
    logoutAccount,
    saveGame,
    updateAccountSettings,
} from '../save.js';
import { createSlashCommandRouter } from '../slashCommandRouter.js';
import { advanceActiveActivityToCompletion } from '../systems/activityAdvanceEngine.js';
import { getCreatorSummary, setCreatorName, validateCreator } from '../systems/characterCreationModel.js';
import { startCampaignRecovery } from '../systems/campaignRecoveryEngine.js';
import {
    acceptCommitment,
    performCommitmentFollowUp,
    resolveCommitment,
} from '../systems/commitmentEngine.js';
import { performPlayerAttack, performPlayerRangedAttack, startEncounter } from '../systems/combatActionEngine.js';
import { advanceCombatSimulation } from '../systems/combatSimulationEngine.js';
import { startCombatEquipTransition, startCombatUnequipTransition } from '../systems/combatLoadoutEngine.js';
import { equipItem, unequipItem } from '../systems/equipmentEngine.js';
import { startGatheringWork } from '../systems/gatheringWorkEngine.js';
import { trainCapabilityAtPoi } from '../systems/trainingServiceEngine.js';
import {
    enterLocalityPoi,
    startPacedLocalitySearch,
    advancePacedLocalityCheckpoint,
    requestLocalityCheckpointPause,
    resolveLocalityCheckpointDecision,
    getPendingLocalitySearch,
    getLocalitySearchProgress,
    leaveLocalityPoi,
    moveWithinLocality,
    performLocalityPoiAction,
    visitLocalityPoi,
} from '../systems/localityEngine.js';
import { claimOriginStarterKit } from '../systems/playerExperienceEngine.js';
import { startPopulationEncounter } from '../systems/populationEncounterEngine.js';
import { claimProductionOutputs, startProductionWork } from '../systems/productionEngine.js';
import { startCharacterResourceRecovery } from '../systems/resourceRecoveryWorkAdapter.js';
import { buyFromCurrentShopAction, sellToCurrentShopAction } from '../systems/shopEngine.js';
import { startScheduledTransport } from '../systems/transportEngine.js';
import { startTravel } from '../systems/travelEngine.js';
import { appendGameplayOutput, isMovementOnCooldown, setActiveFeedback } from './canvasInput.js';
import { createCommandIntentAdapter } from './commandIntentAdapter.js';
import { renderDomApp } from './domRenderer.js';
import { createGameViewModel } from './gameViewModel.js';
import { createMenuActionList } from './uiActions.js';
import { dispatchUiIntent } from './uiIntentDispatcher.js';
import { createUiState, normalizeJournalSection, normalizeViewSection, VIEW_SECTIONS, setActiveView, discoverCraftViewRecipes } from './uiState.js';
import { togglePursuitId } from './scenePresentation.js';

const DIRECT_GAMEPLAY_INTENTS = Object.freeze([
    'locality.look',
    'locality.checkpoint.pause',
    'locality.checkpoint.choose',
    'locality.explore',
    'locality.move',
    'locality.poi.visit',
    'locality.poi.enter',
    'locality.poi.leave',
    'locality.poi',
    'training.learn',
    'playerExperience.claimStarterKit',
    'commitment.accept',
    'commitment.resolve',
    'commitment.followUp',
    'equipment.equip',
    'equipment.unequip',
    'travel.start',
    'transport.start',
    'gathering.start',
    'research.start',
    'research.cancel',
    'recipe.examine',
    'recipe.study',
    'production.start',
    'production.claimOutputs',
    'shop.buy',
    'shop.sell',
    'activity.advanceToCompletion',
    'combat.encounter',
    'population.encounter',
    'combat.attack',
    'combat.ranged',
    'combat.wait',
    'resource.recovery.start',
    'recovery.start',
]);

export function createDomApp({ host }) {
    if (!host) throw new Error('DOM app requires a host element.');

    const loadedState = loadActiveCharacter();
    const state = loadedState ?? createInitialState();
    let session = loadAccountSession();
    const hasPlayableCharacter = Boolean(session.loggedIn && session.characterCount > 0 && loadedState);
    const restoredSearch = hasPlayableCharacter ? getPendingLocalitySearch(state) : null;
    const uiState = createUiState({
        screen: hasPlayableCharacter ? 'game' : 'menu',
        activeView: 'scene',
        activeFeedback: '',
        selectedAccountId: session.accounts?.[0]?.id ?? null,
    });

    if (restoredSearch) {
        appendGameplayOutput(uiState, [restoredSearch.label, ...getRetainedLocalityCheckpointLines(state, restoredSearch.id)].join('\n'));
    }

    const commandRouter = createCommandRouter(state, { saveGame, clearSave, reload: () => window.location.reload() });
    const slashRouter = createSlashCommandRouter(state, { saveGame, clearSave, reload: () => window.location.reload() });

    function refreshSession() {
        session = loadAccountSession();
        if (!uiState.selectedAccountId && session.accounts?.length) uiState.selectedAccountId = session.accounts[0].id;
        return session;
    }

    function routeCommand(command) {
        const value = String(command ?? '').trim();
        if (!value) return '';
        if (/^\/dev(?:\s|$)/i.test(value) && uiState.screen !== 'game') return 'Developer commands require an active character.';
        const combatWait = /^\/?wait(?:\s+(\d+))?$/i.exec(value);
        if (combatWait && state.activeBattle?.phase === 'active') {
            return advanceCombatSimulation(state, combatWait[1] ?? 1).message;
        }
        return value.startsWith('/') ? slashRouter(value) : commandRouter(value);
    }

    const commandAdapter = createCommandIntentAdapter(routeCommand);
    const services = {
        loadAccountSession: refreshSession,
        createAccountWithPassword,
        loginAccount,
        logoutAccount,
        updateAccountSettings,
        loadCharacter,
        replaceState: (...args) => {
            uiState.pinnedPursuitIds = [];
            uiState.craftRecipeId = null;
            return replaceState(...args);
        },
        saveGame,
        commandAdapter,
    };

    let sandboxWorker = null;
    function cancelSandbox() {
        if (sandboxWorker) delete uiState.developerGeneratorReport;
        sandboxWorker?.terminate();
        sandboxWorker = null;
        delete uiState.sandboxPending;
    }

    function focusSandboxResult() {
        const target = host.querySelector(uiState.developerSandboxResult ? '.sandbox-result' : '#developer-generator-report');
        target?.focus();
        target?.scrollIntoView({block:'start'});
    }

    function generateLargeSandbox(payload) {
        const worker = new Worker(new URL('./developerSandboxWorker.js', import.meta.url), {type:'module'});
        sandboxWorker = worker;
        uiState.sandboxPending = true;
        function finish({report, result}) {
            if (worker !== sandboxWorker) return;
            cancelSandbox();
            uiState.developerGeneratorReport = report;
            uiState.developerSandboxResult = result;
            render();
            focusSandboxResult();
        }
        worker.onmessage = event => finish(event.data);
        worker.onerror = worker.onmessageerror = () => {
            const report = inspectGeneratorConfig(payload);
            report.errors.push('Generation worker failed. Check module availability or try a smaller frame.');
            finish({report, result:null});
        };
        worker.postMessage(payload);
    }

    function dispatch(intent, payload = {}, options = {}) {
        // Login-only sandbox navigation: no account, save or gameplay dispatch.
        if (intent.startsWith('ui.developerTools.') || uiState.screen === 'developerTools') {
            const opening = intent === 'ui.developerTools.open' && uiState.screen === 'menu' && !session.loggedIn && !uiState.modal;
            const closing = intent === 'ui.developerTools.close' && uiState.screen === 'developerTools';
            const switching = uiState.screen === 'developerTools' && ['ui.developerTools.generators', 'ui.developerTools.database'].includes(intent);
            const inspecting = uiState.screen === 'developerTools' && uiState.developerToolsTab === 'generators' && ['ui.developerTools.inspect','ui.developerTools.generate'].includes(intent);
            if (!opening && !closing && !switching && !inspecting) return { ok: false, reason: 'Developer Tools is an isolated login workspace.' };
            cancelSandbox();
            if (opening) { uiState.screen = 'developerTools'; uiState.developerToolsTab = 'generators'; }
            if (closing) {
                uiState.screen = 'menu';
                uiState.developerToolsTab = null;
                delete uiState.developerGeneratorConfig;
                delete uiState.developerGeneratorReport;
                delete uiState.developerSandboxConfig;
                delete uiState.developerSandboxResult;
                delete uiState.sandboxComparison;
            }
            if (inspecting) {
                const settings = payload.sandboxConfig;
                const generate = intent === 'ui.developerTools.generate';
                const background = generate && settings?.width * settings?.height >= 4096 && options.render !== false;
                const {report,result} = generate && !background ? runSandboxCandidate(payload, settings)
                    : {report:inspectGeneratorConfig(payload), result:null};
                if (!generate) report.errors.push(...validateSandboxControls(report.request, settings));
                if (background) {
                    try { generateLargeSandbox(payload); }
                    catch {
                        cancelSandbox();
                        report.errors.push('Could not start generation. Use a browser with module workers or a frame below 4,096 cells.');
                    }
                }
                uiState.developerGeneratorReport = report;
                uiState.developerGeneratorConfig = report.config;
                uiState.developerSandboxConfig = settings;
                uiState.developerSandboxResult = result;
            }
            if (switching) uiState.developerToolsTab = intent.endsWith('.database') ? 'database' : 'generators';
            if (options.render !== false) {
                render();
                if (inspecting) focusSandboxResult();
                else host.querySelector(opening ? '#developer-tools-title' : switching ? '[data-intent="' + intent + '"]' : '[data-intent="ui.developerTools.open"]')?.focus();
            }
            return { ok: true };
        }
        let result;
        if (getPendingLocalitySearch(state) && uiState.screen === 'game' &&
            !/^(ui\.|settings\.)/.test(intent) &&
            !['locality.checkpoint.pause', 'locality.checkpoint.choose'].includes(intent) &&
            !(intent === 'command.route' && /^\/?save$/i.test(String(payload.command ?? '').trim()))) {
            result = { ok: false, code: 'locality.search-active', message: 'You are still searching the surrounding streets.' };
            recordGameplayFeedback(result);
            if (options.render !== false) render();
            return result;
        }
        if (intent === 'ui.view.open') {
            const view = setActiveView(uiState, payload.view);
            if (view === 'craft' && payload.section === 'workshop') {
                uiState.viewSections.craft = 'workshop';
                uiState.craftTrade = uiState.craftSpecialty = '';
            }
            result = { ok: true, view };
        } else if (intent === 'ui.section.open') {
            const view = uiState.activeView;
            if (Object.hasOwn(VIEW_SECTIONS, view)) {
                uiState.viewSections[view] = normalizeViewSection(view, payload.sectionId);
            }
            result = { ok: true };
        } else if (intent === 'ui.pursuit.toggle') {
            const entries = createGameViewModel(state, uiState).opportunities.entries;
            uiState.pinnedPursuitIds = togglePursuitId(uiState.pinnedPursuitIds, entries, payload.id);
            result = { ok: true };
        } else if (intent === 'ui.journal.section') {
            uiState.journalSection = normalizeJournalSection(payload.sectionId);
            result = { ok: true, sectionId: uiState.journalSection };
        } else if (intent === 'ui.journal.toggleGuide') {
            uiState.journalGuideTips = !uiState.journalGuideTips;
            result = { ok: true };
        } else if (intent === 'ui.search') {
            const query = String(payload.query ?? '').trim();
            uiState.informationQuery = query;
            setActiveView(uiState, 'codex');
            result = { ok: true, query };
        } else if (intent === 'ui.search.clear') {
            uiState.informationQuery = '';
            result = { ok: true };
        } else if (intent === 'locality.checkpoint.pause') {
            result = requestLocalityCheckpointPause(state, payload.taskId);
            recordGameplayFeedback(result);
        } else if (intent === 'locality.checkpoint.choose') {
            result = resolveLocalityCheckpointDecision(state, payload.token, payload.choice, Date.now());
            recordGameplayFeedback(result);
        } else if (intent === 'locality.look') {
            result = startPacedLocalitySearch(state, 'look', { nowMs: Date.now() });
            recordGameplayFeedback(result);
        } else if (intent === 'locality.explore') {
            result = startPacedLocalitySearch(state, 'explore', { targetPoiId: payload.targetPoiId, targetConnectionId: payload.targetConnectionId, nowMs: Date.now() });
            recordGameplayFeedback(result);
        } else if (intent === 'locality.move') {
            result = moveWithinLocality(state, payload.destinationId);
            recordGameplayFeedback(result);
        } else if (intent === 'locality.poi.visit') {
            result = visitLocalityPoi(state, payload.poiId);
            recordGameplayFeedback(result);
        } else if (intent === 'locality.poi.enter') {
            result = enterLocalityPoi(state, payload.poiId);
            recordGameplayFeedback(result);
        } else if (intent === 'locality.poi.leave') {
            result = leaveLocalityPoi(state);
            recordGameplayFeedback(result);
        } else if (intent === 'locality.poi') {
            result = performLocalityPoiAction(state, payload.poiId, payload.action);
            recordGameplayFeedback(result);
            if (payload.action === 'shop') {
                if (result.ok && getShopCatalogForPoi(payload.poiId)) {
                    setActiveView(uiState, 'craft');
                    uiState.viewSections.craft = 'trade';
                }
            }
        } else if (intent === 'training.learn') {
            result = trainCapabilityAtPoi(state, payload.capabilityId, payload.poiId);
            recordGameplayFeedback(result);
        } else if (intent === 'playerExperience.claimStarterKit') {
            result = claimOriginStarterKit(state);
            recordGameplayFeedback(result);
        } else if (intent === 'commitment.accept') {
            result = acceptCommitment(state, payload.commitmentId);
            recordGameplayFeedback(result);
        } else if (intent === 'commitment.resolve') {
            result = resolveCommitment(state, payload.commitmentId);
            recordGameplayFeedback(result);
        } else if (intent === 'commitment.followUp') {
            result = performCommitmentFollowUp(state, payload.commitmentId);
            recordGameplayFeedback(result);
        } else if (intent === 'equipment.equip') {
            if (state.activeBattle?.phase === 'active') {
                result = startCombatEquipTransition(state, payload.itemId, { slot: payload.slot, fromContainerId: payload.fromContainerId });
            } else {
                const message = equipItem(state, payload.itemId, { slot: payload.slot, fromContainerId: payload.fromContainerId });
                const equipped = Object.values(state.player?.equipment ?? {}).some((item) => item && (item.templateId === payload.itemId || item.id === payload.itemId));
                result = { ok: equipped, message };
            }
            recordGameplayFeedback(result);
        } else if (intent === 'equipment.unequip') {
            if (state.activeBattle?.phase === 'active') {
                result = startCombatUnequipTransition(state, payload.slot, payload.destinationContainerId ?? 'inventory');
            } else {
                const itemBefore = state.player?.equipment?.[payload.slot] ?? null;
                const message = unequipItem(state, payload.slot, payload.destinationContainerId ?? 'inventory');
                const unequipped = Boolean(itemBefore) && !state.player?.equipment?.[payload.slot];
                result = { ok: unequipped, message };
            }
            recordGameplayFeedback(result);
        } else if (intent === 'travel.start') {
            result = startTravel(state, payload.destinationId);
            recordGameplayFeedback(result);
        } else if (intent === 'transport.start') {
            result = startScheduledTransport(state, payload.serviceId, payload.destinationPlaceId);
            recordGameplayFeedback(result);
        } else if (intent === 'gathering.start') {
            result = startGatheringWork(state, payload.sourceId, { quantity: payload.quantity ?? 1 });
            recordGameplayFeedback(result);
        } else if (intent === 'research.start' || intent === 'research.cancel') {
            result = intent === 'research.start' ? startResearch(state, payload) : cancelResearch(state, payload.taskId);
            recordGameplayFeedback(result);
        } else if (intent === 'recipe.examine') {
            const examined = discoverRecipeReference(state, payload.sourceId);
            result = { ok: examined.ok, message: examined.ok
                ? examined.source.name + ': ' + examined.source.recipes.map(id => getProductionDefinition(id).name).join(', ')
                : 'Reference unavailable here.' };
            recordGameplayFeedback(result);
        } else if (intent === 'recipe.study') {
            result = studyRecipeSource(state, payload.sourceId);
            if (result.ok) uiState.craftTrade = uiState.craftSpecialty = '';
            recordGameplayFeedback(result);
        } else if (intent === 'production.start') {
            result = startProductionWork(state, payload.processId, { containerId: payload.containerId ?? 'inventory' });
            recordGameplayFeedback(result);
        } else if (intent === 'production.claimOutputs') {
            result = claimProductionOutputs(state, payload.workId, { containerId: payload.containerId ?? 'inventory' });
            recordGameplayFeedback(result);
        } else if (intent === 'shop.buy') {
            result = buyFromCurrentShopAction(state, payload.itemQuery, payload.shopQuery);
            recordGameplayFeedback(result);
        } else if (intent === 'shop.sell') {
            const query = payload.quantity > 1 ? `${payload.itemQuery} x${payload.quantity}` : payload.itemQuery;
            result = sellToCurrentShopAction(state, query, payload.shopQuery);
            recordGameplayFeedback(result);
        } else if (intent === 'activity.advanceToCompletion') {
            result = advanceActiveActivityToCompletion(state);
            recordGameplayFeedback(result);
        } else if (intent === 'combat.encounter') {
            const place = getPlace(state.currentPlaceId);
            const present = place?.spawnRules?.some((rule) => rule.enemyId === payload.enemyId);
            if ((Number(state.player?.resources?.hp) || 0) <= 0) {
                result = { ok: false, message: 'You are incapacitated and must recover before entering another encounter.' };
            } else {
                result = present
                    ? startEncounter(state, payload.enemyId, { source: 'player-opportunity' })
                    : { ok: false, message: 'That field threat is not present in the current place.' };
            }
            recordGameplayFeedback(result);
        } else if (intent === 'population.encounter') {
            result = startPopulationEncounter(state, payload.populationId);
            recordGameplayFeedback(result);
        } else if (intent === 'combat.attack') {
            const message = performPlayerAttack(state, payload.targetId);
            const ok = !/not in battle|still recovering|not yet ready/i.test(String(message));
            result = { ok, message };
            recordGameplayFeedback(result);
        } else if (intent === 'combat.ranged') {
            const message = performPlayerRangedAttack(state, payload.targetId);
            const ok = !/not in battle|recovering|equip a ranged weapon|ammunition|no usable ranged/i.test(String(message));
            result = { ok, message };
            recordGameplayFeedback(result);
        } else if (intent === 'combat.wait') {
            result = advanceCombatSimulation(state, payload.seconds ?? 1);
            recordGameplayFeedback(result);
        } else if (intent === 'resource.recovery.start') {
            result = startCharacterResourceRecovery(state, payload.opportunityId, payload.actionId);
            recordGameplayFeedback(result);
        } else if (intent === 'recovery.start') {
            result = startCampaignRecovery(state, payload.kind ?? null);
            recordGameplayFeedback(result);
        } else {
            result = dispatchUiIntent({ intent, payload, state, uiState, session, services });
        }
        session = result.session ?? session;
        if (result.ok && intent === 'creator.begin') setActiveView(uiState, 'scene');
        if (!result.ok && !DIRECT_GAMEPLAY_INTENTS.includes(intent)) {
            setActiveFeedback(uiState, result.reason);
            appendGameplayOutput(uiState, result.reason);
        }
        if (result.ok && ['ui.view.open', 'ui.section.open', 'locality.poi.enter', 'locality.poi.visit'].includes(intent)) {
            discoverCraftViewRecipes(state, uiState);
        }
        if (options.render !== false) render();
        return result;
    }

    function recordGameplayFeedback(result) {
        const message = result?.message ?? result?.display?.text ?? result?.reason ?? 'Action updated.';
        setActiveFeedback(uiState, message);
        appendGameplayOutput(uiState, message);
    }

    function runCommand(command) {
        return dispatch('command.route', { command: String(command ?? '').trim() });
    }

    // The host is rebuilt on every render. Keep the original opener across
    // Menu → Settings and Login → Password without retaining detached nodes.
    let openerIntent = null;

    function render() {
        const previousDialog = host.querySelector('[role="dialog"]');
        const focused = document.activeElement;
        const previousAction = previousDialog?.contains(focused) ? focused.dataset.menuAction : null;
        uiState.localitySearchNowMs = Date.now();
        refreshSession();
        const model = uiState.screen === 'game' ? createGameViewModel(state, uiState) : null;
        const recipeScroll = host.querySelector('.craft-recipe-list')?.scrollTop ?? 0;
        host.innerHTML = renderDomApp({ state, uiState, session });
        const recipeList = host.querySelector('.craft-recipe-list');
        if (recipeList) recipeList.scrollTop = recipeScroll;
        host.dataset.screen = uiState.screen;
        host.dataset.navigationMode = model?.navigation?.mode ?? '';
        if (getPendingLocalitySearch(state) && uiState.screen === 'game') {
            for (const button of host.querySelectorAll('[data-context-action], [data-information-action], [data-opportunity-action], [data-service-action], [data-party-action], [data-move]')) button.disabled = true;
        }
        const shopId = model?.settlementServices?.trade?.currentShop?.poiId ?? null;
        if (uiState.tradeShop !== shopId) {
            uiState.tradeShop = shopId;
            uiState.tradeScope = 'all';
        }
        if (uiState.modal) {
            const dialog = host.querySelector('[role="dialog"]');
            const retained = previousAction && Array.from(dialog.querySelectorAll('[data-menu-action]:enabled'))
                .find(button => button.dataset.menuAction === previousAction);
            (retained || dialog.querySelector('[data-modal-field]') || dialog.querySelector('.modal-close')).focus();
        } else if (previousDialog) {
            const opener = openerIntent && Array.from(host.querySelectorAll('button[data-intent]:enabled'))
                .find(button => button.dataset.intent === openerIntent);
            openerIntent = null;
            (opener || host.querySelector('.menu-button, .landing-actions button:enabled, #creator-name'))?.focus();
        } else if (focused?.dataset?.craftRecipe) {
            Array.from(host.querySelectorAll('[data-craft-recipe]')).find(el => el.dataset.craftRecipe === focused.dataset.craftRecipe)?.focus({ preventScroll: true });
        } else if (focused?.dataset?.actionGroup || focused?.dataset?.tradeScope || focused?.dataset?.contextAction || focused?.dataset?.serviceAction) {
            const key = ['actionGroup', 'tradeScope', 'contextAction', 'serviceAction'].find(key => focused.dataset[key]);
            const retained = Array.from(host.querySelectorAll('button:enabled')).find(el => el.dataset[key] === focused.dataset[key]);
            (retained ?? host.querySelector('[data-action-group][aria-expanded="true"], [data-trade-scope][aria-pressed="true"], [data-context-action]:enabled'))?.focus({ preventScroll: true });
        } else if (focused?.hasAttribute?.('data-history-toggle')) {
            host.querySelector('[data-history-toggle]')?.focus({ preventScroll: true });
        } else if (uiState.screen === 'creator') {
            const nameInput = host.querySelector('#creator-name');
            if (nameInput && document.activeElement === host) nameInput.focus();
        }
    }

    function findMenuAction(actionId) {
        return createMenuActionList(session, uiState.modal, uiState.modalPage).find((action) => action.id === actionId) ?? null;
    }

    function dispatchChoice(action, button) {
        if (action.blocker) return;
        const payload = { ...action.payload };
        const quantity = button.parentElement.querySelector('[data-quantity]');
        if (quantity && ['shop.sell', 'gathering.start'].includes(action.intent)) {
            if (!quantity.reportValidity()) return;
            payload.quantity = quantity.valueAsNumber;
        }
        const target = button.parentElement.querySelector('[data-combat-target]');
        if (target && action.targets?.length > 1) {
            if (!action.targets.some(actor => actor.id === target.value)) return;
            if (action.intent === 'ability.activate') payload.targetQuery = target.value;
            else payload.targetId = target.value;
        }
        dispatch(action.intent, payload);
    }

    function handleClick(event) {
        if (uiState.modal && !event.target.closest('[role="dialog"]')) return;
        const button = event.target.closest('button');
        if (!button || !host.contains(button) || button.disabled) return;
        if (uiState.screen === 'developerTools' && button.dataset.mapAction) {
            updateSandboxMap(button.closest('.sandbox-map'), uiState.developerSandboxResult.candidate, button.dataset.mapAction);
            return;
        }
        if (uiState.screen === 'developerTools' && button.hasAttribute('data-compare')) {
            uiState.sandboxComparison = candidateSummary(uiState.developerSandboxResult);
            button.textContent = 'Saved for next comparison';
            return;
        }

        if (button.dataset.actionGroup) {
            const categoryId = button.dataset.actionGroup;
            dispatch(uiState.actionCategory === categoryId ? 'ui.actions.closeCategory' : 'ui.actions.openCategory', { categoryId });
            return;
        }
        if (button.hasAttribute('data-craft-recipe')) {
            uiState.craftRecipeId = button.dataset.craftRecipe;
            render();
            Array.from(host.querySelectorAll('[data-craft-recipe]')).find(el => el.dataset.craftRecipe === uiState.craftRecipeId)?.focus({ preventScroll: true });
            return;
        }
        if (button.hasAttribute('data-craft-status')) {
            const status = button.dataset.craftStatus;
            const selected = uiState.craftStatuses ?? [];
            uiState.craftStatuses = selected.includes(status) ? selected.filter(id => id !== status) : [...selected, status];
            render();
            Array.from(host.querySelectorAll('[data-craft-status]')).find(el => el.dataset.craftStatus === status)?.focus();
            return;
        }
        if (button.hasAttribute('data-craft-trade') || button.hasAttribute('data-craft-specialty')) {
            const key = button.hasAttribute('data-craft-trade') ? 'craftTrade' : 'craftSpecialty';
            uiState[key] = button.dataset[key];
            if (key === 'craftTrade') uiState.craftSpecialty = '';
            render();
            Array.from(host.querySelectorAll('button')).find(el => el.dataset[key] === uiState[key])?.focus();
            return;
        }
        if (button.dataset.tradeScope) {
            uiState.tradeScope = button.dataset.tradeScope;
            render();
            return;
        }
        if (button.hasAttribute('data-history-toggle')) {
            uiState.historyExpanded = !uiState.historyExpanded;
            render();
            host.querySelector('[data-history-toggle]')?.focus();
            return;
        }

        if (['nearby','area'].includes(button.dataset.localityDirectory)) {
            uiState.localityDirectoryScope = button.dataset.localityDirectory;
            render();
            host.querySelector('[data-locality-directory][aria-pressed="true"]')?.focus();
            return;
        }

        if (button.dataset.localityPause) {
            dispatch('locality.checkpoint.pause', { taskId: button.dataset.localityPause });
            return;
        }
        if (button.dataset.localityChoice) {
            dispatch('locality.checkpoint.choose', { token: button.dataset.decisionToken, choice: button.dataset.localityChoice });
            return;
        }
        if (button.dataset.view) {
            dispatch('ui.view.open', { view: button.dataset.view });
            if (button.dataset.targetSection) dispatch('ui.section.open', { sectionId: button.dataset.targetSection });
            host.querySelector('.primary-nav [aria-current="page"]')?.focus({ preventScroll: true });
            return;
        }

        if (button.dataset.viewSection) {
            dispatch('ui.section.open', { sectionId: button.dataset.viewSection });
            host.querySelector('.view-section.selected')?.focus();
            return;
        }

        if (button.dataset.pursuitPin) {
            dispatch('ui.pursuit.toggle', { id: button.dataset.pursuitPin });
            return;
        }

        if (button.dataset.journalSection) {
            dispatch('ui.journal.section', { sectionId: button.dataset.journalSection });
            host.querySelector('.journal-section.selected')?.focus();
            return;
        }

        if (button.dataset.informationAction) {
            const model = createGameViewModel(state, uiState);
            const action = model.information?.actions?.find((item) => item.id === button.dataset.informationAction);
            if (action) dispatch(action.intent, action.payload);
            return;
        }

        if (button.dataset.partyAction) {
            const model = createGameViewModel(state, uiState);
            const action = model.party?.actions?.find((item) => item.id === button.dataset.partyAction);
            if (action) dispatch(action.intent, action.payload);
            return;
        }

        if (button.dataset.opportunityAction) {
            const model = createGameViewModel(state, uiState);
            const opportunity = model.opportunities?.entries?.find((entry) => entry.id === button.dataset.opportunityAction);
            if (opportunity?.action) dispatch(opportunity.action.intent, opportunity.action.payload);
            return;
        }

        if (button.dataset.serviceAction) {
            const model = createGameViewModel(state, uiState);
            const action = model.settlementServices?.actions?.find((item) => item.id === button.dataset.serviceAction);
            if (action) dispatchChoice(action, button);
            return;
        }

        if (button.dataset.contextAction) {
            const model = createGameViewModel(state, uiState);
            const action = model.contextualActions.find((item) => item.id === button.dataset.contextAction);
            if (action) dispatchChoice(action, button);
            return;
        }

        if (button.dataset.move) {
            dispatch('navigation.move', { direction: button.dataset.move, source: 'ui', nowMs: Date.now() });
            return;
        }

        if (button.dataset.creatorChoice) {
            const kind = button.dataset.creatorChoice;
            const value = button.dataset.value;
            const intent = kind === 'race' ? 'creator.selectRace'
                : kind === 'sex' ? 'creator.selectSex'
                    : kind === 'nation' ? 'creator.selectNation'
                        : kind === 'job' ? 'creator.selectJob'
                            : null;
            const payload = kind === 'race' ? { raceId: value }
                : kind === 'sex' ? { sex: value }
                    : kind === 'nation' ? { nationId: value }
                        : { mainJobId: value };
            if (intent) dispatch(intent, payload);
            return;
        }

        if (button.dataset.characterId) {
            const character = (session.characters ?? []).find((item) => item.id === button.dataset.characterId);
            dispatch('character.select', { characterId: button.dataset.characterId, displayName: character?.name ?? button.dataset.characterId });
            setActiveView(uiState, 'scene');
            return;
        }

        if (button.dataset.menuAction) {
            const action = findMenuAction(button.dataset.menuAction);
            if (action) dispatch(action.intent, { ...(action.payload ?? {}), action });
            return;
        }

        if (button.dataset.command !== undefined) {
            runCommand(button.dataset.command);
            return;
        }

        if (button.dataset.intent) {
            // Pointer activation need not focus the opener in every browser.
            const opening = !uiState.modal;
            dispatch(button.dataset.intent);
            if (opening && uiState.modal) openerIntent = button.dataset.intent;
            if (button.dataset.intent === 'creator.confirm' && uiState.screen === 'creatorIntro') {
                host.querySelector('.intro-card h1')?.focus();
            }
        }
    }

    function handleInput(event) {
        const target = event.target;
        if (uiState.screen === 'developerTools') {
            if (target.form?.id === 'developer-generator-form') {
                cancelSandbox();
                updateSandboxControls(target.form, target);
                const data = new FormData(target.form);
                const profileId = data.get('profileId');
                const previous = profileId === uiState.developerGeneratorConfig?.profileId ? uiState.developerSandboxConfig : null;
                uiState.developerGeneratorConfig = {generator:data.get('generator'), profileId, seed:data.get('seed')};
                uiState.developerSandboxConfig = readSandboxControls(data, profileId, previous);
                delete uiState.developerGeneratorReport;
                delete uiState.developerSandboxResult;
                host.querySelector('#developer-generator-report')?.remove();
                host.querySelector('.sandbox-result')?.remove();
            } else if (target.closest('.sandbox-map')) {
                updateSandboxMap(target.closest('.sandbox-map'), uiState.developerSandboxResult.candidate);
            }
            return;
        }
        if (uiState.modal && !target.closest('[role="dialog"]')) return;
        if (target.hasAttribute('data-quantity')) {
            const sell = target.closest('.nearby-card')?.querySelector('[data-service-action]');
            if (sell && target.validity.valid) sell.textContent = sell.textContent.replace(/^Sell \d+/, 'Sell ' + target.valueAsNumber);
            return;
        }
        if (target.id === 'creator-backstory' && uiState.screen === 'creator') {
            // Keep the native select mounted while the player uses the arrow keys.
            dispatch('creator.selectBackstory', { backstoryId: target.value }, { render: false });
            const story = getCreatorSummary(uiState.creator).backstory;
            host.querySelector('#backstory-description').textContent = story?.description ?? 'Choose a backstory.';
            return;
        }
        if (!(target instanceof HTMLInputElement)) return;
        if (target.id === 'creator-name') {
            uiState.creator = setCreatorName(uiState.creator, target.value);
            const summaryName = host.querySelector('.creator-summary h2');
            if (summaryName) summaryName.textContent = uiState.creator.name || 'Traveler';
            const submit = host.querySelector('.creator-submit');
            if (submit) submit.disabled = validateCreator(uiState.creator).length > 0;
            return;
        }
        if (target.dataset.modalField) {
            uiState.modalInputs[target.dataset.modalField] = target.value;
        }
    }

    function handleSubmit(event) {
        if (event.target.id === 'sandbox-replay') {
            event.preventDefault();
            let payload;
            try { payload = parseSandboxExport(event.target.elements.configuration.value); }
            catch (error) {
                event.target.querySelector('[role="alert"]').textContent = error.message;
                return;
            }
            dispatch('ui.developerTools.generate', payload);
            return;
        }
        if (event.target.id === 'developer-generator-form') {
            event.preventDefault();
            const data = new FormData(event.target);
            const profileId = data.get('profileId');
            const sandboxConfig = readSandboxControls(data, profileId, uiState.developerSandboxConfig);
            dispatch(event.submitter?.value === 'generate' ? 'ui.developerTools.generate' : 'ui.developerTools.inspect',
                { generator:data.get('generator'), profileId, seed:data.get('seed'), sandboxConfig });
            return;
        }
        if (event.target.id !== 'omnibox-form') return;
        event.preventDefault();
        if (uiState.modal) return;
        const input = host.querySelector('#omnibox-input');
        const value = input?.value?.trim();
        if (!value) return;
        if (value.startsWith('/')) runCommand(value);
        else dispatch('ui.search', { query: value });
    }

    function handleKeyDown(event) {
        if (uiState.modal) {
            if (event.isComposing) return;
            if (event.key === 'Escape') {
                event.preventDefault();
                dispatch('ui.modal.close');
            } else if (event.key === 'Tab') {
                // Settings tools are appended after render by the onboarding observer.
                const dialog = host.querySelector('[role="dialog"]');
                const controls = dialog.querySelectorAll('button:enabled, input:enabled');
                const first = controls[0];
                const last = controls[controls.length - 1];
                if (!dialog.contains(document.activeElement) || document.activeElement === (event.shiftKey ? first : last)) {
                    event.preventDefault();
                    (event.shiftKey ? last : first).focus();
                }
            }
            return;
        }
        if (uiState.screen !== 'game') return;
        const target = event.target;
        if (target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement || target?.isContentEditable) return;
        const direction = keyDirection(event.key);
        if (!direction) return;
        if (createGameViewModel(state, uiState).navigation.mode !== 'exploration') return;
        event.preventDefault();
        dispatch('navigation.move', { direction, source: 'keyboard', nowMs: Date.now() });
    }

    host.addEventListener('click', handleClick);
    host.addEventListener('input', handleInput);
    host.addEventListener('submit', handleSubmit);
    window.addEventListener('keydown', handleKeyDown);

    const movementTimer = window.setInterval(() => {
        if (uiState.screen === 'game' && getPendingLocalitySearch(state)) {
            const nowMs = Date.now();
            const progress = getLocalitySearchProgress(state, nowMs);
            if (progress.checkpointDue && !uiState.modal) {
                const result = advancePacedLocalityCheckpoint(state, nowMs);
                if (result) recordGameplayFeedback(result);
                render();
            } else if (!uiState.modal) {
                // The existing app interval owns this cosmetic update. No render or new timer.
                for (const arc of host.querySelectorAll('[data-locality-search] .locality-progress-arc')) {
                    arc.setAttribute('stroke-dashoffset', String(100 - Math.round(progress.displayProgress * 100)));
                }
            }
            return;
        }
        if (uiState.modal || uiState.screen !== 'game' || !uiState.activeAutoRunDirection) return;
        if (createGameViewModel(state, uiState).navigation.mode !== 'exploration') return;
        const nowMs = Date.now();
        if (isMovementOnCooldown(uiState, nowMs)) return;
        dispatch('navigation.move', { direction: uiState.activeAutoRunDirection, source: 'autoRun', nowMs });
    }, 250);

    render();

    return {
        state,
        uiState,
        render,
        runCommand,
        dispatch,
        listCharacters,
        getSession: () => session,
        destroy() {
            cancelSandbox();
            host.removeEventListener('click', handleClick);
            host.removeEventListener('input', handleInput);
            host.removeEventListener('submit', handleSubmit);
            window.removeEventListener('keydown', handleKeyDown);
            window.clearInterval(movementTimer);
        },
    };
}

function keyDirection(key) {
    const value = String(key ?? '').toLowerCase();
    if (value === 'arrowup' || value === 'w') return 'north';
    if (value === 'arrowright' || value === 'd') return 'east';
    if (value === 'arrowdown' || value === 's') return 'south';
    if (value === 'arrowleft' || value === 'a') return 'west';
    if (value === 'q') return 'northwest';
    if (value === 'e') return 'northeast';
    if (value === 'z') return 'southwest';
    if (value === 'c') return 'southeast';
    return null;
}
