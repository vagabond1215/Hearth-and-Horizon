import test from 'node:test';
import assert from 'node:assert/strict';
import { LOCALITY_CHECKPOINT_EVENTS, selectLocalityCheckpointEvent, getRetainedLocalityCheckpointLines } from '../js/text/systems/activityCheckpointCatalog.js';

test('authored checkpoint catalog has unique IDs and valid variants', () => {
    assert.equal(new Set(LOCALITY_CHECKPOINT_EVENTS.map(event => event.id)).size, LOCALITY_CHECKPOINT_EVENTS.length);
    for (const event of LOCALITY_CHECKPOINT_EVENTS) {
        assert.ok(event.weight > 0);
        assert.ok(event.variants.length >= 2);
        assert.ok(event.variants.every(text => typeof text === 'string' && text.trim()));
    }
});
test('context selection is deterministic, varied, and avoids consecutive identical event families', () => {
    const ids = new Set();
    for (let seed = 0; seed < 100; seed++) {
        const input = { placeId: 'brasshaven-market-ring', activityKind: 'wander', seed, index: 0 };
        const first = selectLocalityCheckpointEvent(input);
        assert.deepEqual(first, selectLocalityCheckpointEvent(input));
        ids.add(first.eventId);
        const second = selectLocalityCheckpointEvent({ ...input, index: 1, previousEventId: first.eventId, previousText: first.text });
        assert.notEqual(first.eventId, second.eventId);
        assert.notEqual(first.text, second.text);
        assert.ok(['ambient.uneventful','ambient.bearings','ambient.market','ambient.notices'].includes(first.eventId));
    }
    assert.ok(ids.has('ambient.uneventful') && ids.has('ambient.notices') && ids.has('ambient.market'));
});
test('unclassified localities only use generic observations', () => {
    for (let seed = 0; seed < 100; seed++) {
        const result = selectLocalityCheckpointEvent({ placeId: 'unclassified', activityKind: 'observe', seed, index: 0 });
        assert.ok(['ambient.uneventful','ambient.bearings'].includes(result.eventId));
    }
});
test('restored active narrative reads committed text only, not future outcomes or unrelated tasks', () => {
    const state = { events: { records: [
        { type: 'locality.checkpoint', data: { taskId: 'a', text: 'First observation.' } },
        { type: 'locality.checkpoint', data: { taskId: 'b', text: 'Unrelated.' } },
        { type: 'locality.checkpoint', data: { taskId: 'a' } },
        { type: 'locality.checkpoint', data: { taskId: 'a', text: 'Second observation.' } },
    ] } };
    assert.deepEqual(getRetainedLocalityCheckpointLines(state, 'a'), ['First observation.', 'Second observation.']);
    assert.deepEqual(getRetainedLocalityCheckpointLines(state, null), []);
});
