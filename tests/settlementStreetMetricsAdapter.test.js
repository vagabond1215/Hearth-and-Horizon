import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { generateSpatialEnvelopePilot } from '../scripts/spatialEnvelopePilot.mjs';
import { adaptInlandStreetCandidate, measureInlandSettlementCandidate } from '../scripts/settlementStreetMetricsAdapter.mjs';

function registerTests(test, assert, api, read) {
    const scales = ['homestead', 'hamlet', 'village', 'town', 'city', 'capital'];
    const report = read('inland-street-metrics-comparison.json');
    let models;
    const getModels = () => models ??= scales.map(scale => api.generateSpatialEnvelopePilot(report.seed, scale));
    test('all six retained growth fixtures and aggregate source comparisons reproduce', () => {
        const sectorRows = read('inland-sector-comparison.json');
        const areaRows = read('inland-area-comparison.json');
        const terrain = read('inland-valley-profile.json');
        for (const model of getModels()) {
            const { terrain: actualTerrain, ...actualGrowth } = model.network.growth;
            const { terrainRef, ...retainedGrowth } = read('inland-' + model.scale + '.json');
            assert.equal(terrainRef, 'inland-valley-profile.json');
            assert.deepEqual(actualTerrain, terrain);
            assert.deepEqual(actualGrowth, retainedGrowth);
            const s = sectorRows.find(row => row.scale === model.scale);
            const a = areaRows.find(row => row.scale === model.scale);
            assert.equal(model.network.graph.nodes.length, s.routeSamples);
            for (const key of ['neighborhoods', 'sectors', 'portals', 'entrances', 'exits'])
                assert.equal(model.network[key].length, s[key]);
            assert.equal(model.sectors.length, a.sectors);
            assert.equal(model.neighborhoods.length, a.areas);
            assert.equal(model.sectors.reduce((total, sector) => total + sector.cells.length, 0), a.cells);
            const roleCounts = {};
            for (const area of model.neighborhoods) roleCounts[area.role] = (roleCounts[area.role] ?? 0) + 1;
            assert.deepEqual(roleCounts, a.roles);
        }
    });
    test('retained town graph and spatial envelopes reproduce exactly', () => {
        const town = getModels().find(model => model.scale === 'town');
        const retainedNetwork = read('inland-town-sectors.json');
        const retainedAreas = read('inland-town-areas.json');
        for (const key of ['graph', 'sectors', 'neighborhoods', 'portals', 'entrances', 'exits'])
            assert.deepEqual(town.network[key], retainedNetwork[key]);
        for (const key of ['sectors', 'neighborhoods']) assert.deepEqual(town[key], retainedAreas[key]);
    });
    test('scope excludes regional links and mixed boundaries without adding connections', () => {
        for (const model of getModels()) {
            const { graph, sourceCounts } = api.adaptInlandStreetCandidate(model, report.sourceRevision);
            const owners = new Map(model.network.sectors.flatMap(sector => sector.routeCells.map(cell => [cell, sector.id])));
            const roles = new Map(model.sectors.map(sector => [sector.id, sector.role]));
            assert.equal(graph.coverage, 'partial');
            assert.equal(graph.canonical, false);
            assert.equal(graph.legalEdge, false);
            assert.equal(graph.segments.length, model.network.graph.edges.length);
            assert.equal(sourceCounts.localEdges + sourceCounts.excludedRegionalEdges + sourceCounts.unresolvedBoundaryEdges, sourceCounts.sourceEdges);
            for (let i = 0; i < graph.segments.length; i++) {
                const edge = graph.segments[i], source = model.network.graph.edges[i];
                const localA = roles.get(owners.get(source.a)) !== 'regional-corridor';
                const localB = roles.get(owners.get(source.b)) !== 'regional-corridor';
                assert.equal(edge.fromNodeId, 'cell-' + source.a);
                assert.equal(edge.toNodeId, 'cell-' + source.b);
                assert.equal(edge.kind, localA && localB ? 'public-street' : !localA && !localB ? 'regional' : 'unresolved');
                assert.equal(edge.streetId, null);
            }
            const nodes = new Set(graph.nodes.map(node => node.id));
            for (const entrance of model.network.entrances) assert.equal(nodes.has('cell-' + entrance.gate), false);
        }
    });
    test('retained comparison reproducible and unknown street count/occupancy not manufactured', () => {
        const rows = getModels().map(model => api.measureInlandSettlementCandidate(model, report.sourceRevision));
        assert.deepEqual(rows, report.rows);
        assert.deepEqual(rows.map(row => row.metrics.measured.junctions), [1, 4, 13, 29, 62, 76]);
        for (const row of rows) {
            assert.equal(row.metrics.measured.independentLoops, 0);
            assert.equal(row.metrics.measured.streetCount, null);
            assert.equal(row.metrics.density, null);
            assert.equal(row.metrics.legalEdge, false);
        }
    });
    test('rejects altered source envelope, authority and missing revision', () => {
        const town = getModels().find(model => model.scale === 'town');
        assert.throws(() => api.adaptInlandStreetCandidate({ ...town, canonical: true }, report.sourceRevision));
        assert.throws(() => api.adaptInlandStreetCandidate(town, ''));
        const changed = JSON.parse(JSON.stringify(town));
        changed.sectors[0].role = 'regional-corridor';
        assert.throws(() => api.adaptInlandStreetCandidate(changed, report.sourceRevision));
    });
}

const read = name => JSON.parse(readFileSync(new URL('../docs/map-pilots/' + name, import.meta.url), 'utf8'));
registerTests(test, assert, { generateSpatialEnvelopePilot, adaptInlandStreetCandidate, measureInlandSettlementCandidate }, read);
