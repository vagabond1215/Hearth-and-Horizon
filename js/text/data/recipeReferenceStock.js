// Static authored stock assignment v1. No clock, player state or random draws.
// Pool identity and membership are content contracts, not a rotating inventory.
function stockRank(value) {
    let hash = 2166136261;
    for (let i = 0; i < value.length; i++) {
        hash = Math.imul(hash ^ value.charCodeAt(i), 16777619);
    }
    return hash >>> 0;
}

export function selectStableReferenceStock({ collectionId, poolId, eligibleIds, coreIds = [], count }) {
    if (typeof collectionId !== 'string' || !collectionId || typeof poolId !== 'string' || !poolId
        || !Number.isSafeInteger(count) || count < 0 || !Array.isArray(eligibleIds)
        || !Array.isArray(coreIds)) return Object.freeze([]);
    const core = new Set(coreIds);
    const candidates = [...new Set(eligibleIds)].filter(id => typeof id === 'string' && id && !core.has(id));
    const rank = id => stockRank(JSON.stringify(['reference-stock-v1', collectionId, poolId, id]));
    candidates.sort((a, b) => rank(a) - rank(b) || (a < b ? -1 : a > b ? 1 : 0));
    return Object.freeze(candidates.slice(0, count));
}
