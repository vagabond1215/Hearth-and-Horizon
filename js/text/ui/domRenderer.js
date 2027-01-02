import {renderSandboxMap} from './developerSandboxMap.js';
import {renderSandboxControls} from './developerSandboxControls.js';
import { BACKSTORIES, getBackstory } from '../data/characterCreationContent.js';
import { formatCurrencyAmount, formatCurrencyBalance, formatCurrencyBreakdown } from '../data/currencyCatalog.js';
import {
    getCreatorSummary,
    getNationOptions,
    getRaceOptions,
    getSexOptions,
    getStartingJobOptions,
    validateCreator,
} from '../systems/characterCreationModel.js';
import { createGameViewModel } from './gameViewModel.js';
import { createMenuActionList } from './uiActions.js';
import { isPursuitEntry } from './scenePresentation.js';
import { JOURNAL_SECTIONS, matchesJournalSection, normalizeJournalSection, VIEW_SECTIONS, normalizeViewSection } from './uiState.js';

const PRIMARY_NAV = Object.freeze([
    ['scene', 'Area'],
    ['character', 'Character'],
    ['spellbook', 'Spellbook'],
    ['journal', 'Journal'],
    ['codex', 'Codex'],
    ['craft', 'Craft'],
    ['world', 'World'],
]);

import { DEFAULT_GENERATOR_CONFIG, GENERATOR_OPTIONS } from './developerGeneratorWorkspace.js';
import { SETTLEMENT_GENERATION_PROFILES } from '../data/settlementGenerationProfiles.js';
import { DEVELOPER_DATABASE_FILES } from './developerDatabaseFiles.js';
import { DEVELOPER_MODE } from '../developerMode.js';

export function renderDomApp({ state, uiState, session }) {
    const screen = uiState.screen ?? 'menu';
    let content = '';
    if (screen === 'game') content = renderGameScreen(createGameViewModel(state, uiState), uiState, session);
    else if (screen === 'developerTools') content = renderDeveloperToolsScreen(uiState);
    else if (screen === 'creator') content = renderCreatorScreen(uiState, session);
    else if (screen === 'creatorIntro') content = renderCreatorIntro(state, uiState, session);
    else content = renderMenuScreen(session, uiState);

    if (uiState.modal) content = `<div inert>${content}</div>`;
    return `<div class="hh-app">${DEVELOPER_MODE ? '<div class="qa-mode-banner" role="status">DEV / QA MODE · isolated test saves · /dev help</div>' : ''}${content}${renderModal(session, uiState, screen === 'game' ? createGameViewModel(state, uiState) : null)}</div>`;
}

export function renderGameScreen(model, uiState = {}, session = {}) {
    const sceneActive = (uiState.activeView ?? 'scene') === 'scene';
    const sceneMode = model.scene.presentation?.mode;
    const areaOnly = action => ['locality.look', 'locality.explore'].includes(action.intent);
    const nonAreaMenu = { quick: model.actionMenu.quick.filter(action => !areaOnly(action)),
        groups: model.actionMenu.groups.map(group => ({ ...group, actions: group.actions.filter(action => !areaOnly(action)) })).filter(group => group.actions.length) };
    const centralMap = sceneActive && sceneMode === 'wilderness' && Boolean(model.map);
    const centralActivity = sceneActive && ['travel', 'activity'].includes(sceneMode);
    return `
        ${renderHeader(model, uiState, session)}
        <div class="game-workspace">
        ${renderNavigationRail(uiState)}
        <div class="game-content">
        <main class="game-layout${sceneActive ? ' area-desktop-layout' : ''}${centralMap ? ' scene-map-central' : centralActivity ? ' scene-focus-layout' : ''}">
            ${sceneActive ? '' : renderExplorationColumn(model, uiState.activeView)}

            <section class="scene-column" aria-live="polite">
                ${!sceneActive && model.activity?.canAdvance ? renderContextActions(nonAreaMenu, uiState) : ''}
                ${renderPrimaryView(model, uiState.activeView ?? 'scene', uiState)}
                ${!sceneActive && !model.activity?.canAdvance ? renderContextActions(nonAreaMenu, uiState) : ''}
                ${sceneActive ? '' : renderActionFeedback(model.scene.recent)}
            </section>

            ${!sceneActive && model.activity ? `<section class="game-activity">${renderActivityStatus(model.activity)}</section>` : ''}
        </main>
        ${renderOmnibox(model.information?.search?.query ?? '')}
        </div></div>
    `;
}

function renderExplorationColumn(model, activeView) {
    if (model.navigation?.mode !== 'exploration') return '';
    return `
        <aside class="map-column" aria-label="Local navigation">
            <section class="panel map-panel">
                <div class="panel-heading">
                    <span>${activeView === 'world' ? 'Movement' : 'Local Map'}</span>
                    ${activeView === 'world' ? '' : `<small>${escapeHtml(model.map?.exploredCount ?? 0)} places traced</small>`}
                </div>
                ${activeView === 'world' ? '' : renderMinimap(model.map)}
                ${renderMovementPad(model.movement)}
            </section>
        </aside>
    `;
}

export function renderCreatorScreen(uiState, session = {}) {
    const creator = uiState.creator ?? {};
    const races = getRaceOptions();
    const origins = getNationOptions();
    const disciplines = getStartingJobOptions();
    const sexes = getSexOptions(creator);
    const summary = getCreatorSummary(creator);
    const issues = validateCreator(creator);
    const selectedRace = races.find((item) => item.id === creator.raceId) ?? races[0];
    const selectedOrigin = origins.find((item) => item.id === creator.nationId) ?? origins[0];
    const selectedDiscipline = disciplines.find((item) => item.id === creator.mainJobId) ?? disciplines[0];

    return `
        <header class="creation-header">
            <div>
                <p class="eyebrow">Hearth &amp; Horizon</p>
                <h1>Create Character</h1>
                <p class="muted">Choose a beginning, not a permanent class. Everything here sets your opening circumstances.</p>
            </div>
            <button type="button" class="quiet-button" data-intent="creator.cancel">Cancel</button>
        </header>

        <main class="creator-layout">
            <section class="creator-form panel">
                <label class="creator-name-label" for="creator-name">Name</label>
                <input id="creator-name" class="creator-name-input" maxlength="24" autocomplete="off" value="${escapeAttr(creator.name ?? '')}" placeholder="Character name">

                ${renderChoiceSection('Ancestry', races, creator.raceId, 'race', selectedRace?.blurb, selectedRace?.tags)}
                ${renderChoiceSection('Sex', sexes, creator.sex, 'sex')}
                ${renderChoiceSection('Origin', origins, creator.nationId, 'nation', selectedOrigin?.blurb, selectedOrigin?.tags)}
                ${renderChoiceSection('Starting Discipline', disciplines, creator.mainJobId, 'job', selectedDiscipline?.blurb, selectedDiscipline?.tags)}
            </section>

            <aside class="creator-summary panel">
                <p class="eyebrow">Starting Profile</p>
                <h2>${escapeHtml(summary.name)}</h2>
                <dl class="summary-list">
                    <div><dt>Ancestry</dt><dd>${escapeHtml(summary.race)} · ${escapeHtml(summary.sex)}</dd></div>
                    <div><dt>Origin</dt><dd>${escapeHtml(summary.nation)}</dd></div>
                    <div><dt>Start</dt><dd>${escapeHtml(summary.startingCity)}</dd></div>
                    <div><dt>Region</dt><dd>${escapeHtml(summary.starterRegion)}</dd></div>
                    <div><dt>Training</dt><dd>${escapeHtml(summary.job)}</dd></div>
                </dl>
                <div class="creator-backstory">
                    <label for="creator-backstory">Backstory</label>
                    <select id="creator-backstory" aria-describedby="backstory-description">
                        ${BACKSTORIES.map(story => `<option value="${escapeAttr(story.id)}" ${story === summary.backstory ? 'selected' : ''}>${escapeHtml(story.name)}</option>`).join('')}
                    </select>
                    <small id="backstory-description" aria-live="polite">${escapeHtml(summary.backstory?.description ?? 'Choose a backstory.')}</small>
                </div>
                <p class="creator-rule">Your starting discipline is initial training. It does not erase or forbid capabilities learned later.</p>
                ${issues.length ? `<p class="form-error" role="alert">${escapeHtml(issues[0])}</p>` : ''}
                <button type="button" class="primary-button creator-submit" data-intent="creator.confirm" ${issues.length ? 'disabled' : ''}>Create Character</button>
                ${session?.displayName ? `<small class="muted">Account: ${escapeHtml(session.displayName)}</small>` : ''}
            </aside>
        </main>
    `;
}

export function renderMenuScreen(session = {}, uiState = {}) {
    const loggedIn = Boolean(session.loggedIn);
    const characters = session.characters ?? [];
    return `
        <main class="landing-screen">
            <section class="landing-card panel">
                <p class="eyebrow">Persistent fantasy life RPG</p>
                <h1>Hearth &amp; Horizon</h1>
                <p class="landing-copy">Build one life across settlements, roads, wild country, work, craft, relationships, danger, and discovery.</p>
                ${uiState.activeFeedback ? `<p class="landing-feedback" role="status">${escapeHtml(uiState.activeFeedback)}</p>` : ''}
                ${loggedIn ? renderCharacterSelection(session, characters) : renderAccountLanding(session)}
                ${!loggedIn ? '<div class="landing-actions"><button type="button" class="quiet-button" data-intent="ui.developerTools.open">Developer Tools</button></div>' : ''}
            </section>
        </main>
    `;
}

function renderDeveloperToolsScreen(uiState) {
    const database = uiState.developerToolsTab === 'database';
    return `<section class="developer-workspace" aria-labelledby="developer-tools-title">
        <header class="developer-toolbar panel">
            <h1 id="developer-tools-title" tabindex="-1">Developer Tools</h1>
            <nav aria-label="Developer Tools sections">
                <button type="button" class="quiet-button" data-intent="ui.developerTools.generators" aria-pressed="${!database}">Generators</button>
                <button type="button" class="quiet-button" data-intent="ui.developerTools.database" aria-pressed="${database}">Database Files</button>
            </nav>
            <button type="button" class="quiet-button" data-intent="ui.developerTools.close">Close Dev Tools</button>
        </header>
        <section class="developer-content panel">
            ${database ? `<h2>Database Files</h2>
                <p class="muted">Read-only authored data modules. Open a file to view its source in a separate browser tab. Account and character saves are excluded.</p>
                <ul class="developer-file-list">${DEVELOPER_DATABASE_FILES.map(file => `<li><a href="js/text/data/${escapeAttr(file)}" target="_blank" rel="noopener noreferrer">${escapeHtml(file)}</a></li>`).join('')}</ul>` : renderGeneratorWorkspace(uiState)}
        </section>
    </section>`;
}

function renderGeneratorWorkspace(uiState) {
    const config=uiState.developerGeneratorConfig ?? DEFAULT_GENERATOR_CONFIG;
    const report=uiState.developerGeneratorReport;
    return `<h2>World Builder</h2>
        <p class="muted">Configure and generate independent city or village candidates. Other generators remain unavailable. No character saves or canonical geography are modified.</p>
        <form id="developer-generator-form" class="developer-generator-form">
            <label>Generator <select name="generator">${GENERATOR_OPTIONS.map(id=>`<option value="${id}" ${config.generator===id?'selected':''}>${id[0].toUpperCase()+id.slice(1)}</option>`).join('')}</select></label>
            <label>Settlement profile (city/village only) <select name="profileId">${SETTLEMENT_GENERATION_PROFILES.map(p=>`<option value="${escapeAttr(p.id)}" ${config.profileId===p.id?'selected':''}>${escapeHtml(p.id)} · revision ${p.revision}</option>`).join('')}</select></label>
            <label>Local seed <input name="seed" inputmode="numeric" maxlength="10" value="${escapeAttr(config.seed)}"></label>
            ${['city','village'].includes(config.generator)?renderSandboxControls(config.profileId,uiState.developerSandboxConfig):''}
            <button type="submit" class="primary-button">Inspect Configuration</button>
            <button type="submit" value="generate" class="primary-button">Generate Candidate</button>
        </form>
        ${report?`<section aria-live="polite" tabindex="-1" id="developer-generator-report">
            <h3>Configuration diagnostics</h3>
            <p>${report.errors.length?'Invalid configuration':'Valid request format'}</p>
            <ul>${[...report.errors,...report.unresolved].map(x=>`<li>${escapeHtml(x)}</li>`).join('')}</ul>
            ${report.suitability?`<p>Site eligibility: ${report.suitability.eligible?'eligible':'unresolved or incompatible'}</p><p>Missing requirements: ${escapeHtml(report.suitability.missing.join(', '))}</p>`:''}
            <h3>Derived domain seeds</h3><dl>${Object.entries(report.domainSeeds).map(([key,value])=>`<dt>${escapeHtml(key)}</dt><dd>${value}</dd>`).join('')}</dl>
        </section>`:''}
        ${uiState.developerSandboxResult?renderSandboxResult(uiState.developerSandboxResult):''}`;
}

