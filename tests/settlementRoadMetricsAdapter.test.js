import test from 'node:test';
import assert from 'node:assert/strict';
import { buildRoadNetwork } from '../scripts/settlementRoadNetwork.mjs';
import { adaptRoadNetwork } from '../scripts/settlementRoadMetricsAdapter.mjs';
import { measureSettlementStreets } from '../scripts/settlementStreetMetrics.mjs';

function fixture() {
    const network = buildRoadNetwork([
        {id:'main',points:[[0,0],[200,0]],level:'ground',roadClass:'local'},
        {id:'branch',points:[[100,0],[100,100]],level:'ground',roadClass:'local'}
    ]);
    const options = {scopeId:'synthetic',sourceRevision:'fixture-v1',coverage:'complete',
        classifications:network.segments.map(s=>({segmentId:s.id,kind:'public-street',
            streetId:s.sourceRouteId,evidenceRef:'synthetic-classification'}))};
    return {network,options};
}

test('road metrics adapter preserves explicit topology and street identity',()=>{
    const {network,options}=fixture();
    const graph=adaptRoadNetwork(network,options);
    const {measured}=measureSettlementStreets(graph);
    assert.equal(measured.lengthMeters,300);
    assert.equal(measured.junctions,1);
    assert.equal(measured.streetCount,2);
    assert.equal(graph.legalEdge,false);
    assert.deepEqual(adaptRoadNetwork({...network,nodes:[...network.nodes].reverse(),
        segments:[...network.segments].reverse()},options),graph);
});

test('missing classifications and overlap downgrade coverage',()=>{
    const {network,options}=fixture();
    const missing=adaptRoadNetwork(network,{...options,classifications:[]});
    assert.equal(missing.coverage,'partial');
    assert.equal(measureSettlementStreets(missing).measured.streetCount,null);
    const overlap=adaptRoadNetwork({...network,diagnostics:[{kind:'overlap-unresolved',routes:['main']}]},options);
    assert.equal(overlap.coverage,'partial');
    assert.equal(measureSettlementStreets(overlap).measured.lengthMeters,100);
});

test('regional roles excluded and partial coverage preserved',()=>{
    const {network,options}=fixture();
    const graph=adaptRoadNetwork(network,{...options,coverage:'partial',
        classifications:options.classifications.map(c=>c.streetId==='branch'?{...c,kind:'regional'}:c)});
    assert.equal(graph.coverage,'partial');
    assert.equal(measureSettlementStreets(graph).measured.lengthMeters,200);
});

test('rejects legal edges, cross-level segments and invalid classification references',()=>{
    const {network,options}=fixture();
    assert.throws(()=>adaptRoadNetwork({...network,legalEdge:true},options));
    assert.throws(()=>adaptRoadNetwork({...network,segments:network.segments.map(s=>({...s,legalEdge:true}))},options));
    assert.throws(()=>adaptRoadNetwork({...network,nodes:network.nodes.map((n,i)=>i===0?{...n,level:'upper'}:n)},options));
    assert.throws(()=>adaptRoadNetwork(network,{...options,classifications:[...options.classifications,options.classifications[0]]}));
    assert.throws(()=>adaptRoadNetwork(network,{...options,classifications:[...options.classifications,
        {segmentId:'missing',kind:'regional',evidenceRef:'fixture'}]}));
    assert.throws(()=>adaptRoadNetwork({...network,status:'unresolved'},options));
});
