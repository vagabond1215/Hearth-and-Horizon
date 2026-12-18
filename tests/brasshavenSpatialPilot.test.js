import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generateBrasshavenSpatialPilot,summarizeSpatial,renderSpatial} from '../scripts/brasshavenSpatialPilot.mjs';
const read=n=>readFileSync(new URL('../docs/map-pilots/'+n,import.meta.url),'utf8');
const canonical=JSON.parse(read('brasshaven-canonical-constraints.json'));
const services=JSON.parse(read('brasshaven-service-constraints.json'));
const m=generateBrasshavenSpatialPilot(canonical,services),t=m.terrain;
const dry=c=>c&&c.suitability>0&&!c.flood&&c.slope<22&&!['sea','river','wetland','cliff'].includes(c.kind);
const near=i=>{const x=i%t.width,y=Math.floor(i/t.width);return [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([a,b])=>a>=0&&a<t.width&&b>=0&&b<t.height).map(([a,b])=>b*t.width+a);};
function flood(root,allowed,neighbors){const seen=new Set([root]),q=[root];assert.ok(allowed.has(root));for(let k=0;k<q.length;k++)for(const j of neighbors(q[k]))if(allowed.has(j)&&!seen.has(j)){seen.add(j);q.push(j);}return seen;}
test('inland district and sector masks are exclusive connected dry spatial indices, with reserved and unknown land',()=>{
 assert.equal(m.canonical,false);assert.equal(m.alignment,'broad-bench');
 assert.equal(m.districts.length,3);assert.equal(m.sectors.length,17);
 const owner=new Map(),sectorOwner=new Map();
 for(const d of m.districts){
  const cells=new Set(d.cells);assert.equal(flood(d.anchor,cells,near).size,cells.size);
  for(const i of d.cells){assert.ok(dry(t.cells[i]));assert.ok(!owner.has(i));owner.set(i,d.id);}
 }
 for(const s of m.sectors){
  const cells=new Set(s.cells);assert.equal(flood(s.root,cells,near).size,cells.size);
  for(const i of s.cells){assert.equal(owner.get(i),s.districtId);assert.ok(!sectorOwner.has(i));sectorOwner.set(i,s.id);}
  assert.ok(s.routeCells.every(i=>cells.has(i)));
 }
 assert.equal(sectorOwner.size,owner.size);
 const partition=[...owner.keys(),...m.masks.unassignedDry,...m.masks.excluded,...m.masks.reserved];
 assert.equal(partition.length,t.cells.length);assert.equal(new Set(partition).size,t.cells.length);
 assert.ok(m.masks.unassignedDry.every(i=>dry(t.cells[i])));
 assert.ok(m.masks.farmUnknown.every(i=>m.masks.unassignedDry.includes(i)||m.masks.excluded.includes(i)));
 assert.ok(m.masks.ranchUnknown.length>0);
});
test('street index connects the six anchors and only authored portal relationships cross district ownership',()=>{
 assert.equal(m.portals.length,5);assert.equal(m.roadEdges.length,125);
 const vertices=new Set(m.roadEdges.flatMap(e=>[e.a,e.b])),adj=new Map();
 for(const e of m.roadEdges){assert.equal(e.legalEdge,false);assert.ok(near(e.a).includes(e.b));for(const [a,b] of [[e.a,e.b],[e.b,e.a]]){if(!adj.has(a))adj.set(a,[]);adj.get(a).push(b);}}
 assert.equal(flood(m.anchors[0].cell,vertices,i=>adj.get(i)??[]).size,vertices.size);
 assert.ok(m.anchors.every(a=>vertices.has(a.cell)));
 assert.equal(m.sectorPortals.filter(p=>p.kind==='district-crossing').length,2);
 assert.ok(m.sectorPortals.every(p=>!p.legalEdge));
 for(const r of m.routes){
  assert.equal(r.legalEdge,false);assert.ok(r.points.length>=2);
  for(let i=1;i<r.indexCells.length;i++)assert.ok(m.roadEdges.some(e=>e.routeIds.includes(r.id)&&e.a===Math.min(r.indexCells[i-1],r.indexCells[i])&&e.b===Math.max(r.indexCells[i-1],r.indexCells[i])));
 }
 assert.equal(m.southApproach.legalEdge,false);assert.equal(m.waterfront.legalEdge,false);
 assert.ok(!vertices.has(m.waterfront.waterCell));assert.ok(!vertices.has(m.southApproach.crossing.southCell));
});
test('canonical directional links, addresses, POIs, services and shared stop identity survive projection',()=>{
 assert.equal(m.grid.length,91);assert.equal(m.pois.length,19);assert.equal(m.connections.length,10);
 assert.deepEqual(m.connections.map(({portalId,departure,arrival,...l})=>l),canonical.links);
 for(const l of m.connections){assert.deepEqual(l.departure.coordinate,l.departFrom);assert.deepEqual(l.arrival.coordinate,l.arriveAt);}
 for(const p of canonical.pois){const a=m.pois.find(v=>v.id===p.id);assert.ok(a);assert.equal(a.placeId,p.placeId);assert.deepEqual(a.coordinate,p.coordinate);assert.deepEqual(a.placement.coordinate,p.coordinate);}
 const indoor=m.pois.filter(p=>p.placeId==='brasshaven-foundry-hall');assert.equal(indoor.length,4);assert.ok(indoor.every(p=>p.placement.space==='interior-grid'&&p.placement.cell===null&&p.placement.sectorId===null));
 for(const f of services.facilities)assert.ok(m.pois.find(p=>p.id===f.poiId).facilityIds.includes(f.id));
 for(const f of services.shops)assert.ok(m.pois.find(p=>p.id===f.poiId).shopNames.includes(f.name));
 for(const f of services.guilds)assert.ok(m.pois.find(p=>p.id===f.poiId).guildNames.includes(f.name));
 assert.equal(m.stops.filter(s=>s.placement===null).length,2);
 const stop=m.stops[0],link=m.connections.find(l=>l.from==='brasshaven-market-ring'&&l.to==='brasshaven-delvers-ward');
 assert.deepEqual(stop.placement,link.departure);assert.equal(stop.regionalApproach.legalEdge,false);
 assert.equal(stop.regionalApproach.fromCell,m.anchors[0].cell);
});
test('spatial projection is deterministic and exported geometry matches the checked-in development assets',()=>{
 const summary=summarizeSpatial(m);assert.deepEqual(summarizeSpatial(generateBrasshavenSpatialPilot(canonical,services)),summary);
 assert.deepEqual(JSON.parse(read('brasshaven-spatial-projection.json')),summary);
 assert.equal(read('brasshaven-spatial-projection.svg'),renderSpatial(m)+'\n');
});

