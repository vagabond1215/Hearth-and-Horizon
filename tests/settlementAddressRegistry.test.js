import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveSettlementAddress,listSettlementAddresses} from '../js/text/data/settlementAddressRegistry.js';
import {getPoisForPlace} from '../js/text/data/pointsOfInterest.js';
const ids=['brasshaven-market-ring','brasshaven-delvers-ward','brasshaven-iron-quay','brasshaven-foundry-hall'];
test('stable address registry covers all 91 authored Brasshaven addresses without sector adoption',()=>{
 const rows=ids.flatMap(listSettlementAddresses);
 assert.equal(rows.length,91);
 assert.equal(new Set(rows.map(r=>r.id)).size,91);
 assert.ok(rows.every(r=>r.sectorId===null));
 assert.equal(rows.filter(r=>r.space==='interior').length,16);
 assert.equal(resolveSettlementAddress(ids[0],{x:99,y:99}),null);
 assert.equal(resolveSettlementAddress('west-elderwood',{x:2,y:2}),null);
});
test('canonical POI addresses resolve without assigning identity or access',()=>{
 const pois=ids.flatMap(getPoisForPlace);
 assert.equal(pois.length,19);
 for(const p of pois){
  const row=resolveSettlementAddress(p.placeId,p.coordinate);
  assert.ok(row,p.id);
  assert.deepEqual(Object.keys(row).sort(),['addressKey','id','placeId','sectorId','space']);
 }
});
