import {validateProfilePilot} from './geographyProfilePilot.mjs';
import {validateSiteInput} from './settlementSiteInput.mjs';
// Native development fixture adapter. All inherited identities and provenance
// are supplied by caller; local pilot labels are not regional route identities.
export function adaptInlandProfileSite(terrain,context){
 validateProfilePilot(terrain);
 if(terrain.profileId!=='inland-valley'||!terrain.network)throw Error('Unsupported native site profile');
 if(!context||!Array.isArray(context.approaches)||!context.approaches.every(a=>a&&['north-exit','south-exit'].includes(a.nativeAnchorId))||new Set(context.approaches.map(a=>a.nativeAnchorId)).size!==context.approaches.length)throw Error('Invalid native approach mapping');
 const anchors=new Map(terrain.network.anchors.map(a=>[a.id,a.cell]));
 const bridge=terrain.network.bridge;
 const site={
  regionId:context.regionId,siteId:context.siteId,sourceRevision:context.sourceRevision,generatorRevision:context.generatorRevision,seed:terrain.seed,
  frame:{originMeters:context.originMeters,cellMeters:terrain.cellMeters,width:terrain.width,height:terrain.height,axis:'x-east-y-south',sampleConvention:'cell-center'},
  cells:terrain.cells.map(c=>({...c,valid:true})),
  water:[{id:context.riverId,kind:'river',cells:terrain.river.map(v=>v.cell)}],
  approaches:context.approaches.map(a=>({id:a.id,routeId:a.routeId,cell:anchors.get(a.nativeAnchorId),mode:a.mode})),
  protected:context.protected??[],anchors:context.anchors??[],
  requestedPopulation:context.requestedPopulation,purpose:context.purpose,
  crossings:context.crossingId===undefined?[]:[{id:context.crossingId,waterId:context.riverId,cells:[bridge.from,...bridge.cells,bridge.to],evidence:'native-pilot-candidate'}],
  nativeProfile:{profileId:terrain.profileId,alignment:terrain.alignment??'reference'}
 };
 const validation=validateSiteInput(site);
 if(!validation.valid)throw Error(validation.errors.join('; '));
 return site;
}