export function renderCreatorIntro(state, uiState, session = {}) {
    const identity = state.player.identity;
    const story = getBackstory(identity.backstoryId);
    const intro = (uiState.creatorIntro ?? []).map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('');
    return `
        <main class="landing-screen">
            <section class="landing-card panel intro-card">
                <p class="eyebrow">${escapeHtml(identity.nation)} &middot; ${escapeHtml(identity.startingCity)}</p>
                <h1 tabindex="-1">${escapeHtml(identity.name)}</h1>
                <p class="muted">${[identity.raceName, state.player.jobs.mainJobName, story?.name].filter(Boolean).map(escapeHtml).join(' &middot; ')}</p>
                <h2>${escapeHtml(getCreatorSummary(uiState.creator).openingTitle)}</h2>
                <div class="intro-prose">${intro}</div>
                <button type="button" class="primary-button" data-intent="creator.begin">Begin Journey</button>
                <small role="status" class="muted">${escapeHtml(uiState.activeFeedback ?? '')}</small>
            </section>
        </main>
    `;
}

export function renderMinimap(map, compact = false) {
    if (!map) return '<div class="minimap-empty">No local map knowledge.</div>';
    const width = Math.max(1, map.width);
    const height = Math.max(1, map.height);
    const cell = 20;
    const pad = 10;
    const svgWidth = width * cell + pad * 2;
    const svgHeight = height * cell + pad * 2;
    const center = (point) => ({ x: pad + (point.x + 0.5) * cell, y: pad + (point.y + 0.5) * cell });

    const connections = (map.connections ?? []).map((connection) => {
        const from = center(connection.from);
        const to = center(connection.to);
        const ratio = connection.targetVisited ? 1 : connection.exit ? 0.68 : 0.45;
        const tx = from.x + (to.x - from.x) * ratio;
        const ty = from.y + (to.y - from.y) * ratio;
        const classes = ['map-link', connection.exit ? 'map-link-exit' : '', connection.currentSource ? 'map-link-current' : ''].filter(Boolean).join(' ');
        return `<line class="${classes}" x1="${from.x}" y1="${from.y}" x2="${tx}" y2="${ty}"></line>`;
    }).join('');

    const cells = (map.cells ?? []).map((entry) => {
        const point = center(entry);
        return entry.current
            ? `<circle class="map-cell map-current" cx="${point.x}" cy="${point.y}" r="5"><title>You are here</title></circle>`
            : `<rect class="map-cell" x="${point.x - 3.5}" y="${point.y - 3.5}" width="7" height="7"><title>Visited area</title></rect>`;
    }).join('');

    return `
        <div class="minimap-wrap">
            ${compact ? '' : `<div class="map-caption"><strong>${escapeHtml(map.placeName)}</strong><span>${escapeHtml(map.currentLabel)}</span></div>`}
            <svg class="minimap" viewBox="0 0 ${svgWidth} ${svgHeight}" role="img" aria-label="Discovered local map of ${escapeAttr(map.placeName)}">
                ${connections}${cells}
            </svg>
            ${compact ? '' : `<div class="map-legend"><span><b class="legend-current"></b> You</span><span><b class="legend-known"></b> Known</span><span>faint paths = not yet traveled</span></div>`}
        </div>
    `;
}

function renderHeader(model, uiState, session) {
    return `
        <header class="game-header unified-header">
            <button type="button" class="menu-button corner-menu" aria-label="Open menu" title="Menu" data-intent="ui.menu.open">☰</button>
            <button type="button" class="place-heading header-disclosure" data-intent="ui.map.open" aria-label="Open known area map">
                <strong>${escapeHtml(model.header.placeName)}</strong>
                ${model.header.region && model.header.region !== model.header.placeName ? `<span>${escapeHtml(model.header.region)}</span>` : ''}
            </button>
            <button type="button" class="header-disclosure character-heading" data-intent="ui.character.open"><strong>${escapeHtml(model.character.name)}</strong><small data-wallet-total="${escapeAttr(model.character.walletCoin ?? 0)}">◉ ${escapeHtml((model.character.walletCoin ?? 0).toLocaleString("en-US"))}</small></button>
            ${renderEnvironmentHud(model.header)}
            ${renderResourceHud(model.character, session?.settings?.resourceHud)}
        </header>
    `;
}

function renderEnvironmentHud(header) {
    const hour = (header.secondsOfDay ?? 0) / 3600;
    const night = hour < 6 || hour >= 18;
    const stage = hour < 5 ? 'Night' : hour < 7 ? 'Sunrise' : hour < 11 ? 'Morning' : hour < 13 ? 'Noon' : hour < 17 ? 'Afternoon' : hour < 19 ? 'Sunset' : 'Night';
    const progress = night ? ((hour + 6) % 24) / 12 : (hour - 6) / 12;
    const angle = Math.PI * Math.max(0, Math.min(1, progress));
    const x = 18 - 13 * Math.cos(angle), y = 19 - 13 * Math.sin(angle);
    const celestial = night ? '<path d="M1 -4a4.5 4.5 0 1 0 4 6A4 4 0 0 1 1 -4Z" fill="#b9c9ef"/>' : '<circle r="3.5" fill="#e9b653"/>';
    return `<div class="environment-hud" aria-label="Environmental conditions">
        <span class="environment-indicator" tabindex="0" data-world-time="${escapeAttr(header.worldTime)}" title="${escapeAttr(stage + " · " + header.worldTime)}" aria-label="${escapeAttr(stage + " · " + header.worldTime)}"><svg viewBox="0 0 36 24" width="36" height="24" aria-hidden="true"><path d="M5 19a13 13 0 0 1 26 0M2 19h32" fill="none" stroke="currentColor" stroke-width="1" opacity=".65"/><g transform="translate(${x} ${y})">${celestial}</g></svg><span class="environment-tip">${escapeHtml(stage + " · " + header.worldTime)}</span></span>
        <span class="environment-indicator environment-unknown" tabindex="0" title="Weather unknown" aria-label="Weather unknown"><svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M6 17a4 4 0 0 1 0-8 6 6 0 0 1 11-1 4.5 4.5 0 0 1 1 9H6Z"/><path d="M11 10q2-2 3 0t-2 3M12 15v.5"/></svg><span class="environment-tip">Weather unknown</span></span>
        <span class="environment-indicator environment-unknown" tabindex="0" title="Daily temperature unknown" aria-label="Daily temperature unknown"><svg viewBox="0 0 16 30" width="16" height="30" aria-hidden="true"><defs><linearGradient id="daily-thermal-scale" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#416cce"/><stop offset="25%" stop-color="#67b9dc"/><stop offset="50%" stop-color="#8ca878"/><stop offset="75%" stop-color="#e5ad4c"/><stop offset="100%" stop-color="#c94437"/></linearGradient></defs><rect x="2" y="2" width="6" height="26" rx="3" fill="url(#daily-thermal-scale)"/><text x="12" y="18" fill="currentColor" font-size="9" text-anchor="middle">?</text></svg><span class="environment-tip">Daily temperature unknown</span></span>
    </div>`;
}

function renderResourceHud(character, mode = "hidden") {
    const icons = {hp: '<path d="M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13Z"/>',mp: '<path d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>',tp: '<path d="m4 6 6 6-6 6m9-12 6 6-6 6"/>',st: '<path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z"/>'};
    return `<div class="resource-hud hud-${escapeAttr(mode)}">${[...character.resources.filter(item => item.id !== "tp"), ...(character.resources.some(item => item.id === "st") ? [] : [{id:"st",label:"Stamina",current:null,max:null,ratio:0}]), ...character.resources.filter(item => item.id === "tp")].map(item => { const name = ({hp:"Health",mp:"Mana",tp:"Momentum",st:"Stamina"})[item.id] ?? item.label; const unavailable = item.current == null || item.max == null; const value = unavailable ? "Not implemented" : `${item.current}/${item.max}`; return `<div class="hud-resource hud-${escapeAttr(item.id)}${unavailable ? " hud-unavailable" : ""}" tabindex="0" aria-label="${escapeAttr(name + ": " + value)}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${icons[item.id] ?? ""}</svg><small class="hud-current" aria-hidden="true">${escapeHtml(unavailable ? "–" : item.current)}</small><div class="hud-meter" ${unavailable ? 'role="img" aria-label="Stamina not implemented"' : `role="meter" aria-label="${escapeAttr(name)}" aria-valuemin="0" aria-valuemax="${escapeAttr(item.max)}" aria-valuenow="${escapeAttr(item.current)}"`}><span style="width:${Math.max(0,Math.min(100,item.ratio*100))}%"></span></div><span class="hud-tooltip">${escapeHtml(name + ": " + value)}</span></div>`; }).join("")}</div>`;
}

function renderNavigationRail(uiState) {
    const icons = { scene: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>', character: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-3a8 8 0 0 1 16 0v3"/>', spellbook: '<path d="M3 4h7l2 2 2-2h7v16h-7l-2 2-2-2H3zM12 6v16M6 9h3M15 9h3"/>', journal: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>', codex: '<path d="M3 4h5v16H3zM10 4h5v16h-5zM17 5l3-1 3 15-3 1z"/>', craft: '<path d="M4 4l5-2 7 7-4 4-7-7zM12 13l8 8 2-2-8-8"/>', world: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>' };
    return `<aside class="game-rail"><nav class="primary-nav" aria-label="Game views">${PRIMARY_NAV.map(([id, label]) => {
        const current = (uiState.activeView ?? "scene") === id;
        return `<button type="button" data-view="${id}" aria-label="${escapeAttr(label)}" title="${escapeAttr(label)}" class="${current ? "selected" : ""}"${current ? ' aria-current="page"' : ""}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${icons[id]}</svg></button>`;
    }).join("")}</nav></aside>`;
}

function renderSectionToolbar(view, selected, meta = '') {
    return `<div class="compact-view-toolbar">
        <nav class="view-sections" aria-label="${escapeAttr(formatType(view))} sections">
            ${VIEW_SECTIONS[view].map(([id, label]) => `<button type="button" class="quiet-button view-section${id === selected ? ' selected' : ''}" data-view-section="${escapeAttr(id)}" aria-pressed="${id === selected}">${escapeHtml(label)}</button>`).join('')}
        </nav>
        ${meta}
    </div>`;
}

function renderPrimaryView(model, viewId, uiState = {}) {
    if (viewId === 'character') return renderCharacterView(model, uiState);
    if (viewId === 'spellbook') return renderSpellbookView(model);
    if (viewId === 'journal') return renderJournalView(model, uiState);
    if (viewId === 'codex') return renderCodexView(model, uiState);
    if (viewId === 'craft') return renderCraftView(model, uiState);
    if (viewId === 'world') return renderWorldView(model);
    return renderSceneView(model, uiState);
}

export function renderLocalityDirectory(directory, selected = 'nearby') {
    const mode = selected === 'area' ? 'area' : 'nearby';
    const rows = directory?.[mode] ?? [];
    const controls = ['nearby','area'].map(key => `<button type="button" class="quiet-button locality-directory-tab" data-locality-directory="${key}" aria-pressed="${mode===key}">${key==='nearby'?'Nearby':'Area'}</button>`).join('');
    const content = rows.length ? rows.map(row => `<li><strong>${escapeHtml(row.label)}</strong>${row.present?' <small>Here now</small>':''}</li>`).join('') : '<li class="empty-note">Nothing discovered here yet.</li>';
    return `<section class="locality-directory" aria-label="Local directory"><div class="locality-directory-tabs" role="group" aria-label="Directory scope">${controls}</div><ul aria-label="${mode==='nearby'?'Nearby':'Area'} known points">${content}</ul></section>`;
}

