// Development-only bridge from existing G4a/G4b inland candidates to street metrics.
// Roles are provisional, not legal movement, actual occupancy or comprehensive streets.
import { validateSpatialEnvelopePilot } from './spatialEnvelopePilot.mjs';
import { measureSettlementStreets } from './settlementStreetMetrics.mjs';

export function adaptInlandStreetCandidate(model, sourceRevision) {
    if (model?.kind !== 'development-spatial-envelope' || model.canonical === true || model.legalEdge === true
        || model.network?.canonical === true || model.network?.legalEdge === true
        || model.network?.growth?.canonical === true
        || typeof sourceRevision !== 'string' || !sourceRevision.trim()) {
        throw new Error('Expected a revision-scoped inland development envelope');
    }
    validateSpatialEnvelopePilot(model);
    const network = model.network;
    const terrain = network.growth.terrain;
    const roles = new Map(model.sectors.map(sector => [sector.id, sector.role]));
    const owners = new Map(network.sectors.flatMap(sector => sector.routeCells.map(cell => [cell, sector.id])));
    const isLocal = cell => {
        const role = roles.get(owners.get(cell));
        if (!role) throw new Error('Missing source route ownership');
        return role !== 'regional-corridor';
    };
    const point = cell => [(cell % terrain.width + 0.5) * terrain.cellMeters,
        (Math.floor(cell / terrain.width) + 0.5) * terrain.cellMeters];
    const nodeId = cell => 'cell-' + cell;
    const graph = {
        canonical: false, legalEdge: false, scopeId: 'inland-' + model.scale,
        sourceRevision, coverage: 'partial',
        nodes: network.graph.nodes.map(cell => ({ id: nodeId(cell), pointMeters: point(cell), levelId: 'ground' })),
        segments: network.graph.edges.map(edge => {
            const a = isLocal(edge.a), b = isLocal(edge.b);
            return { id: 'edge-' + edge.a + ':' + edge.b,
                kind: a && b ? 'public-street' : !a && !b ? 'regional' : 'unresolved',
                fromNodeId: nodeId(edge.a), toNodeId: nodeId(edge.b),
                streetId: null, centerlineMeters: [point(edge.a), point(edge.b)], sourceKind: edge.kind };
        }),
    };
    const count = kind => graph.segments.filter(edge => edge.kind === kind).length;
    return {
        graph,
        sourceCounts: {
            candidateLots: network.growth.lots.length,
            candidateFields: network.growth.fields.length,
            routeSamples: network.graph.nodes.length,
            sourceEdges: network.graph.edges.length,
            localEdges: count('public-street'),
            excludedRegionalEdges: count('regional'),
            unresolvedBoundaryEdges: count('unresolved'),
            sourceSectors: model.sectors.length,
            sourceAreas: model.neighborhoods.length,
            nonregionalAreas: model.neighborhoods.filter(area => area.role !== 'regional-corridor').length,
            includedBridgeEdges: graph.segments.filter(edge => edge.sourceKind === 'bridge' && edge.kind === 'public-street').length,
        },
    };
}

export function measureInlandSettlementCandidate(model, sourceRevision) {
    const { graph, sourceCounts } = adaptInlandStreetCandidate(model, sourceRevision);
    return { scale: model.scale, sourceCounts, metrics: measureSettlementStreets(graph) };
}
