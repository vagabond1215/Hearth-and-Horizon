import { formatCurrencyAmount } from '../data/currencyCatalog.js';
import { planCoinDebit } from './walletEngine.js';
import {
    getNextServiceDeparture,
    getRoute,
    getServiceJourney,
    listTransportServices,
} from '../data/routeCatalog.js';
import { getPlace } from '../data/places.js';
import { getKnownPoisForPlace, getPlaceKnowledge, KNOWLEDGE_STATES } from './localKnowledgeEngine.js';
import { getCarriedCargoUnits } from './carriedLoadEngine.js';
import { describeBlockingHandsOnTask, isCharacterHandsOnBusy } from './characterActivityEngine.js';
import { ensureWorldTimeState } from './worldTimeEngine.js';

import { evaluateVillagePassengerAccess, usesVillagePassengerAccess } from './villagePassengerAccessEngine.js';

export const TRANSPORT_SERVICE_BOARD_VERSION = 2;

export function createTransportServiceBoard(state, options = {}) {
    const fromPlaceId = options.placeId ?? state?.currentPlaceId ?? null;
    const contextualVillage = usesVillagePassengerAccess(fromPlaceId);
    if (contextualVillage && state?.currentPlaceId !== fromPlaceId) return emptyBoard(state, fromPlaceId);
    if (!contextualVillage && state?.localKnowledge && options.ignoreLocalKnowledge !== true) {
        const hasKnownTravelPoint = getKnownPoisForPlace(state, fromPlaceId)
            .some((poi) => poi.actions?.includes('travel'));
        const placeFamiliar = getPlaceKnowledge(state, fromPlaceId)?.knowledgeState === KNOWLEDGE_STATES.FAMILIAR;
        if (!hasKnownTravelPoint && !placeFamiliar) return emptyBoard(state, fromPlaceId);
    }
    const nowWorldSeconds = ensureWorldTimeState(state).totalSeconds;
    const cargoUnits = getCarriedCargoUnits(state);
    const entries = [];

    for (const service of listTransportServices()) {
        if (contextualVillage && !evaluateVillagePassengerAccess(state, service.id, fromPlaceId).ok) continue;
        const route = getRoute(service.routeId);
        if (!route) continue;
        const servedStops = service.stopIds
            .map((stopId) => route.stops.find((stop) => stop.id === stopId) ?? null)
            .filter(Boolean);
        if (!servedStops.some((stop) => stop.placeId === fromPlaceId)) continue;

        for (const stop of servedStops) {
            if (stop.placeId === fromPlaceId) continue;
            const journey = getServiceJourney(service.id, fromPlaceId, stop.placeId);
            if (!journey) continue;
            entries.push(createQuote(state, service, journey, {
                fromPlaceId,
                destinationPlaceId: stop.placeId,
                nowWorldSeconds,
                cargoUnits,
            }));
        }
    }

    entries.sort((a, b) => a.departAtWorldSeconds - b.departAtWorldSeconds
        || a.fareAmount - b.fareAmount
        || a.destinationName.localeCompare(b.destinationName));

    return Object.freeze({
        version: TRANSPORT_SERVICE_BOARD_VERSION,
        placeId: fromPlaceId,
        placeName: getPlace(fromPlaceId)?.name ?? fromPlaceId ?? 'Unknown place',
        nowWorldSeconds,
        cargoUnits,
        cargoUnitModel: 'occupied-carried-slots',
        entries: Object.freeze(entries),
    });
}

export function describeTransportServiceBoard(state, options = {}) {
    const board = createTransportServiceBoard(state, options);
    if (!board.entries.length) return `No scheduled passenger services depart from ${board.placeName}.`;
    return [
        `Scheduled departures from ${board.placeName}:`,
        `Carried load: ${board.cargoUnits} cargo units.`,
        ...board.entries.map((entry) => {
            const readiness = entry.blockers.length
                ? `Blocked: ${entry.blockers.join(' ')}`
                : `Boardable; next departure in ${formatDuration(entry.waitSeconds)}.`;
            return `- ${entry.serviceName} to ${entry.destinationName}: ${formatCurrencyAmount(entry.fareAmount)}, load ${entry.cargoUnits}/${entry.cargoAllowanceUnits}, every ${formatDuration(entry.cadenceSeconds)}, travel ${formatDuration(entry.durationSeconds)}. ${readiness}`;
        }),
    ].join('\n');
}

