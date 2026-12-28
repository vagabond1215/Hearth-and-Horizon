import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {landUse} from '../scripts/settlementLandUse.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../docs/map-pilots/'+p+'.json',import.meta.url),'utf8'));
test('land use retains unknown properties and reproduces candidate',()=>{
 const s=read('brasshaven-spatial-projection'),f=read('brasshaven-frontage-detail'),m=read('brasshaven-plot-candidates'),expected=read('brasshaven-land-use');
 const profiles=Object.fromEntries(expected.profiles.map(({districtId,primary,secondary})=>[districtId,{primary,secondary}]));
 assert.deepEqual(landUse(s,f,m,profiles),expected);
 assert.ok(expected.plots.some(p=>p.primary===null));
 assert.ok(expected.plots.every(p=>p.legalEdge===false));
});
