import {renderSandboxMap} from './developerSandboxMap.js';
import {sandboxExport} from './developerSandboxRun.js';

const number=n=>n.toLocaleString('en-US',{maximumFractionDigits:2});
const percent=n=>number(100*n)+'%';
const metrics=rows=>`<dl class="candidate-stats">${rows.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`;

export function candidateSummary(result){
 const {candidate:c,request,sandboxConfig}=result;
 return {seed:request.seed,profile:request.profileId,target:sandboxConfig.population,
  capacity:c?.parcels?.estimatedOccupancy??c?.land.estimatedCapacity??0,
  area:(c?.footprintCells??0)*sandboxConfig.cellMeters**2};
}

function detail(c,settings){
 const {layout,land,parcels,nonresidential}=c,t=layout.terrain;
 const {landPolicy,projectionConfig}=settings;
 const plots=[...(parcels?.parcels??[]),...(nonresidential?.plots??[])];
 const roadCells=new Set(layout.roadEdges.flatMap(e=>[e.a,e.b]));
 const reserved=new Set([...layout.allReservedCells,...roadCells]);
 const density=land.assignments.filter(a=>a.use==='residential').map(a=>a.density);
 const connected=layout.routes.length===settings.approachConfig.connections.length&&layout.routes.every(r=>r.status==='development-candidate');
 const policy=landPolicy.densityPolicy;
 const summary=[
  ['Districts · requested / placed',projectionConfig.districtIds.length+' / '+layout.districts.length],
  ['Sectors',layout.sectors.length],
  ['Road connections',layout.routes.length?(connected?'screened':'unresolved'):'none requested'],
  ['Street index edges',layout.roadEdges.length],
  ['Reserved incl. roads',number(reserved.size*t.cellMeters**2)+' m²'],
  ['Density pattern',policy?.pattern??'uniform'],
  ['Core / fringe per km²',number(landPolicy.densityPeoplePerKm2)+' / '+number(policy?.fringe??landPolicy.densityPeoplePerKm2)],
  ['Residential targets on land',density.length?number(Math.min(...density))+'–'+number(Math.max(...density)):'no housing land'],
  ['Land capacity',land.estimatedCapacity],
  ['Building-limited capacity',parcels?.estimatedOccupancy??'disabled'],
  ['Assigned / eligible cells',land.assignments.filter(a=>a.use!=='unallocated').length+' / '+land.assignments.length]
 ];
 if(parcels)summary.push(
  ['Home parcels / other plots',parcels.parcels.length+' / '+nonresidential.plots.length],
  ['Building envelopes',plots.filter(p=>p.building).length],
  ['Plots without frontage',plots.filter(p=>!p.frontage.length).length],
  ['Internal lanes',parcels.lanes.length],
  ['Housing cells below target',parcels.unrealizedCells.length],
  ['Other unresolved plots or cells',nonresidential.unrealized.length]
 );
 return `${metrics(summary)}
 <h4>Land allocation</h4><div class="allocation-list">${Object.entries(land.quota).map(([use,n])=>`<div><strong>${use}</strong>
 <span>${percent(landPolicy.shares[use])} target · ${land.realized[use]} / ${n} cells · ${land.unmet[use]} unmet</span></div>`).join('')}</div>
 <p class="muted">Commerce, industry and civic uses require road adjacency. Unmet quotas remain unallocated. No jobs or services are inferred.</p>
 ${layout.routes.map(r=>`<p>${r.from} → ${r.to} · ${r.length} m · maximum grade ${r.maxGrade}% ${r.warnings.join(', ')}</p>`).join('')}`;
}

export function renderSandboxResult(result,previous){
 const {candidate:c,request,attempts,terrainDiagnostics:d,resolvedSettings:settings}=result;
 const {target,capacity,area}=candidateSummary(result);
 const biomes=c?.layout.terrain.biomes??result.unplacedBiomes;
 const features=Object.entries(d.featureMetrics).filter(([,v])=>v.requested);
 const url='data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(sandboxExport(result),null,2));
 return `<section class="sandbox-result" tabindex="-1">
 <div class="candidate-heading"><h3>${request.profileId} · revision ${request.profileRevision}</h3>
 <button type="button" class="quiet-button" data-compare>Keep for comparison</button>
 <a download="settlement-${request.seed}.json" href="${url}">Export configuration</a></div>
 <p>Independent seed ${request.seed} · terrain ${result.terrainProvenance.seed} · stopped at <strong>${result.status}</strong></p>
 ${metrics([['Population target',number(target)],['Estimated capacity',number(capacity)],['Unmet population',number(Math.max(0,target-capacity))],['Footprint',number(area)+' m²']])}
 ${previous?`<p class="previous-candidate">Previous · ${previous.profile} · seed ${previous.seed} · capacity ${number(previous.capacity)} for ${number(previous.target)} requested · ${number(previous.area)} m²</p>`:''}
 ${c?renderSandboxMap(c):'<p>Initial district footprint exceeds the cell limit. Increase the limit or reduce the district count.</p>'}
 <h4>Expansion & terrain</h4>
 ${metrics([['Evaluated depths',attempts.length],['Selected depth',c?.depth??'none'],['Footprint cells',(c?.footprintCells??0)+' / '+settings.maximumFootprintCells],
 ['Frame',number(d.terrainAreaM2)+' m²'],['Buildable before allocation',number(d.buildableAreaM2)+' m²'],['Flood screened',number(d.floodScreenedAreaM2)+' m²']])}
 <p>${features.length?features.map(([name,f])=>name+' · '+(f.cells===null?'modifier applied, extent unknown':f.status+' ('+f.cells+' cells)')).join(' / '):'No geographic modifiers requested.'}</p>
 <p class="muted">Provisional flood screen may overlap channels or wetlands · river ${d.river.replaceAll('-',' ')} · water supply and access unresolved.</p>
 <h4>Biome coverage · ${biomes.unclassifiedCells} of ${biomes.landCells} land cells unclassified</h4>
 ${biomes.metrics.map(b=>`<p><strong>${b.id}</strong> · requested ${percent(b.requestedShare)} / realized ${percent(b.realizedShare)} · ${b.cells} cells · ${b.status}${b.shortfallCells>1e-8?' · short by '+number(b.shortfallCells)+' cell equivalents':''}</p>
 <p class="muted">${b.eligibility.eligibleCells} compatible. Exclusions may overlap · temperature ${b.eligibility.temperature}, moisture ${b.eligibility.moisture}, elevation ${b.eligibility.elevation}, terrain ${b.eligibility.terrain}.</p>`).join('')}
 ${c?detail(c,settings):''}
 <p class="muted">Candidate only. Capacity is an estimate. Neither occupancy, canonical geography nor legal access is granted.</p></section>`;
}
