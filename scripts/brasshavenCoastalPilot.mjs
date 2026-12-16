import {generateProfilePilot,validateProfilePilot,renderProfilePilot} from './geographyProfilePilot.mjs';
// G5a: conditioned coastal routing, canonical place-pair constraints.
// Exterior approach for Foundry Hall is NOT its interior geometry.
// No river crossing or maritime service is added to the canonical graph.
const N=96;
const id=s=>'brasshaven-'+s;
const xy=i=>[i%N,Math.floor(i/N)];
function near(i){const [x,y]=xy(i);return [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([a,b])=>a>=0&&a<N&&b>=0&&b<N).map(([a,b])=>b*N+a)}
const dry=c=>c&&c.suitability>0&&!c.flood&&c.slope<22&&!['river','sea','wetland','cliff'].includes(c.kind);
function component(t,start){const q=[start],seen=new Set(q);for(let k=0;k<q.length;k++)for(const j of near(q[k]))if(dry(t.cells[j])&&!seen.has(j)){seen.add(j);q.push(j)}return seen}
function choose(t,set,x,y,pred=()=>true){let best=-1,score=Infinity;for(const i of set){const c=t.cells[i];if(!pred(c,i))continue;const s=Math.hypot(c.x-x,c.y-y)+c.slope*.3+(100-c.suitability)*.04;if(s<score){best=i;score=s}}return best}
function road(t,start,end){
    const d=new Float64Array(t.cells.length).fill(Infinity),prev=new Int32Array(t.cells.length).fill(-1),pending=new Set([start]);d[start]=0;
    while(pending.size){let i=-1,g=Infinity;for(const j of pending)if(d[j]<g){i=j;g=d[j]}pending.delete(i);if(i===end)break;
        for(const j of near(i)){if(!dry(t.cells[j]))continue;const a=t.cells[i],b=t.cells[j],w=1+(a.slope+b.slope)/22+Math.abs(a.elevation-b.elevation)/5;if(g+w<d[j]){d[j]=g+w;prev[j]=i;pending.add(j)}}
    }
    if(!Number.isFinite(d[end]))throw Error('Unreachable canonical approach');const cells=[];for(let i=end;i!==start;i=prev[i])cells.push(i);cells.push(start);return cells.reverse();
}
function waterfront(t,start){
    const q=[start],prev=new Int32Array(t.cells.length).fill(-1);prev[start]=start;let end=-1;
    for(let k=0;k<q.length;k++){const i=q[k];if(t.cells[i].kind==='sea'){end=i;break}for(const j of near(i)){const c=t.cells[j];if(prev[j]>=0||c.kind==='river'||c.kind==='cliff'||(c.kind!=='sea'&&c.slope>=22))continue;prev[j]=i;q.push(j)}}
    if(end<0)throw Error('No coastal access');const path=[];for(let i=end;i!==start;i=prev[i])path.push(i);path.push(start);path.reverse();
    return {status:'provisional-physical-infrastructure-only',steps:path.slice(1).map((i,k)=>({from:path[k],to:i,kind:t.cells[i].kind==='sea'?'pier':dry(t.cells[i])?'land-access':'raised-access'}))};
}
export function generateBrasshavenCoastalPilot(seed=5905836){
    const terrain=generateProfilePilot(seed,'coastal-upland'),t=terrain,all=new Set(t.cells.map((c,i)=>dry(c)?i:-1).filter(i=>i>=0));
    const market=choose(t,all,52,56,c=>c.suitability>=65);if(market<0)throw Error('No market');
    const land=component(t,market),used=new Set([market]);
    function pick(x,y,pred){const i=choose(t,land,x,y,(c,i)=>!used.has(i)&&pred(c,i));if(i<0)throw Error('No suitable canonical anchor');used.add(i);return i}
    const foundry=pick(38,52,c=>c.suitability>=55),delvers=pick(24,76,c=>c.elevation>=30),quay=pick(76,57,c=>c.x>=64);
    // North Redstone is a named destination, not a requirement that its local portal
    // lie on the north edge of this unaccepted terrain. Do not invent a new city exit.
    const redstone=pick(70,95,c=>c.y===95),mine=pick(12,82,c=>c.elevation>=30);
    const anchors=[{id:id('market-ring'),cell:market,kind:'outdoor'},{id:id('delvers-ward'),cell:delvers,kind:'outdoor'},{id:id('iron-quay'),cell:quay,kind:'outdoor'},{id:id('foundry-hall'),cell:foundry,kind:'interior-threshold'},{id:'north-redstone-reach',cell:redstone,kind:'external-boundary'},{id:'deepvein-mine',cell:mine,kind:'mine-threshold'}];
    const pairs=[[0,1],[0,2],[0,3],[2,4],[1,5]];
    const routes=pairs.map(([a,b])=>({from:anchors[a].id,to:anchors[b].id,cells:road(t,anchors[a].cell,anchors[b].cell)}));
    const m={version:1,kind:'development-brasshaven-coastal-fixture',seed,terrain,anchors,routes,waterfront:waterfront(t,quay)};validateBrasshavenCoastalPilot(m);return m;
}
export function validateBrasshavenCoastalPilot(m){
    validateProfilePilot(m.terrain);if(m.terrain.profileId!=='coastal-upland')throw Error('Wrong terrain');
    const t=m.terrain,a=new Map(m.anchors.map(a=>[a.id,a])),expected=[[id('market-ring'),id('delvers-ward')],[id('market-ring'),id('iron-quay')],[id('market-ring'),id('foundry-hall')],[id('iron-quay'),'north-redstone-reach'],[id('delvers-ward'),'deepvein-mine']];
    if(a.size!==6||m.anchors.length!==6||new Set(m.anchors.map(a=>a.cell)).size!==6||m.anchors.some(a=>!dry(t.cells[a.cell]))||a.get(id('foundry-hall'))?.kind!=='interior-threshold'||a.get('deepvein-mine')?.kind!=='mine-threshold'||a.get('north-redstone-reach')?.kind!=='external-boundary')throw Error('Invalid anchors');
    if(m.routes.length!==expected.length)throw Error('Invalid canonical pair count');
    for(const [from,to] of expected){const r=m.routes.find(r=>r.from===from&&r.to===to);if(!r||r.cells[0]!==a.get(from)?.cell||r.cells.at(-1)!==a.get(to)?.cell||r.cells.some((i,k)=>!dry(t.cells[i])||(k>0&&!near(r.cells[k-1]).includes(i))))throw Error('Invalid canonical route')}
    let i=a.get(id('iron-quay')).cell;const steps=m.waterfront.steps;
    if(!steps.length||m.waterfront.status!=='provisional-physical-infrastructure-only')throw Error('Invalid shore access');
    for(const [k,s] of steps.entries()){const c=t.cells[s.to];if(s.from!==i||!near(i).includes(s.to)||!c||c.kind==='river'||c.kind==='cliff'||(c.kind!=='sea'&&c.slope>=22))throw Error('Invalid shore step');const kind=c.kind==='sea'?'pier':dry(c)?'land-access':'raised-access';if(s.kind!==kind||(kind==='pier')!==(k===steps.length-1))throw Error('Invalid shore designation');i=s.to}
    return true;
}
export function renderBrasshavenCoastalPilot(m){
    const base=renderProfilePilot(m.terrain).replace('COASTAL-UPLAND · PROFILE PILOT','BRASSHAVEN · COASTAL CONSTRAINTS');
    const point=i=>[22.5+(i%N)*5,47.5+Math.floor(i/N)*5];
    const roads=m.routes.map(r=>'<polyline points="'+r.cells.map(i=>point(i).join(',')).join(' ')+'" fill="none" stroke="#e9dfbf" stroke-width="3"/>').join('');
    const dock=m.waterfront.steps.map(s=>'<path d="M'+point(s.from).join(' ')+'L'+point(s.to).join(' ')+'" stroke="'+(s.kind==='pier'?'#714d38':s.kind==='raised-access'?'#b57642':'#e9dfbf')+'" stroke-width="4"/>').join('');
    const labels=m.anchors.map(a=>{const [x,y]=point(a.cell);return '<circle cx="'+x+'" cy="'+y+'" r="4" fill="#923f34"/><text x="'+(x+5)+'" y="'+(y-5)+'" font-size="10" fill="#303d34" stroke="#e5e0cd" stroke-width="2" paint-order="stroke">'+a.id.replace('brasshaven-','')+(a.kind==='interior-threshold'?' (entry)':'')+'</text>'}).join('');
    return base.replace('</svg>',roads+dock+labels+'</svg>');
}