function renderSceneView(model, uiState = {}) {
    const scene = model.scene;
    const presentation = scene.presentation ?? {};
    const mode = presentation.mode ?? 'settlement';
    const activity = mode === 'travel' || mode === 'activity';
    const calm = !activity && mode !== 'combat';
    const venue = presentation.venue;
    const surroundings = `<p class="scene-description">${escapeHtml(scene.description)}</p>`;
    let focal = surroundings;
    if (mode === 'combat') {
        focal = renderSceneCombat(presentation.combat);
    } else if (mode === 'travel') {
        const journey = presentation.journey;
        focal = `<div class="scene-journey"><h2>${journey?.waiting ? 'Waiting to depart' : 'On the road'}</h2>
            <div class="scene-route"><span>${escapeHtml(journey?.from ?? scene.title)}</span><span aria-hidden="true">→</span><strong>${escapeHtml(journey?.to ?? model.activity?.detail ?? 'Destination')}</strong></div>
            </div>`;
    } else if (mode === 'activity') {
        focal = surroundings;
    } else if (mode === 'venue' && venue) {
        focal = `<h2 class="scene-venue-name">${escapeHtml(venue.name)}</h2><p class="scene-description">${escapeHtml(venue.notes)}</p>`;
    } else if (mode === 'wilderness' && model.map) {
        focal = surroundings;
    } else if (presentation.entrance) {
        focal += `<p class="scene-observation">You are at the entrance to ${escapeHtml(presentation.entrance.name)}.</p>`;
    }
    const local = model.information?.local;
    const settlement = local?.mode === 'locality';
    const known = settlement ? [...local.destinations, ...local.points] : scene.nearby;
    // The directory owns passive knowledge; the navigation list retains only
    // existing actionable choices in settlements, never inventing new actions.
    const choices = settlement ? known.filter(entry => {
        if (!calm || entry.present || !entry.action?.id) return false;
        // The same crossing or approach may already be in the contextual bar.
        return !model.contextualActions.some(action => action.intent === entry.action.intent
            && (action.payload?.destinationId === entry.id || action.payload?.poiId === entry.id));
    }) : known;
    const nearby = choices.length
        ? `<section class="scene-observations" aria-label="${settlement?'Known navigation choices':'Places'}"><h2>${settlement?'Known navigation choices':'Places'}</h2><div class="scene-observation-list">${choices.map(entry => `<article class="scene-observation-row"><strong>${escapeHtml(entry.name)}</strong><small>${escapeHtml(entry.present ? 'Here now' : entry.navigationState === 'remembered' ? 'Remembered · retrace needed' : entry.navigationState === 'familiar' ? 'Familiar route' : 'Recently spotted')}</small>${calm && !entry.present ? informationActionButton(entry.action) : ''}</article>`).join('')}</div></section>`
        : '';
    const field = mode === 'wilderness' && model.map;
    const map = field
        ? `<section class="area-field-minimap" aria-label="Local minimap">${renderMinimap(model.map, true)}</section>`
        : mode === 'settlement' && settlement ? renderSettlementAddressMap(model.localityMap) : '';
    const actions = renderContextActions(model.actionMenu, uiState, settlement ? known : []);
    const directory = calm && settlement ? renderLocalityDirectory(model.localityDirectory, uiState.localityDirectoryScope) : '';
    const navigation = calm ? `${field ? renderMovementPad(model.movement) : ''}${directory}${nearby}` : '';
    return `
        <section class="panel primary-view scene-view compact-view" aria-label="Area" data-scene-mode="${escapeAttr(mode)}">
            ${map ? `<div class="scene-map-layout">${map}<div class="scene-controls">${actions}${navigation}</div></div>` : ''}
            <section class="current-situation" aria-label="Current Situation">
                <h2>Current Situation</h2>
                ${activity ? renderActivityStatus(model.activity) : ''}
                ${map ? '' : actions}
                <div class="scene-focal"><div class="area-narrative">${focal}</div></div>
                ${renderActivityFeed(scene.recent, true)}
            </section>
            ${map ? '' : navigation}
            ${renderHistory(scene.history, uiState.historyExpanded)}
            ${mode !== 'combat' ? renderPursuits(presentation.pursuits ?? []) : ''}
        </section>`;
}

// Settlement addresses are remembered locations, not a physical road survey.
export function renderSettlementAddressMap(map) {
    const physical = map?.mode === 'physical';
    const cells = ['grid', 'topology', 'physical'].includes(map?.mode) ? map.cells ?? [] : [];
    const svgWidth = 240;
    const svgHeight = 160;
    const fit = cells.length ? fitAddressMarkers(cells, svgWidth, svgHeight, physical ? map.frame : null, physical ? 1 : 20) : null;
    const markers = [...cells].sort((a,b) => Number(a.current) - Number(b.current)).map(cell => {
        const { x, y } = fit(cell);
        if (!cell.current) return `<rect class="map-cell" x="${x-3}" y="${y-3}" width="6" height="6" rx="1"><title>Remembered location</title></rect>`;
        const title = map.currentPoi?.label ? 'Current area: ' + map.currentPoi.label : 'Current area';
        return `<rect class="map-cell map-current" x="${x-6}" y="${y-6}" width="12" height="12" rx="2"><title>${escapeHtml(title)}</title></rect>`;
    }).join('');
    const note = physical ? 'Approximate positions · Nearby addresses may share a marker' : 'Known addresses only · physical layout not mapped';
    const label = map?.currentPoi?.label;
    return `<aside class="area-minimap settlement-address-map" aria-label="Local minimap" data-address-count="${cells.length}">
        <div class="address-map-heading"><strong>Local map</strong><small>${cells.length} known ${cells.length === 1 ? 'location' : 'locations'}</small></div>
        <svg viewBox="0 0 ${svgWidth} ${svgHeight}" role="img" aria-label="Remembered local addresses">${markers || '<text x="120" y="80" text-anchor="middle" class="address-map-empty">No local address map available.</text>'}</svg>
        <div class="map-legend"><span><b class="legend-current"></b> Current area</span><span><b class="legend-known"></b> Visited</span></div>
        ${label ? `<p class="address-map-location">${escapeHtml(label)}</p>` : ''}
        <p class="address-map-note">${note}</p>
    </aside>`;
}

// Equal scale, north up. Physical samples use a fixed approved district extent;
// schematic fallback fits only its projected known addresses. Neither grants
// discovery, interprets lines as roads, nor supplies a movement target.
function fitAddressMarkers(cells, width, height, frame, maxScale) {
    const xs = cells.map(cell => cell.x);
    const ys = cells.map(cell => cell.y);
    const left = frame?.left ?? Math.min(...xs);
    const top = frame?.top ?? Math.min(...ys);
    const dx = (frame?.right ?? Math.max(...xs)) - left;
    const dy = (frame?.bottom ?? Math.max(...ys)) - top;
    const scale = Math.min(maxScale, (width - 32) / Math.max(dx, 1), (height - 32) / Math.max(dy, 1));
    return cell => ({
        x: width / 2 + (cell.x - left - dx / 2) * scale,
        y: height / 2 + (cell.y - top - dy / 2) * scale,
    });
}

function renderSceneCombat(combat) {
    return `<section class="scene-combat" aria-label="Engagement">
        <h2>Engagement</h2>
        <div class="scene-combat-list">${(combat?.combatants ?? []).map(actor => `
            <article class="scene-combatant"><div><strong>${escapeHtml(actor.name)}</strong><small>${escapeHtml(actor.side === 'enemy' ? 'Opponent' : actor.side === 'player' ? 'You' : 'Companion')}</small></div>
                <div class="combatant-condition">${actor.hp === null ? escapeHtml(actor.condition) : `HP ${escapeHtml(actor.hp)}/${escapeHtml(actor.maxHp)} · ${escapeHtml(actor.condition)}`}</div>
                ${actor.readyInSeconds === null ? '' : `<small>${actor.readyInSeconds ? `Ready in ${escapeHtml(actor.readyInSeconds)}s` : 'Ready'} </small>`}
            </article>`).join('')}</div>
        </section>`;
}

function renderChronicle(rows) {
    if (!rows.length) return '<p class="empty-note">Your recent experiences will be recorded here.</p>';
    return `<div class="chronicle-list">${rows.map(row => `<article class="chronicle-row"><small>${escapeHtml(row.timeLabel)}</small><p>${escapeHtml(row.text)}</p></article>`).join('')}</div>`;
}

function renderPursuits(entries) {
    if (!entries.length) return '';
    return `<section class="panel pursuit-panel" aria-label="Current pursuits">
        <div class="panel-heading"><h2>Current pursuits</h2><small>${entries.length}/3</small></div>
        ${entries.map(entry => `<article class="pursuit-row"><div><strong>${escapeHtml(entry.title)}</strong><button type="button" class="quiet-button pursuit-pin" data-pursuit-pin="${escapeAttr(entry.id)}" aria-label="Unpin ${escapeAttr(entry.title)}" aria-pressed="true">Unpin</button></div>
            ${entry.status === 'complete' ? '<small>Complete</small>' : `<small>${escapeHtml(entry.progress || entry.summary)}</small>`}
        </article>`).join('')}
        </section>`;
}

function renderCharacterView(model, uiState = {}) {
    const section = normalizeViewSection('character', uiState.viewSections?.character);
    const show = id => section === 'all' || section === id;
    const preparation = model.information?.preparation;
    const equipped = preparation?.equipment?.length
        ? preparation.equipment.map((entry) => `
            <article class="nearby-card">
                <div><strong>${escapeHtml(entry.name)}</strong><small>${escapeHtml(entry.slotLabel)}</small></div>
                ${informationActionButton(entry.action)}
            </article>
        `).join('')
        : '<p class="empty-note">No equipment is currently worn.</p>';
    const carried = preparation?.containers?.length
        ? preparation.containers.map((container) => `
            <section class="opportunity-group">
                <div class="panel-heading opportunity-group-heading"><h3>${escapeHtml(container.label)}</h3><small>${escapeHtml(container.used)}/${escapeHtml(container.capacity)} slots</small></div>
                <div class="nearby-list">${container.items.length ? container.items.map((item) => `
                    <article class="nearby-card">
                        <div><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(item.quantity)} · ${escapeHtml(formatType(item.kind))}</small></div>
                        ${item.consumptionLabel ? `<p class="muted item-consumption-label">${escapeHtml(item.consumptionLabel)}</p>` : ''}
                        ${item.blocker ? `<p class="muted">${escapeHtml(item.blocker)}</p>` : ''}
                        ${informationActionButton(item.action)}
                        ${item.transfers.map(informationActionButton).join('')}
                        ${(item.contextualActions ?? []).map(informationActionButton).join('')}
                    </article>
                `).join('') : '<p class="empty-note">Nothing here.</p>'}</div>
            </section>
        `).join('')
        : '<p class="empty-note">No carried containers are accessible here.</p>';
    const skills = model.information?.skills?.entries?.length
        ? model.information.skills.entries.map((entry) => `<article class="nearby-card"><div><strong>${escapeHtml(entry.name)}</strong><small>${escapeHtml(entry.rank ?? 'practice')}</small></div><p>Learned ${escapeHtml(entry.learned)} · effective ${escapeHtml(entry.effective)} / ${escapeHtml(entry.cap)}</p></article>`).join('')
        : '<p class="empty-note">You haven’t trained any skills yet.</p>';
    const capabilities = model.information?.capabilities?.entries?.length
        ? model.information.capabilities.entries.map((entry) => `<article class="nearby-card"><div><strong>${escapeHtml(entry.name)}</strong><small>${escapeHtml(formatType(entry.kind))}</small></div><p>${escapeHtml(entry.description)}</p></article>`).join('')
        : '<p class="empty-note">You haven’t learned any additional skills yet.</p>';
    const companions = model.party?.entries?.length
        ? model.party.entries.map(renderCompanionCard).join('')
        : '<p class="empty-note">No one has joined you on the road yet.</p>';
    return `
        <section class="panel primary-view character-view compact-view" aria-label="Character">
            ${renderSectionToolbar('character', section, `<small class="compact-meta">${model.character.backstory ? escapeHtml(model.character.backstory) + ' &middot; ' : ''}Gear &amp; training · ${escapeHtml(formatCurrencyBalance(preparation?.coin ?? 0))}</small>`)}
            ${show('gear') ? `<div class="attribute-grid large-attributes">${model.character.attributes.map((item) => `<div><span>${escapeHtml(item.label)}</span><strong>${escapeHtml(item.value)}</strong></div>`).join('')}</div>
            <section class="opportunity-group"><div class="panel-heading opportunity-group-heading"><h2>Equipped</h2><small>${escapeHtml(preparation?.equipment?.length ?? 0)} items</small></div><div class="nearby-list">${equipped}</div></section>` : ''}
            ${show('inventory') ? `<section class="opportunity-group"><div class="panel-heading opportunity-group-heading"><h2>Carried</h2><small>${escapeHtml(preparation?.itemCount ?? 0)} items</small></div>${carried}</section>` : ''}
            ${show('skills') ? `<section class="opportunity-group"><div class="panel-heading opportunity-group-heading"><h2>Skills</h2><small>${escapeHtml(model.character.discipline)}</small></div><div class="nearby-list">${skills}</div>
            <h3>Trade knowledge</h3>${model.settlementServices.production.filter(entry => entry.learned).map(entry => `<p>${escapeHtml(entry.name)} · ${escapeHtml(formatType(entry.proficiencyId))} ${entry.proficiency}</p>`).join('')}</section>
            <section class="opportunity-group"><div class="panel-heading opportunity-group-heading"><h2>Capabilities</h2></div><div class="nearby-list">${capabilities}</div></section>` : ''}
            ${show('company') ? `<section class="opportunity-group"><div class="panel-heading opportunity-group-heading"><h2>Traveling company</h2><small>${escapeHtml(model.party?.activeCount ?? 0)} with you</small></div><div class="nearby-list">${companions}</div></section>` : ''}
        </section>
    `;
}

