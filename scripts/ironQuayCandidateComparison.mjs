// Compare alternatives without selecting sites or granting access.
import {screenStaging} from './ironQuayYardScreen.mjs';
import {screenEarthworks} from './ironQuayEarthworksPilot.mjs';
export function compareStaging(model){
 const natural=screenStaging(model),prepared=screenEarthworks(model);
 const rows=model.envelopes.map(e=>{
  const n=natural.results.find(r=>r.id===e.id).squares.filter(s=>s.frontageContact).sort((a,b)=>a.reliefMeters-b.reliefMeters||a.originCell-b.originCell);
  const p=prepared.pads.filter(p=>p.envelopeId===e.id).sort((a,b)=>a.cutM3-b.cutM3||a.originCell-b.originCell);
  return {envelopeId:e.id,naturalOptions:n.length,preparedOptions:p.length,lowestRelief:n[0]??null,lowestNominalCut:p[0]??null,accessStatus:'unresolved',legalEdge:false};
 });
 return {kind:'development-iron-quay-comparison',canonical:false,legalEdge:false,seed:model.seed,alignment:model.alignment,rows,alternatives:model.alternatives.map(a=>({id:a.id,envelopeIds:a.envelopeIds,rows:rows.filter(r=>a.envelopeIds.includes(r.envelopeId)),status:'unselected'}))};
}
