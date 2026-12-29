import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildRouteLearningComparison } from '../scripts/routeLearningComparison.mjs';

function registerTests(test, assert, build, read) {
    const retained = read('route-learning-comparison.json');
    const report = build(retained.sourceRevision);
    const route = id => report.routes.find(r => r.id === id);
    test('retained matched comparison reproducible, no authority or profile assignment', () => {
        assert.deepEqual(report, retained);
        assert.equal(report.canonical, false); assert.equal(report.legalEdge, false);
        assert.throws(() => build(''));
        for (const r of report.routes) assert.equal(Object.hasOwn(r, 'profile'), false);
    });
    test('route length and navigational decisions are independent', () => {
        const a = route('long-straight'), b = route('short-branching');
        assert.equal(a.approach.lengthMeters, 300); assert.equal(a.approach.decisionNodes, 0);
        assert.equal(b.approach.lengthMeters, 120); assert.equal(b.approach.decisionNodes, 2);
        assert.equal(b.approach.decisionBits, 2);
    });
    test('larger surrounding graph does not alter identical approach', () => {
        const dense = route('dense-main-approach'), simple = route('long-straight'), known = route('dense-known-approach');
        assert.equal(dense.settlement.independentLoops, 4);
        assert.equal(dense.settlement.junctions > simple.settlement.junctions, true);
        assert.deepEqual(dense.approach, simple.approach);
        assert.deepEqual(dense.approach, known.approach);
        assert.equal(known.priorKnowledge, 'already-familiar');
    });
    test('circulation lowers distance while adding route choices', () => {
        const before = route('before-circulation'), original = route('after-original-approach'), shorter = route('after-shortcut-approach');
        assert.equal(before.approach.lengthMeters, 480);
        assert.equal(original.approach.lengthMeters, 480);
        assert.equal(shorter.approach.lengthMeters, 240);
        assert.equal(before.approach.decisionNodes, 0); assert.equal(original.approach.decisionNodes, 2);
        assert.equal(shorter.approach.decisionNodes, 3); assert.equal(shorter.settlement.independentLoops, 1);
    });
    test('existing memory bands remain bounded; sampled rolls finish and preserve ordering', () => {
        assert.deepEqual(report.profiles.map(p => p.analytical.median), [3, 5, 9, 12]);
        assert.deepEqual(report.profiles.map(p => p.analytical.p90), [5, 7, 11, 15]);
        assert.deepEqual(report.profiles.map(p => p.analytical.max), [6, 9, 14, 18]);
        let previous = 0;
        for (const p of report.profiles) {
            assert.equal(p.deterministicSample.counts.reduce((a, b) => a + b, 0), p.deterministicSample.size);
            assert.equal(p.deterministicSample.mean > previous, true);
            previous = p.deterministicSample.mean;
        }
    });
    test('existing landmark, concealment and crowded classification controls unchanged', () => {
        assert.deepEqual(report.classification.map(c => c.existingProfile), ['business', 'obscure', 'public', 'public', 'obscure', 'hidden']);
    });
}

const read = name => JSON.parse(readFileSync(new URL('../docs/map-pilots/' + name, import.meta.url), 'utf8'));
registerTests(test, assert, buildRouteLearningComparison, read);
