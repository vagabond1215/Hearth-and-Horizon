import assert from 'node:assert/strict';
import {generateProfilePilot} from './geographyProfilePilot.mjs';
import {generateSettlementScalePilot} from './settlementScalePilot.mjs';
import {deriveRuralFrontage} from './settlementRuralFrontage.mjs';
import {deriveRuralParcels,validateRuralParcels} from './settlementRuralParcels.mjs';
const ctx={regionId:'fixture-region',siteId:'fixture-site',sourceRevision:'fixture-v1',generatorRevision:'pilot-v1',originMeters:[0,0],riverId:'fixture-river',crossingId:'fixture-span',approaches:[{nativeAnchorId:'south-exit',id:'south-approach',routeId:'fixture-route',mode:'land'},{nativeAnchorId:'north-exit',id:'north-approach',routeId:'fixture-route',mode:'land'}],requestedPopulation:300,purpose:'farming',placementPolicy:'hybrid-crossing'};
const rows=[];
for(const seed of [5905836,2026])for(const alignment of ['reference','broad-bench','southern-bend']){
 const t=generateProfilePilot(seed,'inland-valley',alignment);
 for(const ruralPolicy of [undefined,'frontage-first']){
  const model=generateSettlementScalePilot(seed,'village',t,{...ctx,ruralPolicy}),before=JSON.stringify(model);
  const control=deriveRuralParcels(model,{expand:false}),plan=deriveRuralParcels(model),frontage=deriveRuralFrontage(model);
  const blocked=new Set([...model.reserves,...model.accessCells,...model.fields.flatMap(f=>f.cells),...t.network.roads.flatMap(r=>r.cells),...t.network.bridge.cells]);
  const all=plan.parcels.flatMap(p=>p.cells);
  assert.equal(validateRuralParcels(model,plan),true);
  assert.equal(validateRuralParcels(model,control),true);
  assert.equal(JSON.stringify(model),before);
  assert.equal(plan.parcels.length,model.lots.length);
  assert.equal(new Set(all).size,all.length);
  assert.ok(all.every(i=>!blocked.has(i)));
  assert.ok(control.parcels.every(p=>p.cells.length===1));
  assert.ok(plan.parcels.every(p=>p.cells.includes(p.seedCell)&&p.achievedCells+p.unmetCells===p.requestedCells&&p.areaM2===100*p.cells.length));
  assert.ok(plan.parcels.every(p=>JSON.stringify(p.gateEdge)===JSON.stringify(frontage.properties.find(f=>f.id===p.id).gateEdge)));
  assert.ok(plan.parcels.every(p=>!p.canonical&&!p.legalEdge));
  assert.ok(plan.parcels.every(p=>{const seen=new Set([p.seedCell]),q=[p.seedCell],own=new Set(p.cells);for(let k=0;k<q.length;k++){const i=q[k],x=i%96,y=Math.floor(i/96);for(const j of [x>0?i-1:-1,x<95?i+1:-1,y>0?i-96:-1,y<95?i+96:-1])if(own.has(j)&&!seen.has(j)){seen.add(j);q.push(j)}}return seen.size===own.size}));
  assert.deepEqual(deriveRuralParcels(model),plan);
  const irregular=plan.parcels.filter(p=>{const x=p.cells.map(i=>i%96),y=p.cells.map(i=>Math.floor(i/96));return (Math.max(...x)-Math.min(...x)+1)*(Math.max(...y)-Math.min(...y)+1)>p.cells.length}).length;
  rows.push({seed,alignment,policy:ruralPolicy??'control',lots:plan.parcels.length,requested:plan.parcels.reduce((n,p)=>n+p.requestedCells,0),achieved:all.length,partial:plan.parcels.filter(p=>p.unmetCells).length,irregular,shared:frontage.accessStrips.filter(s=>s.shared).length});
  if(seed===5905836&&alignment==='broad-bench'&&!ruralPolicy){
   const shared=frontage.accessStrips.find(s=>s.shared);
   assert.ok(shared&&!all.includes(shared.cell));
   const wrong=JSON.parse(JSON.stringify(plan));wrong.parcels[0].cells.push(shared.cell);
   assert.throws(()=>validateRuralParcels(model,wrong),/Parcel evidence mismatch/);
   const changed=JSON.parse(JSON.stringify(plan));changed.parcels[0].gateEdge[0][0]+=10;
   assert.throws(()=>validateRuralParcels(model,changed),/Parcel evidence mismatch/);
  }
 }
}
assert.ok(rows.some(r=>r.partial>0));
assert.ok(rows.every(r=>r.achieved>r.lots));
console.log(JSON.stringify(rows));
