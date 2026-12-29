import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {blocks} from '../scripts/settlementExpansionBlocks.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../docs/map-pilots/'+p+'.json',import.meta.url),'utf8'));
test('block layout partitions expansion without granting access',()=>{const args=['brasshaven-expansion-candidates','brasshaven-local-connection-revision','brasshaven-spatial-projection'].map(read),before=structuredClone(args),out=blocks(...args);assert.deepEqual(out,read('brasshaven-expansion-blocks'));for(const g of out.groups){const cells=[...g.streetCells,...g.blocks.flatMap(b=>b.cells)];assert.equal(new Set(cells).size,cells.length);assert.deepEqual(cells.sort((a,b)=>a-b),args[0].candidates[0].groups.find(a=>a.root===g.root).cells);assert.equal(g.legalEdge,false);}assert.deepEqual(args,before);});
