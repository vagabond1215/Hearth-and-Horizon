import {generateSectorNetworkPilot,validateSectorNetworkPilot,renderSectorNetworkPilot} from './sectorNetworkPilot.mjs';
// G4b: bounded geography masks and connected functional neighborhoods.
// Cell ownership describes geography only; the G4a graph alone permits travel.
const N=96;
const xy=i=>[i%N,Math.floor(i/N)];
function near(i){const [x,y]=xy(i);return [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([a,b])=>a>=0&&a<N&&b>=0&&b<N).map(([a,b])=>b*N+a)}
function boundary(cells){const edges=new Map();for(const i of cells){const [x,y]=xy(i),p=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]];for(let k=0;k<4;k++){const a=p[k],b=p[(k+1)%4],key=a.join(',')+';'+b.join(','),rev=b.join(',')+';'+a.join(',');if(edges.has(rev))edges.delete(rev);else edges.set(key,[a,b])}}return [...edges.values()]}
function connected(cells){const own=new Set(cells),seen=new Set([cells[0]]),q=[cells[0]];for(let k=0;k<q.length;k++)for(const j of near(q[k]))if(own.has(j)&&!seen.has(j)){seen.add(j);q.push(j)}return seen.size===own.size}
function derive(m){
    const g=m.growth,t=g.terrain,owner=new Map(),reserved=new Set(g.reserves),bridge=new Set(t.network.bridge.cells),byParcel=new Map([...g.lots,...g.fields].map(p=>[p.id,p]));
    const sectors=m.sectors.map(s=>({id:s.id,bankId:s.region,role:'regional-corridor',cells:[...s.routeCells],parcelIds:[...s.parcelIds]}));
    const byId=new Map(sectors.map(s=>[s.id,s]));
    function assign(i,s){if(owner.has(i)&&owner.get(i)!==s.id)throw Error('Conflicting spatial ownership');if(!owner.has(i)){owner.set(i,s.id);if(!s.cells.includes(i))s.cells.push(i)}}
    for(const s of sectors)for(const i of s.cells)assign(i,s);
    const market=t.network.anchors.find(a=>a.id==='market').cell;
    for(const s of sectors){
        const parcels=s.parcelIds.map(id=>byParcel.get(id));
        for(const p of parcels)for(const i of p.cells??[p.cell])assign(i,s);
        const lots=parcels.filter(p=>p.cell!==undefined),fields=parcels.length-lots.length;
        s.role=s.cells.includes(market)||lots.some(p=>p.kind==='shop')?'commercial-core':lots.some(p=>p.kind==='workshop')?'working-quarter':fields&&fields>=lots?'agricultural':lots.length?'residential':'regional-corridor';
    }
    // Claim at most two rings of nearby ordinary ground, simultaneously across
    // sectors. No appropriation of reserves, water, flood margins or bridge spans.
    let fringe=sectors.flatMap(s=>s.cells.map(i=>[i,s.id]));
    const allowed=i=>{const c=t.cells[i];return c.suitability>=55&&c.slope<15&&!c.flood&&!reserved.has(i)&&!bridge.has(i)&&!['sea','river','wetland','cliff'].includes(c.kind)};
    for(let depth=0;depth<2;depth++){
        const next=[];for(const [i,sid] of fringe)for(const j of near(i)){if(owner.has(j)||!allowed(j))continue;const s=byId.get(sid);if(s.role==='regional-corridor'&&depth>0)continue;assign(j,s);next.push([j,sid])}fringe=next;
    }
    for(const s of sectors){s.cells.sort((a,b)=>a-b);s.boundary=boundary(s.cells)}
    const adjacency=new Map(sectors.map(s=>[s.id,[]]));
    for(const p of m.portals)if(p.kind!=='bridge'){adjacency.get(p.from).push(p.to);adjacency.get(p.to).push(p.from)}
    // Functional neighborhoods are connected same-role sectors, not simply banks.
    const visited=new Set(),neighborhoods=[];
    for(const s of sectors){if(visited.has(s.id))continue;const q=[s.id];visited.add(s.id);for(let k=0;k<q.length;k++)for(const j of adjacency.get(q[k]))if(!visited.has(j)&&byId.get(j).role===s.role){visited.add(j);q.push(j)}
        const id='area-'+s.id;for(const sid of q)byId.get(sid).neighborhoodId=id;
        neighborhoods.push({id,role:s.role,bankId:s.bankId,sectorIds:q.sort(),parcelCount:q.reduce((n,sid)=>n+byId.get(sid).parcelIds.length,0)});
    }
    return {sectors,neighborhoods};
}
export function generateSpatialEnvelopePilot(seed=5905836,scale='town'){
    const network=generateSectorNetworkPilot(seed,scale),result={version:1,kind:'development-spatial-envelope',seed,scale,network,...derive(network)};
    validateSpatialEnvelopePilot(result);return result;
}
export function validateSpatialEnvelopePilot(m){
    validateSectorNetworkPilot(m.network);
    const g=m.network.growth,t=g.terrain,claimed=new Set(),reserved=new Set(g.reserves),bridge=new Set(t.network.bridge.cells),source=new Map(m.network.sectors.map(s=>[s.id,s]));
    for(const s of m.sectors){
        const original=source.get(s.id);if(!original||s.bankId!==original.region||!original.routeCells.every(i=>s.cells.includes(i))||!connected(s.cells)||JSON.stringify(s.boundary)!==JSON.stringify(boundary(s.cells)))throw Error('Invalid spatial envelope');
        for(const i of s.cells){const c=t.cells[i];if(!c||claimed.has(i)||reserved.has(i)||bridge.has(i)||c.flood||['sea','river','wetland','cliff'].includes(c.kind)||c.suitability<=0)throw Error('Envelope overlaps excluded land');claimed.add(i)}
    }
    // Re-derive to enforce exact ownership, roles and connected neighborhood grouping.
    const expected=derive(m.network);
    if(JSON.stringify(m.sectors)!==JSON.stringify(expected.sectors)||JSON.stringify(m.neighborhoods)!==JSON.stringify(expected.neighborhoods))throw Error('Envelope projection differs from source');
    return true;
}
export function renderSpatialEnvelopePilot(m){
    const base=renderSectorNetworkPilot(m.network).replace('INLAND VALLEY · SECTOR NETWORK','INLAND VALLEY · LOCAL AREAS');
    const colors={'commercial-core':'#c39655','working-quarter':'#a57d67','residential':'#a99bb8','agricultural':'#c0b36b','regional-corridor':'#718a93'};
    const p=([x,y])=>[20+x*5,45+y*5];
    const fills=m.sectors.map(s=>s.cells.map(i=>{const [x,y]=p(xy(i));return '<rect x="'+x+'" y="'+y+'" width="5" height="5" fill="'+colors[s.role]+'" opacity=".25"/>'}).join('')+s.boundary.map(([a,b])=>'<path d="M'+p(a).join(' ')+'L'+p(b).join(' ')+'" stroke="'+colors[s.role]+'" stroke-width=".8" fill="none"/>').join('')).join('');
    const legend=Object.entries(colors).map(([r,c],i)=>'<rect x="20" y="'+(575+i*15)+'" width="9" height="9" fill="'+c+'"/><text x="34" y="'+(583+i*15)+'" font-size="10" fill="#303d34">'+r+'</text>').join('');
    return base.replace('viewBox="0 0 550 560"','viewBox="0 0 550 660"').replace('width="550" height="560"','width="550" height="660"').replace('</svg>',fills+legend+'</svg>');
}
