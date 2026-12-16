import {generateBrasshavenCoastalPilot,validateBrasshavenCoastalPilot,renderBrasshavenCoastalPilot} from './brasshavenCoastalPilot.mjs';
// G5b1: exclusive outdoor ownership, connected masks, explicit canonical portals.
// Regional orientation is provisional: the dry coastal fixture's south sample edge
// is not asserted to be geographic north. No extra bridge or canonical road added.
const N=96,ids=['brasshaven-market-ring','brasshaven-delvers-ward','brasshaven-iron-quay'];
const xy=i=>[i%N,Math.floor(i/N)];
function near(i){const [x,y]=xy(i);return [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([a,b])=>a>=0&&a<N&&b>=0&&b<N).map(([a,b])=>b*N+a)}
const dry=c=>c&&c.suitability>0&&!c.flood&&c.slope<22&&!['river','sea','wetland','cliff'].includes(c.kind);
const key=(a,b)=>a<b?a+':'+b:b+':'+a;
function boundary(cells){const e=new Map();for(const i of cells){const [x,y]=xy(i),p=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]];for(let k=0;k<4;k++){const a=p[k],b=p[(k+1)%4],s=a.join(',')+';'+b.join(','),r=b.join(',')+';'+a.join(',');if(e.has(r))e.delete(r);else e.set(s,[a,b])}}return [...e.values()]}
function derive(c){
    const t=c.terrain,anchors=new Map(c.anchors.map(a=>[a.id,a.cell])),owner=new Map(),edges=new Map(),portals=[];
    const market=ids[0],delvers=ids[1],quay=ids[2];
    const claim=(i,id)=>{if(owner.has(i)&&owner.get(i)!==id)throw Error('Conflicting route ownership');owner.set(i,id)};
    function edge(a,b){edges.set(key(a,b),{a:Math.min(a,b),b:Math.max(a,b)})}
    // The two interdistrict roads can overlap near Market. Reserve all shared
    // cells to Market, and cut each branch after its final shared sample.
    const r1=c.routes[0].cells,r2=c.routes[1].cells,r3=c.routes[2].cells,r4=c.routes[3].cells,r5=c.routes[4].cells;
    const mset=new Set(r3),s1=new Set(r1),s2=new Set(r2);
    for(const i of r1)if(s2.has(i))mset.add(i);
    for(const i of mset)claim(i,market);
    for(const [path,to] of [[r1,delvers],[r2,quay]]){
        let last=0;for(let k=0;k<path.length;k++)if(mset.has(path[k]))last=k;
        const cut=Math.max(last+1,Math.floor(path.length/2));if(cut>=path.length)throw Error('No district branch');
        for(let k=0;k<path.length;k++)claim(path[k],k<cut?market:to);
        portals.push({id:market+'->'+to,from:market,to,fromCell:path[cut-1],toCell:path[cut],kind:'district-crossing'});
    }
    for(const i of r4)claim(i,quay);for(const i of r5)claim(i,delvers);
    for(const r of c.routes)for(let k=1;k<r.cells.length;k++)edge(r.cells[k-1],r.cells[k]);
    for(const [from,to,kind] of [[market,'brasshaven-foundry-hall','interior-threshold'],[quay,'north-redstone-reach','regional-exit'],[delvers,'deepvein-mine','mine-threshold']])portals.push({id:from+'->'+to,from,to,fromCell:anchors.get(to),toCell:null,kind});
    // Expand the exclusive masks from the owned network. Waterfront construction
    // is separately reserved, with no general land or travel grant.
    const shore=new Set(c.waterfront.steps.map(s=>s.to));
    let fringe=[...owner.entries()];
    for(let depth=0;depth<5;depth++){const next=[];for(const [i,d] of fringe)for(const j of near(i)){if(owner.has(j)||shore.has(j)||!dry(t.cells[j])||t.cells[j].suitability<45)continue;owner.set(j,d);next.push([j,d])}fringe=next}
    const districts=ids.map(id=>{const cells=[...owner].filter(([i,d])=>d===id).map(([i])=>i).sort((a,b)=>a-b);return {id,anchor:anchors.get(id),cells,boundary:boundary(cells)}});
    // Sector partitions use only same-district explicit road edges, not touching masks.
    const adj=new Map();for(const e of edges.values())for(const [a,b] of [[e.a,e.b],[e.b,e.a]]){if(!adj.has(a))adj.set(a,[]);if(owner.get(a)===owner.get(b))adj.get(a).push(b)}
    const assigned=new Set(),sectors=[];for(const d of districts)for(const root of [d.anchor,...d.cells.filter(i=>adj.has(i))]){if(assigned.has(root))continue;const q=[root];assigned.add(root);for(let k=0;k<q.length&&q.length<12;k++)for(const j of adj.get(q[k])??[]){if(q.length>=12)break;if(!assigned.has(j)){assigned.add(j);q.push(j)}}sectors.push({id:'sector-'+root,districtId:d.id,routeCells:q.sort((a,b)=>a-b)})}
    const sectorOwner=new Map(sectors.flatMap(s=>s.routeCells.map(i=>[i,s.id])));
    const sectorPortals=[...edges.values()].filter(e=>sectorOwner.get(e.a)!==sectorOwner.get(e.b)).map(e=>({fromCell:e.a,toCell:e.b,from:sectorOwner.get(e.a),to:sectorOwner.get(e.b),kind:owner.get(e.a)===owner.get(e.b)?'street':'district-crossing'}));
    return {districts,sectors,portals,sectorPortals,roadEdges:[...edges.values()]};
}
export function generateBrasshavenDistrictPilot(seed=5905836){
    const coast=generateBrasshavenCoastalPilot(seed),m={version:1,kind:'development-brasshaven-districts',seed,coast,...derive(coast)};validateBrasshavenDistrictPilot(m);return m;
}
export function validateBrasshavenDistrictPilot(m){
    validateBrasshavenCoastalPilot(m.coast);const t=m.coast.terrain,owner=new Map(),roadOwner=new Map();
    for(const d of m.districts){const seen=new Set([d.anchor]),q=[d.anchor],own=new Set(d.cells);if(!own.has(d.anchor))throw Error('Missing anchor');for(let k=0;k<q.length;k++)for(const j of near(q[k]))if(own.has(j)&&!seen.has(j)){seen.add(j);q.push(j)}if(seen.size!==own.size)throw Error('Disconnected district');for(const i of d.cells){if(owner.has(i)||!dry(t.cells[i]))throw Error('Invalid district occupation');owner.set(i,d.id)}}
    for(const s of m.sectors)for(const i of s.routeCells){if(roadOwner.has(i)||owner.get(i)!==s.districtId)throw Error('Invalid sector ownership');roadOwner.set(i,s.id)}
    const cross=m.roadEdges.filter(e=>owner.get(e.a)!==owner.get(e.b));
    if(cross.length!==2||m.portals.length!==5||cross.some(e=>!m.portals.some(p=>p.kind==='district-crossing'&&key(p.fromCell,p.toCell)===key(e.a,e.b))))throw Error('Unauthorized district crossing');
    for(const e of m.roadEdges)if(!roadOwner.has(e.a)||!roadOwner.has(e.b))throw Error('Unowned street');
    const expected=derive(m.coast);for(const k of Object.keys(expected))if(JSON.stringify(m[k])!==JSON.stringify(expected[k]))throw Error('District projection differs from source');
    return true;
}
export function renderBrasshavenDistrictPilot(m){
    const base=renderBrasshavenCoastalPilot(m.coast).replace('BRASSHAVEN · COASTAL CONSTRAINTS','BRASSHAVEN · DISTRICT PILOT');
    const colors=['#c39655','#a57d67','#718a93'],p=([x,y])=>[20+x*5,45+y*5];
    const fill=m.districts.map((d,k)=>d.cells.map(i=>{const [x,y]=p(xy(i));return '<rect x="'+x+'" y="'+y+'" width="5" height="5" fill="'+colors[k]+'" opacity=".23"/>'}).join('')+d.boundary.map(([a,b])=>'<path d="M'+p(a).join(' ')+'L'+p(b).join(' ')+'" stroke="'+colors[k]+'" stroke-width=".8" fill="none"/>').join('')).join('');
    const marks=m.portals.map(v=>{const [x,y]=p(xy(v.fromCell));return '<circle cx="'+(x+2.5)+'" cy="'+(y+2.5)+'" r="3.5" fill="#f1d49d" stroke="#714c3a"/>'}).join('');
    return base.replace('</svg>',fill+marks+'</svg>');
}
