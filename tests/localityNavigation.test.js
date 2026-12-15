import test from 'node:test';
import assert from 'node:assert/strict';

import { getConnectionsFrom } from '../js/text/data/places.js';
import { getPoisForPlace } from '../js/text/data/pointsOfInterest.js';
import { createNewGameState } from '../js/text/gameState.js';
import {
    exploreLocality,
    createLearnedLocalityGraph,
    getLocalityDiscoveryOptions,
    enterLocalityPoi,
    leaveLocalityPoi,
    getNavigationMode,
    listLocalityDestinations,
    listLocalityPoints,
    lookAroundLocality,
    moveWithinLocality,
    performLocalityPoiAction,
    visitLocalityPoi,
} from '../js/text/systems/localityEngine.js';
import {
    recordConnectorExposure,
    recordPoiExposure,
    getConnectorKnowledge,
    getPoiKnowledge,
} from '../js/text/systems/localKnowledgeEngine.js';
import { createPlayerInformationModel } from '../js/text/systems/playerInformationEngine.js';
import { createGameViewModel } from '../js/text/ui/gameViewModel.js';
import { renderGameScreen } from '../js/text/ui/domRenderer.js';
import { listSemanticEvents } from '../js/text/systems/semanticEventEngine.js';

test('fresh settlement arrival hides canonical locality options behind Look Around and Explore', () => {
    const state = createNewGameState();
    const model = createGameViewModel(state, { outputLines: [] });

    assert.equal(getNavigationMode(state), 'locality');
    assert.equal(model.navigation.mode, 'locality');
    assert.equal(model.map, null);
    assert.deepEqual(model.movement, []);
    assert.equal(model.header.coordinate, 'Local streets');
    assert.deepEqual(model.navigation.destinations, []);
    assert.deepEqual(listLocalityPoints(state), []);
    assert.ok(model.contextualActions.some((entry) => entry.intent === 'locality.look' && entry.label === 'Look Around'));
    assert.ok(model.contextualActions.some((entry) => entry.intent === 'locality.explore' && entry.label === 'Explore'));
    assert.equal(model.contextualActions.some((entry) => entry.intent === 'locality.move'), false);
});

test('Look Around sights one immediate target without automatically entering or inventing new identity knowledge', () => {
    const state = createNewGameState();
    const result = lookAroundLocality(state, { rng: () => 0 });

    assert.equal(result.ok, true);
    assert.equal(result.data.targetType, 'poi');
    assert.equal(state.activePoiId ?? null, null);
    const points = listLocalityPoints(state, { limit: 20 });
    assert.equal(points.length, 1);
    assert.equal(points[0].knowledgeState, 'sighted');
    assert.equal(points[0].present, false);
    if (!points[0].learnedName) assert.notEqual(points[0].name, points[0].canonicalName);
    assert.equal(state.localKnowledge.pois[points[0].id].interactionCount, 0, 'sighting a referred contact is not the same as meeting them');
});

test('Explore advances fictional time and uses injectable RNG for deterministic locality discovery', () => {
    const state = createNewGameState({ startWorldTimeSeconds: 100 });
    const result = exploreLocality(state, { durationSeconds: 120, rng: () => 0 });

    assert.equal(result.ok, true);
    assert.equal(state.worldTime.totalSeconds, 220);
    assert.equal(state.localKnowledge.explorationSequence, 1);
    assert.equal(result.data.outcome, 'poi');
    assert.equal(listSemanticEvents(state, { type: 'locality.explored' }).length, 1);
});

test('a sighted POI requires an explicit approach step before service interaction', () => {
    const state = createNewGameState();
    const vendor = getPoisForPlace('thornwall-southgate').find((poi) => poi.actions.includes('shop'));
    recordPoiExposure(state, vendor, { points: 1 });

    assert.equal(performLocalityPoiAction(state, vendor.id, 'shop').ok, false);

    state.localKnowledge.currentAnchor = { type: 'poi', id: vendor.id, placeId: state.currentPlaceId };
    const visit = visitLocalityPoi(state, vendor.id);
    assert.equal(visit.ok, true);
    assert.equal(state.activePoiId, vendor.id);

    const use = performLocalityPoiAction(state, vendor.id, 'shop');
    assert.equal(use.ok, true);
    assert.match(use.message, /Action: shop/);
    assert.equal(listSemanticEvents(state, { type: 'locality.poi-used' }).length, 1);
});