function renderCompanionCard(entry) {
    const current = entry.currentApproach;
    const approachChoices = entry.approaches?.length
        ? entry.approaches.map((approach) => `
            <article class="nearby-card ${approach.selected ? 'is-recommended' : ''}">
                <div><strong>${escapeHtml(approach.name)}</strong><small>${approach.selected ? 'Current' : 'Alternative'}</small></div>
                <p>${escapeHtml(approach.summary)}</p>
                <p class="muted">${escapeHtml(approach.quote)}</p>
                ${partyActionButton(approach.action)}
            </article>
        `).join('')
        : '';
    const status = entry.active ? 'Traveling with you' : `Staying at ${entry.locationName}`;
    return `
        <article class="nearby-card companion-card">
            <div><strong>${escapeHtml(entry.name)}</strong><small>${escapeHtml(entry.title)} · Lv.${escapeHtml(entry.level)}</small></div>
            ${entry.description ? `<p>${escapeHtml(entry.description)}</p>` : ''}
            <p class="muted">${escapeHtml(status)} · HP ${escapeHtml(entry.hp)}/${escapeHtml(entry.maxHp)}</p>
            ${current ? `<p><strong>${escapeHtml(current.name)}:</strong> ${escapeHtml(current.summary)}</p><p class="muted">${escapeHtml(current.quote)}</p>` : ''}
            ${entry.active && approachChoices ? `<details class="opportunity-details"><summary>Field approach</summary><div class="nearby-list">${approachChoices}</div></details>` : ''}
            ${partyActionButton(entry.membershipAction)}
        </article>
    `;
}

function renderSpellbookView(model) {
    const entries = model.spellbook?.entries ?? [];
    const content = entries.length
        ? entries.map((entry) => `
            <article class="nearby-card opportunity-card status-${entry.available ? 'ready' : 'blocked'}">
                <div><strong>${escapeHtml(entry.name)}</strong><small>${escapeHtml(entry.schoolName ?? formatType(entry.kind))}</small></div>
                <p>${escapeHtml(entry.cost)} · ${escapeHtml(formatDuration(entry.activationSeconds))} to use${entry.cooldownSeconds ? ` · ${escapeHtml(formatDuration(entry.cooldownSeconds))} recovery` : ''}</p>
                ${entry.available ? '' : `<p class="opportunity-blockers">${escapeHtml(entry.reason ?? 'Not ready now.')}</p>`}
                ${entry.available ? informationActionButton({ id: `information:ability:${entry.id}`, label: `Use ${entry.name}` }) : ''}
            </article>
        `).join('')
        : '<p class="empty-note">You haven’t learned any spells or techniques yet.</p>';
    return `
        <section class="panel primary-view spellbook-view compact-view" aria-label="Spellbook">
            <div class="compact-view-toolbar"><small class="compact-meta">${escapeHtml(entries.length)} known · ${escapeHtml(entries.filter(entry => entry.available).length)} ready</small></div>
            <div class="nearby-list opportunity-list">${content}</div>
        </section>
    `;
}

function renderJournalView(model, uiState = {}) {
    const guideTips = uiState.journalGuideTips !== false;
    const pinnedIds = (model.scene.presentation?.pursuits ?? []).map(entry => entry.id);
    const chronicle = model.scene.presentation?.chronicle ?? [];
    const sectionId = normalizeJournalSection(uiState.journalSection);
    const sourceGroups = model.opportunities?.groups ?? [];
    const sourceEntries = model.opportunities?.entries ?? sourceGroups.flatMap((group) => group.entries ?? []);
    const groups = sourceGroups.map((group) => {
        const entries = (group.entries ?? []).filter((entry) => matchesJournalSection(entry, sectionId));
        const count = (status) => entries.filter((entry) => entry.status === status).length;
        return {
            ...group, entries,
            activeCount: count('active'), readyCount: count('ready'),
            availableCount: count('available'), blockedCount: count('blocked'), completeCount: count('complete'),
        };
    }).filter((group) => group.entries.length);
    const fallbackEntries = sourceEntries.filter((entry) => matchesJournalSection(entry, sectionId));
    const content = sectionId === 'chronicle' ? renderChronicle(chronicle) : groups.length
        ? groups.map((group) => renderOpportunityGroup(group, model.opportunities.recommendedOpportunityId, model.activity?.canAdvance, guideTips, pinnedIds)).join('')
        : fallbackEntries.length
            ? `<div class="nearby-list opportunity-list">${fallbackEntries.map((entry) => renderOpportunityCard(entry, model.opportunities?.recommendedOpportunityId, model.activity?.canAdvance, guideTips, pinnedIds)).join('')}</div>`
            : '<p class="empty-note">No entries in this section yet.</p>';
    return `
        <section class="panel primary-view journal-view" aria-label="Journal">
            <div class="journal-heading">
                <nav class="journal-sections" aria-label="Journal sections">
                    ${JOURNAL_SECTIONS.map((section) => {
                        const selected = section.id === sectionId;
                        const count = section.id === 'chronicle' ? chronicle.length : sourceEntries.filter((entry) => matchesJournalSection(entry, section.id)).length;
                        return `<button type="button" class="quiet-button journal-section${selected ? ' selected' : ''}" data-journal-section="${escapeAttr(section.id)}" aria-pressed="${selected}">${escapeHtml(section.label)} <small>${count}</small></button>`;
                    }).join('')}
                </nav>
                <button type="button" class="quiet-button journal-guide-toggle" data-intent="ui.journal.toggleGuide" aria-pressed="${guideTips}">Guide tips: ${guideTips ? 'On' : 'Off'}</button>
            </div>
            ${model.activity ? `<div class="journal-activity"><strong>${escapeHtml(model.activity.label)}</strong>${model.activity.detail ? `<span>${escapeHtml(model.activity.detail)}</span>` : ''}</div>` : ''}
            <div class="opportunity-groups">${content}</div>
        </section>
    `;
}

function renderOpportunityGroup(group, recommendedOpportunityId, busy = false, guideTips = true, pinnedIds = []) {
    const counts = [
        group.activeCount ? `${group.activeCount} active` : null,
        group.readyCount ? `${group.readyCount} ready` : null,
        group.availableCount ? `${group.availableCount} available` : null,
        group.blockedCount ? `${group.blockedCount} blocked` : null,
        group.completeCount ? `${group.completeCount} complete` : null,
    ].filter(Boolean).join(' · ') || 'known';
    const label = group.current ? `${group.label} · current` : group.label;
    const id = `opportunity-group-${group.id}`;
    return `
        <section class="opportunity-group" aria-labelledby="${escapeAttr(id)}">
            <div class="panel-heading opportunity-group-heading">
                <h2 id="${escapeAttr(id)}">${escapeHtml(label)}</h2>
                <small>${escapeHtml(counts)}</small>
            </div>
            <div class="nearby-list opportunity-list">
                ${(group.entries ?? []).map((entry) => renderOpportunityCard(entry, recommendedOpportunityId, busy, guideTips, pinnedIds)).join('')}
            </div>
        </section>
    `;
}

function renderOpportunityCard(entry, recommendedOpportunityId, busy = false, guideTips = true, pinnedIds = []) {
    const requirementList = entry.requirements?.length
        ? `<ul class="opportunity-requirements">${entry.requirements.map((item) => `<li>${item.met ? '✓' : '○'} ${escapeHtml(item.label)}</li>`).join('')}</ul>`
        : '';
    const blockers = entry.blockers?.length
        ? `<p class="opportunity-blockers"><strong>Blocked:</strong> ${escapeHtml(entry.blockers.join(' '))}</p>`
        : '';
    const canAct = !busy || entry.action?.intent === 'activity.advanceToCompletion';
    const action = entry.action
        ? `<button type="button" class="primary-button" data-opportunity-action="${escapeAttr(entry.id)}"${canAct ? '' : ' disabled title="Finish the current activity first"'}>${escapeHtml(entry.action.label)}</button>`
        : '';
    const isRecommended = canAct && recommendedOpportunityId === entry.id;
    const recommended = isRecommended ? '<span class="opportunity-recommended">Suggested next</span>' : '';
    const regionPrefix = entry.regionLabel && String(entry.title).startsWith(`${entry.regionLabel} ·`)
        ? `${entry.regionLabel} ·`
        : null;
    const displayTitle = regionPrefix ? String(entry.title).slice(regionPrefix.length).trimStart() : entry.title;
    const motivation = entry.motivation ?? playerFacingMotivation(entry.category);
    const guide = guideTips && motivation
        ? `<details class="opportunity-help"><summary aria-label="Guide tip for ${escapeAttr(displayTitle)}" title="Guide tip">ⓘ</summary><p>${escapeHtml(motivation)}</p></details>`
        : '';
    const pinned = pinnedIds.includes(entry.id);
    const pin = isPursuitEntry(entry) && (pinned || entry.status !== 'complete')
        ? `<button type="button" class="quiet-button pursuit-pin" data-pursuit-pin="${escapeAttr(entry.id)}" aria-pressed="${pinned}" aria-label="${pinned ? 'Unpin' : 'Pin'} ${escapeAttr(displayTitle)}"${!pinned && pinnedIds.length >= 3 ? ' disabled title="Unpin a pursuit first"' : ''}>${pinned ? 'Unpin' : 'Pin pursuit'}</button>` : '';
    const detailParts = [
        entry.progress ? `<p><strong>Progress:</strong> ${escapeHtml(entry.progress)}</p>` : '',
        requirementList,
    ].filter(Boolean).join('');
    const details = detailParts
        ? `<details class="opportunity-details"><summary>Details</summary>${detailParts}</details>`
        : '';
    const classes = [
        'nearby-card',
        'opportunity-card',
        `status-${escapeAttr(entry.status ?? 'available')}`,
        isRecommended ? 'is-recommended' : '',
    ].filter(Boolean).join(' ');
    return `
        <article class="${classes}">
            <div class="journal-card-heading"><strong>${escapeHtml(displayTitle)}</strong><small>${escapeHtml(formatType(entry.category))} · ${escapeHtml(entry.status)}</small>${guide}</div>
            ${recommended}
            <p class="journal-notice">${escapeHtml(entry.summary)}</p>
            ${blockers}${details}<div class="journal-card-actions">${pin}${action}</div>
        </article>
    `;
}

