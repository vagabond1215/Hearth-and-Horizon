import {deriveUrbanSubdivision} from './settlementUrbanSubdivision.mjs';
// Experimental area budgets only: these are not economic requirements,
// tenancy, construction grants or district-exclusive zoning rules.
export function deriveUrbanFunctions(detail,{policy='function-sensitive'}={}){
 if(!['uniform','function-sensitive'].includes(policy))throw Error('Unknown urban function policy');
 const groups=new Map(detail.groups.map(g=>[g.id,g]));
 const sectors=new Map(detail.spatial.sectors.map(s=>[s.id,s.districtId]));
 const targets={},roles=[];
 for(const p of detail.parcels){
  const g=p.groupId===null?null:groups.get(p.groupId);
  if(p.groupId!==null&&(!g||g.parcelId!==p.id||g.placeId!==sectors.get(p.sectorId)))throw Error('Invalid functional source group');
  let role=p.kind,target;
  switch(p.kind){
   case 'address-frontage':
    if(!g)throw Error('Missing address group');
    role=g.shopNames.length||g.facilityIds.length||g.guildNames.length?'service-bearing-address':'other-authored-address';
    target=role==='service-bearing-address'?12:6;break;
   case 'threshold-forecourt':target=7;break;
   case 'market-open-space':case 'industrial-yard':case 'freight-staging-yard':target=24;break;
   case 'unassigned-building-shell':target=5;break;
   case 'unassigned-yard':target=8;break;
   default:throw Error('Unsupported urban parcel function');
  }
  targets[p.id]=policy==='uniform'?8:target;
  roles.push({parcelId:p.id,kind:p.kind,role,districtId:sectors.get(p.sectorId),groupId:g?.id??null,poiIds:g?.poiIds??[],facilityIds:g?.facilityIds??[],shopNames:g?.shopNames??[],guildNames:g?.guildNames??[],requestedCells:targets[p.id],occupancy:'unassigned',canonical:false,legalEdge:false});
 }
 const plan=deriveUrbanSubdivision(detail,{maxCells:24,maxDepth:3,parcelTargets:targets});
 const byId=new Map(plan.regions.map(r=>[r.seedParcelId,r]));
 return {schema:'development-urban-functions-v1',policy,sourceCommits:plan.sourceCommits,roles:roles.map(r=>{const v=byId.get(r.parcelId);return {...r,regionId:v.id,achievedCells:v.cells.length,unmetCells:v.unmetCells,accessStatus:'existing-seed-only'}}),interiorGroupIds:detail.groups.filter(g=>g.originalApproach.cell===null).map(g=>g.id),unresolvedGroupIds:detail.groups.filter(g=>g.originalApproach.cell!==null&&g.parcelId===null).map(g=>g.id),plan,canonical:false,legalEdge:false};
}
export function validateUrbanFunctions(detail,result){
 if(!result||JSON.stringify(deriveUrbanFunctions(detail,{policy:result.policy}))!==JSON.stringify(result))throw Error('Urban function evidence mismatch');
 return true;
}
