import {derivePropertyRelationships} from './settlementPropertyRelationships.mjs';
import {deriveBuildingOrientation} from './settlementBuildingOrientation.mjs';
// Compact development evidence, not a runtime property catalog.
const sum=(a,fn)=>a.reduce((n,v)=>n+fn(v),0);
const round=n=>Number(n.toFixed(6));
export function structuralComparison(detail,source){
 const rows=[],baseline=derivePropertyRelationships(detail,source);
 const classifications=Object.fromEntries([...new Set(baseline.properties.map(p=>p.classification))].sort().map(k=>[k,baseline.properties.filter(p=>p.classification===k).length]));
 const contexts=baseline.contextGroups.map(g=>({id:g.id,placeId:g.placeId,parcelId:g.parcelId,contacts:g.contacts.map(c=>({poiId:c.poiId,name:c.name,actionIds:c.actionIds,npcId:c.npcId,scheduleId:c.scheduleId})),interiorAttachment:g.interiorAttachment,floors:g.floors,rooms:g.rooms,basement:g.basement}));
 for(const orientation of ['axis-control','approach-aligned']){
  const shape=deriveBuildingOrientation(detail,{policy:orientation});
  for(const reservation of ['equal-rounds','open-space-first']){
   const p=derivePropertyRelationships(detail,source,{orientation,reservation}),properties=p.properties,open=properties.filter(v=>v.openFunction!==null);
   if(JSON.stringify(p.contextGroups)!==JSON.stringify(baseline.contextGroups)||JSON.stringify(properties.map(v=>[v.parcelId,v.contextGroupId,v.approach]))!==JSON.stringify(baseline.properties.map(v=>[v.parcelId,v.contextGroupId,v.approach])))throw Error('Structural context changed between policies');
   rows.push({orientation,reservation,properties:properties.length,footprints:shape.structures.filter(v=>v.footprint!==null).length,unresolvedFootprints:shape.structures.filter(v=>v.footprint===null).length,footprintM2:round(sum(shape.structures,v=>v.achievedAreaM2)),meanErrorDegrees:round(sum(shape.structures.filter(v=>v.alignmentErrorDegrees!==null),v=>v.alignmentErrorDegrees)/Math.max(1,shape.structures.filter(v=>v.alignmentErrorDegrees!==null).length)),maxErrorDegrees:Math.max(0,...shape.structures.map(v=>v.alignmentErrorDegrees??0)),allocatedM2:sum(properties,v=>v.reservation.areaM2),unresolvedM2:sum(p.unresolvedLand,v=>v.areaM2),partialProperties:properties.filter(v=>v.reservation.unmetCells).length,openM2:sum(open,v=>v.reservation.areaM2),openSpaces:open.map(v=>({kind:v.kind,requestedM2:v.reservation.requestedCells*detail.spatial.terrain.cellMeters**2,achievedM2:v.reservation.areaM2,routeScope:v.approach.routeScope})),owned:properties.filter(v=>v.ownerId!==null).length,modeledInteriors:properties.filter(v=>v.interiorModel!==null).length});
  }
 }
 return {schema:'development-structural-comparison-v1',sourceCommits:baseline.sourceCommits,seed:detail.seed,alignment:detail.alignment,classifications,rows,contexts,unattachedContextGroupIds:baseline.unattachedContextGroupIds,actionIds:[...new Set(contexts.flatMap(g=>g.contacts.flatMap(c=>c.actionIds)))].sort(),canonical:false,legalEdge:false};
}
const esc=v=>String(v).replaceAll('|','\\|').replaceAll('\n',' ');
export function renderStructuralComparison(detail,source){
 const c=structuralComparison(detail,source),contacts=c.contexts.flatMap(g=>g.contacts),first=c.rows[0],priority=c.rows[1];
 return [
 '# G4 structural and contextual comparison',
 '',
 'Generated from the native Brasshaven detail fixture. Development evidence only; no canonical construction, occupancy or access is established.',
 '',
 'Seed: '+c.seed+'; alignment: '+c.alignment+'.',
 '',
 '## Matched policies',
 '',
 '| Orientation | Reservation | Footprints | Footprint m2 | Mean angle error | Allocated m2 | Unresolved m2 | Partial properties |',
 '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |',
 ...c.rows.map(r=>'| '+[r.orientation,r.reservation,r.footprints,r.footprintM2,r.meanErrorDegrees.toFixed(2),r.allocatedM2,r.unresolvedM2,r.partialProperties].join(' | ')+' |'),
 '',
 '## Property classes',
 '',
 ...Object.entries(c.classifications).map(([k,n])=>'- '+k+': '+n),
 '',
 '## Open-space reservations',
 '',
 '| Function | Requested m2 | Equal rounds m2 | Open-space first m2 | Existing route scope |',
 '| --- | ---: | ---: | ---: | --- |',
 ...first.openSpaces.map((v,i)=>'| '+[v.kind,v.requestedM2,v.achievedM2,priority.openSpaces[i].achievedM2,v.routeScope].join(' | ')+' |'),
 '',
 '## Contextual locations',
 '',
 c.contexts.length+' logical address groups; '+contacts.length+' POI references; '+c.unattachedContextGroupIds.length+' groups without a physical property association. Declared action categories: '+c.actionIds.join(', ')+'.',
 '',
 '| Logical group | Property association | Source POI contacts | Declared actions |',
 '| --- | --- | --- | --- |',
 ...c.contexts.map(g=>'| '+[g.id,g.parcelId??'unresolved',g.contacts.map(v=>v.name).join('; '),[...new Set(g.contacts.flatMap(v=>v.actionIds))].sort().join(', ')].map(esc).join(' | ')+' |'),
 '',
 'NPC identities: '+contacts.filter(v=>v.npcId!==null).length+' explicit references; schedules: '+contacts.filter(v=>v.scheduleId!==null).length+'. Actual presence, discovery and action availability remain runtime-resolved.',
 '',
 'No floor, room, basement or indoor attachment is inferred from a footprint. Meaningful interior spaces may be explicitly linked when gameplay requires them; unassigned buildings need not have simulated interiors. Unknown is not absent.',
 '',
 '## Limits retained',
 '',
 '- Orientation error is relative to the local approach, not a measure of architecture quality. Tight parcel negative control retains unresolved geometry.',
 '- Open-space priority leaves unmet targets; no public access, occupant capacity or new actions follow from area.',
 '- Remaining land is not automatically a courtyard or usable floor area. Property association does not imply ownership.',
 '- Single native fixture; no universal ranking, construction or runtime adoption.',
 ''
 ].join('\n');
}