function renderCodexToolbar(selected) {
    const paths = {
        maps: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>',
        places: '<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/>',
        contacts: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
        recipes: '<path d="M4 3h13a3 3 0 0 1 3 3v15H7a3 3 0 0 1-3-3zM4 17h16M8 7h8M8 11h6"/>',
    };
    return `<div class="compact-view-toolbar"><nav class="view-sections codex-sections" aria-label="Codex sections">${VIEW_SECTIONS.codex.map(([id, label]) => `<button type="button" class="quiet-button view-section${id === selected ? ' selected' : ''}" data-view-section="${escapeAttr(id)}" aria-label="${escapeAttr(label)}" title="${escapeAttr(label)}" aria-pressed="${id === selected}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[id]}</svg></button>`).join('')}</nav></div>`;
}

function renderCodexView(model, uiState = {}) {
    const section = normalizeViewSection('codex', uiState.viewSections?.codex);
    const show = id => section === 'all' || section === id;
    const information = model.information;
    const search = information?.search;
    const searchContent = search?.active
        ? `<section class="opportunity-group"><div class="panel-heading opportunity-group-heading"><h2>Search results</h2><small>${escapeHtml(search.results.length)} matches</small></div>${search.results.length ? `<div class="nearby-list">${search.results.map((entry) => `
            <article class="nearby-card">
                <div><strong>${escapeHtml(entry.name)}</strong><small>${escapeHtml(entry.category)}</small></div>
                ${entry.detail ? `<p>${escapeHtml(entry.detail)}</p>` : ''}
                ${informationActionButton(entry.action)}
            </article>
        `).join('')}</div>` : `<p class="empty-note">Nothing you currently know, carry, or can act on matches “${escapeHtml(search.query)}”.</p>`}<div class="view-links"><button type="button" data-intent="ui.search.clear">Clear search</button></div></section>`
        : '';
    const recipes = (model.settlementServices?.production ?? []).filter(entry => entry.learned || entry.remembered || entry.referenceAvailable);
    const categories = [...new Set(recipes.map(entry => entry.parent))].sort();
    const recipeContent = categories.length ? categories.map(category => `<section class="codex-recipe-category"><h2>${escapeHtml(category)}</h2><div class="nearby-list">${recipes.filter(entry => entry.parent === category).sort((a, b) => a.name.localeCompare(b.name)).map(entry => `<article class="nearby-card codex-recipe-card" data-codex-recipe="${escapeAttr(entry.id)}">
        <strong>${escapeHtml(entry.name)}</strong><small class="codex-recipe-status">${entry.learned ? 'Learned' : entry.referenceAvailable ? 'Reference available' : 'Discovered'}</small>
        <p>${entry.requiredStationTags.length ? 'Workplace: ' + escapeHtml(entry.requiredStationTags.map(formatType).join(', ')) : 'No workstation required.'}</p>
        ${entry.tools.length ? `<p>Tools: ${escapeHtml(entry.tools.map(tool => formatType(tool.tag) + ' tool').join(', '))}</p>` : ''}
        ${entry.facilityRequirement ? `<p>${escapeHtml(entry.facilityRequirement)}</p>` : ''}
        ${!entry.learned && !entry.referenceAvailable ? '<p>Reference required for a new start.</p>' : ''}
    </article>`).join('')}</div></section>`).join('') : '<p class="empty-note">You have not discovered any recipes yet.</p>';
    const maps = information?.knowledge?.maps?.length
        ? information.knowledge.maps.map((entry) => `<article class="nearby-card"><div><strong>${escapeHtml(entry.name)}</strong><small>${escapeHtml(entry.region)}</small></div></article>`).join('')
        : '<p class="empty-note">You have no maps yet.</p>';
    const places = information?.knowledge?.places?.length
        ? information.knowledge.places.map((entry) => `<article class="nearby-card"><div><strong>${escapeHtml(entry.name)}</strong><small>${escapeHtml(entry.region)}</small></div></article>`).join('')
        : '<p class="empty-note">You haven’t visited any places yet.</p>';
    const contacts = information?.knowledge?.discoveredPois?.length
        ? information.knowledge.discoveredPois.map((entry) => `<article class="nearby-card"><div><strong>${escapeHtml(entry.name)}</strong><small>${escapeHtml(entry.placeName)}</small></div><p>${escapeHtml(entry.notes)}</p></article>`).join('')
        : '<p class="empty-note">Explore and speak with people to learn their names.</p>';
    return `
        <section class="panel primary-view codex-view compact-view" aria-label="Codex">
            ${renderCodexToolbar(section)}
            ${searchContent}
            ${show('recipes') ? `<section class="opportunity-group" aria-label="Known recipes">${recipeContent}</section>` : ''}
            ${show('maps') ? `<section class="opportunity-group"><div class="panel-heading opportunity-group-heading"><h2>Maps</h2><small>${escapeHtml(information?.knowledge?.maps?.length ?? 0)}</small></div><div class="nearby-list">${maps}</div></section>` : ''}
            ${show('places') ? `<section class="opportunity-group"><div class="panel-heading opportunity-group-heading"><h2>Visited places</h2><small>${escapeHtml(information?.knowledge?.places?.length ?? 0)}</small></div><div class="nearby-list">${places}</div></section>` : ''}
            ${show('contacts') ? `<section class="opportunity-group"><div class="panel-heading opportunity-group-heading"><h2>Known contacts &amp; places</h2><small>${escapeHtml(information?.knowledge?.discoveredPois?.length ?? 0)}</small></div><div class="nearby-list">${contacts}</div></section>` : ''}
        </section>
    `;
}

function renderCraftView(model, uiState = {}) {
    const section = normalizeViewSection('craft', uiState.viewSections?.craft);
    const show = id => section === 'all' || section === id;
    const board = model.settlementServices;
    if (!board?.production?.length && !board?.available) {
        return `
            <section class="panel primary-view craft-view compact-view" aria-label="Craft">
                <p class="empty-note">There are no workshops or merchants here.</p>
                <button type="button" class="quiet-button" data-view="codex" data-target-section="recipes">Known recipes</button>
            </section>
        `;
    }

    const isOrder = entry => ['active', 'awaitingStorage'].includes(entry.status);
    const orders = board.production.filter(isOrder);
    const compatible = board.production.filter(entry => !isOrder(entry) &&
        recipeBrowserStatus(entry) !== 'order' && entry.workplaceCompatible === true && entry.toolsCompatible === true);
    const trades = [...new Set(compatible.map(entry => entry.parent))].sort();
    const trade = trades.includes(uiState.craftTrade) ? uiState.craftTrade : '';
    const matching = compatible.filter(entry => !trade || trade === entry.parent);
    const specialties = [...new Set(matching.map(entry => entry.specialty))].sort();
    const specialty = trade && specialties.includes(uiState.craftSpecialty) ? uiState.craftSpecialty : '';
    const statusOptions = [['learned', 'Learned'], ['practiced', 'Practiced'], ['discovered', 'Discovered']];
    const statuses = (uiState.craftStatuses ?? []).filter(id => statusOptions.some(([key]) => key === id));
    const matchesStatus = entry => !statuses.length || statuses.includes(recipeBrowserStatus(entry));
    const visible = matching.filter(entry => (!specialty || entry.specialty === specialty) && matchesStatus(entry))
        .sort((left, right) => left.name.localeCompare(right.name) || left.id.localeCompare(right.id));
    const selected = visible.find(entry => entry.id === uiState.craftRecipeId);
    const filters = (key, label, values, selected) => `<div class="action-filters" role="group" aria-label="${label}">
        ${['', ...values].map(value => `<button class="quiet-button" type="button" data-craft-${key}="${escapeAttr(value)}" aria-pressed="${value === selected}">${escapeHtml(value || label)}</button>`).join('')}</div>`;
    const books = (board.lessons ?? []).filter(entry => entry.kind !== 'Individual pattern');
    const patterns = (board.lessons ?? []).filter(entry => entry.kind === 'Individual pattern');
    const production = `
        ${board.workshops.filter(shop => shop.action).map(shop =>
            `<div class="view-links"><small>${escapeHtml(shop.stationTags.map(formatType).join(' · '))}</small>${serviceActionButton(shop.action)}</div>`).join('')}
        <details><summary>Crafting help</summary><p>Accessible references permit crafting without permanent knowledge.</p></details>
        ${board.research ? `<section aria-label="Research in progress"><h3>${escapeHtml(board.research.label)}</h3>
            <p>${formatActivityDuration(board.research.remaining)} remaining. Cancelling gives no credit.</p>
            ${serviceActionButton(board.research.finish)} ${serviceActionButton(board.research.cancel)}</section>` : ''}
        ${board.references?.length ? `<details><summary>Accessible references</summary>
            ${board.references.map(entry => `<p>${serviceActionButton(entry.action)}</p>
                ${entry.units.map(renderResearchUnit).join('')}`).join('')}</details>` : ''}
        ${books.length || patterns.length ? `<details><summary>Learn recipes</summary>
        ${books.map(entry => `<p>${serviceActionButton(entry.action)} <small>${entry.kind} · ${entry.recipes.length} recipes</small></p>`).join('')}
        ${patterns.length ? `<details><summary>Individual patterns (${patterns.length})</summary>${patterns.map(entry => serviceActionButton(entry.action)).join('')}</details>` : ''}
        </details>` : ''}
        ${trades.length ? filters('trade', 'All trades', trades, trade) : ''}
        ${trade && specialties.length > 1 ? filters('specialty', 'All specialties', specialties, specialty) : ''}
        ${compatible.length ? `<div class="action-filters" role="group" aria-label="Recipe status">${statusOptions.map(([id, label]) => `<button type="button" class="quiet-button" data-craft-status="${id}" aria-pressed="${statuses.includes(id)}">${label}</button>`).join('')}</div>` : ''}
        ${orders.length ? `<section aria-label="Active work and collections"><h3>Active work and collections</h3><div class="nearby-list">${orders.map(renderProductionServiceCard).join('')}</div></section>` : ''}
        ${compatible.length ? `<div class="craft-browser">
            <div class="craft-recipe-list" role="group" aria-label="Recipes">${visible.map(entry => renderRecipeRow(entry, selected?.id)).join('') || '<p class="empty-note">No recipes match these filters.</p>'}</div>
            <section class="craft-recipe-details" id="craft-recipe-details" aria-label="Recipe details">${selected ? renderProductionServiceCard(selected) : '<p class="empty-note">Select a recipe to inspect its requirements.</p>'}</section>
        </div>` : '<p class="empty-note">No known recipes fit your current workplace and tools. Check Known recipes for requirements.</p>'}`;
    return `
        <section class="panel primary-view craft-view compact-view" aria-label="Craft">
            ${renderSectionToolbar('craft', section, '<button type="button" class="quiet-button" data-view="codex" data-target-section="recipes">Known recipes</button>')}
            ${show('workshop') ? `<section class="opportunity-group" aria-labelledby="craft-work-heading">
                <div class="panel-heading opportunity-group-heading"><h2 id="craft-work-heading">Workshop work</h2><small>${escapeHtml(compatible.length)} recipes</small></div>
                ${production}
            </section>` : ''}
            ${show('trade') ? board.available ? renderTradeServices(board.trade, uiState) : '<p>No local merchant services here.</p>' : ''}
        </section>
    `;
}

function recipeBrowserStatus(entry) {
    return entry.learned ? 'learned' : entry.referenceAvailable || entry.remembered ? 'discovered' : 'order';
}

function renderRecipeRow(entry, selectedId) {
    const status = recipeBrowserStatus(entry);
    const [label, symbol] = ({ learned: ['Learned', '✓'], practiced: ['Practiced', '◐'], discovered: ['Discovered', '○'] })[status];
    return `<button type="button" class="craft-recipe-row" data-craft-recipe="${escapeAttr(entry.id)}" data-knowledge-status="${status}" aria-label="${escapeAttr(entry.name + ' · ' + label)}" aria-pressed="${entry.id === selectedId}" aria-controls="craft-recipe-details">
        <span class="craft-recipe-name">${escapeHtml(entry.name)}</span><span class="craft-knowledge-icon" aria-hidden="true" title="${label}">${symbol}</span>
    </button>`;
}

