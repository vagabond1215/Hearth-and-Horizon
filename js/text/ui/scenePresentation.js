import { formatCurrencyAmount } from '../data/currencyCatalog.js';
import { getPlace } from '../data/places.js';
import { getCanonicalItem } from '../data/canonicalItemRegistry.js';
import { getCommitmentDefinition } from '../data/commitments.js';
import { getProductionDefinition } from '../data/productionCatalog.js';
import { getWorldTimeParts } from '../systems/worldTimeEngine.js';

const CHRONICLE_LIMIT = 24;
const DAY_HISTORY_LIMIT = 5;
const PURSUIT_LIMIT = 3;

export function isPursuitEntry(entry) {
    return Boolean(entry?.id && !['recovery', 'day-review'].includes(entry.category));
}

export function normalizePursuitIds(ids) {
    return [...new Set(Array.isArray(ids) ? ids.filter(id => typeof id === 'string' && id.trim()) : [])].slice(0, PURSUIT_LIMIT);
}

export function togglePursuitId(ids, entries, id) {
    const known = new Map(entries.filter(isPursuitEntry).map(entry => [entry.id, entry]));
    const current = normalizePursuitIds(ids).filter(key => known.has(key));
    if (current.includes(id)) return current.filter(key => key !== id);
    if (!known.has(id) || known.get(id).status === 'complete' || current.length >= PURSUIT_LIMIT) return current;
    return [...current, id];
}

// Projection only. No clock, event, discovery, task, or health mutation.
export function createScenePresentation(state, { navigationMode, nearby, activity, guidance, opportunities, pinnedIds, local }) {
    const time = getWorldTimeParts(state);
    const timeOfDay = time.hour < 5 ? 'Night' : time.hour < 8 ? 'Early morning'
        : time.hour < 12 ? 'Morning' : time.hour < 17 ? 'Afternoon' : time.hour < 21 ? 'Evening' : 'Night';
    const venue = nearby.find(entry => entry.present) ?? null;
    const entrance = nearby.find(entry => entry.atEntrance && entry.requiresEntry) ?? null;
    const battle = state.activeBattle?.phase === 'active' ? state.activeBattle : null;
    const mode = battle ? 'combat' : state.travel?.active ? 'travel'
        : activity ? 'activity' : venue ? 'venue' : navigationMode === 'exploration' ? 'wilderness' : 'settlement';
    const chronicle = createSceneChronicle(state);
    const entries = new Map((opportunities?.entries ?? []).filter(isPursuitEntry).map(entry => [entry.id, entry]));
    return Object.freeze({
        mode, timeOfDay,
        awareness: createAreaAwareness({ mode, time, venue, entrance, local }),
        // No weather simulation exists at this checkpoint. Do not invent one.
        weather: null,
        venue, entrance,
        guide: guidance?.scenePrompt ?? null,
        journey: state.travel?.active ? Object.freeze({
            from: getPlace(state.travel.from)?.name ?? null,
            to: getPlace(state.travel.to)?.name ?? null,
            waiting: state.travel.status === 'waiting',
        }) : null,
        combat: battle ? projectCombat(battle, time.totalSeconds) : null,
        chronicle,
        pursuits: Object.freeze(normalizePursuitIds(pinnedIds).map(id => entries.get(id)).filter(Boolean)),
    });
}

// Only the already-filtered locality projection and the current observation are used.
export function createAreaAwareness({ mode, time, venue, entrance, local }) {
    const rows = [];
    const add = (label, value) => rows.push(Object.freeze({ label, value }));
    add('Local time', `Day ${time.day} · ${String(time.hour).padStart(2, '0')}:${String(time.minute).padStart(2, '0')}`);
    if (mode === 'settlement' || mode === 'venue') {
        if (venue) add('At present', venue.name);
        else if (entrance) add('At present', `Entrance to ${entrance.name}`);
        else add('At present', 'Local streets');
        if (local?.mode === 'locality') {
            const routes = local.destinations.filter(entry => entry.navigationState === 'familiar').length;
            const places = local.points.filter(entry => entry.navigationState === 'familiar').length;
            add('Familiar routes', `${routes} district ${routes === 1 ? 'crossing' : 'crossings'}`);
            add('Familiar places', String(places));
        }
        // Only physically present services are described as currently available.
        // A known remote venue does not imply access or visible occupants.
        if (venue?.availability?.scheduled) {
            add('Service here', venue.availability.available ? 'Available now' : 'Unavailable now');
        }
    }
    return Object.freeze(rows);
}

