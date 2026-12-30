// Development-only adapter. Classification is supplied, never inferred from geometry.
import { measureSettlementStreets } from './settlementStreetMetrics.mjs';

export function adaptRoadNetwork(network, {scopeId, sourceRevision, coverage, classifications} = {}) {
    const id = v => typeof v === 'string' && v.trim().length > 0;
    const point = v => Array.isArray(v) && v.length === 2 && v.every(Number.isFinite);
    if (network?.canonical !== false || network.legalEdge === true ||
        !id(scopeId) || !id(sourceRevision) || !['complete','partial'].includes(coverage) ||
        !Array.isArray(network.nodes) || !Array.isArray(network.segments) ||
        !Array.isArray(network.diagnostics) || !Array.isArray(classifications)) {
        throw Error('Invalid development road network scope');
    }
    const nodes = new Map(), roles = new Map(), seen = new Set();
    for (const n of network.nodes) {
        if (!id(n.id) || nodes.has(n.id) || !id(n.level) || !point(n.pointMeters) || n.legalEdge === true)
            throw Error('Invalid road node');
        nodes.set(n.id, {id:n.id, pointMeters:[...n.pointMeters], levelId:n.level});
    }
    for (const c of classifications) {
        if (!id(c.segmentId) || roles.has(c.segmentId) ||
            !['public-street','private-access','regional','unresolved'].includes(c.kind) ||
            !id(c.evidenceRef) || (c.streetId != null && !id(c.streetId)))
            throw Error('Invalid segment classification');
        roles.set(c.segmentId,c);
    }
    const ambiguous = new Set();
    for (const d of network.diagnostics) {
        if (d.kind === 'overlap-unresolved') {
            if (!Array.isArray(d.routes) || !d.routes.length || !d.routes.every(id))
                throw Error('Unscoped overlap');
            for (const route of d.routes) ambiguous.add(route);
        }
    }
    if (network.status === 'unresolved' && !ambiguous.size) throw Error('Unscoped unresolved network');
    const segments = network.segments.map(s => {
        if (!id(s.id) || seen.has(s.id) || s.legalEdge !== false || !id(s.sourceRouteId) ||
            !nodes.has(s.fromNodeId) || !nodes.has(s.toNodeId) ||
            nodes.get(s.fromNodeId).levelId !== nodes.get(s.toNodeId).levelId ||
            !Array.isArray(s.centerlineMeters) || !s.centerlineMeters.every(point))
            throw Error('Invalid or cross-level road segment');
        seen.add(s.id);
        const c = roles.get(s.id);
        const kind = ambiguous.has(s.sourceRouteId) ? 'unresolved' : c?.kind ?? 'unresolved';
        return {id:s.id, fromNodeId:s.fromNodeId, toNodeId:s.toNodeId,
            centerlineMeters:s.centerlineMeters.map(p=>[...p]), kind,
            streetId:kind === 'public-street' ? c?.streetId ?? null : null,
            sourceRouteId:s.sourceRouteId, evidenceRef:c?.evidenceRef ?? null};
    });
    for (const key of roles.keys()) if (!seen.has(key)) throw Error('Unknown classified segment');
    for (const route of ambiguous) if (!segments.some(s=>s.sourceRouteId===route)) throw Error('Unknown overlap route');
    const order = (a,b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
    const graph = {canonical:false, legalEdge:false, scopeId, sourceRevision,
        coverage:segments.some(s=>s.kind==='unresolved') ? 'partial' : coverage,
        nodes:[...nodes.values()].sort(order), segments:segments.sort(order)};
    measureSettlementStreets(graph);
    return graph;
}
