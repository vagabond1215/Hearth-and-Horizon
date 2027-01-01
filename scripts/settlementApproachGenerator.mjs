// Development-only assembly. Terrain is supplied, never fabricated.
import {selectApproachAnchors,connectApproachAnchors} from './settlementApproachCore.mjs';
import {bankColumns,landing,screenRegionalApproach} from './settlementInfrastructureScreen.mjs';
import {screenCoastalRoadhead} from './settlementCoastalScreen.mjs';
import {validateSpatialContext} from './settlementSpatialContext.mjs';
export function generateSettlementApproach({terrain,seed,context,config}){
 validateSpatialContext(context,terrain,seed);
 if(config?.revision!==1||!Array.isArray(config.anchors)||!config.anchors.length||!Array.isArray(config.connections)||!Array.isArray(config.regionalApproaches)||!Array.isArray(config.waterfronts))throw Error('Invalid approach configuration');
 if(!Array.isArray(terrain.cells)||terrain.cells.length!==terrain.width*terrain.height||terrain.cells.some((c,i)=>!c||c.x!==i%terrain.width||c.y!==Math.floor(i/terrain.width)||![c.elevation,c.slope,c.suitability,c.moisture].every(Number.isFinite)||typeof c.flood!=='boolean'||typeof c.kind!=='string'||!c.kind))throw Error('Unknown or invalid approach terrain');
 const anchors=selectApproachAnchors(terrain,config.anchors),byId=new Map(anchors.map(a=>[a.id,a.cell]));
 const cell=id=>{if(!byId.has(id))throw Error('Unknown approach anchor '+id);return byId.get(id);};
 const routes=connectApproachAnchors(terrain,anchors,config.connections);
 const regionalApproaches=config.regionalApproaches.map(r=>{
  const fromCell=cell(r.from),toCell=cell(r.to);
  if(r.crossingPolicy?.orientation&&!['north-south','east-west','auto'].includes(r.crossingPolicy.orientation)){
   const direct=screenRegionalApproach(terrain,{fromCell,toCell,identity:{routeId:r.id,destination:r.destination??null},policy:null});
   return {id:r.id,from:r.from,to:r.to,...direct,orientationDiagnostic:'crossing-orientation-unresolved'};
  }
  return {id:r.id,from:r.from,to:r.to,...screenRegionalApproach(terrain,{fromCell,toCell,identity:{routeId:r.id,destination:r.destination??null},policy:r.crossingPolicy??null})};
 });
 const waterfronts=config.waterfronts.map(w=>{
  const fromCell=cell(w.from);
  if(w.kind==='coastal')return {id:w.id,...screenCoastalRoadhead(terrain,fromCell)};
  if(w.kind==='river'&&w.orientation==='north-bank')return {id:w.id,...landing(terrain,bankColumns(terrain),fromCell)};
  return {id:w.id,fromCell,status:'shore-policy-unresolved',navigation:'not-established',legalEdge:false,built:false};
 });
 return {kind:'development-settlement-approach-candidate',seed,terrain,anchors,routes,regionalApproaches,waterfronts,spatialContext:structuredClone(context),canonical:false};
}
