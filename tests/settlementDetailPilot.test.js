import test from 'node:test';
import assert from 'node:assert/strict';
import {generateSettlementDetail,validateSettlementDetail,renderSettlementDetail} from '../scripts/settlementDetailPilot.mjs';
test('detail is deterministic, contained, and nonoverlapping within blocks',()=>{const a=generateSettlementDetail();assert.deepEqual(a,generateSettlementDetail());assert.ok(a.buildings.length>100);assert.equal(a.edges.filter(e=>e.kind==='district-crossing').length,3);for(let i=0;i<30;i++)assert.equal(validateSettlementDetail(generateSettlementDetail(i)),true);assert.match(renderSettlementDetail(a),/BRASSHAVEN/);});
test('duplicate geometry rejected',()=>{const a=generateSettlementDetail();a.buildings.push({...a.buildings[0],id:'duplicate-footprint'});assert.throws(()=>validateSettlementDetail(a),/Overlapping footprints/);});
