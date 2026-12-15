// Route learning is independent of encounter selection. All probabilities are
// fractions; only a newly credited physical encounter may perform a memory roll.
export const ROUTE_MEMORY_PROFILES = Object.freeze({
    public: Object.freeze({ base: [35, 50], minimum: [2, 3], cap: [5, 6] }),
    business: Object.freeze({ base: [20, 35], minimum: [3, 4], cap: [7, 9] }),
    obscure: Object.freeze({ base: [5, 20], minimum: [5, 7], cap: [11, 14] }),
    hidden: Object.freeze({ base: [1, 10], minimum: [7, 10], cap: [15, 18] }),
});
export const MEMORY_ACCELERATION = 1.6;

// Stable deterministic draw with a final avalanche to avoid adjacent-day correlation.
export function routeMemoryDraw(key) {
    let h = 2166136261;
    for (const c of String(key)) {
        h ^= c.charCodeAt(0);
        h = Math.imul(h, 16777619);
    }
    h ^= h >>> 16;
    h = Math.imul(h, 0x85ebca6b);
    h ^= h >>> 13;
    h = Math.imul(h, 0xc2b2ae35);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
}

export function getRouteMemoryProfile(target, { crowded = false, kind = 'poi' } = {}) {
    const tags = new Set(target?.tags ?? []);
    if (target?.flags?.hidden || target?.flags?.secret || ['hidden', 'secret', 'blackMarket', 'thievesGuild', 'restricted'].some(tag => tags.has(tag))) return 'hidden';
    if (['obscure', 'unmarked', 'winding'].some(tag => tags.has(tag))) return 'obscure';
    if (kind === 'connection' || ['landmark', 'routeExit', 'travelMarker', 'travel'].includes(target?.type) || tags.has('prominent')) return 'public';
    if (crowded && ['vendor', 'shop', 'npc'].includes(target?.type)) return 'obscure';
    return 'business';
}

export function createRouteMemory(key, profileName, override = {}) {
    const profile = ROUTE_MEMORY_PROFILES[profileName];
    if (!profile) throw new RangeError('Unknown route memory profile');
    const pick = (name, range) => range[0] + Math.floor(routeMemoryDraw('memory-profile|' + key + '|' + name) * (range[1] - range[0] + 1));
    const basePercent = override.basePercent ?? pick('base', profile.base);
    const minimumVisits = override.minimumVisits ?? pick('minimum', profile.minimum);
    const guaranteedVisits = override.guaranteedVisits ?? pick('cap', profile.cap);
    const memory = { key, profile: profileName, basePercent, minimumVisits, guaranteedVisits, visitDays: 0, lastVisitDay: null };
    if (!isValidRouteMemory(memory)) throw new RangeError('Invalid route memory settings');
    return memory;
}

export function getRouteMemoryChance(memory, visitDays = memory.visitDays) {
    if (visitDays < memory.minimumVisits) return 0;
    if (visitDays >= memory.guaranteedVisits) return 1;
    const progress = (visitDays - memory.minimumVisits) / (memory.guaranteedVisits - memory.minimumVisits);
    const base = memory.basePercent / 100;
    return base + (0.95 - base) * progress ** MEMORY_ACCELERATION;
}

// Call only from a successful physical encounter. Mutates this one persisted entry.
export function creditRouteMemoryVisit(memory, dayIndex, options = {}) {
    if (!Number.isInteger(dayIndex) || dayIndex < 0) throw new RangeError('Invalid world day');
    if (memory.lastVisitDay !== null && dayIndex <= memory.lastVisitDay) return { credited: false, learned: false };
    memory.visitDays += 1;
    memory.lastVisitDay = dayIndex;
    const chance = getRouteMemoryChance(memory);
    if (chance === 0) return { credited: true, learned: false, chance };
    const roll = options.rng ? options.rng() : routeMemoryDraw('memory-roll|' + memory.key + '|' + dayIndex);
    return { credited: true, learned: chance === 1 || roll < chance, chance };
}

export function isValidRouteMemory(m) {
    return !!m && typeof m.key === 'string' && m.key.length > 0 &&
        Object.hasOwn(ROUTE_MEMORY_PROFILES, m.profile) &&
        Number.isInteger(m.basePercent) && m.basePercent >= 1 && m.basePercent <= 50 &&
        Number.isInteger(m.minimumVisits) && m.minimumVisits >= 2 && m.minimumVisits <= 10 &&
        Number.isInteger(m.guaranteedVisits) && m.guaranteedVisits > m.minimumVisits && m.guaranteedVisits <= 18 &&
        Number.isInteger(m.visitDays) && m.visitDays >= 0 && m.visitDays <= m.guaranteedVisits &&
        (m.visitDays === 0 ? m.lastVisitDay === null : Number.isInteger(m.lastVisitDay) && m.lastVisitDay >= 0);
}
