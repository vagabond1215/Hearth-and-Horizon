import { getPlace, isCoordinateInsidePlace } from './places.js';
import { coordinateKey, parseCoordinate } from './coordinates.js';

// Stable address groups only; no physical sector, street or movement claims.
// IDs use authored locality and canonical address, never generated terrain cells.
const localities = Object.freeze(['brasshaven-market-ring','brasshaven-delvers-ward','brasshaven-iron-quay','brasshaven-foundry-hall']);
export function resolveSettlementAddress(placeId, coordinate) {
    if (!localities.includes(placeId)) return null;
    const place = getPlace(placeId);
    const p = parseCoordinate(coordinate);
    if (p?.kind !== 'numeric' || !isCoordinateInsidePlace(place,p)) return null;
    const addressKey = coordinateKey(p);
    return Object.freeze({id:placeId+':'+addressKey,placeId,addressKey,space:placeId==='brasshaven-foundry-hall'?'interior':'outdoor',sectorId:null});
}
export function listSettlementAddresses(placeId) {
    if (!localities.includes(placeId)) return [];
    const system=getPlace(placeId).coordinateSystem;
    const rows=[];
    for(let y=0;y<system.height;y++) for(let x=0;x<system.width;x++) rows.push(resolveSettlementAddress(placeId,{x,y}));
    return rows;
}
