// Authored, consequence-free observations. These refer only to established
// place features, never to unseen POIs, NPC presence, weather or rewards.
import { checkpointRoll } from './activityCheckpointPlanner.js';

const PLACE_CONTEXT = Object.freeze({
    'brasshaven-market-ring': ['market', 'notices'],
    'brasshaven-foundry-hall': ['industry'],
    'brasshaven-delvers-ward': ['industry'],
    'brasshaven-iron-quay': ['quay'],
    'thornwall-southgate': ['market', 'gate'],
    'thornwall-crownward': ['stone-halls'],
    'thornwall-rivergate': ['quay'],
    'mistmere-canal-ward': ['canals', 'market'],
    'mistmere-garden-ward': ['gardens'],
    'mistmere-spire-ward': ['scholastic'],
    'mistmere-reedport': ['quay'],
});
const definition = (id, context, weight, variants, kinds = ['observe','wander','retrace']) =>
    Object.freeze({ id, context, weight, kinds: Object.freeze(kinds), variants: Object.freeze(variants) });

export const LOCALITY_CHECKPOINT_EVENTS = Object.freeze([
    definition('ambient.uneventful', null, 4, [
        'A little time passes without anything drawing your attention.',
        'Nothing in particular interrupts your search.',
        'For a while, there is little to distinguish one moment from the next.',
    ]),
    definition('ambient.bearings', null, 3, [
        'You consider what might help you recognize this spot again.',
        'You take a moment to get your bearings.',
        'You study the surroundings, looking for something distinctive.',
    ]),
    definition('ambient.retrace', null, 3, [
        'You try to piece together what you remember of the way.',
        'You reconsider your bearings before continuing your search.',
    ], ['retrace']),
    definition('ambient.market', 'market', 5, [
        'You let your attention pass over the market stalls and their surroundings.',
        'You study the commercial buildings, looking for something that distinguishes one from another.',
    ]),
    definition('ambient.notices', 'notices', 4, [
        'You look over the civic notices, without stopping to investigate their contents.',
        'Your attention briefly turns toward the public notices among the market buildings.',
    ]),
    definition('ambient.industry', 'industry', 5, [
        'You study the working buildings and their entrances.',
        'You take in the industrial surroundings, considering how the buildings relate to one another.',
    ]),
    definition('ambient.quay', 'quay', 5, [
        'You take in the approaches to the waterfront.',
        'You study the buildings along the water, looking for a useful point of reference.',
    ]),
    definition('ambient.gate', 'gate', 4, [
        'You take the old gate as a point of reference while considering your surroundings.',
        'Your attention returns briefly to the buildings around the gate.',
    ]),
    definition('ambient.stone-halls', 'stone-halls', 5, [
        'You look over the stone halls, trying to distinguish their entrances.',
        'You study the older buildings and the roads between them.',
    ]),
    definition('ambient.canals', 'canals', 5, [
        'You consider how the canals divide the district.',
        'You look over the waterways and ferry approaches.',
    ]),
    definition('ambient.gardens', 'gardens', 5, [
        'You take in the garden ward and its shaded lanes.',
        'Your attention drifts to the gardens among the workshops.',
    ]),
    definition('ambient.scholastic', 'scholastic', 5, [
        'You look over the halls and civic buildings.',
        'You study the buildings of the scholastic ward, looking for a useful point of reference.',
    ]),
]);

// Select only at an actual committed boundary. Streams are independent of
// discovery, memory, timing and the original action-start prose.
export function selectLocalityCheckpointEvent({ placeId, activityKind, seed, index, previousEventId = null, previousText = null }) {
    const context = PLACE_CONTEXT[placeId] ?? [];
    const eligible = LOCALITY_CHECKPOINT_EVENTS.filter(event =>
        event.kinds.includes(activityKind) && (!event.context || context.includes(event.context)));
    if (!eligible.length) throw new TypeError('Unsupported locality activity');
    const alternatives = eligible.filter(event => event.id !== previousEventId);
    const pool = alternatives.length ? alternatives : eligible;
    const total = pool.reduce((sum, event) => sum + event.weight, 0);
    let roll = checkpointRoll(seed, 'ambient-event', index) * total;
    const selected = pool.find(event => (roll -= event.weight) < 0) ?? pool.at(-1);
    const variants = selected.variants.filter(text => text !== previousText);
    const choices = variants.length ? variants : selected.variants;
    return Object.freeze({ eventId: selected.id,
        text: choices[Math.floor(checkpointRoll(seed, 'ambient-prose', index) * choices.length)] });
}

export function getRetainedLocalityCheckpointLines(state, taskId) {
    if (!taskId) return [];
    return (state.events?.records ?? []).filter(event => event.type === 'locality.checkpoint' &&
        event.data?.taskId === taskId && typeof event.data.text === 'string' && event.data.text.trim())
        .slice(-4).map(event => event.data.text);
}
