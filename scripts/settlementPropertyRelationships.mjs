import {deriveBuildingContexts} from './settlementBuildingContexts.mjs';
import {deriveBuildingOrientation} from './settlementBuildingOrientation.mjs';
import {deriveCommunalSpaces} from './settlementCommunalSpaces.mjs';
// Join candidate evidence by existing parcel identity, not by proximity.
// No second action catalog, generated room, ownership or movement authority.
export function derivePropertyRelationships(detail,source,{orientation='axis-control',reservation='equal-rounds'}={}){
 const contexts=deriveBuildingContexts(detail,source);
 const geometry=deriveBuildingOrientation(detail,{policy:orientation});
 const communal=deriveCommunalSpaces(detail,{policy:reservation});
 const index=(items,key)=>new Map(items.map(v=>[v[key],v]));
 const regions=index(communal.plan.regions,'seedParcelId'),structures=index(geometry.structures,'parcelId'),spaces=index(communal.spaces,'parcelId'),groups=index(contexts.groups,'id');
 const m=detail.spatial.terrain.cellMeters;
 const properties=detail.parcels.map(p=>{
  const region=regions.get(p.id),building=structures.get(p.id),space=spaces.get(p.id),context=p.groupId===null?null:groups.get(p.groupId);
  if(!region||region.seedCell!==p.cell||region.sourceRouteId!==p.access.routeId||Boolean(building)!==Boolean(p.footprint)||building&&space||p.groupId!==null&&context?.parcelId!==p.id)throw Error('Inconsistent property evidence');
  const portal=detail.spatial.portals.find(v=>v.id===p.access.routeId);
  if(!portal)throw Error('Missing property approach scope');
  const area=region.cells.length*m*m,footprintArea=building?.achievedAreaM2??0;
  if(footprintArea>area)throw Error('Footprint exceeds reservation');
  const classification=building?(context?'authored-address-building-candidate':'unassigned-building-shell'):space?'functional-open-space': 'unassigned-open-land';
  return {parcelId:p.id,districtId:region.districtId,sectorId:p.sectorId,kind:p.kind,classification,
   reservation:{regionId:region.id,cells:region.cells,areaM2:area,requestedCells:region.cells.length+region.unmetCells,unmetCells:region.unmetCells},
   structure:building?{footprint:building.footprint,areaM2:footprintArea,status:building.status,entrancePoint:building.entrance.point,physicalOpeningWidthM:null}:null,
   openFunction:space?.function??null,contextGroupId:context?.id??null,
   approach:{point:p.access.doorPoint,routeId:p.access.routeId,routeScope:portal.kind,protectedCells:p.access.protectedCells,status:'existing-seed-only'},
   remainingEnvelopeM2:Number((area-footprintArea).toFixed(6)),remainingEnvelopeStatus:'not-usable-floor-area',
   interiorAttachment:null,interiorModel:null,ownerId:null,occupancy:'unassigned',publicAccess:null,canonical:false,legalEdge:false};
 });
 return {schema:'development-property-relationships-v1',sourceCommits:contexts.sourceCommits,orientation,reservation,properties,contextGroups:contexts.groups,unattachedContextGroupIds:contexts.groups.filter(g=>g.parcelId===null).map(g=>g.id),unresolvedLand:communal.plan.interiors,reservedLand:communal.plan.reserved,availability:'runtime-resolved',canonical:false,legalEdge:false};
}
export function validatePropertyRelationships(detail,source,result){
 if(!result||JSON.stringify(derivePropertyRelationships(detail,source,{orientation:result.orientation,reservation:result.reservation}))!==JSON.stringify(result))throw Error('Property relationship evidence mismatch');
 return true;
}