test('familiar POIs remain directly locatable after the immediate sighting anchor is gone', () => {
    const state = createNewGameState();
    const vendor = getPoisForPlace('thornwall-southgate').find((poi) => poi.actions.includes('shop'));
    recordPoiExposure(state, vendor, { points: 7, learnedName: true, grantFamiliarity: true });
    state.localKnowledge.currentAnchor = null;

    const points = listLocalityPoints(state, { limit: 20 });
    const knownVendor = points.find((poi) => poi.id === vendor.id);
    assert.equal(knownVendor.knowledgeState, 'familiar');
    assert.equal(knownVendor.name, vendor.name);

    const visit = visitLocalityPoi(state, vendor.id);
    assert.equal(visit.ok, true);
    assert.equal(state.activePoiId, vendor.id);
});

test('adjacent settlement connections must be sighted or familiar before crossing', () => {
    const state = createNewGameState({ startWorldTimeSeconds: 100 });
    const connection = getConnectionsFrom(state.currentPlaceId)
        .find((entry) => entry.to === 'thornwall-crownward');

    assert.deepEqual(listLocalityDestinations(state), []);
    assert.equal(moveWithinLocality(state, 'thornwall-crownward').ok, false);

    recordConnectorExposure(state, connection, { points: 1, learnedDestinationName: true });
    state.localKnowledge.currentAnchor = { type: 'connection', id: connection.id, placeId: state.currentPlaceId };
    const destination = listLocalityDestinations(state).find((entry) => entry.id === 'thornwall-crownward');
    assert.equal(destination.navigationState, 'sighted');

    const result = moveWithinLocality(state, destination.id);
    assert.equal(result.ok, true);
    assert.equal(state.currentPlaceId, 'thornwall-crownward');
    assert.equal(state.worldTime.totalSeconds, 120);
    assert.equal(listSemanticEvents(state, { type: 'locality.changed' }).length, 1);
    assert.equal(state.localKnowledge.currentAnchor?.type, 'connection', 'arrival preserves the reverse entrance for immediate backtracking');
});

test('Brasshaven and Mistmere remain locality-mode places without omniscient adjacency lists', () => {
    const brass = createNewGameState({ nationId: 'brasshaven' });
    const mist = createNewGameState({ nationId: 'mistmere' });

    assert.equal(getNavigationMode(brass), 'locality');
    assert.deepEqual(listLocalityDestinations(brass), []);
    assert.equal(getNavigationMode(mist), 'locality');
    assert.deepEqual(listLocalityDestinations(mist), []);
});


function retraceUntilReached(state, payload) {
    const id = payload.targetConnectionId ?? payload.targetPoiId;
    for (let i = 0; i < 100; i++) {
        const rng = () => i / 100;
        const trial = exploreLocality(structuredClone(state), { ...payload, rng });
        if (trial.data?.targetId === id) return exploreLocality(state, { ...payload, rng });
    }
    assert.fail('No weighted interval for known local target');
}

