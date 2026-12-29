// Development-only measurements of an explicitly scoped physical street graph.
// No intersection inference, route search, permission, or learning-rate assignment.
function normalizeStreetGraph(graph) {
    const validId = value => typeof value === 'string' && value.trim().length > 0;
    const point = value => Array.isArray(value) && value.length === 2 && value.every(Number.isFinite);
    const samePoint = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) <= 1e-6;
    if (!graph || graph.canonical !== false || !validId(graph.scopeId) || !validId(graph.sourceRevision)
        || !['complete', 'partial'].includes(graph.coverage) || !Array.isArray(graph.nodes) || !Array.isArray(graph.segments)) {
        throw new Error('Expected a scoped development street graph with explicit coverage');
    }
    const nodes = new Map();
    for (const node of graph.nodes) {
        if (!validId(node?.id) || nodes.has(node.id) || !point(node.pointMeters) || !validId(node.levelId)) {
            throw new Error('Invalid or duplicate street node');
        }
        nodes.set(node.id, node);
    }
    const all = new Map();
    for (const row of graph.segments) {
        if (!validId(row?.id) || !['public-street', 'private-access', 'regional', 'unresolved'].includes(row.kind)
            || !nodes.has(row.fromNodeId) || !nodes.has(row.toNodeId) || row.fromNodeId === row.toNodeId
            || (row.streetId != null && !validId(row.streetId)) || !Array.isArray(row.centerlineMeters)
            || row.centerlineMeters.length < 2 || !row.centerlineMeters.every(point)) {
            throw new Error('Invalid street segment');
        }
        if (row.kind === 'unresolved' && graph.coverage === 'complete') throw new Error('Unresolved segment requires partial coverage');
        const line = row.centerlineMeters;
        if (!samePoint(line[0], nodes.get(row.fromNodeId).pointMeters)
            || !samePoint(line[line.length - 1], nodes.get(row.toNodeId).pointMeters)) {
            throw new Error('Street segment endpoint mismatch');
        }
        const reverse = row.fromNodeId > row.toNodeId;
        const normalized = {
            id: row.id, kind: row.kind, streetId: row.streetId ?? null,
            from: reverse ? row.toNodeId : row.fromNodeId,
            to: reverse ? row.fromNodeId : row.toNodeId,
            line: reverse ? [...line].reverse() : line,
        };
        const existing = all.get(row.id);
        if (existing) {
            if (JSON.stringify(existing) !== JSON.stringify(normalized)) throw new Error('Conflicting physical segment ID');
            continue;
        }
        all.set(row.id, normalized);
    }
    const edges = [...all.values()].filter(edge => edge.kind === 'public-street')
        .sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    const adjacency = new Map();
    const byId = new Map();
    for (const edge of edges) {
        let length = 0;
        for (let i = 1; i < edge.line.length; i++) {
            length += Math.hypot(edge.line[i][0] - edge.line[i - 1][0], edge.line[i][1] - edge.line[i - 1][1]);
        }
        if (!Number.isFinite(length) || length <= 0) throw new Error('Invalid public street length');
        edge.length = length;
        byId.set(edge.id, edge);
        for (const node of [edge.from, edge.to]) {
            if (!adjacency.has(node)) adjacency.set(node, []);
            adjacency.get(node).push(edge);
        }
    }
    return { adjacency, edges, byId };
}

