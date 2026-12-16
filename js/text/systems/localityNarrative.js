// Presentation only: labels use player-facing names and authored type/tags.
// A contact is not a building. Do not assume a door, private residence, or street layout.
const GUILD_NAMES = Object.freeze({
    goldsmithing: 'goldsmiths’ guild', blacksmithing: 'blacksmiths’ guild',
    woodworking: 'woodworkers’ guild', tanning: 'tanners’ guild',
    leatherworking: 'leatherworkers’ guild', cooking: 'cooks’ guild',
    weaving: 'weavers’ guild', alchemy: 'alchemists’ guild',
});
const indefinite = name => /^(a |an |the )/i.test(name ?? '');
// These authored landmark POIs represent named resident keepers, even when
// the keeper has no recurring schedule. Do not infer personhood from a name.
const LANDMARK_CONTACTS = new Set([
    'poi-tideglass-smokehouse', 'poi-cinderwell-shade-hearth',
    'poi-lantern-sump-hearth', 'poi-oldbough-common-hearth',
    'poi-headwater-common-hearth', 'poi-cairnward-hearth', 'poi-ironspine-common-hearth',
]);
export function isSceneryPoint(poi) {
    return ['routeExit', 'travelMarker'].includes(poi?.type) ||
        (poi?.type === 'landmark' && !poi.availability?.npcId && !LANDMARK_CONTACTS.has(poi.id));
}
export function localityVenueName(poi) {
    const name = poi.name;
    if (poi.type === 'guild') {
        const trade = (poi.tags ?? []).find(tag => Object.hasOwn(GUILD_NAMES, tag));
        const venue = trade ? 'the ' + GUILD_NAMES[trade] : 'the guild';
        return indefinite(name) ? venue : venue + ' (' + name + ')';
    }
    if (poi.type === 'shop') return indefinite(name) ? 'the shop' : 'the shop (' + name + ')';
    if (poi.type === 'storage') return indefinite(name) ? 'the storage office' : 'the storage office (' + name + ')';
    return name;
}
export function localityEntryLabel(poi) {
    return 'Step inside ' + localityVenueName(poi);
}
export function localityApproachLabel(poi) {
    if (['guild', 'shop', 'storage'].includes(poi.type)) return 'Make your way to ' + localityVenueName(poi);
    if (poi.type === 'vendor') return 'Approach ' + poi.name;
    if (isSceneryPoint(poi)) return 'Go closer to ' + poi.name;
    return 'Approach ' + poi.name;
}
export function localityCrossingLabel(destination) {
    return 'Follow the way into ' + destination.name;
}
export function localityInteractionLabel(poi, action) {
    switch (action) {
        case 'inspect': return 'Examine ' + poi.name;
        case 'talk': return isSceneryPoint(poi) ? 'Examine ' + poi.name : 'Speak with ' + poi.name;
        case 'shop': return 'Browse wares with ' + poi.name;
        case 'guild': return 'Ask ' + poi.name + ' about the guild';
        case 'quest': return 'Ask ' + poi.name + ' about available work';
        case 'training': return 'Ask ' + poi.name + ' about training';
        case 'storage': return 'Ask about storage at ' + poi.name;
        case 'companion': return 'Invite ' + poi.name + ' to travel with you';
        case 'travel': return isSceneryPoint(poi) ? 'Read travel information at ' + poi.name : 'Ask ' + poi.name + ' about travel';
        default: return 'Approach ' + poi.name;
    }
}
export function localityInteractionActions(poi) {
    const actions = [...(poi.actions ?? [])];
    return isSceneryPoint(poi) ? [...new Set(['inspect', ...actions.filter(action => action !== 'talk')])] : actions;
}

// Locality action prose is authored and selected once per task, never per render.
// Tags describe established surroundings, not undiscovered points or simulated events.
const LOCALITY_ATMOSPHERE = Object.freeze({
    'brasshaven-market-ring': 'market',
    'brasshaven-foundry-hall': 'industry',
    'brasshaven-iron-quay': 'quay',
    'brasshaven-delvers-ward': 'industry',
});
const SEARCH_PROSE = Object.freeze({
    look: ['You stop and take in your surroundings.', 'You pause to study the area, looking for something recognizable.', 'You let your gaze travel over the surroundings, taking note of what stands out.'],
    explore: ['You set off without a particular destination, hoping to learn your way around.', 'You wander through the area, looking for landmarks that might help you find your bearings.', 'You follow your curiosity, taking time to become acquainted with your surroundings.'],
    marketLook: ['You take a moment to examine the shopfronts and market stalls.', 'You pause among the market buildings, looking for recognizable signs.'],
    marketExplore: ['You wander among the market stalls, looking for a landmark to guide you.', 'You make your way through the commercial ring, taking note of its shops and passages.'],
    industryLook: ['You pause to examine the industrial buildings and their entrances.', 'You take in the working district, looking for signs of its purpose.'],
    industryExplore: ['You wander among the industrial buildings, looking for a recognizable entrance.', 'You make your way through the working district, studying its passages.'],
    quayLook: ['You pause to look over the quay and its freight buildings.', 'You study the waterfront approaches, looking for a recognizable landmark.'],
    quayExplore: ['You wander along the quay, looking for a familiar passage.', 'You make your way among the freight buildings, taking note of your surroundings.'],
});
export const LOCALITY_DURATION_BOUNDS = Object.freeze({
    look: Object.freeze({ base: 60, deviation: 30 }),
    explore: Object.freeze({ base: 120, deviation: 60 }),
});
export function localitySearchDuration(mode, roll) {
    const { base, deviation } = LOCALITY_DURATION_BOUNDS[mode];
    return base - deviation + Math.floor(Math.max(0, Math.min(.999999999, roll)) * (deviation * 2 + 1));
}
export function localitySearchProse(mode, place, targetName, roll) {
    const atmosphere = LOCALITY_ATMOSPHERE[place?.id];
    const suffix = mode === 'look' ? 'Look' : 'Explore';
    const variants = targetName ? [
        `You try to retrace your steps toward ${targetName}.`,
        `You search for a familiar landmark that might lead you to ${targetName}.`,
        `You follow what you remember of the way toward ${targetName}.`,
    ] : [...SEARCH_PROSE[mode], ...(SEARCH_PROSE[atmosphere + suffix] ?? [])];
    return variants[Math.floor(Math.max(0, Math.min(.999999999, roll)) * variants.length)];
}
export function describeLocalityElapsed(seconds) {
    if (seconds < 60) return 'Less than a minute passes.';
    const minutes = Math.max(1, Math.round(seconds / 60));
    return minutes === 1 ? 'About a minute passes.' : `About ${minutes} minutes pass.`;
}