test('remembered district and contact remain visible without granting direct movement', () => {
    const state = createNewGameState({ nationId: 'brasshaven', startWorldTimeSeconds: 100 });
    const route = getConnectionsFrom(state.currentPlaceId).find(entry => entry.to === 'brasshaven-foundry-hall');
    const guild = getPoisForPlace(state.currentPlaceId).find(entry => entry.name === 'Selka Aurum');
    assert.ok(route && guild);
    assert.equal(exploreLocality(state, { targetConnectionId: route.id }).code, 'locality.search-target-unknown');
    assert.equal(exploreLocality(state, { targetPoiId: guild.id }).code, 'locality.search-target-unknown');
    assert.equal(state.worldTime.totalSeconds, 100);
    recordConnectorExposure(state, route, { points: 1, learnedDestinationName: true });
    recordPoiExposure(state, guild, { points: 1 });
    state.localKnowledge.currentAnchor = { type: 'poi', id: guild.id, placeId: state.currentPlaceId };
    let info = createPlayerInformationModel(state).local;
    const remembered = info.destinations.find(entry => entry.id === route.to);
    assert.equal(remembered.navigationState, 'remembered');
    assert.equal(remembered.action.intent, 'locality.explore');
    assert.deepEqual(remembered.action.payload, { targetConnectionId: route.id });
    assert.equal(moveWithinLocality(state, route.to).ok, false);
    assert.equal(info.points.find(entry => entry.id === guild.id).name, 'a guild office');
    assert.equal(enterLocalityPoi(state, guild.id).ok, true);
    assert.equal(createPlayerInformationModel(state).local.destinations.find(entry => entry.id === route.to).action, null);
    assert.equal(exploreLocality(state, { targetConnectionId: route.id }).code, 'locality.inside-poi');
    assert.equal(leaveLocalityPoi(state).ok, true);
    const before = state.worldTime.totalSeconds;
    const result = retraceUntilReached(state, remembered.action.payload);
    assert.equal(result.ok, true);
    assert.equal(result.data.destinationId, route.to);
    assert.equal(state.worldTime.totalSeconds, before + 120);
    assert.equal(state.currentPlaceId, route.from);
    assert.equal(state.activePoiId, null);
    assert.equal(getConnectorKnowledge(state, route.id).familiarityPoints, 2);
    info = createPlayerInformationModel(state).local;
    assert.equal(info.destinations.find(entry => entry.id === route.to).action.intent, 'locality.move');
    const contact = info.points.find(entry => entry.id === guild.id);
    assert.equal(contact.navigationState, 'remembered');
    assert.equal(contact.action.intent, 'locality.explore');
    assert.equal(contact.name, 'a guild office');
    assert.equal(visitLocalityPoi(state, guild.id).ok, false);
    assert.equal(retraceUntilReached(state, contact.action.payload).ok, true);
    assert.equal(state.activePoiId, null);
    assert.equal(getPoiKnowledge(state, guild.id).learnedName, false);
    assert.equal(retraceUntilReached(state, remembered.action.payload).ok, true);
    assert.equal(moveWithinLocality(state, route.to).ok, true);
    assert.equal(state.currentPlaceId, route.to);
    assert.equal(state.worldTime.totalSeconds, before + 360 + route.travelSeconds);
});

test('no-op Look preserves last sighting; unmastered paths remain discoverable without same-day mastery', () => {
    const state = createNewGameState({ nationId: 'brasshaven', startWorldTimeSeconds: 100 });
    for (let i = 0; i < 100 && getLocalityDiscoveryOptions(state).canLook; i++) assert.equal(lookAroundLocality(state).ok, true);
    assert.equal(getLocalityDiscoveryOptions(state).canLook, false);
    const anchor = structuredClone(state.localKnowledge.currentAnchor);
    const before = state.worldTime.totalSeconds;
    assert.equal(lookAroundLocality(state).data.targetId, null);
    assert.deepEqual(state.localKnowledge.currentAnchor, anchor);
    assert.equal(state.worldTime.totalSeconds, before);
    assert.equal(exploreLocality(state, { rng: () => 0.999999 }).data.outcome, 'ambient');
    for (let i = 0; i < 30; i++) {
        const result = exploreLocality(state, { rng: () => 0 });
        assert.ok(result.ok);
    }
    assert.equal(getLocalityDiscoveryOptions(state).canExplore, true);
    for (const entry of Object.values(state.localKnowledge.pois)) {
        assert.notEqual(entry.knowledgeState, 'familiar');
        assert.ok((entry.routeMemory?.visitDays ?? 0) <= 1);
    }
    for (const poi of getPoisForPlace(state.currentPlaceId)) recordPoiExposure(state, poi, { grantFamiliarity: true });
    for (const route of getConnectionsFrom(state.currentPlaceId)) recordConnectorExposure(state, route, { grantFamiliarity: true });
    assert.equal(getLocalityDiscoveryOptions(state).canExplore, false);
    const last = structuredClone(state.localKnowledge.currentAnchor);
    const time = state.worldTime.totalSeconds;
    const sequence = state.localKnowledge.explorationSequence;
    assert.equal(exploreLocality(state).data.outcome, 'exhausted');
    assert.deepEqual(state.localKnowledge.currentAnchor, last);
    assert.equal(state.worldTime.totalSeconds, time);
    assert.equal(state.localKnowledge.explorationSequence, sequence);
    assert.equal(createGameViewModel(state).contextualActions.some(action => action.intent === 'locality.explore'), false);
});