function renderProductionServiceCard(entry) {
    const inputs = entry.inputs.map((item) => `${item.requiredQuantity} ${item.name} (${item.carriedQuantity} carried)`).join(' + ');
    const outputs = entry.outputs.map((item) => `${item.quantity} ${item.name}`).join(' + ');
    const delta = `${entry.tradeDeltaCoin > 0 ? '+' : ''}${formatCurrencyAmount(entry.tradeDeltaCoin)}`;
    const blockers = entry.blockers?.length
        ? `<p class="opportunity-blockers"><strong>Needs:</strong> ${escapeHtml(entry.blockers.join(' '))}</p>`
        : '';
    return `
        <article class="nearby-card opportunity-card status-${escapeAttr(entry.status)}" data-recipe-details="${escapeAttr(entry.id)}">
            <div><strong>${escapeHtml(entry.name)}</strong><small>${escapeHtml(entry.stage)} · ${escapeHtml(entry.status)}</small></div>
            <p class="muted">Knowledge: ${entry.learned ? 'Learned' : entry.referenceAvailable || entry.remembered ? 'Discovered' : 'Existing work order'}</p>
            <p class="muted">${entry.referenceAvailable ? 'Reference available' : entry.learned ? 'Reference not required' : 'Reference required for a new start'}${entry.referenceSources?.length ? ' · ' + escapeHtml(entry.referenceSources.map(source => source.name).join(', ')) : ''}</p>
            <p class="muted">Recipe experience: ${escapeHtml(entry.familiarity?.studySessions ?? 0)} study sessions · ${escapeHtml(entry.familiarity?.successfulExecutions ?? 0)} successful executions</p>
            ${entry.tradeLabel ? `<p class="muted">${escapeHtml(entry.tradeLabel)} · ${escapeHtml(entry.facilityRequirement)}${entry.facilityName ? ` · ${escapeHtml(entry.facilityName)}` : ''}</p>` : ''}
            <p>${escapeHtml(entry.parent)} · ${escapeHtml(formatType(entry.specialty))} · ${escapeHtml(formatType(entry.proficiencyId))} ${entry.proficiency} / ${entry.minProficiency} required</p>
            <p>Workplace: ${escapeHtml(entry.requiredStationTags.join(', ') || 'No station needed')} · Tools: ${escapeHtml(entry.tools.map(tool => tool.tag + (tool.available ? ' ready' : ' missing')).join(', ') || 'No portable tool required')}</p>
            <p><strong>Use:</strong> ${escapeHtml(inputs || 'No carried materials required')}</p>
            <p><strong>Make:</strong> ${escapeHtml(outputs)}</p>
            <p><strong>Time:</strong> ${escapeHtml(formatDuration(entry.durationSeconds))} · ${escapeHtml(formatType(entry.proficiencyId))} ${escapeHtml(entry.proficiency)} → +${escapeHtml(entry.proficiencyGain)} practice</p>
            <p class="muted">Typical value: ${escapeHtml(formatCurrencyAmount(entry.inputSellCoin))} → ${escapeHtml(formatCurrencyAmount(entry.outputSellCoin))} (${escapeHtml(delta)}; labor excluded)</p>
            ${blockers}
            ${serviceActionButton(entry.action)}
        </article>
    `;
}

function renderTradeServices(trade, uiState) {
    if (!trade) return '';
    if (!trade.currentShop) {
        const shops = trade.localShops?.length
            ? `<div class="view-links">${trade.localShops.map((shop) => shop.blocker ? `<p class="empty-note">${escapeHtml(shop.blocker)}</p>` : serviceActionButton(shop.action)).join('')}</div>`
            : '<p class="empty-note">No merchant is known here yet. Explore to discover local suppliers.</p>';
        return `
            <section class="opportunity-group" aria-labelledby="craft-trade-heading">
                <div class="panel-heading opportunity-group-heading"><h2 id="craft-trade-heading">Trade</h2><small>Choose a merchant</small></div>
                ${shops}
            </section>
        `;
    }

    const scope = uiState.tradeShop === trade.currentShop.poiId ? uiState.tradeScope : 'all';
    const buy = trade.buyOffers.map((offer) => `
        <article class="nearby-card">
            <div><strong>${escapeHtml(offer.name)}</strong><small>${escapeHtml(formatCurrencyAmount(offer.priceCoin))}</small></div>
            ${offer.blocker ? `<p class="opportunity-blockers">${escapeHtml(offer.blocker)}</p>` : ''}
            ${serviceActionButton(offer.action)}
        </article>
    `).join('') || '<p class="empty-note">Nothing is listed for sale.</p>';
    const sell = trade.sellOffers.map((offer) => `
        <article class="nearby-card">
            <div><strong>${escapeHtml(offer.name)}</strong><small>${escapeHtml(offer.quantity)} carried</small></div>
            <p>${escapeHtml(formatCurrencyAmount(offer.unitPriceCoin))} each · ${escapeHtml(formatCurrencyAmount(offer.stackPriceCoin))} for the carried stack</p>
            ${offer.action ? quantityInput(offer.quantity, offer.name) + serviceActionButton(offer.action)
                : '<small>Sell or move the earlier stack first.</small>'}
        </article>
    `).join('') || '<p class="empty-note">You are carrying nothing this merchant will buy.</p>';

    return `
        <section class="opportunity-group" aria-labelledby="craft-trade-heading">
            <div class="panel-heading opportunity-group-heading"><h2 id="craft-trade-heading">${escapeHtml(trade.currentShop.name)}</h2><small>${escapeHtml(trade.currentShop.catalogName)}</small></div>
            <div class="action-filters" role="group" aria-label="Browse offers">
                ${[['all', 'All offers'], ['buy', 'Buy'], ['sell', 'Sell']].map(([id, label]) =>
                    `<button type="button" class="quiet-button" data-trade-scope="${id}" aria-pressed="${scope === id}">${label}</button>`).join('')}
            </div>
            ${scope !== 'sell' ? `<h3>Buy</h3><div class="nearby-list">${buy}</div>` : ''}
            ${scope !== 'buy' ? `<h3>Sell</h3><div class="nearby-list">${sell}</div>` : ''}
        </section>
    `;
}

function renderResearchUnit(unit) {
    const status = unit.completed ? 'Completed' : !unit.gain ? 'Learning limit reached'
        : '+' + unit.gain / 100 + ' points in ' + formatActivityDuration(unit.durationSeconds) + ' of world time';
    return `<article class="nearby-card" data-research-unit="${escapeAttr(unit.target.unitId)}">
        <strong>${escapeHtml(unit.title)}</strong>
        <p>${escapeHtml(unit.subject)} · ${unit.score / 100}/100 (${unit.tier}) · ${status}</p>
        ${serviceActionButton(unit.start)}</article>`;
}

function serviceActionButton(action) {
    if (!action) return '';
    return `<button type="button" class="primary-button" data-service-action="${escapeAttr(action.id)}">${escapeHtml(action.label)}</button>`;
}

function informationActionButton(action) {
    if (!action?.id) return '';
    return `<button type="button" class="primary-button" data-information-action="${escapeAttr(action.id)}">${escapeHtml(action.label ?? 'Open')}</button>`;
}

function partyActionButton(action) {
    if (!action?.id) return '';
    return `<button type="button" class="primary-button" data-party-action="${escapeAttr(action.id)}">${escapeHtml(action.label ?? 'Choose')}</button>`;
}

// A schematic, not a geographic map: draw only the player's local projection.
// Stable schematic layers derive from first-known district and observed adjacency;
// positions are layout choices, not claimed compass directions or physical distance.
function renderLearnedLocalityNetwork(graph) {
    if (!graph?.nodes?.length) return '';
    const nodes = graph.nodes;
    const neighbors = new Map(nodes.map(node => [node.id, new Set()]));
    for (const edge of graph.edges) {
        neighbors.get(edge.from).add(edge.to);
        neighbors.get(edge.to).add(edge.from);
    }
    const levels = new Map([[nodes[0].id, 0]]);
    const queue = [nodes[0].id];
    for (let i = 0; i < queue.length; i++) {
        for (const id of [...neighbors.get(queue[i])].sort()) {
            if (levels.has(id)) continue;
            levels.set(id, levels.get(queue[i]) + 1);
            queue.push(id);
        }
    }
    const layers = [];
    for (const node of nodes) (layers[levels.get(node.id) ?? 0] ??= []).push(node);
    const width = Math.max(340, layers.length * 218 + 24);
    const height = Math.max(146, Math.max(...layers.map(layer => layer.length)) * 100 + 24);
    const coords = new Map();
    for (const [level, layer] of layers.entries()) for (const [index, node] of layer.entries()) {
        coords.set(node.id, { x: 109 + level * 218, y: height / 2 + (index - (layer.length - 1) / 2) * 100 });
    }
    const edgeKeys = new Set(graph.edges.map(edge => edge.from + '|' + edge.to));
    const paths = graph.edges.map(edge => {
        const p = coords.get(edge.from), q = coords.get(edge.to);
        const dx = q.x - p.x, dy = q.y - p.y;
        const length = Math.hypot(dx, dy) || 1;
        const offset = edgeKeys.has(edge.to + '|' + edge.from) ? 7 : 0;
        const ox = -dy / length * offset, oy = dx / length * offset;
        const t = Math.min(86 / Math.max(Math.abs(dx), .01), 27 / Math.max(Math.abs(dy), .01));
        const from = nodes.find(node => node.id === edge.from);
        const to = nodes.find(node => node.id === edge.to);
        const info = from.name + ' to ' + to.name + ' · ' + (edge.familiar ? 'Known route' : 'May need to retrace');
        return `<path data-network-edge="${escapeAttr(edge.id)}" d="M ${p.x + dx*t + ox} ${p.y + dy*t + oy} L ${q.x - dx*t + ox} ${q.y - dy*t + oy}" fill="none" stroke="currentColor" stroke-width="1.5" marker-end="url(#learned-locality-arrow)" ${edge.familiar ? '' : 'stroke-dasharray="5 4" opacity=".5"'}><title>${escapeHtml(info)}</title></path>`;
    }).join('');
    const boxes = nodes.map(node => {
        const {x,y} = coords.get(node.id);
        const lines = [];
        for (const word of node.name.split(/\s+/)) {
            if (lines.length && (lines[lines.length-1] + ' ' + word).length <= 23) lines[lines.length-1] += ' ' + word;
            else lines.push(word);
        }
        const label = lines.slice(0,2).map((line,index) => `<tspan x="${x}" y="${y-4+index*15}">${escapeHtml(line)}</tspan>`).join('');
        const info = node.name + (node.current ? ' · You are here' : '') + ' · ' + node.points.length + (node.points.length === 1 ? ' known place' : ' known places');
        return `<a href="#local-network-${escapeAttr(node.id)}" data-network-node="${escapeAttr(node.id)}" aria-label="${escapeAttr(info)}"><title>${escapeHtml(info)}</title><rect x="${x-86}" y="${y-27}" width="172" height="54" rx="5" stroke="currentColor" fill="none" stroke-width="${node.current ? 2.8 : 1.2}" pointer-events="all" ${node.visited ? '' : 'stroke-dasharray="4 3" opacity=".6"'}/><text text-anchor="middle" font-size="12" fill="currentColor">${label}</text>${node.current ? `<text x="${x}" y="${y+21}" text-anchor="middle" font-size="8" fill="currentColor">YOU ARE HERE</text>` : ''}</a>`;
    }).join('');
    const details = nodes.map(node => {
        const outgoing = graph.edges.filter(edge => edge.from === node.id);
        const routes = outgoing.map(edge => {
            const target = nodes.find(item => item.id === edge.to);
            return `<li>${escapeHtml(target.name)} · ${escapeHtml(formatDuration(edge.travelSeconds))} on foot${edge.familiar ? '' : ' · may need to retrace'}</li>`;
        }).join('');
        const points = node.points.map(point => `<li>${escapeHtml(point.name)} · ${escapeHtml(formatType(point.type))}</li>`).join('');
        return `<article class="panel locality-network-detail" id="local-network-${escapeAttr(node.id)}" tabindex="-1"><div><strong>${escapeHtml(node.name)}</strong><small>${node.current ? 'Here now' : node.visited ? 'Previously visited' : 'Entrance discovered'}</small></div>${routes ? '<ul>' + routes + '</ul>' : ''}${points ? '<ul>' + points + '</ul>' : ''}</article>`;
    }).join('');
    return `<section class="opportunity-group locality-network"><div class="panel-heading opportunity-group-heading"><h2>District network</h2><small>known routes</small></div><div style="overflow:auto;max-height:420px"><svg viewBox="0 0 ${width} ${height}" style="display:block;width:100%;min-width:${Math.min(width, 640)}px" role="group" aria-label="Discovered directional district connections"><title>Learned district network</title><defs><marker id="learned-locality-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0 L6 3 L0 6" fill="none" stroke="currentColor"/></marker></defs>${paths}${boxes}</svg></div><p class="empty-note">Solid arrows show familiar routes; faint arrows may need retracing. Select a district for known details.</p><div class="nearby-list">${details}</div></section>`;
}

