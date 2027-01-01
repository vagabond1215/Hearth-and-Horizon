import test from 'node:test';
import assert from 'node:assert/strict';
import {generateNonresidentialDevelopment} from '../scripts/settlementNonresidential.mjs';
test('nonresidential policies distinguish geometry and report missing frontage',()=>{
 const layout={canonical:false,terrain:{width:4,height:1,cellMeters:100,cells:Array.from({length:4},(_,x)=>({x,y:0,kind:'lowland',slope:0,flood:false,suitability:90}))},districts:[{id:'town',cells:[0,1,2,3]}],roadEdges:[{a:0,b:1}],masks:{reserved:[]}};
 const land={canonical:false,assignments:[{cell:2,districtId:'town',use:'commercial'},{cell:3,districtId:'town',use:'agricultural'}]};
 const policies={commercial:{plotsPerSide:2,coverage:.64,setbackMeters:0,floors:2,requireStreetFrontage:true},agricultural:{plotsPerSide:1,coverage:0,setbackMeters:0,floors:1,requireStreetFrontage:false}};
 const input={layout,land,policies},a=generateNonresidentialDevelopment(input);
 assert.equal(a.metrics.commercial.buildingCount,2);assert.equal(a.metrics.commercial.floorAreaM2,6400);assert.equal(a.metrics.agricultural.plotAreaM2,10000);assert.equal(a.metrics.agricultural.buildingCount,0);assert.equal(a.unrealized.length,2);assert.deepEqual(a,generateNonresidentialDevelopment(input));
});