function emptyBoard(state, placeId) {
    return Object.freeze({
        version: TRANSPORT_SERVICE_BOARD_VERSION,
        placeId,
        placeName: getPlace(placeId)?.name ?? placeId ?? 'Unknown place',
        nowWorldSeconds: state?.worldTime?.totalSeconds ?? 0,
        cargoUnits: state ? getCarriedCargoUnits(state) : 0,
        cargoUnitModel: 'occupied-carried-slots',
        entries: Object.freeze([]),
    });
}

function createQuote(state, service, journey, context) {
    const departure = boardableDeparture(service, context.nowWorldSeconds);
    const fareAmount = service.fare.baseAmount + service.fare.perSegmentAmount * journey.segmentCount;
    const wallet = state.player?.wallet ?? {};
    const availableFunds = Number.isFinite(wallet[service.fare.currencyId]) ? wallet[service.fare.currencyId] : 0;
    const blockers = [];

    if (state.travel?.active) blockers.push('Finish or stop your current journey first.');
    if (isCharacterHandsOnBusy(state)) blockers.push(describeBlockingHandsOnTask(state));
    if (context.cargoUnits > service.cargoAllowanceUnits) {
        blockers.push(`You are carrying ${context.cargoUnits} cargo units; ${service.name} carries at most ${service.cargoAllowanceUnits}.`);
    }
    if (service.fare.currencyId !== 'coin' || planCoinDebit(wallet, fareAmount) === null) {
        blockers.push(`Fare is ${formatCurrencyAmount(fareAmount)}; you have ${formatCurrencyAmount(availableFunds)}.`);
    }

    return Object.freeze({
        id: `transport-board:${service.id}:${context.destinationPlaceId}`,
        serviceId: service.id,
        serviceName: service.name,
        mode: service.mode,
        routeId: service.routeId,
        fromPlaceId: context.fromPlaceId,
        destinationPlaceId: context.destinationPlaceId,
        destinationName: getPlace(context.destinationPlaceId)?.name ?? context.destinationPlaceId,
        segmentCount: journey.segmentCount,
        distanceYalms: journey.distanceYalms,
        durationSeconds: journey.durationSeconds,
        cadenceSeconds: service.cadenceSeconds,
        boardingLeadSeconds: service.boardingLeadSeconds,
        cargoUnits: context.cargoUnits,
        cargoAllowanceUnits: service.cargoAllowanceUnits,
        currencyId: service.fare.currencyId,
        fareAmount,
        availableFunds,
        departAtWorldSeconds: departure,
        waitSeconds: Math.max(0, departure - context.nowWorldSeconds),
        arriveAtWorldSeconds: departure + journey.durationSeconds,
        available: blockers.length === 0,
        blockers: Object.freeze(blockers),
    });
}

function boardableDeparture(service, nowWorldSeconds) {
    let departure = getNextServiceDeparture(service, nowWorldSeconds);
    if (departure - nowWorldSeconds < service.boardingLeadSeconds) departure += service.cadenceSeconds;
    return departure;
}

function formatDuration(seconds) {
    const total = Math.max(0, Math.floor(Number(seconds) || 0));
    if (total === 0) return 'now';
    if (total % 3600 === 0) {
        const hours = total / 3600;
        return `${hours}h`;
    }
    if (total >= 3600) {
        const hours = Math.floor(total / 3600);
        const minutes = Math.floor((total % 3600) / 60);
        return `${hours}h ${minutes}m`;
    }
    if (total % 60 === 0) return `${total / 60}m`;
    return `${total}s`;
}
