// Development-only Brasshaven geometric vs conservatively scoped circulation diagnostic.
import { projectRoadNetwork, planSecondaryRoads } from './settlementRoadNetwork.mjs';
import { measureSettlementStreets } from './settlementStreetMetrics.mjs';

export function compareBrasshavenCirculation(spatial, reference, sourceRevision) {
    if (spatial?.kind !== 'development-brasshaven-spatial-projection' || spatial.canonical !== false
        || reference?.kind !== 'development-settlement-reference-index' || reference.canonical !== false
        || reference.legalEdge !== false || reference.settlementId !== 'brasshaven'
        || typeof sourceRevision !== 'string' || !sourceRevision.trim()) {
        throw new Error('Expected revision-scoped Brasshaven development sources');
    }
    const portalKinds = new Set(['district-crossing', 'interior-threshold', 'mine-threshold', 'regional-exit']);
    const portals = new Map(reference.portals.map(p => [p.id, p]));
    const sourcePortals = new Map(spatial.portals.map(p => [p.id, p]));
    const roads = new Map(reference.roads.map(r => [r.id, r]));
    const primaryIds = new Set(spatial.routes.map(r => r.id));
    if (primaryIds.size !== spatial.routes.length || portals.size !== primaryIds.size
        || reference.portals.length !== portals.size || sourcePortals.size !== primaryIds.size
        || spatial.portals.length !== sourcePortals.size || roads.size !== primaryIds.size
        || reference.roads.length !== roads.size) throw new Error('Source route/portal inventory mismatch');
    for (const route of spatial.routes) {
        const p = portals.get(route.id), s = sourcePortals.get(route.id), r = roads.get(route.id);
        if (!p || !s || !r || !portalKinds.has(p.kind) || p.legalEdge !== false || r.legalEdge !== false
            || p.kind !== s.kind || [p, s, r].some(x => x.from !== route.from || x.to !== route.to)) {
            throw new Error('Source route/portal classification mismatch');
        }
    }
    const primary = projectRoadNetwork(spatial);
    const { proposals, network: expanded, policy } = planSecondaryRoads(spatial);
    const round = n => Math.round(n * 1e6) / 1e6;
    const summarize = (network, raw) => {
        if (network.diagnostics.some(d => d.kind === 'overlap-unresolved')) return null;
        const graph = {
            canonical: false, legalEdge: false, scopeId: raw ? 'brasshaven-raw-geometric' : 'brasshaven-district-approach-candidates',
            sourceRevision, coverage: 'partial',
            nodes: network.nodes.map(n => ({ id: n.id, pointMeters: n.pointMeters, levelId: n.level })),
            segments: network.segments.map(s => ({
                id: s.id, fromNodeId: s.fromNodeId, toNodeId: s.toNodeId, centerlineMeters: s.centerlineMeters,
                streetId: null,
                kind: raw || portals.get(s.sourceRouteId)?.kind === 'district-crossing' ? 'public-street'
                    : portals.get(s.sourceRouteId)?.kind === 'regional-exit' ? 'regional' : 'unresolved',
            })),
        };
        const m = measureSettlementStreets(graph).measured;
        return { junctions: m.junctions, independentLoops: m.independentLoops, components: m.components,
            deadEnds: m.deadEnds, simplifiedLinks: m.simplifiedLinks, lengthMeters: round(m.lengthMeters),
            streetCount: m.streetCount, density: null,
            measuredSegments: graph.segments.filter(s => s.kind === 'public-street').length };
    };
    const endpointSources = point => {
        const node = expanded.nodes.find(n => n.level === 'ground'
            && Math.hypot(n.pointMeters[0] - point[0], n.pointMeters[1] - point[1]) <= 1e-6);
        if (!node) throw new Error('Secondary endpoint not in candidate graph');
        return [...new Set(expanded.segments.filter(s => primaryIds.has(s.sourceRouteId)
            && (s.fromNodeId === node.id || s.toNodeId === node.id)).map(s => s.sourceRouteId))]
            .sort().map(id => ({ id, kind: portals.get(id).kind }));
    };
    const secondary = expanded.accepted.map(a => {
        const endpoints = [a.centerlineMeters[0], a.centerlineMeters.at(-1)].map(point => ({ pointMeters: point, primarySources: endpointSources(point) }));
        return {
            id: a.id, districtId: proposals.find(p => p.id === a.id)?.districtId ?? null, endpoints,
            lengthMeters: round(a.candidateMeters), priorGeometricPathMeters: round(a.existingMeters),
            geometricSavingsMeters: round(a.savingsMeters), geometricSavingsFraction: round(a.savingsFraction),
            reviewStatus: endpoints.some(e => !e.primarySources.some(p => p.kind === 'district-crossing'))
                ? 'endpoint-outside-district-approach-scope' : 'secondary-connection-unreviewed',
            legalEdge: false,
        };
    });
    const rejectionCounts = {};
    for (const r of expanded.rejected) rejectionCounts[r.reason] = (rejectionCounts[r.reason] ?? 0) + 1;
    return {
        kind: 'development-brasshaven-circulation-comparison', canonical: false, legalEdge: false,
        sourceRevision, sourceCommits: spatial.sourceCommits, seed: spatial.seed, alignment: spatial.alignment,
        coverage: 'partial', policy,
        scopePolicy: 'Raw metrics are geometric diagnostics only. Scoped metrics retain district-crossing primary approaches; interior/mine/regional approaches and all unreviewed secondary links are excluded. Not a complete public-street network.',
        primarySources: spatial.routes.map(r => ({ id: r.id, kind: portals.get(r.id).kind })),
        primary: { raw: summarize(primary, true), scoped: summarize(primary, false), diagnostics: primary.diagnostics },
        expanded: { raw: summarize(expanded, true), scoped: summarize(expanded, false), diagnostics: expanded.diagnostics },
        secondary, rejectionCounts,
    };
}
