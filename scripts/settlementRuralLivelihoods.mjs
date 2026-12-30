import {deriveRuralFrontage} from './settlementRuralFrontage.mjs';
// A graph of explicit native candidate route sequences, not legal travel.
function graphFor(model){
 const t=model.terrain,bridge=t.network.bridge,meters=t.cellMeters;
 const supported=model.siteDiagnostics?.candidates.some(c=>c.family==='river-crossing')===true;
 const links=new Map();
 const add=(a,b,cost)=>{if(!links.has(a))links.set(a,new Map());if(!links.has(b))links.set(b,new Map());links.get(a).set(b,cost);links.get(b).set(a,cost)};
 for(const r of t.network.roads){
  for(const i of r.cells)if(!links.has(i))links.set(i,new Map());
  for(let k=1;k<r.cells.length;k++){
   const a=r.cells[k-1],b=r.cells[k];
   const crossing=(a===bridge.from&&b===bridge.to)||(a===bridge.to&&b===bridge.from);
   if(crossing){if(supported)add(a,b,(bridge.cells.length+1)*meters);}
   else add(a,b,meters);
  }
 }
 return {links,supported};
}
function distances(links,start){
 const best=new Map([[start,0]]),pending=new Set([start]);
 while(pending.size){
  let i=null;for(const j of pending)if(i===null||best.get(j)<best.get(i))i=j;
  pending.delete(i);
  for(const [j,cost] of links.get(i)??[]){const d=best.get(i)+cost;if(d<(best.get(j)??Infinity)){best.set(j,d);pending.add(j)}}
 }
 return best;
}
// Explicitly named house candidates are hypotheses, never assigned farmers.
// Without a list, use all residential lots as the comparative candidate pool.
export function deriveRuralLivelihoods(model,{candidateHouseIds}={}){
 const frontage=deriveRuralFrontage(model),t=model.terrain,m=t.cellMeters;
 const {links,supported}=graphFor(model),homes=model.lots.filter(l=>l.kind==='house');
 const ids=candidateHouseIds??homes.map(l=>l.id);
 if(!Array.isArray(ids)||new Set(ids).size!==ids.length||ids.some(id=>!homes.some(h=>h.id===id)))throw Error('Invalid candidate house IDs');
 const candidates=homes.filter(h=>ids.includes(h.id));
 const records=model.fields.map(f=>{
  const gate=frontage.properties.find(p=>p.id===f.id),d=distances(links,gate.roadCell);
  const feasible=[],unreachable=[];
  for(const h of candidates){
   const home=frontage.properties.find(p=>p.id===h.id),roadMeters=d.get(home.roadCell);
   if(roadMeters===undefined){unreachable.push(h.id);continue}
   const localMeters=(h.access.length+f.access.length-2)*m;
   feasible.push({houseId:h.id,roadMeters,localMeters,totalMeters:roadMeters+localMeters});
  }
  feasible.sort((a,b)=>a.totalMeters-b.totalMeters||a.houseId.localeCompare(b.houseId));
  const nearest=feasible.filter(c=>c.totalMeters===feasible[0]?.totalMeters).map(c=>c.houseId);
  return {fieldId:f.id,areaM2:f.cells.length*m*m,feasible,unreachable:unreachable.sort(),nearestCandidateIds:nearest,status:!ids.length?'missing-house-candidates':!feasible.length?'unreachable':nearest.length>1?'ambiguous-nearest':'nearest-candidate',assignedHouseId:null,ownerId:null,canonical:false,legalEdge:false};
 });
 const bridge=t.network.bridge;
 return {schema:'development-rural-livelihoods-v1',candidateHouseIds:[...ids].sort(),crossingSupported:supported,bridgeEndpointsConnected:distances(links,bridge.from).has(bridge.to),fields:records,canonical:false,legalEdge:false};
}
export function validateRuralLivelihoods(model,plan){
 if(JSON.stringify(deriveRuralLivelihoods(model,{candidateHouseIds:plan.candidateHouseIds}))!==JSON.stringify(plan))throw Error('Livelihood evidence mismatch');
 return true;
}
