import {generateSettlementScalePilot,validateSettlementScalePilot,renderSettlementScalePilot} from './settlementScalePilot.mjs';
// G4a: sector ownership of actual public route samples, never polygon-touch navigation.
// Parcel gates are terminal, permission-required entrances, not public shortcuts.
const N=96,MAX=12;
const key=(a,b)=>a<b?a+':'+b:b+':'+a;
function sourceGraph(g){
    const t=g.terrain,edges=new Map(),nodes=new Set();
    const bridge=t.network.bridge,bkey=key(bridge.from,bridge.to);
    function add(a,b,kind){nodes.add(a);nodes.add(b);const k=key(a,b),old=edges.get(k);if(!old||old.kind==='approach')edges.set(k,{a:Math.min(a,b),b:Math.max(a,b),kind})}
    for(const r of t.network.roads)for(let i=1;i<r.cells.length;i++){const a=r.cells[i-1],b=r.cells[i];add(a,b,key(a,b)===bkey?'bridge':'road')}
    const entrances=[];
    for(const p of [...g.lots,...g.fields]){
        const path=p.access;
        // First step into private land is an entrance; remaining steps form public approach.
        for(let i=2;i<path.length;i++)add(path[i-1],path[i],'approach');
        nodes.add(path[1]);entrances.push({id:'entrance-'+p.id,parcelId:p.id,gate:path[0],approach:path[1],permission:'required'});
    }
    return {nodes:[...nodes].sort((a,b)=>a-b),edges:[...edges.values()].sort((a,b)=>a.a-b.a||a.b-b.b),entrances};
}
function partition(g,graph){
    const adjacency=new Map(graph.nodes.map(i=>[i,[]]));
    for(const e of graph.edges)if(e.kind!=='bridge'){adjacency.get(e.a).push(e.b);adjacency.get(e.b).push(e.a)}
    for(const a of adjacency.values())a.sort((a,b)=>a-b);
    const market=g.terrain.network.anchors.find(a=>a.id==='market').cell;
    const roots=[market,...graph.nodes.filter(i=>i!==market)],owner=new Map(),sectors=[];
    for(const root of roots){
        if(owner.has(root))continue;
        const id='sector-'+root,cells=[root];owner.set(root,id);
        for(let k=0;k<cells.length&&cells.length<MAX;k++)for(const j of adjacency.get(cells[k])){if(cells.length>=MAX)break;if(!owner.has(j)){owner.set(j,id);cells.push(j)}}
        sectors.push({id,root,routeCells:cells.sort((a,b)=>a-b),parcelIds:[],region:null});
    }
    const byId=new Map(sectors.map(s=>[s.id,s]));
    // A neighborhood is a connected component on a single bank; bridge stays explicit.
    const seen=new Set(),neighborhoods=[];
    for(const root of roots){if(seen.has(root))continue;const q=[root];seen.add(root);for(let k=0;k<q.length;k++)for(const j of adjacency.get(q[k]))if(!seen.has(j)){seen.add(j);q.push(j)}
        const id='neighborhood-'+root,sectorIds=[...new Set(q.map(i=>owner.get(i)))].sort();for(const sid of sectorIds)byId.get(sid).region=id;
        neighborhoods.push({id,kind:q.includes(market)?'market-bank':'other-bank',sectorIds});
    }
    for(const e of graph.entrances){e.sectorId=owner.get(e.approach);byId.get(e.sectorId).parcelIds.push(e.parcelId)}
    const portals=graph.edges.filter(e=>owner.get(e.a)!==owner.get(e.b)).map(e=>({id:'portal-'+key(e.a,e.b),from:owner.get(e.a),to:owner.get(e.b),fromCell:e.a,toCell:e.b,kind:e.kind}));
    const exits=g.terrain.network.anchors.filter(a=>a.id.endsWith('-exit')).map(a=>({id:a.id,cell:a.cell,sectorId:owner.get(a.cell),kind:'regional-boundary'}));
    return {neighborhoods,sectors,portals,entrances:graph.entrances,exits};
}
export function generateSectorNetworkPilot(seed=5905836,scale='town'){
    const growth=generateSettlementScalePilot(seed,scale),graph=sourceGraph(growth);
    const m={version:1,kind:'development-sector-network',seed,scale,growth,graph,...partition(growth,graph)};
    validateSectorNetworkPilot(m);return m;
}
export function validateSectorNetworkPilot(m){
    validateSettlementScalePilot(m.growth);
    const expected=sourceGraph(m.growth);
    // Entrance sector assignments are derived only after partition; compare source fields.
    if(JSON.stringify(m.graph.nodes)!==JSON.stringify(expected.nodes)||JSON.stringify(m.graph.edges)!==JSON.stringify(expected.edges))throw Error('Public graph differs from source routes');
    const graph=expected,owner=new Map(),sectors=new Map(),edges=new Map(graph.edges.map(e=>[key(e.a,e.b),e]));
    for(const s of m.sectors){
        if(sectors.has(s.id)||!s.routeCells.length||s.routeCells.length>MAX||!s.routeCells.includes(s.root))throw Error('Invalid sector');
        sectors.set(s.id,s);for(const i of s.routeCells){if(owner.has(i)||!graph.nodes.includes(i))throw Error('Invalid sector ownership');owner.set(i,s.id)}
        const seen=new Set([s.root]),q=[s.root];for(let k=0;k<q.length;k++)for(const e of graph.edges){if(e.kind==='bridge')continue;const j=e.a===q[k]?e.b:e.b===q[k]?e.a:null;if(j!==null&&s.routeCells.includes(j)&&!seen.has(j)){seen.add(j);q.push(j)}}if(seen.size!==s.routeCells.length)throw Error('Disconnected sector');
    }
    if(owner.size!==graph.nodes.length)throw Error('Missing route ownership');
    const expectedPortals=graph.edges.filter(e=>owner.get(e.a)!==owner.get(e.b)),pkeys=new Set();
    for(const p of m.portals){const k=key(p.fromCell,p.toCell),e=edges.get(k);if(!e||pkeys.has(k)||p.kind!==e.kind||p.from!==owner.get(p.fromCell)||p.to!==owner.get(p.toCell)||p.from===p.to)throw Error('Unauthorized portal');pkeys.add(k)}
    if(pkeys.size!==expectedPortals.length||expectedPortals.some(e=>!pkeys.has(key(e.a,e.b))))throw Error('Missing portal');
    if(m.portals.filter(p=>p.kind==='bridge').length!==1)throw Error('Bridge must be explicit');
    const ent=new Map(expected.entrances.map(e=>[e.id,e])),seenEnt=new Set();
    for(const e of m.entrances){const x=ent.get(e.id);if(!x||seenEnt.has(e.id)||e.parcelId!==x.parcelId||e.gate!==x.gate||e.approach!==x.approach||e.permission!=='required'||owner.has(e.gate)||e.sectorId!==owner.get(e.approach)||!sectors.get(e.sectorId)?.parcelIds.includes(e.parcelId))throw Error('Invalid private entrance');seenEnt.add(e.id)}
    if(seenEnt.size!==ent.size||m.sectors.flatMap(s=>s.parcelIds).length!==ent.size)throw Error('Incomplete parcel mapping');
    const assigned=new Set();for(const n of m.neighborhoods){for(const sid of n.sectorIds){if(assigned.has(sid)||sectors.get(sid)?.region!==n.id)throw Error('Invalid neighborhood');assigned.add(sid)}}
    if(assigned.size!==sectors.size||m.portals.some(p=>(p.kind==='bridge')===(sectors.get(p.from).region===sectors.get(p.to).region)))throw Error('Invalid neighborhood boundaries');
    const expectedExits=m.growth.terrain.network.anchors.filter(a=>a.id.endsWith('-exit'));
    if(m.exits.length!==expectedExits.length||expectedExits.some(a=>!m.exits.some(e=>e.id===a.id&&e.cell===a.cell&&e.sectorId===owner.get(a.cell)&&e.kind==='regional-boundary')))throw Error('Invalid exits');
    const seen=new Set([m.sectors[0].id]);let change=true;while(change){change=false;for(const p of m.portals)if(seen.has(p.from)!==seen.has(p.to)){seen.add(p.from);seen.add(p.to);change=true}}if(seen.size!==sectors.size)throw Error('Disconnected sector graph');
    return true;
}
export function renderSectorNetworkPilot(m){
    const base=renderSettlementScalePilot(m.growth).replace('INLAND VALLEY · '+m.scale.toUpperCase(),'INLAND VALLEY · SECTOR NETWORK');
    const point=i=>[22.5+(i%N)*5,47.5+Math.floor(i/N)*5],palette=['#987a53','#647f83','#896d81','#657b51','#b08467','#596d94'];
    const marks=m.sectors.flatMap((s,k)=>s.routeCells.map(i=>{const [x,y]=point(i);return '<circle cx="'+x+'" cy="'+y+'" r="1.7" fill="'+palette[k%palette.length]+'"/>'})).join('');
    const portals=m.portals.map(p=>{const a=point(p.fromCell),b=point(p.toCell);return '<circle cx="'+((a[0]+b[0])/2)+'" cy="'+((a[1]+b[1])/2)+'" r="'+(p.kind==='bridge'?4:2.5)+'" fill="#f0d7a0" stroke="#633f34" stroke-width=".9"/>'}).join('');
    const labels=m.sectors.map((s,i)=>{const [x,y]=point(s.root);return '<text x="'+(x+3)+'" y="'+(y-3)+'" font-size="7" fill="#303d34" stroke="#e5e0cd" stroke-width="1.5" paint-order="stroke">'+(i+1)+'</text>'}).join('');
    return base.replace('</svg>',marks+portals+labels+'</svg>');
}
