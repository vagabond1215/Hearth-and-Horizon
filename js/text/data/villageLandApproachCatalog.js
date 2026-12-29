import { getRoute } from './routeCatalog.js';

// Only these existing land stops have been reviewed for village locality mode.
// The marker is a projection of a canonical stop, not a second road or stop.
const BINDINGS = Object.freeze([
    Object.freeze({ placeId: 'merewatch-landing', routeId: 'route-starfen-great-mere-shore', stopId: 'stop-merewatch-shore-track' }),
    Object.freeze({ placeId: 'tideglass-landing', routeId: 'route-tideglass-brackish-coast-track', stopId: 'stop-tideglass-coast-track' }),
]);

function projectApproach(binding) {
    const route = getRoute(binding.routeId);
    const stop = route?.stops.find(entry => entry.id === binding.stopId);
    if (!route?.allowedModes.includes('walk') || !stop || stop.placeId !== binding.placeId ||
        !Number.isInteger(stop.coordinate?.x) || !Number.isInteger(stop.coordinate?.y)) {
        throw new Error('Invalid reviewed village land approach: ' + binding.stopId);
    }
    return Object.freeze({
        id: 'poi-' + stop.id,
        placeId: stop.placeId,
        name: route.name,
        type: 'landmark',
        sourcePosition: 'route-stop',
        coordinate: stop.coordinate,
        routeId: route.id,
        routeStopId: stop.id,
        tags: Object.freeze(['landRouteApproach']),
        notes: 'A marked land approach to the ' + route.name + '.',
        actions: Object.freeze(['talk']),
    });
}

const APPROACHES = Object.freeze(BINDINGS.map(projectApproach));

export function listVillageLandApproaches() {
    return APPROACHES;
}

export function getVillageLandApproach(placeId) {
    return APPROACHES.find(approach => approach.placeId === placeId) ?? null;
}
