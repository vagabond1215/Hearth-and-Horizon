import test from 'node:test';
import assert from 'node:assert/strict';
import {generateResidentialParcels} from '../scripts/settlementResidentialParcels.mjs';
test('residential parcel geometry stays within cell and reports physical shortfall',()=>{
 const layout={canonical:false,terrain:{cellMeters:100,cells:[{x:0,y:0,slope:0,flood:false,suitability:90,kind:'lowland'}]},districts:[{id:'town',cells:[0]}],masks:{reserved:[]},roadEdges:[]};
 const land={canonical:false,assignments:[{cell:0,districtId:'town',use:'residential',density:20000}]};
 const policy={minimumPlotMeters:10,maximumCoverage:.25,minimumSetbackMeters:2,maximumFloors:1,floorAreaPerPerson:50};
 const input={layout,land,policy},p=generateResidentialParcels(input);
 assert.equal(p.targetOccupancy,200);assert.equal(p.estimatedOccupancy,50);assert.deepEqual(p.unrealizedCells,[0]);
 assert.ok(p.parcels.every(v=>v.building.x>=v.plot.x&&v.building.x+v.building.width<=v.plot.x+v.plot.width&&v.plot.x+v.plot.width<=100+1e-9));
 assert.deepEqual(p,generateResidentialParcels(input));
 assert.equal(generateResidentialParcels({...input,policy:{...policy,maximumFloors:4}}).estimatedOccupancy,200);
});