test('metric road candidates preserve Broad Bench source geometry and canonical projection',async()=>{
 const {projectRoadNetwork,proposeSecondaryRoads,metricPoint}=await import('../scripts/settlementRoadNetwork.mjs');
 const before=JSON.stringify(summarizeSpatial(m));
 const proposals=proposeSecondaryRoads(m),network=projectRoadNetwork(m,proposals);
 assert.deepEqual(proposals,proposeSecondaryRoads(m));
 assert.equal(network.rejected.length,0);
 assert.equal(network.canonical,false);
 assert.ok(network.segments.every(s=>s.legalEdge===false));
 assert.deepEqual(network.sourceRoutes.slice(0,m.routes.length).map(r=>r.points),m.routes.map(r=>r.points.map(p=>metricPoint(network.frame,p))));
 assert.equal(JSON.stringify(summarizeSpatial(m)),before);
 assert.equal(m.grid.length,91);assert.equal(m.pois.length,19);assert.equal(m.portals.length,5);
 assert.ok(proposals.length<=6);
});

test('Broad Bench retains Market Ring and diagnoses both original Iron Quay chords',async()=>{
 const {planSecondaryRoads,projectRoadNetwork}=await import('../scripts/settlementRoadNetwork.mjs');
 const plan=planSecondaryRoads(m);
 assert.deepEqual(plan,planSecondaryRoads(m));
 const {network,proposals}=plan;
 assert.deepEqual(proposals.map(p=>p.id),['secondary:brasshaven-market-ring:0']);
 assert.equal(network.accepted[0].candidateMeters,50);
 assert.ok(Math.abs(network.accepted[0].savingsMeters-138.76357)<0.00001);
 const originals=[ [57.168916,31.088462],[57.081758,31.05687] ].map((start,i)=>({
  id:'secondary:brasshaven-iron-quay:'+(i+1),districtId:'brasshaven-iron-quay',roadClass:'local',points:[start,[65,35]]
 }));
 const replay=projectRoadNetwork(m,[...proposals,...originals]);
 assert.equal(replay.rejected.length,2);
 for(const rejected of replay.rejected){
  assert.deepEqual(rejected,network.rejected.find(r=>r.id===rejected.id));
  assert.equal(rejected.reason,'redundant-corridor');
  assert.ok(rejected.overlap.longestMeters>87);
  assert.ok(rejected.savingsMeters>0&&rejected.savingsMeters<0.01);
 }
 assert.deepEqual(replay.segments,network.segments);
 assert.equal(network.sourceRoutes.length,6);
 assert.ok(network.nodes.every(n=>n.turningStatus==='unresolved'));
 assert.ok(network.segments.every(s=>s.legalEdge===false));
});
