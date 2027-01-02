import test from 'node:test';
import assert from 'node:assert/strict';
import {generateDeveloperSettlement} from '../js/text/ui/developerSettlementAdapter.js';
test('sandbox adapter rejects pinned and unsupported requests',()=>{
 assert.throws(()=>generateDeveloperSettlement({contractVersion:1,generator:'world',canonical:false,legalEdge:false},{}),/Unsupported/);
 assert.throws(()=>generateDeveloperSettlement({contractVersion:1,generator:'city',profileId:'capital-industrial',profileRevision:1,seed:5905836,instanceId:'brasshaven',canonical:false,legalEdge:false},{}),/Unsupported/);
});
