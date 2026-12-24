import test from 'node:test';
import assert from 'node:assert/strict';
import { useKnownPoi } from './helpers/localKnowledgeTestSupport.js';

import { createNewGameState } from '../js/text/gameState.js';
import { createSlashCommandRouter } from '../js/text/slashCommandRouter.js';
import { setPositionAndDiscover } from '../js/text/systems/atlasEngine.js';
import { appendGameplayOutput } from '../js/text/ui/canvasInput.js';
import { createUiState, PRIMARY_UI_VIEWS } from '../js/text/ui/uiState.js';
import { createGameViewModel } from '../js/text/ui/gameViewModel.js';
import { renderGameScreen } from '../js/text/ui/domRenderer.js';

const DEVELOPER_JARGON = /\b(?:canonical|authority|authoritative|persisted|provenance-bearing)\b|semantic event|authored database|internal coordinates|future-system placeholder|exactly once|persisted outcome roll|fictional minutes|population-[\w-]+|resource-\d+|Ecology:|schematic|provenance|You find yourself in|Layout: discovery-based|authored for a deliberate hunt/i;

function playerText(html) {
    const labels = [...html.matchAll(/(?:aria-label|title|placeholder)="([^"]*)"/g)].map(match => match[1]);
    return [html.replace(/<[^>]*>/g, ' '), ...labels].join(' ');
}

function render(state, activeView) {
    const uiState = { activeView, outputLines: [] };
    return renderGameScreen(createGameViewModel(state, uiState), uiState, {});
}

test('ordinary player views keep implementation rationale out of visible prose', () => {
    const state = createNewGameState({ nationId: 'brasshaven', name: 'Ari' });
    assert.equal(useKnownPoi(state, 'poi-bastok-markets-rabid-wolf', 'talk').ok, true);

    for (const view of PRIMARY_UI_VIEWS) {
        const html = render(state, view);
        assert.doesNotMatch(playerText(html), DEVELOPER_JARGON, `${view} should use character-facing language`);
    }
});

test('Journal is decision-first while deeper requirements remain available on demand', () => {
    const state = createNewGameState({ nationId: 'brasshaven', name: 'Ari' });
    assert.equal(useKnownPoi(state, 'poi-bastok-markets-rabid-wolf', 'talk').ok, true);

    const html = render(state, 'journal');
    assert.match(html, /Suggested next/);
    assert.match(html, /<details class="opportunity-details">/);
    assert.match(html, /<summary>Details<\/summary>/);
    assert.doesNotMatch(html, /<strong>Why:<\/strong>/);
});

test('fresh observation commands preserve unknown settlement contacts and crossings', () => {
    const route = createSlashCommandRouter(createNewGameState({ nationId: 'thornwall' }));
    for (const command of ['/look', '/here', '/exits', '/place', '/abilities']) {
        const text = route(command);
        assert.doesNotMatch(text, DEVELOPER_JARGON);
        assert.doesNotMatch(text, /Sera Talwin|Thornwall Crownward|route-thornwall/);
    }
});

test('wildlife names work and Area preserves rewards while hiding internal identifiers', () => {
    const state = createNewGameState({ nationId: 'thornwall' });
    assert.ok(setPositionAndDiscover(state, 'west-elderwood', {x: 4, y: 4}).ok);
    const ui = createUiState({ screen: 'game' });
    const route = createSlashCommandRouter(state);
    const wildlife = route('/wildlife');
    assert.match(wildlife, /Brush Hare.*available/);
    assert.match(wildlife, /\/hunt <name>/);
    appendGameplayOutput(ui, wildlife);
    appendGameplayOutput(ui, route('/hunt Brush Hare'));
    assert.equal(state.activeBattle.sourcePopulationId, 'population-west-elderwood-brush-hare');
    state.activeBattle.rng = () => 0; // Deterministic formatting fixture.
    state.activeBattle.combatants.find(actor => actor.type === 'enemy').resources.hp = 1;
    const victory = route('/attack');
    assert.match(victory, /EXP:.*Money:.*Recoverable resources: Brush Hare.*Battle ended: victory/s);
    assert.match(state.activeBattle.rewards.resourceOpportunities[0].id, /^resource-\d+$/);
    appendGameplayOutput(ui, victory);
    ui.historyExpanded = true;
    const html = renderGameScreen(createGameViewModel(state, ui), ui);
    assert.doesNotMatch(playerText(html), DEVELOPER_JARGON);
    assert.match(html, /Battle ended: victory.*Historical Log.*Trackable wildlife/s);
});
