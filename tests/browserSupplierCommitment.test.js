import test from 'node:test';
import assert from 'node:assert/strict';
import { acceptSupplierCommitment } from '../scripts/browserJourney.mjs';

const search = 'Look for Nessa Woodmere';
const approach = 'Approach Nessa Woodmere';
const talk = 'Speak with Nessa Woodmere';
const shop = 'Browse wares with Nessa Woodmere';
const accept = 'Accept · Grip for the Resin Crews';

// Each click advances to a fresh rendering, including the Journal after shopping.
function journey(frames) {
    const clicks = [];
    let frame;
    const region = key => () => ({
        getByRole(role, { name, exact }) {
            assert.equal(role, 'button');
            assert.equal(exact, true);
            return {
                name,
                count: async () => (frame[key] ?? []).filter(label => label === name).length,
                isEnabled: async () => name !== frame.disabled,
            };
        },
        filter: ({ hasText }) => ({ count: async () => Number(frame.title === hasText) }),
    });
    const run = () => acceptSupplierCommitment({
        journal: async () => { frame = frames[clicks.length]; assert.ok(frame, 'unexpected extra interaction'); },
        supplier: region('lead'), context: region('context'), gloves: region('offer'),
        click: async button => { clicks.push(button.name); },
    });
    return { run, clicks };
}

test('search eight can reveal Nessa and leave the full contact budget including the last Journal check', async () => {
    const { run, clicks } = journey([
        ...Array(8).fill({ lead: [search], context: ['Approach Another Vendor'] }),
        { lead: [search], context: [approach] },
        { lead: [shop], context: [talk, shop] },
        { context: [talk, shop] },
        { offer: [accept] },
    ]);
    await run();
    assert.deepEqual(clicks, [...Array(8).fill(search), approach, talk, shop, accept]);
});

test('Journal approach and greeting can unlock acceptance without shopping', async () => {
    const { run, clicks } = journey([{ lead: [approach] }, { context: [talk] }, { offer: [accept], context: [shop] }]);
    await run();
    assert.deepEqual(clicks, [approach, talk, accept]);
});

test('discovery stops after eight misses and never performs a ninth search', async () => {
    const { run, clicks } = journey(Array(9).fill({ lead: [search] }));
    await assert.rejects(run, /discovery exhausted/);
    assert.deepEqual(clicks, Array(8).fill(search));
});

test('a stalled contact cannot fall back to searching or selecting another vendor', async () => {
    const { run, clicks } = journey([{ context: [approach] }, { context: [approach, 'Speak with Another Vendor'], lead: [search] }]);
    await assert.rejects(run, /contact failure/);
    assert.deepEqual(clicks, [approach]);
});

test('known supplier without an offer, disabled acceptance and duplicate controls fail distinctly', async () => {
    for (const [frame, error] of [
        [{ title: 'Nessa Woodmere is a known local supplier' }, /commitment unavailable after supplier contact/],
        [{ offer: [accept], disabled: accept }, /acceptance disabled/],
        [{ offer: [accept, accept] }, /ambiguous acceptance controls/],
    ]) {
        const { run, clicks } = journey([frame]);
        await assert.rejects(run, error);
        assert.deepEqual(clicks, []);
    }
});