export function measureSettlementStreets(graph) {
    const { adjacency, edges } = normalizeStreetGraph(graph);
    let components = 0, ringComponents = 0, junctions = 0, deadEnds = 0, terminalIncidences = 0;
    const visited = new Set();
    for (const [node, links] of adjacency) {
        if (links.length >= 3) junctions++;
        if (links.length === 1) deadEnds++;
        if (links.length !== 2) terminalIncidences += links.length;
        if (visited.has(node)) continue;
        components++;
        const pending = [node];
        visited.add(node);
        let allDegreeTwo = true;
        while (pending.length) {
            const current = pending.pop();
            const incident = adjacency.get(current);
            if (incident.length !== 2) allDegreeTwo = false;
            for (const edge of incident) {
                const next = edge.from === current ? edge.to : edge.from;
                if (!visited.has(next)) { visited.add(next); pending.push(next); }
            }
        }
        if (allDegreeTwo) ringComponents++;
    }
    let lengthMeters = 0, minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    const streetIds = new Set();
    let unnamed = false;
    for (const edge of edges) {
        lengthMeters += edge.length;
        if (edge.streetId === null) unnamed = true;
        else streetIds.add(edge.streetId);
        for (const [x, y] of edge.line) {
            minX = Math.min(minX, x); maxX = Math.max(maxX, x);
            minY = Math.min(minY, y); maxY = Math.max(maxY, y);
        }
    }
    const extent = edges.length ? { widthMeters: maxX - minX, heightMeters: maxY - minY,
        diagonalMeters: Math.hypot(maxX - minX, maxY - minY) } : null;
    if (!Number.isFinite(lengthMeters) || (extent && !Number.isFinite(extent.diagonalMeters))) throw new Error('Street metrics overflow');
    const occupancy = graph.occupancy ?? null;
    let density = null;
    if (occupancy !== null) {
        const { developedAreaM2, occupiedDestinationCount = null, occupiedBuildingCount = null } = occupancy;
        const validCount = count => count === null || (Number.isSafeInteger(count) && count >= 0);
        if (!Number.isFinite(developedAreaM2) || developedAreaM2 <= 0
            || !validCount(occupiedDestinationCount) || !validCount(occupiedBuildingCount)) throw new Error('Invalid scoped occupancy evidence');
        const perHectare = count => count === null ? null : count / developedAreaM2 * 10000;
        density = { developedAreaM2, occupiedDestinationCount, occupiedBuildingCount,
            destinationsPerHectare: perHectare(occupiedDestinationCount),
            buildingsPerHectare: perHectare(occupiedBuildingCount),
            destinationsPerKmStreet: graph.coverage === 'complete' && lengthMeters > 0 && occupiedDestinationCount !== null
                ? occupiedDestinationCount / lengthMeters * 1000 : null };
        if (Object.values(density).some(value => value !== null && !Number.isFinite(value))) throw new Error('Density metrics overflow');
    }
    return { kind: 'development-settlement-street-metrics', canonical: false, legalEdge: false,
        scopeId: graph.scopeId, sourceRevision: graph.sourceRevision, coverage: graph.coverage,
        measured: { junctions, deadEnds, components, independentLoops: edges.length - adjacency.size + components,
            simplifiedLinks: terminalIncidences / 2 + ringComponents, knownStreetCount: streetIds.size,
            streetCount: graph.coverage === 'complete' && !unnamed ? streetIds.size : null, lengthMeters, extent },
        density };
}

export function measureStreetApproach(graph, startNodeId, physicalSegmentIds) {
    const { adjacency, byId } = normalizeStreetGraph(graph);
    if (!adjacency.has(startNodeId) || !Array.isArray(physicalSegmentIds) || !physicalSegmentIds.length) throw new Error('Invalid approach');
    let current = startNodeId, lengthMeters = 0, decisionNodes = 0, decisionBits = 0;
    for (let i = 0; i < physicalSegmentIds.length; i++) {
        const edge = byId.get(physicalSegmentIds[i]);
        if (!edge || (edge.from !== current && edge.to !== current)) throw new Error('Disconnected or excluded approach segment');
        if (i > 0) {
            const degree = adjacency.get(current).length;
            if (degree >= 3) { decisionNodes++; decisionBits += Math.log2(degree - 1); }
        }
        lengthMeters += edge.length;
        current = edge.from === current ? edge.to : edge.from;
    }
    if (!Number.isFinite(lengthMeters)) throw new Error('Approach metrics overflow');
    return { canonical: false, legalEdge: false, scopeId: graph.scopeId, sourceRevision: graph.sourceRevision,
        coverage: graph.coverage, lengthMeters, decisionNodes, decisionBits };
}
