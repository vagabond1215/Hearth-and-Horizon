import {getKnownPoisForPlace,getPoiKnowledge,getKnownPoiOccupation} from '../systems/localKnowledgeEngine.js';
import {isSettlementLocality} from '../systems/localityClassificationEngine.js';

// Read-only display records, deliberately not action targets or canonical IDs.
export function createLocalityDirectoryModel(state) {
    const placeId=state?.currentPlaceId;
    if(!isSettlementLocality(placeId)) return Object.freeze({nearby:Object.freeze([]),area:Object.freeze([])});
    const anchor=state.localKnowledge?.currentAnchor;
    const known=getKnownPoisForPlace(state,placeId,{includeRemembered:true});
    const rows=known.map(poi=>{
        const entry=getPoiKnowledge(state,poi.id);
        const present=state.activePoiId===poi.id;
        const nearby=present || (anchor?.type==='poi' && anchor.placeId===placeId && anchor.id===poi.id);
        const occupation=getKnownPoiOccupation(state,poi);
        return {nearby,record:Object.freeze({
            label:entry.learnedName?poi.name:occupation??'Unidentified point of interest',
            occupation,
            familiarity:entry.knowledgeState,
            present
        })};
    });
    return Object.freeze({
        nearby:Object.freeze(rows.filter(row=>row.nearby).map(row=>row.record)),
        area:Object.freeze(rows.map(row=>row.record))
    });
}
