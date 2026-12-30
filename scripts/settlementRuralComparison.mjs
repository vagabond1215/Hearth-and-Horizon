import {deriveRuralFrontage} from './settlementRuralFrontage.mjs';
import {deriveRuralParcels} from './settlementRuralParcels.mjs';
import {deriveRuralLivelihoods} from './settlementRuralLivelihoods.mjs';
// Read-only comparison. All geometry is derived from validated native fixtures.
export function ruralComparisonMetrics(model){
 const f=deriveRuralFrontage(model),p=deriveRuralParcels(model),l=deriveRuralLivelihoods(model);
 const sum=(items,fn)=>items.reduce((n,v)=>n+fn(v),0);
 return {lots:model.lots.length,fields:model.fields.length,unmetFields:model.siteDiagnostics?.unmet.fields??null,
  directLots:f.properties.filter(v=>v.kind==='lot'&&v.attachment==='direct').length,
  directFields:f.properties.filter(v=>v.kind==='field'&&v.attachment==='direct').length,
  accessCells:f.accessStrips.length,sharedCells:f.accessStrips.filter(v=>v.shared).length,
  fieldAreaM2:sum(model.fields,v=>v.cells.length*model.terrain.cellMeters**2),
  requestedParcelCells:sum(p.parcels,v=>v.requestedCells),achievedParcelCells:sum(p.parcels,v=>v.achievedCells),
  partialParcels:p.parcels.filter(v=>v.unmetCells>0).length,
  reachableFields:l.fields.filter(v=>v.feasible.length>0).length,ambiguousFields:l.fields.filter(v=>v.status==='ambiguous-nearest').length,
  nearestMetersSum:sum(l.fields,v=>v.feasible[0]?.totalMeters??0),assignedFields:l.fields.filter(v=>v.assignedHouseId!==null).length};
}
const palette={sea:'#789ba8',river:'#789ba8',wetland:'#758f78',cliff:'#77786d',hillside:'#a3a184',upland:'#788665',woodland:'#879b70',lowland:'#b9bf96'};
function panel(model,x,title){
 const t=model.terrain,w=t.width,h=t.height,m=t.cellMeters;
 const f=deriveRuralFrontage(model),p=deriveRuralParcels(model),stats=ruralComparisonMetrics(model);
 const center=i=>[(i%w)+.5,Math.floor(i/w)+.5];
 const line=points=>'M'+points.map(v=>v.join(',')).join('L');
 const edge=e=>line(e.map(v=>v.map(n=>n/m)));
 const cellPath=cells=>cells.map(i=>'M'+(i%w)+','+Math.floor(i/w)+'h1v1h-1z').join('');
 // Row runs keep the terrain vector representation compact without altering cells.
 const terrainPaths=new Map();
 for(let y=0;y<h;y++)for(let start=0;start<w;){
  const kind=t.cells[y*w+start].kind;let end=start+1;
  while(end<w&&t.cells[y*w+end].kind===kind)end++;
  if(!palette[kind])throw Error('Unknown terrain palette');
  terrainPaths.set(kind,(terrainPaths.get(kind)??'')+'M'+start+','+y+'h'+(end-start)+'v1h-'+(end-start)+'z');start=end;
 }
 const layer=(name,body)=>'<g data-layer="'+name+'">'+body+'</g>';
 const path=(d,fill,stroke='none',width=0)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
 const terrain=layer('terrain',[...terrainPaths].map(([k,d])=>path(d,palette[k])).join(''));
 const reserves=layer('reserves',path(cellPath(model.reserves),'#657c57') );
 const fields=layer('fields',model.fields.map(v=>path(cellPath(v.cells),'#d2b66e')+path(v.boundary.map(line).join(''),'none','#856b35',.15)).join(''));
 const parcels=layer('parcels',p.parcels.map(v=>path(cellPath(v.cells),'#e0d2ab')+path(v.boundary.map(edge).join(''),'none','#78674b',.13)).join(''));
 const bridge=t.network.bridge;
 const roads=layer('roads',t.network.roads.map(r=>path(line(r.cells.map(center)),'none','#f4e8ca',.65)).join('')+path(line([bridge.from,...bridge.cells,bridge.to].map(center)),'none','#815d43',.75));
 const access=layer('access',path(cellPath(f.accessStrips.filter(v=>!v.shared).map(v=>v.cell)),'#e8d6ad')+path(cellPath(f.accessStrips.filter(v=>v.shared).map(v=>v.cell)),'#d19367')+[...model.lots,...model.fields].map(v=>path(line(v.access.map(center)),'none','#a98b59',.13)).join(''));
 const buildings=layer('buildings',model.lots.map(v=>path(line(v.polygon)+'z',v.kind==='house'?'#66594c':v.kind==='shop'?'#a25c3c':'#5f6d79','#423b33',.07)).join(''));
 const gates=layer('gates',f.properties.map(v=>path(edge(v.gateEdge),'none','#245f84',.28)).join(''));
 const label=(a,b,s,size=13)=>'<text x="'+a+'" y="'+b+'" font-size="'+size+'" fill="#303b32">'+s+'</text>';
 return '<g transform="translate('+x+' 0)">'+label(18,48,title,19)+
 '<g transform="translate(18 64) scale(5)" stroke-linejoin="round" stroke-linecap="round">'+terrain+reserves+fields+parcels+roads+access+buildings+gates+'</g>'+
 label(18,566,stats.lots+' lots | '+stats.fields+' fields | '+stats.directLots+' direct lots')+
 label(18,586,stats.achievedParcelCells+'/'+stats.requestedParcelCells+' parcel cells | '+stats.accessCells+' access cells')+
 label(18,606,stats.partialParcels+' partial parcels | '+stats.ambiguousFields+' tied field candidates')+'</g>';
}
export function renderRuralComparison(control,frontage){
 if(JSON.stringify(control.terrain)!==JSON.stringify(frontage.terrain)||control.seed!==frontage.seed||control.scale!==frontage.scale||control.siteContext?.ruralPolicy!==undefined||frontage.siteContext?.ruralPolicy!=='frontage-first')throw Error('Unmatched rural comparison');
 const a={...control.siteContext},b={...frontage.siteContext};delete a.ruralPolicy;delete b.ruralPolicy;
 if(JSON.stringify(a)!==JSON.stringify(b))throw Error('Unmatched rural site context');
 const name=control.terrain.alignment??'reference';
 if(!['reference','broad-bench','southern-bend'].includes(name)||!['hamlet','village','town','homestead','city','capital'].includes(control.scale)||!Number.isSafeInteger(control.seed))throw Error('Invalid comparison label');
 const legend=[['#b9bf96','Terrain'],['#789ba8','Water'],['#657c57','Reserved'],['#d2b66e','Fields'],['#e0d2ab','Parcels'],['#f4e8ca','Roads'],['#e8d6ad','Access'],['#d19367','Shared'],['#245f84','Gate'],['#66594c','Buildings']];
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1040 682" width="1040" height="682" font-family="sans-serif"><rect width="1040" height="682" fill="#f4f1e8"/><text x="18" y="24" font-size="18" fill="#303b32">G2 rural comparison | '+name+' | seed '+control.seed+' | '+control.scale+'</text>'+panel(control,0,'Hybrid control')+panel(frontage,520,'Frontage-first')+
 legend.map(([c,l],i)=>'<rect x="'+(18+(i%5)*204)+'" y="'+(622+Math.floor(i/5)*20)+'" width="13" height="13" fill="'+c+'" stroke="#777" stroke-width=".4"/><text x="'+(36+(i%5)*204)+'" y="'+(633+Math.floor(i/5)*20)+'" font-size="12" fill="#303b32">'+l+'</text>').join('')+
 '<text x="18" y="672" font-size="11" fill="#303b32">960 m square per panel | raster candidate geometry | gates are edges, not opening widths | noncanonical</text></svg>';
}
