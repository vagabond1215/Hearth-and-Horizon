import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { generateBrasshavenSpatialPilot, summarizeSpatial } from '../scripts/brasshavenSpatialPilot.mjs';
import { compareBrasshavenCirculation } from '../scripts/brasshavenCirculationComparison.mjs';

function registerTests(test, assert, api, read) {
    const report = read('brasshaven-circulation-comparison.json');
    const reference = read('brasshaven-reference-index.json');
    let spatial, actual;
    const getSpatial = () => spatial ??= api.generateBrasshavenSpatialPilot(
        read('brasshaven-canonical-constraints.json'), read('brasshaven-service-constraints.json'), report.seed);
    const getActual = () => actual ??= api.compareBrasshavenCirculation(getSpatial(), reference, report.sourceRevision);
    test('retained spatial projection and circulation diagnostic reproduce', () => {
        assert.deepEqual(api.summarizeSpatial(getSpatial()), read('brasshaven-spatial-projection.json'));
        assert.deepEqual(getActual(), report);
    });
    test('geometric loop is not a scoped public street loop', () => {
        const r = getActual();
        assert.equal(r.primary.raw.independentLoops, 0);
        assert.equal(r.expanded.raw.independentLoops, 1);
        assert.equal(r.primary.scoped.independentLoops, 0);
        assert.equal(r.expanded.scoped.independentLoops, 0);
        assert.equal(r.expanded.scoped.lengthMeters, r.primary.scoped.lengthMeters);
        assert.equal(r.secondary.length, 1);
        assert.equal(r.secondary[0].lengthMeters, 50);
        assert.equal(r.secondary[0].reviewStatus, 'endpoint-outside-district-approach-scope');
        assert.equal(r.secondary[0].endpoints.some(e => e.primarySources.some(p => p.kind === 'interior-threshold')), true);
        assert.equal(r.secondary[0].legalEdge, false);
        assert.equal(r.rejectionCounts['redundant-corridor'], 6);
        for (const m of [r.primary.raw, r.primary.scoped, r.expanded.raw, r.expanded.scoped]) {
            assert.equal(m.streetCount, null);
            assert.equal(m.density, null);
        }
        assert.equal(r.canonical, false);
        assert.equal(r.legalEdge, false);
    });
    test('rejects changed route identity, threshold classification and authority', () => {
        const s = getSpatial();
        for (const mutate of [
            m => { m.legalEdge = true; },
            m => { m.portals[2].kind = 'district-crossing'; },
            m => { m.roads[0].id = 'invented'; },
            m => { m.roads[0].legalEdge = true; },
        ]) {
            const copy = JSON.parse(JSON.stringify(reference)); mutate(copy);
            assert.throws(() => api.compareBrasshavenCirculation(s, copy, report.sourceRevision));
        }
        assert.throws(() => api.compareBrasshavenCirculation(s, reference, ''));
    });
}

const read = name => JSON.parse(readFileSync(new URL('../docs/map-pilots/' + name, import.meta.url), 'utf8'));
registerTests(test, assert, { generateBrasshavenSpatialPilot, summarizeSpatial, compareBrasshavenCirculation }, read);