test('local schematic renders only discovered current-district connections and player-facing points', () => {
    const state = createNewGameState({ nationId: 'brasshaven' });
    const render = () => renderGameScreen(createGameViewModel(state), { screen: 'game', activeView: 'world' });
    const sketch = () => render().match(/<section class="opportunity-group locality-sketch">[\s\S]*?<\/section>/)?.[0] ?? '';
    const route = getConnectionsFrom(state.currentPlaceId).find(entry => entry.to === 'brasshaven-foundry-hall');
    const guild = getPoisForPlace(state.currentPlaceId).find(entry => entry.name === 'Selka Aurum');
    assert.ok(route && guild);
    assert.match(sketch(), /YOU ARE HERE/);
    assert.doesNotMatch(sketch(), /Foundry Hall|Selka Aurum/);
    recordConnectorExposure(state, route, { points: 1, learnedDestinationName: true });
    recordPoiExposure(state, guild, { points: 1 });
    state.localKnowledge.currentAnchor = null;
    assert.match(sketch(), /Foundry Hall/);
    assert.match(sketch(), /a guild office/);
    assert.match(sketch(), /stroke-dasharray/);
    assert.doesNotMatch(sketch(), /Selka Aurum/);
    assert.ok(sketch().includes('href="#local-sketch-' + route.to + '"'));
    assert.ok(render().includes('id="local-sketch-' + route.to + '"'));
    assert.doesNotMatch(render(), /Remembered · find again/);
    assert.equal(moveWithinLocality(state, route.to).ok, false, 'map viewing does not grant travel');
});

test('Scene and World distinguish guild entry from the person and do not expose an unknown name', () => {
    const state = createNewGameState({ nationId: 'brasshaven' });
    const guild = getPoisForPlace(state.currentPlaceId).find(p => p.name === 'Selka Aurum');
    recordPoiExposure(state, guild);
    state.localKnowledge.currentAnchor = { type: 'poi', id: guild.id, placeId: state.currentPlaceId };
    const view = () => createGameViewModel(state);
    const world = () => view().information.local.points.find(p => p.id === guild.id);
    const context = () => view().contextualActions.find(a => a.intent === 'locality.poi.enter');
    assert.equal(context().label, 'Step inside the goldsmiths’ guild');
    assert.equal(world().action.label, context().label);
    assert.doesNotMatch(context().label, /Selka Aurum/);
    assert.equal(context().payload.poiId, guild.id);
    assert.equal(enterLocalityPoi(state, guild.id).ok, true);
    assert.ok(view().contextualActions.some(a => a.payload?.action === 'talk' && /^Speak with /.test(a.label)));
    assert.equal(performLocalityPoiAction(state, guild.id, 'inspect').ok, false);
});

test('public district crossings use a narrative action without changing the crossing intent', () => {
    const state = createNewGameState();
    const route = getConnectionsFrom(state.currentPlaceId).find(c => c.to === 'thornwall-crownward');
    recordConnectorExposure(state, route);
    state.localKnowledge.currentAnchor = { type:'connection', id:route.id, placeId:state.currentPlaceId };
    const model = createGameViewModel(state);
    const action = model.contextualActions.find(a => a.intent === 'locality.move');
    assert.equal(action.label, 'Follow the way into Thornwall Crownward');
    assert.equal(model.information.local.destinations.find(d => d.id === route.to).action.label, action.label);
    assert.equal(action.payload.destinationId, route.to);
    assert.equal(state.currentPlaceId, route.from);
});

