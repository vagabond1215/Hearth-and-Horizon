// Development-only reproducible road preview; run from repository root.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {generateBrasshavenSpatialPilot,renderSpatial} from './brasshavenSpatialPilot.mjs';
import {projectRoadNetwork,proposeSecondaryRoads} from './settlementRoadNetwork.mjs';
const read=name=>JSON.parse(readFileSync(new URL('../docs/map-pilots/'+name,import.meta.url),'utf8'));
const spatial=generateBrasshavenSpatialPilot(read('brasshaven-canonical-constraints.json'),read('brasshaven-service-constraints.json'));
const proposals=proposeSecondaryRoads(spatial),network=projectRoadNetwork(spatial,proposals);
const counts={primaryRoutes:spatial.routes.length,secondaryRoutes:proposals.length,nodes:network.nodes.length,segments:network.segments.length,junctions:network.nodes.filter(n=>n.incidentSegmentIds.length>=3).length,overlaps:network.diagnostics.filter(d=>d.kind==='overlap-unresolved').length,rejected:network.rejected.length};
const report={status:'development-only',canonical:false,alignment:spatial.alignment,seed:spatial.seed,counts,proposals,network};
const p=xy=>xy.map((v,i)=>(i?55:25)+v/spatial.terrain.cellMeters*7).join(',');
const lines=network.segments.filter(s=>s.hierarchyRole==='secondary').map(s=>'<polyline points="'+s.centerlineMeters.map(p).join(' ')+'" stroke="#287653" stroke-width="2.5" fill="none"/>').join('');
const nodes=network.nodes.filter(n=>n.incidentSegmentIds.length>=3).map(n=>{const [x,y]=p(n.pointMeters).split(',');return '<circle cx="'+x+'" cy="'+y+'" r="2.8" fill="#fff" stroke="#287653"/>';}).join('');
const svg=renderSpatial(spatial).replace('</svg>',lines+nodes+'<text x="720" y="420" font-size="13">Secondary: '+counts.secondaryRoutes+'</text><text x="720" y="442" font-size="13">Junctions: '+counts.junctions+'</text><text x="720" y="464" font-size="13">Overlap diagnostics: '+counts.overlaps+'</text></svg>');
const dir=new URL('../docs/research/temporary-artifacts/',import.meta.url);
mkdirSync(dir,{recursive:true});
writeFileSync(new URL('brasshaven-road-network.json',dir),JSON.stringify(report,null,2)+'\n');
writeFileSync(new URL('brasshaven-road-network.svg',dir),svg+'\n');
console.log(JSON.stringify(counts));
