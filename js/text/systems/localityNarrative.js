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