test('an inanimate gate is examined rather than greeted or automatically crossed', () => {
    const state = createNewGameState({ nationId:'brasshaven' });
    const route = getConnectionsFrom(state.currentPlaceId).find(c => c.to === 'brasshaven-delvers-ward');
    recordConnectorExposure(state, route, { grantFamiliarity:true });
    assert.equal(moveWithinLocality(state, route.to).ok,true);
    const gate = getPoisForPlace(state.currentPlaceId).find(p => p.id === 'poi-bastok-mines-zeruhn-gate');
    assert.ok(gate);
    recordPoiExposure(state, gate);
    state.localKnowledge.currentAnchor = { type:'poi', id:gate.id, placeId:state.currentPlaceId };
    assert.equal(visitLocalityPoi(state, gate.id).ok,true);
    const model = createGameViewModel(state);
    assert.equal(model.contextualActions.some(a => a.payload?.action === 'talk'),false);
    assert.ok(model.contextualActions.some(a => a.payload?.action === 'inspect' && a.label.startsWith('Examine ')));
    const known = model.information.local.points.find(p => p.id === gate.id);
    assert.equal(known.action.payload.action,'inspect');
    const result = performLocalityPoiAction(state,gate.id,'inspect');
    assert.equal(result.ok,true);
    assert.match(result.message,/Deepvein Mine Gate/);
    assert.equal(state.currentPlaceId,route.to);
    assert.equal(getPoiKnowledge(state,gate.id).interactionCount,0);
});

test('learned district network survives crossing and does not infer unseen directions or remote services', () => {
    const state = createNewGameState({ nationId: 'brasshaven', startWorldTimeSeconds:100 });
    const market = state.currentPlaceId;
    const foundry = 'brasshaven-foundry-hall';
    const delvers = 'brasshaven-delvers-ward';
    const quay = 'brasshaven-iron-quay';
    const route = getConnectionsFrom(market).find(c => c.to === foundry);
    const second = getConnectionsFrom(market).find(c => c.to === delvers);
    const reverse = getConnectionsFrom(foundry).find(c => c.to === market);
    const guild = getPoisForPlace(market).find(p => p.name === 'Selka Aurum');
    const graph = () => createLearnedLocalityGraph(state);
    assert.deepEqual(graph().nodes.map(n => n.id), [market]);
    assert.deepEqual(graph().edges, []);
    recordConnectorExposure(state, route);
    recordConnectorExposure(state, second, { grantFamiliarity:true });
    recordPoiExposure(state, guild);
    const before = JSON.stringify(state);
    let model = graph();
    assert.deepEqual(new Set(model.nodes.map(n=>n.id)), new Set([market,foundry,delvers]));
    assert.equal(model.edges.length,2);
    assert.equal(model.edges.find(e=>e.id===route.id).familiar,false);
    assert.equal(model.edges.find(e=>e.id===second.id).familiar,true);
    assert.equal(model.edges.some(e=>e.id===reverse.id),false);
    assert.equal(model.nodes.some(n=>n.id===quay),false);
    assert.equal(model.nodes.find(n=>n.id===market).points.find(p=>p.id===guild.id).name,'a guild office');
    assert.equal(JSON.stringify(state),before);
    assert.equal(moveWithinLocality(state,foundry).ok,false);
    state.localKnowledge.currentAnchor={type:'connection',id:route.id,placeId:market};
    assert.equal(moveWithinLocality(state,foundry).ok,true);
    model=graph();
    assert.equal(model.currentId,foundry);
    assert.equal(model.nodes.find(n=>n.id===market).current,false);
    assert.ok(model.nodes.some(n=>n.id===delvers));
    assert.equal(model.edges.find(e=>e.id===reverse.id).familiar,false);
    assert.equal(model.nodes.find(n=>n.id===market).points.find(p=>p.id===guild.id).name,'a guild office');
    const view=createGameViewModel(state);
    assert.equal(view.information.local.points.some(p=>p.id===guild.id),false);
    const html=renderGameScreen(view,{screen:'game',activeView:'world'});
    const network=html.match(/<section class="opportunity-group locality-network">[\s\S]*?<\/section>/)?.[0] ?? '';
    // Serialized attributes encode the canonical directed connector separator.
    const encodedReverseId = reverse.id.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#039;').replaceAll('`', '&#096;');
    assert.ok(network.includes('data-network-edge="'+encodedReverseId+'"'));
    assert.ok(network.includes('href="#local-network-'+market+'"'));
    assert.ok(network.includes('id="local-network-'+market+'"'));
    assert.match(network,/a guild office/);
    assert.doesNotMatch(network,/Selka Aurum|Iron Quay|data-information-action|data-context-action/);
});
