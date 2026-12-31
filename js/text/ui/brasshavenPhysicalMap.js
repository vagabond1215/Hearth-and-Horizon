import { projectKnownGridAddresses, projectCurrentAddressPoi } from '../systems/spatialKnowledgeProjection.js';

// Approved 04a subset of brasshaven-reference-index.json revision 1
// (Git blob f28e2b0b518615eb3fc8149e723ea55716ed3c3b). No interior samples,
// routes or property data. The parity test pins every address to this revision.
const samples = Object.freeze({
    'brasshaven-market-ring:0,0': 2245,
    'brasshaven-market-ring:1,0': 2246,
    'brasshaven-market-ring:2,0': 2821,
    'brasshaven-market-ring:3,0': 3026,
    'brasshaven-market-ring:4,0': 3032,
    'brasshaven-market-ring:0,1': 2341,
    'brasshaven-market-ring:1,1': 2535,
    'brasshaven-market-ring:2,1': 2730,
    'brasshaven-market-ring:3,1': 3026,
    'brasshaven-market-ring:4,1': 3032,
    'brasshaven-market-ring:0,2': 2821,
    'brasshaven-market-ring:1,2': 2823,
    'brasshaven-market-ring:2,2': 3021,
    'brasshaven-market-ring:3,2': 3026,
    'brasshaven-market-ring:4,2': 3032,
    'brasshaven-market-ring:0,3': 2821,
    'brasshaven-market-ring:1,3': 2919,
    'brasshaven-market-ring:2,3': 3020,
    'brasshaven-market-ring:3,3': 3026,
    'brasshaven-market-ring:4,3': 3032,
    'brasshaven-market-ring:0,4': 2821,
    'brasshaven-market-ring:1,4': 2919,
    'brasshaven-market-ring:2,4': 2246,
    'brasshaven-market-ring:3,4': 3026,
    'brasshaven-market-ring:4,4': 3032,
    'brasshaven-delvers-ward:0,0': 1263,
    'brasshaven-delvers-ward:1,0': 1264,
    'brasshaven-delvers-ward:2,0': 2150,
    'brasshaven-delvers-ward:3,0': 1762,
    'brasshaven-delvers-ward:4,0': 1864,
    'brasshaven-delvers-ward:0,1': 1263,
    'brasshaven-delvers-ward:1,1': 1361,
    'brasshaven-delvers-ward:2,1': 1658,
    'brasshaven-delvers-ward:3,1': 1762,
    'brasshaven-delvers-ward:4,1': 1864,
    'brasshaven-delvers-ward:0,2': 1263,
    'brasshaven-delvers-ward:1,2': 1555,
    'brasshaven-delvers-ward:2,2': 1756,
    'brasshaven-delvers-ward:3,2': 1762,
    'brasshaven-delvers-ward:4,2': 1864,
    'brasshaven-delvers-ward:0,3': 1360,
    'brasshaven-delvers-ward:1,3': 1653,
    'brasshaven-delvers-ward:2,3': 1755,
    'brasshaven-delvers-ward:3,3': 1860,
    'brasshaven-delvers-ward:4,3': 1864,
    'brasshaven-delvers-ward:0,4': 1457,
    'brasshaven-delvers-ward:1,4': 1653,
    'brasshaven-delvers-ward:2,4': 1263,
    'brasshaven-delvers-ward:3,4': 2150,
    'brasshaven-delvers-ward:4,4': 1960,
    'brasshaven-iron-quay:0,0': 262,
    'brasshaven-iron-quay:1,0': 262,
    'brasshaven-iron-quay:2,0': 262,
    'brasshaven-iron-quay:3,0': 262,
    'brasshaven-iron-quay:4,0': 262,
    'brasshaven-iron-quay:0,1': 1121,
    'brasshaven-iron-quay:1,1': 1121,
    'brasshaven-iron-quay:2,1': 1026,
    'brasshaven-iron-quay:3,1': 837,
    'brasshaven-iron-quay:4,1': 742,
    'brasshaven-iron-quay:0,2': 3033,
    'brasshaven-iron-quay:1,2': 1889,
    'brasshaven-iron-quay:2,2': 3425,
    'brasshaven-iron-quay:3,2': 1889,
    'brasshaven-iron-quay:4,2': 262,
    'brasshaven-iron-quay:0,3': 3033,
    'brasshaven-iron-quay:1,3': 3132,
    'brasshaven-iron-quay:2,3': 2849,
    'brasshaven-iron-quay:3,3': 2849,
    'brasshaven-iron-quay:4,3': 2849,
    'brasshaven-iron-quay:0,4': 3228,
    'brasshaven-iron-quay:1,4': 3424,
    'brasshaven-iron-quay:2,4': 3425,
    'brasshaven-iron-quay:3,4': 3425,
    'brasshaven-iron-quay:4,4': 3425,
});

const width = 96;
const height = 96;
const cellMeters = 10;
const [originX, originY] = [0, 0];

// Stable display extent from the approved outdoor sample frame. Bounds are
// framing only, not a disclosure of unseen POIs, roads or legal connections.
function districtFrame(placeId) {
    const cells = Object.entries(samples).filter(([key]) => key.startsWith(placeId + ':')).map(([, cell]) => cell);
    const xs = cells.map(cell => (cell % width + 0.5) * cellMeters + originX);
    const ys = cells.map(cell => (Math.floor(cell / width) + 0.5) * cellMeters + originY);
    return Object.freeze({ left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) });
}

export function createPhysicalMap(state) {
    if (typeof state?.currentPlaceId !== 'string' || !state.currentPlaceId.startsWith('brasshaven-')) return null;
    const addresses = projectKnownGridAddresses(state);
    const points = new Map();
    for (const { placeId, addressKey, current } of addresses) {
        const cell = samples[placeId + ':' + addressKey];
        // Never mix frames, interpolate a missing address or move a shared marker.
        if (!Number.isInteger(cell) || cell < 0 || cell >= width * height) return null;
        if (current || !points.has(cell)) {
            points.set(cell, Object.freeze({
                x: (cell % width + 0.5) * cellMeters + originX,
                y: (Math.floor(cell / width) + 0.5) * cellMeters + originY,
                current,
            }));
        }
    }
    const cells = [...points.values()];
    if (!cells.some(cell => cell.current)) return null;
    // Paint the current marker last, even for very close samples.
    cells.sort((a, b) => Number(a.current) - Number(b.current));
    return Object.freeze({
        mode: 'physical',
        frame: districtFrame(state.currentPlaceId),
        cells: Object.freeze(cells),
        currentPoi: Object.freeze(projectCurrentAddressPoi(state) ?? {}),
    });
}
