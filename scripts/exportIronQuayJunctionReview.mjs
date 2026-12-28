import {readFileSync,writeFileSync} from 'node:fs';
import {screenJunctions} from './ironQuayJunctionPilot.mjs';
const base=new URL('../docs/map-pilots/',import.meta.url);
const read=p=>JSON.parse(readFileSync(new URL(p,base),'utf8'));
const result=screenJunctions(read('iron-quay-staging.json'),read('brasshaven-spatial-projection.json'),read('brasshaven-frontage-detail.json'));
writeFileSync(new URL('iron-quay-junction-review.json',base),JSON.stringify(result,null,2)+'\n');
