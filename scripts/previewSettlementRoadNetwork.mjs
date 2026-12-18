// Development-only reproducible road preview; run from repository root.
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync} from 'node:fs';
import {parseArgs} from 'node:util';
import {join} from 'node:path';
import {generateBrasshavenSpatialPilot,renderSpatial} from './brasshavenSpatialPilot.mjs';
import {planSecondaryRoads} from './settlementRoadNetwork.mjs';
const read=name=>JSON.parse(readFileSync(new URL('../docs/map-pilots/'+name,import.meta.url),'utf8'));
const spatial=generateBrasshavenSpatialPilot(read('brasshaven-canonical-constraints.json'),read('brasshaven-service-constraints.json'));
const {proposals,network,policy}=planSecondaryRoads(spatial);
const counts={primaryRoutes:spatial.routes.length,secondaryRoutes:proposals.length,nodes:network.nodes.length,segments:network.segments.length,junctions:network.nodes.filter(n=>n.incidentSegmentIds.length>=3).length,overlaps:network.diagnostics.filter(d=>d.kind==='overlap-unresolved').length,rejected:network.rejected.length};
const report={status:'development-only',canonical:false,alignment:spatial.alignment,seed:spatial.seed,counts,policy,proposals,network};
const p=xy=>xy.map((v,i)=>(i?55:25)+v/spatial.terrain.cellMeters*7).join(',');
const lines=network.segments.filter(s=>s.hierarchyRole==='secondary').map(s=>'<polyline points="'+s.centerlineMeters.map(p).join(' ')+'" stroke="#287653" stroke-width="2.5" fill="none"/>').join('');
const nodes=network.nodes.filter(n=>n.incidentSegmentIds.length>=3).map(n=>{const [x,y]=p(n.pointMeters).split(',');return '<circle cx="'+x+'" cy="'+y+'" r="2.8" fill="#fff" stroke="#287653"/>';}).join('');
const svg=renderSpatial(spatial).replace('</svg>',lines+nodes+'<text x="720" y="420" font-size="13">Secondary: '+counts.secondaryRoutes+'</text><text x="720" y="442" font-size="13">Junctions: '+counts.junctions+'</text><text x="720" y="464" font-size="13">Overlap diagnostics: '+counts.overlaps+'</text></svg>');
// Use --out-dir PATH for a named run. Never overwrite prior evidence.
const {values}=parseArgs({options:{'out-dir':{type:'string'}}});
const dir=values['out-dir']??mkdtempSync('brasshaven-preview-');
mkdirSync(dir,{recursive:true});
writeFileSync(join(dir,'brasshaven-road-network.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'});
writeFileSync(join(dir,'brasshaven-road-network.svg'),svg+'\n',{flag:'wx'});
console.log(JSON.stringify({dir,...counts}));
