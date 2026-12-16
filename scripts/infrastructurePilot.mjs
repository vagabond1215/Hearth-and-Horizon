import {generateTerrainPilot,validateTerrainPilot,renderTerrainPilot} from './terrainPilot.mjs';
// Development-only route fixture; costs are abstract, not fictional seconds.
const N=96;
const land=c=>c&&c.suitability>0&&c.slope<22&&!c.flood;
const id=(x,y)=>y*N+x;
function neighbors(i){const x=i%N,y=Math.floor(i/N);return [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([a,b])=>a>=0&&a<N&&b>=0&&b<N).map(([a,b])=>id(a,b))}
function component(m,start){const seen=new Set([start]),q=[start];for(let k=0;k<q.length;k++)for(const j of neighbors(q[k]))if(land(m.cells[j])&&!seen.has(j)){seen.add(j);q.push(j)}return seen}
function choose(m,set,x,y,pred=()=>true){let best=-1,s=Infinity;for(const i of set){const c=m.cells[i];if(!pred(c))continue;const v=Math.hypot(c.x-x,c.y-y)+c.slope*.3+(100-c.suitability)*.04;if(v<s){s=v;best=i}}return best}
function weight(a,b){return 1+(a.slope+b.slope)/22+Math.abs(a.elevation-b.elevation)/5+(a.kind==='woodland'||b.kind==='woodland'?.3:0)}
function route(m,start,end,bridge){
    const d=new Float64Array(m.cells.length).fill(Infinity),prev=new Int32Array(m.cells.length).fill(-1),pending=new Set([start]);d[start]=0;
    while(pending.size){let i=-1,g=Infinity;for(const j of pending)if(d[j]<g){i=j;g=d[j]}pending.delete(i);if(i===end)break;
        const links=neighbors(i).filter(j=>land(m.cells[j])).map(j=>[j,weight(m.cells[i],m.cells[j])]);
        if(i===bridge.from||i===bridge.to)links.push([i===bridge.from?bridge.to:bridge.from,bridge.cells.length*3+4]);
        for(const [j,w] of links)if(g+w<d[j]){d[j]=g+w;prev[j]=i;pending.add(j)}
    }
    if(!Number.isFinite(d[end]))throw Error('Disconnected route');
    const steps=[];for(let i=end;i!==start;i=prev[i]){const a=prev[i];steps.push({from:a,to:i,bridgeId:neighbors(a).includes(i)?null:bridge.id})}
    return {cost:+d[end].toFixed(3),steps:steps.reverse()};
}
function pickBridge(m,south){
    // Label every dry component connected to the north boundary once.
    const north=new Set();for(let x=0;x<N;x++){const i=id(x,0);if(!land(m.cells[i])||north.has(i))continue;for(const j of component(m,i))north.add(j)}
    const candidates=[];
    for(let x=8;x<76;x++)for(let y=2;y<N-12;y++){
        const a=id(x,y);if(!land(m.cells[a]))continue;let z=y+1;const span=[];
        while(z<N&&z-y<=11&&!land(m.cells[id(x,z)])){const c=m.cells[id(x,z)];if(c.kind==='sea'||c.kind==='cliff'||(!c.flood&&!['river','wetland'].includes(c.kind)))break;span.push(id(x,z));z++}
        if(z>=N||!span.some(i=>m.cells[i].kind==='river')||!land(m.cells[id(x,z)]))continue;
        const b=id(x,z);if(!south.has(b)||!north.has(a)||south.has(a))continue;
        candidates.push({id:'bridge-01',from:b,to:a,cells:[...span].reverse(),score:span.length*3+Math.abs(x-50)*.3+m.cells[a].slope+m.cells[b].slope})
    }
    candidates.sort((a,b)=>a.score-b.score||a.from-b.from);
    if(!candidates.length)throw Error('No feasible bridge to north exit');
    const {score,...bridge}=candidates[0];return bridge;
}
export function generateInfrastructurePilot(seed=5905836){
    const terrain=generateTerrainPilot(seed),m=terrain,all=new Set(m.cells.map((c,i)=>land(c)?i:-1).filter(i=>i>=0));
    const core=choose(m,all,52,56,c=>c.suitability>=65);if(core<0)throw Error('No market anchor');
    const south=component(m,core),bridge=pickBridge(m,south),north=component(m,bridge.to);
    const pairs=[['market',core],['foundry',choose(m,south,38,52,c=>Math.hypot(c.x-m.cells[core].x,c.y-m.cells[core].y)>=8)],['delvers',choose(m,south,24,76,c=>c.elevation>=30)],['quay-approach',choose(m,south,76,57,c=>c.x>=64)],['south-exit',choose(m,south,50,95,c=>c.y===95)],['north-exit',choose(m,north,45,0,c=>c.y===0)]];
    if(pairs.some(p=>p[1]<0))throw Error('No feasible anchor');
    const anchors=pairs.map(([id,cell])=>({id,cell}));
    const roads=anchors.slice(1).map(a=>({id:'road-'+a.id,from:'market',to:a.id,...route(m,core,a.cell,bridge)}));
    const result={version:1,kind:'development-infrastructure-fixture',seed,terrain,anchors,bridges:[bridge],roads};validateInfrastructurePilot(result);return result;
}
export function validateInfrastructurePilot(m){
    validateTerrainPilot(m.terrain);const cells=m.terrain.cells,a=new Map(m.anchors.map(v=>[v.id,v.cell])),b=m.bridges[0];
    if(a.size!==6||new Set(a.values()).size!==6||[...a.values()].some(i=>!land(cells[i]))||m.bridges.length!==1)throw Error('Invalid anchors or bridges');
    const span=[b.from,...b.cells,b.to];
    if(!land(cells[b.from])||!land(cells[b.to])||!b.cells.some(i=>cells[i]?.kind==='river')||b.cells.some(i=>!cells[i]||cells[i].kind==='sea'||cells[i].kind==='cliff'||(!cells[i].flood&&!['river','wetland'].includes(cells[i].kind)))||span.slice(1).some((i,k)=>!neighbors(span[k]).includes(i)))throw Error('Invalid bridge');
    const reached=new Set(['market']);let crossed=false;
    for(const r of m.roads){let i=a.get(r.from);if(!reached.has(r.from)||!Number.isFinite(r.cost)||r.cost<=0)throw Error('Invalid road');for(const s of r.steps){if(s.from!==i||!land(cells[s.to]))throw Error('Invalid road ground');if(s.bridgeId){if(s.bridgeId!==b.id||!((b.from===i&&b.to===s.to)||(b.to===i&&b.from===s.to)))throw Error('Undesignated crossing');crossed=true}else if(!neighbors(i).includes(s.to))throw Error('Road jumps terrain');i=s.to}if(i!==a.get(r.to))throw Error('Road misses anchor');reached.add(r.to)}
    if(reached.size!==a.size||!crossed)throw Error('Incomplete network');return true;
}
export function renderInfrastructurePilot(m){
    const base=renderTerrainPilot(m.terrain).replace('BRASSHAVEN · TERRAIN','BRASSHAVEN · INFRASTRUCTURE').replace('Provisional geography only · no settlement or canonical terrain assignment','Development-only roads and bridge');
    const point=i=>[22.5+(i%N)*5,47.5+Math.floor(i/N)*5],seen=new Set(),lines=[];
    for(const r of m.roads)for(const s of r.steps){const key=[s.from,s.to].sort((a,b)=>a-b).join(':');if(seen.has(key))continue;seen.add(key);lines.push('<path d="M'+point(s.from).join(' ')+'L'+point(s.to).join(' ')+'" stroke="'+(s.bridgeId?'#805942':'#e9dfbf')+'" stroke-width="'+(s.bridgeId?4:3)+'" stroke-linecap="round" fill="none"/>')}
    const labels=m.anchors.map(a=>{const [x,y]=point(a.cell);return '<circle cx="'+x+'" cy="'+y+'" r="4" fill="#923f34" stroke="#efe4c5"/><text x="'+(x+6)+'" y="'+(y-6)+'" font-size="10" font-weight="bold" fill="#303d34" stroke="#e5e0cd" stroke-width="2.5" paint-order="stroke">'+a.id+'</text>'}).join('');
    return base.replace('</svg>',lines.join('')+labels+'</svg>');
}