function projectCombat(battle, now) {
    const readyAt = battle.contract?.timeline?.readyAtByActorId ?? {};
    return Object.freeze({
        combatants: Object.freeze((battle.combatants ?? []).map(actor => {
            const deadline = readyAt[actor.id];
            const defeated = Boolean(actor.battle?.defeated || actor.resources?.hp <= 0);
            // Enemy HP/readiness is deliberately qualitative unless a future
            // observation authority exposes exact enemy values to the player.
            const enemy = actor.type === 'enemy';
            const hp = Math.max(0, Number(actor.resources?.hp) || 0);
            const maxHp = Math.max(1, Number(actor.combat?.resources?.maxHp) || 1);
            const condition = defeated ? 'Defeated' : hp / maxHp <= 0.25 ? 'Gravely wounded'
                : hp / maxHp <= 0.6 ? 'Wounded' : 'Fighting';
            return Object.freeze({
                id: actor.id, name: actor.identity?.name ?? 'Combatant', side: actor.type,
                condition, defeated,
                hp: enemy ? null : hp, maxHp: enemy ? null : maxHp,
                readyInSeconds: enemy || !Number.isFinite(deadline) || defeated ? null : Math.max(0, deadline - now),
            });
        })),
    });
}

// Retained semantic events and already-owned day summaries are the sources,
// not debug logs, prose parsing, randomized text, or new persisted history.
export function createSceneChronicle(state) {
    const byId = new Map();
    for (const day of (state.dayCycle?.summaries ?? []).slice(-DAY_HISTORY_LIMIT)) {
        for (const event of day.notableEvents ?? []) if (event.id) byId.set(event.id, event);
    }
    for (const event of state.events?.records ?? []) if (event.id) byId.set(event.id, event);
    const rows = [];
    for (const event of byId.values()) {
        if (event.source === 'developerCommandEngine') continue;
        if (!Number.isFinite(event.worldTimeSeconds) || event.worldTimeSeconds < 0) continue;
        const text = narrate(event);
        if (!text) continue;
        const time = getWorldTimeParts({ totalSeconds: event.worldTimeSeconds });
        rows.push(Object.freeze({
            id: event.id, worldTimeSeconds: event.worldTimeSeconds,
            timeLabel: `Day ${time.day}, ${String(time.hour).padStart(2, '0')}:${String(time.minute).padStart(2, '0')}`,
            text,
        }));
    }
    return Object.freeze(rows.sort((a, b) => a.worldTimeSeconds - b.worldTimeSeconds || a.id.localeCompare(b.id)).slice(-CHRONICLE_LIMIT).reverse());
}

function narrate(event) {
    const d = event.data ?? {};
    switch (event.type) {
        case 'travel.arrived':
        case 'transport.arrived': {
            const place = getPlace(d.to);
            return place ? `You reached ${place.name}.` : null;
        }
        case 'gathering.completed': {
            const item = getCanonicalItem(d.itemId);
            return item && Number.isFinite(d.quantity) && d.quantity > 0
                ? `Your field work yielded ${d.quantity} × ${item.name}.` : null;
        }
        case 'production.completed': {
            const recipe = getProductionDefinition(d.processId);
            return recipe ? `You finished the work: ${recipe.name}.` : null;
        }
        case 'commitment.resolved': {
            const commission = getCommitmentDefinition(d.commitmentId);
            return commission ? `You fulfilled the commission “${commission.name}.”${Number.isFinite(d.coinReward) && d.coinReward > 0 ? ` You received ${formatCurrencyAmount(d.coinReward)}.` : ''}` : null;
        }
        case 'recovery.completed':
            if (d.kind === 'recovery.defeat') {
                const destination = getPlace(d.toPlaceId);
                return destination ? `After defeat, you returned to ${destination.name} to recover.` : 'After defeat, you recovered enough to continue.';
            }
            return d.kind === 'recovery.field' ? 'You paused to catch your breath.'
                : d.kind === 'recovery.settlement' ? 'You finished a rest in safety.' : null;
        default: return null;
    }
}
