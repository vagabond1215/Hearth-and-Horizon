// Development-only comparison of route geometry and unchanged route-memory baselines.
import { measureSettlementStreets, measureStreetApproach } from './settlementStreetMetrics.mjs';
import { ROUTE_MEMORY_PROFILES, createRouteMemory, getRouteMemoryChance, creditRouteMemoryVisit, getRouteMemoryProfile } from '../js/text/systems/routeMemoryEngine.js';

export function buildRouteLearningComparison(sourceRevision) {
    if (typeof sourceRevision !== 'string' || !sourceRevision.trim()) throw new Error('Source revision required');
    const graph = (scopeId, coordinates, links) => ({
        canonical: false, legalEdge: false, coverage: 'complete', scopeId, sourceRevision,
        nodes: Object.entries(coordinates).map(([id, pointMeters]) => ({ id, pointMeters, levelId: 'ground' })),
        segments: links.map(([id, fromNodeId, toNodeId, streetId]) => ({
            id, fromNodeId, toNodeId, streetId, kind: 'public-street',
            centerlineMeters: [coordinates[fromNodeId], coordinates[toNodeId]],
        })),
    });
    const long = graph('long-straight', { a: [0, 0], b: [150, 0], c: [300, 0] },
        [['ab', 'a', 'b', 'main'], ['bc', 'b', 'c', 'main']]);
    const short = graph('short-branching', { a: [0, 0], b: [40, 0], c: [40, 40], d: [80, 40], x: [40, -30], y: [10, 40] },
        [['ab', 'a', 'b', 'entry'], ['bc', 'b', 'c', 'middle'], ['cd', 'c', 'd', 'exit'], ['bx', 'b', 'x', 'middle'], ['cy', 'c', 'y', 'exit']]);
    // The dense subnetwork branches at the route's destination, not along its interior.
    const denseCoordinates = { a: [0, 0], b: [150, 0], c: [300, 0] };
    const denseLinks = [['ab', 'a', 'b', 'main'], ['bc', 'b', 'c', 'main']];
    for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) {
        const id = x === 0 && y === 0 ? 'c' : `g${x},${y}`;
        denseCoordinates[id] = [300 + x * 50, y * 50];
        const gid = (i, j) => i === 0 && j === 0 ? 'c' : `g${i},${j}`;
        if (x) denseLinks.push([`h${x},${y}`, gid(x - 1, y), id, y === 0 ? 'main' : `row${y}`]);
        if (y) denseLinks.push([`v${x},${y}`, gid(x, y - 1), id, `col${x}`]);
    }
    const dense = graph('dense-neighborhood-beyond-approach', denseCoordinates, denseLinks);
    const coordinates = { o: [-40, 0], a: [0, 0], b: [0, 120], c: [160, 120], d: [160, 0], z: [200, 0] };
    const links = [['oa', 'o', 'a', 'west'], ['ab', 'a', 'b', 'west'], ['bc', 'b', 'c', 'upper'],
        ['cd', 'c', 'd', 'east'], ['dz', 'd', 'z', 'east']];
    const before = graph('circulation-before', coordinates, links);
    const after = graph('circulation-after', { ...coordinates, m: [80, 0], t: [80, 40] },
        [...links, ['am', 'a', 'm', 'shortcut'], ['md', 'm', 'd', 'shortcut'], ['mt', 'm', 't', 'side']]);
    const cases = [
        ['long-straight', long, 'a', ['ab', 'bc'], 'unfamiliar'],
        ['short-branching', short, 'a', ['ab', 'bc', 'cd'], 'unfamiliar'],
        ['dense-main-approach', dense, 'a', ['ab', 'bc'], 'unfamiliar'],
        ['dense-known-approach', dense, 'a', ['ab', 'bc'], 'already-familiar'],
        ['before-circulation', before, 'o', ['oa', 'ab', 'bc', 'cd', 'dz'], 'unfamiliar'],
        ['after-original-approach', after, 'o', ['oa', 'ab', 'bc', 'cd', 'dz'], 'unfamiliar'],
        ['after-shortcut-approach', after, 'o', ['oa', 'am', 'md', 'dz'], 'unfamiliar'],
    ];
    const round = n => Math.round(n * 1e6) / 1e6;
    const routes = cases.map(([id, g, start, path, priorKnowledge]) => {
        const street = measureSettlementStreets(g).measured;
        const approach = measureStreetApproach(g, start, path);
        return { id, graphId: g.scopeId, priorKnowledge,
            settlement: { junctions: street.junctions, independentLoops: street.independentLoops, lengthMeters: round(street.lengthMeters) },
            approach: { lengthMeters: round(approach.lengthMeters), decisionNodes: approach.decisionNodes, decisionBits: round(approach.decisionBits) } };
    });
    // Analytical baseline uses the authoritative runtime probability function.
    // Uniform parameter combinations and independent visit-day probabilities are assumptions, not hash proofs.
    const profiles = Object.entries(ROUTE_MEMORY_PROFILES).map(([name, profile]) => {
        const distribution = Array(profile.cap[1] + 1).fill(0);
        let combinations = 0;
        for (let b = profile.base[0]; b <= profile.base[1]; b++)
            for (let m = profile.minimum[0]; m <= profile.minimum[1]; m++)
                for (let h = profile.cap[0]; h <= profile.cap[1]; h++) {
                    const memory = createRouteMemory('diagnostic-override', name, { basePercent: b, minimumVisits: m, guaranteedVisits: h });
                    combinations++;
                    let survival = 1;
                    for (let day = m; day <= h; day++) {
                        const p = getRouteMemoryChance(memory, day);
                        distribution[day] += survival * p;
                        survival *= 1 - p;
                    }
                }
        const probabilities = distribution.map(p => p / combinations);
        const quantile = q => {
            let total = 0;
            return probabilities.findIndex(p => (total += p) >= q - 1e-12);
        };
        // Separate fixed-key runtime sample; stop after learning, repeat each unlearned day once.
        const samples = 2048, counts = Array(profile.cap[1] + 1).fill(0);
        for (let i = 0; i < samples; i++) {
            const memory = createRouteMemory(`development-route-learning:${i}`, name);
            for (let day = 0; day < profile.cap[1]; day++) {
                const result = creditRouteMemoryVisit(memory, day);
                if (result.learned) { counts[memory.visitDays]++; break; }
                const duplicate = creditRouteMemoryVisit(memory, day);
                if (duplicate.credited || duplicate.learned) throw new Error('Duplicate day credited');
            }
        }
        if (counts.reduce((a, b) => a + b, 0) !== samples) throw new Error('Memory cap failed');
        return { name, parameterCombinations: combinations,
            analytical: { mean: round(probabilities.reduce((n, p, i) => n + p * i, 0)), median: quantile(.5), p90: quantile(.9), max: profile.cap[1] },
            deterministicSample: { size: samples, counts, mean: round(counts.reduce((n, p, i) => n + p * i, 0) / samples) } };
    });
    const classification = [
        ['ordinary-rural-shop', { type: 'shop' }, { crowded: false }],
        ['ordinary-crowded-shop', { type: 'shop' }, { crowded: true }],
        ['prominent-crowded-shop', { type: 'shop', tags: ['prominent'] }, { crowded: true }],
        ['urban-landmark', { type: 'landmark' }, { crowded: true }],
        ['rural-unmarked-shop', { type: 'shop', tags: ['unmarked'] }, { crowded: false }],
        ['hidden-rural-shop', { type: 'shop', tags: ['hidden'] }, { crowded: false }],
    ].map(([id, target, options]) => ({ id, existingProfile: getRouteMemoryProfile(target, options) }));
    return { kind: 'development-route-learning-comparison', canonical: false, legalEdge: false, sourceRevision,
        policy: 'Synthetic explicit public geometry only; supplied routes, not route search. No geographic profile assignment, encounter weights, travel times, or familiarity grants.',
        routes, profiles, classification };
}
