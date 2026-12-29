import test from 'node:test';
import assert from 'node:assert/strict';
import { measureSettlementStreets, measureStreetApproach } from '../scripts/settlementStreetMetrics.mjs';

function registerTests(test, assert, measure, approach) {
    const node = (id, x, y, levelId = 'ground') => ({ id, pointMeters: [x, y], levelId });
    const graph = (nodes, links, extra = {}) => ({
        canonical: false, scopeId: 'synthetic', sourceRevision: 'fixture-1', coverage: 'complete', nodes,
        segments: links.map(([id, fromNodeId, toNodeId, streetId = null, kind = 'public-street']) => ({
            id, fromNodeId, toNodeId, streetId, kind,
            centerlineMeters: [nodes.find(n => n.id === fromNodeId).pointMeters, nodes.find(n => n.id === toNodeId).pointMeters],
        })), ...extra,
    });
    const spine = () => graph([node('a', 0, 0), node('b', 150, 0), node('c', 300, 0)], [
        ['ab', 'a', 'b', 'main'], ['bc', 'b', 'c', 'main'],
    ]);
    test('straight road, shape vertices, reverse records and subdivision preserve structural metrics', () => {
        const base = spine(), before = JSON.stringify(base);
        const m = measure(base);
        assert.equal(m.measured.junctions, 0); assert.equal(m.measured.simplifiedLinks, 1);
        assert.equal(m.measured.streetCount, 1); assert.equal(m.measured.lengthMeters, 300);
        const merged = graph([node('a', 0, 0), node('c', 300, 0)], [['ac', 'a', 'c', 'main']]);
        merged.segments[0].centerlineMeters.splice(1, 0, [150, 0]);
        assert.deepEqual(measure(merged), m);
        const dup = base.segments[0];
        base.segments.push({ ...dup, fromNodeId: dup.toNodeId, toNodeId: dup.fromNodeId, centerlineMeters: [...dup.centerlineMeters].reverse() });
        assert.deepEqual(measure(base), m);
        base.segments.pop(); assert.equal(JSON.stringify(base), before);
    });
    test('T and four-way count once; actual approach counts forward decisions', () => {
        const g = spine();
        g.nodes.push(node('d', 150, 80));
        g.segments.push(...graph(g.nodes, [['bd', 'b', 'd', 'side']]).segments);
        assert.equal(measure(g).measured.junctions, 1);
        assert.equal(measure(g).measured.streetCount, 2);
        assert.equal(approach(g, 'a', ['ab', 'bc']).decisionBits, 1);
        g.nodes.push(node('e', 150, -80));
        g.segments.push(...graph(g.nodes, [['be', 'b', 'e', 'side']]).segments);
        assert.equal(measure(g).measured.junctions, 1);
        assert.equal(approach(g, 'a', ['ab', 'bc']).decisionBits, Math.log2(3));
        assert.equal(approach(g, 'a', ['ab', 'bc']).lengthMeters, 300);
        assert.throws(() => approach(g, 'a', ['bc']));
    });
    test('3x3 grid yields five decision nodes and four independent loops', () => {
        const nodes = [], links = [];
        for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) {
            const id = `${x},${y}`;
            nodes.push(node(id, x * 100, y * 100));
            if (x) links.push([`h${id}`, `${x - 1},${y}`, id, `row${y}`]);
            if (y) links.push([`v${id}`, `${x},${y - 1}`, id, `col${x}`]);
        }
        const g = graph(nodes, links), m = measure(g).measured;
        assert.equal(m.junctions, 5); assert.equal(m.independentLoops, 4);
        assert.equal(m.components, 1); assert.equal(m.streetCount, 6);
        assert.equal(m.lengthMeters, 1200); assert.equal(m.simplifiedLinks, 8);
        assert.deepEqual(measure({ ...g, nodes: [...nodes].reverse(), segments: [...g.segments].reverse() }), measure(g));
    });
    test('grade-separated and geometric contacts do not become graph junctions; private and regional excluded', () => {
        const g = graph([node('a', -100, 0), node('b', 0, 0), node('c', 100, 0),
            node('d', 0, -100, 'upper'), node('e', 0, 0, 'upper'), node('f', 0, 100, 'upper'),
            node('p', 0, 20), node('r', 500, 0)], [
            ['ab', 'a', 'b', 'main'], ['bc', 'b', 'c', 'main'], ['de', 'd', 'e', 'bridge'], ['ef', 'e', 'f', 'bridge'],
            ['bp', 'b', 'p', null, 'private-access'], ['cr', 'c', 'r', null, 'regional'],
        ]);
        const m = measure(g).measured;
        assert.equal(m.junctions, 0); assert.equal(m.components, 2);
        assert.equal(m.lengthMeters, 400); assert.equal(m.simplifiedLinks, 2);
        assert.throws(() => approach(g, 'b', ['bp']));
    });
    test('pure cycle contracts to one simplified link without losing loop count', () => {
        const g = graph([node('a', 0, 0), node('b', 10, 0), node('c', 10, 10)], [
            ['ab', 'a', 'b', 'ring'], ['bc', 'b', 'c', 'ring'], ['ca', 'c', 'a', 'ring'],
        ]);
        const m = measure(g).measured;
        assert.equal(m.junctions, 0); assert.equal(m.independentLoops, 1); assert.equal(m.simplifiedLinks, 1);
    });
    test('sprawl and independently supplied occupancy do not change branching', () => {
        const g = spine(), base = measure(g);
        assert.equal(base.density, null);
        const dense = measure({ ...g, occupancy: { developedAreaM2: 10000, occupiedDestinationCount: 20, occupiedBuildingCount: 10 } });
        assert.deepEqual(dense.measured, base.measured);
        assert.equal(dense.density.destinationsPerHectare, 20);
        assert.equal(dense.density.buildingsPerHectare, 10);
        assert.equal(dense.density.destinationsPerKmStreet, 20 / 300 * 1000);
        const longer = graph([node('a', 0, 0), node('b', 600, 0)], [['ab', 'a', 'b', 'main']]);
        assert.equal(measure(longer).measured.lengthMeters, 600);
        assert.equal(measure(longer).measured.junctions, 0);
    });
    test('missing, partial and genuine zero are distinguishable', () => {
        assert.throws(() => measure(null));
        const g = spine(); g.segments[0].streetId = null;
        assert.equal(measure(g).measured.streetCount, null);
        const partial = measure({ ...g, coverage: 'partial', occupancy: { developedAreaM2: 10000, occupiedDestinationCount: 0 } });
        assert.equal(partial.coverage, 'partial'); assert.equal(partial.measured.streetCount, null);
        assert.equal(partial.density.destinationsPerKmStreet, null);
        const empty = measure(graph([], []));
        assert.equal(empty.measured.streetCount, 0); assert.equal(empty.measured.junctions, 0);
        assert.equal(empty.measured.extent, null);
    });
    test('malformed geometry, contradictory duplicate, unresolved full coverage and authority are rejected', () => {
        for (const mutate of [
            g => { g.canonical = true; }, g => { g.nodes.push(g.nodes[0]); },
            g => { g.segments[0].toNodeId = 'missing'; },
            g => { g.segments[0].centerlineMeters = [[99, 0], [150, 0]]; },
            g => { g.segments.push({ ...g.segments[0], streetId: 'different' }); },
            g => { g.segments[0].kind = 'unresolved'; },
            g => { g.occupancy = { developedAreaM2: 0, occupiedDestinationCount: 2 }; },
        ]) { const g = spine(); mutate(g); assert.throws(() => measure(g)); }
    });
}

registerTests(test, assert, measureSettlementStreets, measureStreetApproach);
