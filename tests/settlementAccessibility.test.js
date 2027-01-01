import test from 'node:test';
import assert from 'node:assert/strict';
import {accessibilityDistances} from '../scripts/settlementAccessibility.mjs';
import {createDensityField} from '../scripts/settlementDensityField.mjs';
test('accessibility detours around water and excludes disconnected land',()=>{
 const terrain={width:3,height:3,cellMeters:10,cells:Array.from({length:9},(_,i)=>({x:i%3,y:Math.floor(i/3),kind:[1,4].includes(i)?'river':'lowland',suitability:90,slope:0,flood:false}))};
 const layout={terrain,masks:{reserved:[]},districts:[{id:'town',cells:[0,2,3,5,6,7,8]}],roadEdges:[]};
 assert.equal(accessibilityDistances(layout,[0])[2],60);
 layout.roadEdges=[{a:0,b:3}];assert.equal(accessibilityDistances(layout,[0])[2],56.5);
 layout.masks.reserved=[7];assert.equal(accessibilityDistances(layout,[0])[2],Infinity);
 const field=createDensityField(layout,{pattern:'centralized',core:10000,fringe:500,radiusMeters:100,falloff:1,centers:[0],distanceMetric:'accessibility-cost-meters'});
 assert.equal(field(2,'town'),0);assert.equal(field(0,'town'),10000);
});