function renderLocalitySketch(local, header) {
    const entries = [...local.destinations.map(entry => ({ ...entry, kind: 'district' })), ...local.points.map(entry => ({ ...entry, kind: 'place' }))];
    const height = Math.max(126, entries.length * 56 + 20);
    const center = height / 2;
    const lines = entries.map((entry, i) => `<path d="M 206 ${center} H 228 V ${38 + i * 56} H 252" stroke="currentColor" stroke-width="1.5" fill="none" ${entry.navigationState === 'remembered' ? 'stroke-dasharray="4 4" opacity=".5"' : 'opacity=".8"'}/>`).join('');
    const nodes = entries.map((entry, i) => {
        const y = 14 + i * 56;
        const muted = entry.navigationState === 'remembered';
        const words = String(entry.name).split(/\s+/);
        const rows = [];
        for (const word of words) {
            if (rows.length && (rows[rows.length - 1] + ' ' + word).length <= 31) rows[rows.length - 1] += ' ' + word;
            else rows.push(word);
        }
        const display = rows.length > 2 ? [rows[0], rows[1].slice(0, 28) + '…'] : rows;
        const label = display.map((line, index) => `<tspan x="264" y="${y + (display.length === 1 ? 28 : 20) + index * 15}">${escapeHtml(line)}</tspan>`).join('');
        const info = [entry.name, entry.kind === 'district' ? 'District crossing' : formatType(entry.type), entry.notes].filter(Boolean).join(' · ');
        return `<a href="#local-sketch-${escapeAttr(entry.id)}" aria-label="${escapeAttr(info)}"><title>${escapeHtml(info)}</title><rect x="252" y="${y}" width="278" height="48" rx="4" fill="none" stroke="currentColor" opacity="${muted ? '.45' : '.85'}" pointer-events="all" ${muted ? 'stroke-dasharray="4 3"' : ''}/><text font-size="13" fill="currentColor" opacity="${muted ? '.65' : '1'}">${label}</text></a>`;
    }).join('');
    const current = String(header.placeName ?? 'Current district');
    const currentWords = current.split(/\s+/);
    const currentRows = [];
    for (const word of currentWords) {
        if (currentRows.length && (currentRows[currentRows.length - 1] + ' ' + word).length <= 23) currentRows[currentRows.length - 1] += ' ' + word;
        else currentRows.push(word);
    }
    const currentLabel = currentRows.slice(0, 3).map((line, index) => `<tspan x="109" y="${center - 12 + index * 15}">${escapeHtml(line)}</tspan>`).join('');
    return `<section class="opportunity-group locality-sketch"><div class="panel-heading opportunity-group-heading"><h2>Local map</h2><small>your surroundings</small></div><div style="overflow:auto;max-height:420px"><svg viewBox="0 0 544 ${height}" style="display:block;width:100%;min-width:330px" role="group" aria-label="Known locations connected to your current district"><title>Local map of discovered surroundings</title>${lines}<g><title>${escapeHtml(current)}: you are here</title><rect x="12" y="${center - 43}" width="194" height="86" rx="5" stroke="currentColor" stroke-width="2" fill="none"/><text x="109" y="${center - 27}" text-anchor="middle" font-size="10" fill="currentColor">YOU ARE HERE</text><text text-anchor="middle" font-size="13" fill="currentColor">${currentLabel}</text></g>${nodes}</svg></div><p class="empty-note">${entries.length ? 'Faint paths are places you have seen but may need to find again. Select a place to read what you know.' : 'The map will fill in as you discover your surroundings.'}</p></section>`;
}

function renderWorldView(model) {
    const information = model.information;
    const destinations = information?.local?.destinations?.length
        ? information.local.destinations.map((entry) => `<article class="nearby-card" id="local-sketch-${escapeAttr(entry.id)}"><div><strong>${escapeHtml(entry.name)}</strong><small>${escapeHtml(formatDuration(entry.travelSeconds))} on foot</small></div>${informationActionButton(entry.action)}</article>`).join('')
        : '<p class="empty-note">No district crossings discovered yet. Observe or Wander to find a way onward.</p>';
    const points = information?.local?.points?.length
        ? information.local.points.map((entry) => `<article class="nearby-card" id="local-sketch-${escapeAttr(entry.id)}"><div><strong>${escapeHtml(entry.name)}</strong><small>${escapeHtml(formatType(entry.type))}${entry.navigationState === 'present' ? ' · Here now' : ''}</small></div><p>${escapeHtml(entry.notes)}</p>${informationActionButton(entry.action)}</article>`).join('')
        : '<p class="empty-note">No local places discovered yet. Observe or Wander.</p>';
    const maps = information?.knowledge?.maps?.length
        ? information.knowledge.maps.map((entry) => `<article class="nearby-card"><div><strong>${escapeHtml(entry.name)}</strong><small>${escapeHtml(entry.region)}</small></div></article>`).join('')
        : '<p class="empty-note">You have no maps yet.</p>';
    return `
        <section class="panel primary-view world-view compact-view" aria-label="World">
            ${model.map ? renderMinimap(model.map) : ''}
            ${information?.local?.mode === 'locality' ? renderLearnedLocalityNetwork(information.local.graph) + renderLocalitySketch(information.local, model.header) : ''}
            ${information?.local?.mode === 'locality' ? `<section class="opportunity-group"><div class="panel-heading opportunity-group-heading"><h2>Nearby districts</h2><small>known crossings</small></div>${information.local.inside ? '<p class="empty-note">Leave the current place before setting out.</p>' : !information.local.canExplore ? '<p class="empty-note">You know your way around this district. Choose a known destination.</p>' : '<p class="empty-note">Follow a familiar path, or retrace your steps toward somewhere you have seen.</p>'}<div class="nearby-list">${destinations}</div></section><section class="opportunity-group"><div class="panel-heading opportunity-group-heading"><h2>Local places &amp; people</h2><small>known locations</small></div><div class="nearby-list">${points}</div></section>` : ''}
            <section class="opportunity-group"><div class="panel-heading opportunity-group-heading"><h2>Your maps</h2><small>acquired</small></div><div class="nearby-list">${maps}</div></section>
        </section>
    `;
}

function quantityInput(max, name) {
    if (!(max > 1)) return '';
    return `<label class="action-quantity">Quantity <input type="number" min="1" max="${max}" value="1" required data-quantity aria-label="Quantity for ${escapeAttr(name)}"> of ${max}</label>`;
}

function renderContextActions(menu, uiState, known = []) {
    if (!menu?.quick.length && !menu?.groups.length) return '';
    const selected = menu.groups.find(group => group.id === uiState.actionCategory);
    function control(action) {
        const target = action.payload?.destinationId ?? action.payload?.poiId;
        const entry = target && known.find(item => item.id === target && item.action?.intent === action.intent);
        const hint = entry && !entry.present ? (entry.navigationState === 'familiar' ? ' title="Familiar route"' : ' title="Recently spotted"') : '';
        const button = `<button type="button" class="context-action context-${escapeAttr(action.kind ?? 'action')}" data-context-action="${escapeAttr(action.id)}"${hint}${action.blocker ? ' disabled' : ''}>${escapeHtml(action.label)}</button>`;
        const detail = [action.recommended ? 'Recommended' : '', action.detail, action.intent === 'transport.start' ? '' : action.blocker].filter(Boolean).join(' · ');
        const quantity = action.blocker ? '' : quantityInput(action.maxQuantity, action.label);
        const targets = action.targets?.length > 1 ? `<label>Target <select data-combat-target>${action.targets.map((actor, index) =>
            `<option value="${escapeAttr(actor.id)}">${index + 1}. ${escapeHtml(actor.name)}</option>`).join('')}</select></label>` : '';
        return detail || targets || quantity ? `<div class="action-choice">${detail ? `<small>${escapeHtml(detail)}</small>` : ''}${targets}${quantity}${button}</div>` : button;
    }
    return `
        <section class="context-bar" aria-label="Context actions">
            ${menu.quick.map(control).join('')}
            ${menu.groups.length ? `<div class="action-filters" role="group" aria-label="Other actions">
                ${menu.groups.map(group => `<button type="button" class="quiet-button" data-action-group="${group.id}" aria-expanded="${group === selected}" aria-controls="action-options">${group.label} (${group.actions.length})</button>`).join('')}
            </div><div id="action-options" ${selected ? '' : 'hidden'}>${selected?.actions.map(control).join('') ?? ''}</div>` : ''}
        </section>
    `;
}

function renderMovementPad(actions) {
    const byDirection = new Map(actions.map((item) => [item.direction, item]));
    const order = ['northwest', 'north', 'northeast', 'west', null, 'east', 'southwest', 'south', 'southeast'];
    return `
        <div class="movement-pad" aria-label="Movement controls">
            ${order.map((direction) => {
                if (!direction) return '<button type="button" class="movement-stop" aria-label="Stop movement" data-intent="navigation.stop">■</button>';
                const action = byDirection.get(direction);
                return `<button type="button" aria-label="Move ${direction}" data-move="${direction}" ${action?.disabled ? 'disabled' : ''}>${escapeHtml(action?.label ?? '')}</button>`;
            }).join('')}
        </div>
    `;
}

function renderCharacterStatus(character, uiState = {}) {
    const section = normalizeViewSection('character', uiState.viewSections?.character);
    const statsInMain = uiState.activeView === 'character' && ['all', 'gear'].includes(section);
    return `
        <section class="panel status-panel">
            <h2>${escapeHtml(character.name)}</h2>
            <p class="muted">${escapeHtml(character.ancestry)} · ${escapeHtml(character.discipline)} Lv.${escapeHtml(character.level)}</p>
            <div class="resource-stack">
                ${character.resources.map((item) => `
                    <div class="resource-row resource-${item.id}">
                        <div><span>${escapeHtml(item.label)}</span><strong>${escapeHtml(item.current)}/${escapeHtml(item.max)}</strong></div>
                        <div class="meter"><span style="--value:${Math.round(item.ratio * 100)}%"></span></div>
                    </div>
                `).join('')}
            </div>
            ${character.walletCoin === undefined ? '' : `<details class="wallet-disclosure" aria-label="Wallet"><summary title="Show carried Coin breakdown" aria-label="${escapeAttr(character.walletCoin.toLocaleString('en-US') + ' Coin; show denomination breakdown')}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="6"/><path d="M12 8v8M10 10l2-2"/></svg><span data-wallet-total="${escapeAttr(character.walletCoin)}">${escapeHtml(character.walletCoin.toLocaleString('en-US'))}</span></summary><p class="muted">Equivalent denominations: ${escapeHtml(formatCurrencyBreakdown(character.walletCoin))}</p></details>`}
            ${statsInMain ? '' : `<div class="attribute-grid">${character.attributes.map((item) => `<div><span>${escapeHtml(item.label)}</span><strong>${escapeHtml(item.value)}</strong></div>`).join('')}</div>`}
        </section>
    `;
}

function renderActivityStatus(activity) {
    if (activity?.kind === 'locality.search') return `<section class="panel activity-panel" data-locality-search><div class="locality-action-display"><svg class="locality-progress-ring" viewBox="0 0 48 48" role="img" aria-label="Estimated activity progress" focusable="false"><circle class="locality-progress-track" cx="24" cy="24" r="19" pathLength="100"/><circle class="locality-progress-arc" cx="24" cy="24" r="19" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${100 - Math.round((activity.displayProgress ?? 0) * 100)}" transform="rotate(-90 24 24)"/><path class="locality-progress-symbol" d="M24 12 L28 24 L24 36 L20 24 Z"/></svg><div><p class="locality-action-prose">${escapeHtml(activity.label)}</p><span class="sr-only">${activity.pendingDecision ? 'Awaiting your decision' : 'Activity underway'}</span></div></div>${activity.pendingDecision ? `<div class="locality-checkpoint-controls"><p>You pause to decide whether to continue your search.</p><button type="button" data-locality-choice="continue" data-decision-token="${escapeAttr(activity.pendingDecision.token)}">Continue searching</button><button type="button" data-locality-choice="stop" data-decision-token="${escapeAttr(activity.pendingDecision.token)}">End search here</button></div>` : activity.pauseRequested ? '<p class="locality-pause-note">You will pause at your next observation.</p>' : activity.canRequestPause ? `<button type="button" class="locality-pause-note" data-locality-pause="${escapeAttr(activity.taskId)}">Pause at next observation</button>` : ''}</section>`;
    if (!activity) return '<section class="panel activity-panel activity-idle"><span>Current Activity</span><strong>None</strong></section>';
    return `
        <section class="panel activity-panel"${activity.kind === 'locality.search' ? ' data-locality-search' : ''}>
            <p class="eyebrow">Current Activity</p>
            <strong>${escapeHtml(activity.label)}</strong>
            ${activity.detail ? `<span>${escapeHtml(activity.detail)}</span>` : ''}
            <div class="meter activity-meter"><span style="--value:${Math.round(activity.progress * 100)}%"></span></div>
            <small>${activity.remainingSeconds === 0 && activity.canAdvance ? 'Ready to resolve' : `${escapeHtml(formatActivityDuration(activity.remainingSeconds))} remaining`}</small>
        </section>
    `;
}

function renderHistory(history, expanded = false) {
    const entries = history.map(lines => `<p>${escapeHtml(lines.join('\n'))}</p>`).join('');
    return `<section class="scene-history">
        <button type="button" class="quiet-button" data-history-toggle aria-expanded="${expanded}" aria-controls="scene-history"><span aria-hidden="true">${expanded ? '▾' : '▸'}</span> Historical Log</button>
        <div id="scene-history" ${expanded ? '' : 'hidden'}>${expanded ? entries || '<p>No earlier events yet.</p>' : ''}</div>
    </section>`;
}

// The latest gameplay output range is one action result, not the historical log.
// Preserve every line of that result (including errors and multi-part rewards).
function renderActionFeedback(lines) {
    if (!lines?.length) return '';
    return `<div class="action-feedback" role="status" aria-label="Action feedback">
        <div class="activity-feed-lines">${lines.map(line => `<p>${escapeHtml(line)}</p>`).join('')}</div>
    </div>`;
}

function renderActivityFeed(lines, narrative = false) {
    if (!lines?.length) return '';
    return `
        <section class="activity-feed${narrative ? ' area-story-feed' : ''}" aria-label="Recent events">
            ${narrative ? '' : '<div class="activity-feed-heading"><span>Recent</span></div>'}
            <div class="activity-feed-lines">${lines.map((line) => `<p>${escapeHtml(line)}</p>`).join('')}</div>
        </section>
    `;
}

function renderOmnibox(query = '') {
    return `
        <form class="omnibox" id="omnibox-form">
            <label class="sr-only" for="omnibox-input">Search what you know or can do</label>
            <span aria-hidden="true">›</span>
            <input id="omnibox-input" autocomplete="off" value="${escapeAttr(query)}" placeholder="Search what you know or can do…  (/ for commands)">
            <button type="submit">Go</button>
        </form>
    `;
}

function renderChoiceSection(title, options, selectedId, kind, description = '', tags = []) {
    return `
        <fieldset class="creator-choice-section">
            <legend>${escapeHtml(title)}</legend>
            <div class="choice-grid choice-${kind}">
                ${options.map((option) => `<button type="button" class="choice-button ${option.id === selectedId ? 'selected' : ''}" data-creator-choice="${escapeAttr(kind)}" data-value="${escapeAttr(option.id)}"><strong>${escapeHtml(option.name)}</strong>${option.abbreviation ? `<small>${escapeHtml(option.abbreviation)}</small>` : ''}</button>`).join('')}
            </div>
            ${description ? `<p class="choice-description">${escapeHtml(description)}</p>` : ''}
            ${tags?.length ? `<div class="choice-tags">${tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join('')}</div>` : ''}
        </fieldset>
    `;
}

function renderCharacterSelection(session, characters) {
    const cards = characters.length
        ? characters.map((character) => `
            <button type="button" class="character-select-card" data-character-id="${escapeAttr(character.id)}">
                <strong>${escapeHtml(character.name)}</strong>
                <span>${escapeHtml(character.job)} Lv.${escapeHtml(character.level)}</span>
                <small>${escapeHtml(character.location ?? '')}</small>
            </button>
        `).join('')
        : '<p class="empty-note">No characters yet.</p>';
    return `
        <div class="landing-account">${escapeHtml(session.displayName ?? '')}</div>
        <div class="character-select-list">${cards}</div>
        <div class="landing-actions">
            <button type="button" class="primary-button" data-intent="creator.open">${characters.length ? 'New Character' : 'Create Character'}</button>
            <button type="button" class="quiet-button" data-intent="ui.menu.open">Account &amp; Settings</button>
        </div>
    `;
}

function renderAccountLanding(session) {
    const hasAccounts = Boolean(session.accounts?.length);
    return `
        <div class="landing-actions">
            ${hasAccounts ? '<button type="button" class="primary-button" data-intent="account.login.open">Login</button>' : ''}
            <button type="button" class="${hasAccounts ? 'quiet-button' : 'primary-button'}" data-intent="account.create.open">Create Local Account</button>
        </div>
        <small class="muted">Local saves stay in this browser. No network account is required.</small>
    `;
}

function renderModal(session, uiState, model) {
    if (!uiState.modal) return '';
    const modal = uiState.modal;
    let body = '';

    if (modal === 'createAccount') {
        body = `
            <h2 id="modal-title">Create Local Account</h2>
            <p id="local-account-warning" class="muted">This pre-alpha local profile is not secure authentication. Use a throwaway passphrase, never a real password.</p>
            <label>Account name<input data-modal-field="accountName" autocomplete="username" value="${escapeAttr(uiState.modalInputs?.accountName ?? '')}"></label>
            <label>Passphrase<input type="password" data-modal-field="password" autocomplete="new-password" aria-describedby="local-account-warning" value="${escapeAttr(uiState.modalInputs?.password ?? '')}"></label>
            <button type="button" class="primary-button" data-menu-action="confirmCreateAccount">Create Account</button>
        `;
    } else if (modal === 'login') {
        body = `
            <h2 id="modal-title">Choose Account</h2>
            <div class="modal-action-list">${createMenuActionList(session, 'login').map(renderMenuAction).join('')}</div>
        `;
    } else if (modal === 'loginPassword') {
        body = `
            <h2 id="modal-title">Login</h2>
            <label>Passphrase<input type="password" data-modal-field="password" autocomplete="current-password" value="${escapeAttr(uiState.modalInputs?.password ?? '')}"></label>
            <button type="button" class="primary-button" data-menu-action="confirmLogin">Login</button>
        `;
    } else if (modal === 'characterInfo' && model) {
        body = renderCharacterStatus(model.character, {});
    } else if (modal === 'knownMap' && model) {
        body = `<h2 id="modal-title">Known area map</h2>${renderWorldView(model)}`;
    } else if (modal === 'accountInfo') {
        body = `<h2 id="modal-title">Account</h2><p>${escapeHtml(session.displayName ?? 'Unknown')}</p><p class="muted">Local account</p><p>Characters: ${escapeHtml(session.characterCount ?? 0)}</p><p>Persistent login: ${session.persistentLogin ? 'Enabled' : 'Disabled'}</p>`;
    } else if (modal === 'settings') {
        body = `
            <h2 id="modal-title">Settings</h2>
            <div class="modal-action-list">${createMenuActionList(session, 'settings', uiState.modalPage).map(renderMenuAction).join('')}</div>
        `;
    } else {
        body = `
            <h2 id="modal-title">Menu</h2>
            ${session?.displayName ? `<p class="system-account-name">${escapeHtml(session.displayName)}</p>` : ''}
            <div class="modal-action-list">
                ${uiState.screen === 'game' ? '<button type="button" data-command="save">Save</button>' : ''}
                ${createMenuActionList(session, 'mainMenu').filter(action => action.id !== 'characterSelect' || uiState.screen === 'game').map(renderMenuAction).join('')}
            </div>
        `;
    }

    return `
        <div class="modal-backdrop ${uiState.screen === "game" && modal === "mainMenu" ? "system-drawer" : modal === "characterInfo" ? "character-drawer" : ""}" role="presentation">
            <section class="modal-card panel" role="dialog" aria-modal="true" ${modal === "characterInfo" ? 'aria-label="Character details"' : 'aria-labelledby="modal-title"'}>
                <button type="button" class="modal-close" aria-label="Close" data-intent="ui.modal.close">×</button>
                ${body}
            </section>
        </div>
    `;
}

function renderMenuAction(action) {
    if (action.kind === 'command') return `<button type="button" data-command="${escapeAttr(action.payload?.command ?? action.command ?? '')}" ${action.disabled ? 'disabled' : ''}>${escapeHtml(action.label)}</button>`;
    return `<button type="button" data-menu-action="${escapeAttr(action.id)}" ${action.disabled ? 'disabled' : ''}>${escapeHtml(action.label)}</button>`;
}

function playerFacingMotivation(category) {
    const motivations = {
        orientation: 'A useful local contact can turn an unfamiliar settlement into a place where you know how to begin.',
        preparation: 'Better preparation changes which choices are practical before you spend time or take a risk.',
        livelihood: 'Useful work builds practice and gives you material that can matter elsewhere in the world.',
        training: 'Manageable danger can build combat skill and confidence before you attempt harder ground.',
        exploration: 'Travel turns directions into knowledge and gives you more places and routes to plan around.',
        service: 'Knowing the right local people can improve your equipment, supplies, and preparation.',
        commitment: 'Someone is counting on you, and finishing the work can change what they remember about you.',
        ambition: 'This goal connects what you have already accomplished to a farther horizon.',
        recovery: 'Recovery costs time, but it lets you continue without pretending the danger never happened.',
        'day-review': 'Yesterday still matters: use what changed to decide what deserves your time next.',
    };
    return motivations[category] ?? '';
}

function formatDanger(value) {
    const level = Math.max(0, Number(value) || 0);
    if (level <= 0) return 'Safe';
    if (level === 1) return 'Low risk';
    if (level === 2) return 'Watchful';
    if (level === 3) return 'Hazardous';
    if (level <= 5) return 'Dangerous';
    return 'Severe danger';
}

function formatType(value) {
    return String(value ?? '').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[-_]/g, ' ');
}

function formatActivityDuration(seconds) {
    const total = Math.max(0, Math.ceil(Number(seconds) || 0));
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const rest = total % 60;
    return [hours ? `${hours}h` : '', minutes ? `${minutes}m` : '', rest || !hours && !minutes ? `${rest}s` : ''].filter(Boolean).join(' ');
}

function formatDuration(seconds) {
    const total = Math.max(0, Number(seconds) || 0);
    if (total < 60) return `${Math.ceil(total)}s`;
    if (total < 3600) return `${Math.ceil(total / 60)}m`;
    const hours = Math.floor(total / 3600);
    const minutes = Math.ceil((total % 3600) / 60);
    return minutes ? `${hours}h ${minutes}m` : `${hours}h`;
}

export function escapeHtml(value) {
    return String(value ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}

function escapeAttr(value) {
    return escapeHtml(value).replaceAll('`', '&#096;');
}

function renderSandboxResult(result){
 const c=result.candidate,last=result.attempts.at(-1);
 return `<section class="sandbox-result" aria-live="polite"><h3>Independent settlement candidate</h3><p>Status: ${escapeHtml(result.status)}</p><dl><dt>Requested population</dt><dd>${result.sandboxConfig.population}</dd><dt>Estimated capacity</dt><dd>${c?(c.parcels?.estimatedOccupancy??c.land.estimatedCapacity):0}</dd><dt>Unmet population</dt><dd>${c?.unmetPopulation??result.sandboxConfig.population}</dd><dt>Footprint cells</dt><dd>${c?.footprintCells??0}</dd><dt>Districts</dt><dd>${c?.layout.districts.length??0}</dd><dt>Road edges</dt><dd>${c?.layout.roadEdges.length??0}</dd><dt>Expansion attempts</dt><dd>${result.attempts.length}</dd><dt>Terrain seed</dt><dd>${result.terrainProvenance.seed}</dd></dl><p class="muted">Candidate only. No canonical or legal access authority.</p>${c?renderSandboxMap(c):''}</section>`;
}
