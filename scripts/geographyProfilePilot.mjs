import {generateTerrainPilot} from './terrainPilot.mjs';
// Independent profile pilot. Surface-water head is a conditioned scalar, not water depth.
const N=96, CELL=10;
const profiles=Object.freeze({
    'coastal-upland':{outlet:'sea',base:0,gradient:.065},
    'inland-valley':{outlet:'boundary',base:18,gradient:.12}
});
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function hash(seed,x,y){let v=(seed^Math.imul(x,374761393)^Math.imul(y,668265263))>>>0;v=Math.imul(v^(v>>>13),1274126177);return ((v^(v>>>16))>>>0)/4294967295}
function noise(seed,x,y){const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,t=u*u*(3-2*u),s=v*v*(3-2*v);return (hash(seed,a,b)*(1-t)+hash(seed,a+1,b)*t)*(1-s)+(hash(seed,a,b+1)*(1-t)+hash(seed,a+1,b+1)*t)*s}
function neighbors(i){const x=i%N,y=Math.floor(i/N);return [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([a,b])=>a>=0&&a<N&&b>=0&&b<N).map(([a,b])=>b*N+a)}
const inlandAlignments=Object.freeze({
 'reference':Object.freeze({center:43,amplitude:9,roughness:7,halfWidth:24,relief:45}),
 'broad-bench':Object.freeze({center:48,amplitude:5,roughness:4,halfWidth:36,relief:38}),
 'southern-bend':Object.freeze({center:59,amplitude:7,roughness:4,halfWidth:32,relief:40}),
});
function valleyCenter(seed,x,p){return p.center+p.amplitude*Math.sin(x/17)+(noise(seed,x/20,2)-.5)*p.roughness}
function valleyElevation(seed,x,y,p){const r=Math.abs(y-valleyCenter(seed,x,p));return 18+(95-x)*.12+Math.min(1,r/p.halfWidth)**2*p.relief+Math.min(1,r/15)*(noise(seed^91,x/13,y/13)-.5)*12}
function inland(seed,p=inlandAlignments.reference){
    const cells=[];
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
        const r=Math.abs(y-valleyCenter(seed,x,p)),e=valleyElevation(seed,x,y,p);
        const slope=Math.atan(Math.hypot(valleyElevation(seed,x+1,y,p)-valleyElevation(seed,x-1,y,p),valleyElevation(seed,x,y+1,p)-valleyElevation(seed,x,y-1,p))/(2*CELL))*180/Math.PI;
        const moisture=clamp(.25+.35*noise(seed^44,x/18,y/18)+.35*Math.exp(-r/6),0,1);
        const river=r<=1.7,flood=!river&&r<5.5,wetland=flood&&moisture>.62;
        const kind=river?'river':wetland?'wetland':slope>=30?'cliff':slope>=15?'hillside':e>=48?'upland':moisture<.45?'woodland':'lowland';
        const suitability=river||flood||slope>=22?0:Math.round(clamp(100-slope*2.5-moisture*22,0,100));
        cells.push({x,y,elevation:+e.toFixed(2),slope:+slope.toFixed(2),moisture:+moisture.toFixed(3),kind,flood,suitability});
    }
    return cells;
}
function hydrology(cells,profile){
    const water=c=>c.kind==='river'||c.kind==='sea';
    const dist=new Int32Array(cells.length).fill(-1),q=[];
    for(const [i,c] of cells.entries())if(c.kind==='sea'||(profile.outlet==='boundary'&&c.kind==='river'&&c.x===N-1)){dist[i]=0;q.push(i)}
    for(let k=0;k<q.length;k++)for(const j of neighbors(q[k]))if(water(cells[j])&&dist[j]<0){dist[j]=dist[q[k]]+1;q.push(j)}
    const head=c=>+(profile.base+Math.max(0,dist[c])*profile.gradient).toFixed(3);
    const river=[];
    for(const [i,c] of cells.entries())if(c.kind==='river'){
        if(dist[i]<0)throw Error('Disconnected river');
        const downstream=dist[i]===0?null:neighbors(i).filter(j=>water(cells[j])&&dist[j]===dist[i]-1).sort((a,b)=>cells[a].elevation-cells[b].elevation||a-b)[0];
        if(dist[i]>0&&downstream===undefined)throw Error('Missing downstream');
        river.push({cell:i,downstream,head:head(i),outletDistance:dist[i]});
    }
    // The conditioned water surface must not sit below the channel bed; carve only
    // river cells as needed. Recompute slope/suitability on neighboring ground below.
    for(const r of river)cells[r.cell].elevation=+Math.min(cells[r.cell].elevation,r.head-.5).toFixed(2);
    return river;
}
function slopes(cells){
    const elevation=(x,y)=>cells[clamp(y,0,N-1)*N+clamp(x,0,N-1)].elevation;
    for(const c of cells){
        c.slope=+(Math.atan(Math.hypot(elevation(c.x+1,c.y)-elevation(c.x-1,c.y),elevation(c.x,c.y+1)-elevation(c.x,c.y-1))/(2*CELL))*180/Math.PI).toFixed(2);
        if(!['sea','river','wetland'].includes(c.kind)){
            c.kind=c.slope>=30?'cliff':c.slope>=15?'hillside':c.elevation>=48?'upland':c.moisture<.45?'woodland':'lowland';
            c.suitability=c.flood||c.slope>=22?0:Math.round(clamp(100-c.slope*2.5-c.moisture*22,0,100));
        }
    }
}
const land=c=>c.suitability>0&&!c.flood&&!['sea','river','wetland','cliff'].includes(c.kind);
function connected(cells,start){const q=[start],seen=new Set(q);for(let k=0;k<q.length;k++)for(const j of neighbors(q[k]))if(land(cells[j])&&!seen.has(j)){seen.add(j);q.push(j)}return seen}
function anchor(cells,set,x,y,pred=()=>true){let best=-1,score=Infinity;for(const i of set){const c=cells[i];if(!pred(c))continue;const v=Math.hypot(c.x-x,c.y-y)+(100-c.suitability)/20;if(v<score){best=i;score=v}}return best}
function inlandRoutes(cells){
    const all=new Set(cells.map((c,i)=>land(c)?i:-1).filter(i=>i>=0));
    const core=anchor(cells,all,48,65,c=>c.suitability>=65);if(core<0)throw Error('No core');
    const south=connected(cells,core),north=new Set();
    for(let x=0;x<N;x++)if(land(cells[x])&&!north.has(x))for(const i of connected(cells,x))north.add(i);
    const candidates=[];
    for(let x=8;x<88;x++)for(let y=1;y<N-12;y++){const a=y*N+x;if(!north.has(a)||south.has(a))continue;const span=[];let z=y+1;while(z<N&&z-y<=12&&!land(cells[z*N+x])){const c=cells[z*N+x];if(c.kind==='sea'||c.kind==='cliff'||(!c.flood&&c.kind!=='river'&&c.kind!=='wetland'))break;span.push(z*N+x);z++}const b=z*N+x;if(south.has(b)&&span.some(i=>cells[i].kind==='river'))candidates.push({from:b,to:a,cells:[...span].reverse(),score:span.length*3+Math.abs(x-48)*.3})}
    candidates.sort((a,b)=>a.score-b.score||a.from-b.from);if(!candidates.length)throw Error('No bridge');const {score,...bridge}=candidates[0];
    const goals=[['south-exit',anchor(cells,south,48,95,c=>c.y===95)],['north-exit',anchor(cells,north,48,0,c=>c.y===0)],['farm',anchor(cells,south,65,66,c=>c.suitability>=70&&c.slope<10)]];
    if(goals.some(g=>g[1]<0))throw Error('No destination');
    // Weighted shortest paths with an explicit bridge edge, no implicit wet crossing.
    const d=new Float64Array(cells.length).fill(Infinity),prev=new Int32Array(cells.length).fill(-1),pending=new Set([core]);d[core]=0;
    while(pending.size){let i=-1,g=Infinity;for(const j of pending)if(d[j]<g){g=d[j];i=j}pending.delete(i);const links=neighbors(i).filter(j=>land(cells[j])).map(j=>[j,1+(cells[i].slope+cells[j].slope)/22+Math.abs(cells[i].elevation-cells[j].elevation)/5]);if(i===bridge.from||i===bridge.to)links.push([i===bridge.from?bridge.to:bridge.from,bridge.cells.length*3+4]);for(const [j,w] of links)if(g+w<d[j]){d[j]=g+w;prev[j]=i;pending.add(j)}}
    const roads=goals.map(([name,end])=>{if(!Number.isFinite(d[end]))throw Error('Disconnected goal');const path=[];for(let i=end;i!==core;i=prev[i])path.push(i);path.push(core);return {to:name,cells:path.reverse()}});
    return {anchors:[{id:'market',cell:core},...goals.map(([id,cell])=>({id,cell}))],bridge,roads};
}
export function generateProfilePilot(seed=5905836,profileId='inland-valley',alignment='reference'){
    if(!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff||!Object.hasOwn(profiles,profileId))throw Error('Invalid terrain profile or seed');
    if(!Object.hasOwn(inlandAlignments,alignment)||(profileId!=='inland-valley'&&alignment!=='reference'))throw Error('Invalid inland alignment');
    const profile=profiles[profileId],cells=profileId==='coastal-upland'?generateTerrainPilot(seed).cells:inland(seed,inlandAlignments[alignment]);
    const river=hydrology(cells,profile);slopes(cells);
    const result={version:1,kind:'development-profile-fixture',seed,profileId,width:N,height:N,cellMeters:CELL,cells,river,network:profileId==='inland-valley'?inlandRoutes(cells):null};
    if(alignment!=='reference')result.alignment=alignment;
    validateProfilePilot(result);return result;
}
export function validateProfilePilot(m){
    if(!Object.hasOwn(profiles,m.profileId)||m.cells.length!==N*N||m.width!==N||m.height!==N)throw Error('Invalid profile');
    const by=new Map(m.river.map(r=>[r.cell,r]));
    if(by.size!==m.river.length||by.size!==m.cells.filter(c=>c.kind==='river').length)throw Error('Incomplete river');
    for(const [i,c] of m.cells.entries()){
        if(c.x!==i%N||c.y!==Math.floor(i/N)||![c.elevation,c.slope,c.moisture,c.suitability].every(Number.isFinite)||c.slope<0||c.suitability<0||c.suitability>100)throw Error('Invalid cell');
        if((c.flood||['sea','river','wetland','cliff'].includes(c.kind)||c.slope>=22)&&c.suitability!==0)throw Error('Unsafe land');
        if(c.kind!=='river')continue;
        const r=by.get(i);if(!r||!Number.isFinite(r.head)||r.head<c.elevation)throw Error('Water below bed');
        if(r.downstream===null){if(m.profileId!=='inland-valley'||c.x!==N-1||r.outletDistance!==0)throw Error('Invalid outlet');continue}
        if(!neighbors(i).includes(r.downstream))throw Error('Nonadjacent flow');
        const target=m.cells[r.downstream],next=by.get(r.downstream);
        if(target.kind==='sea'){if(m.profileId!=='coastal-upland'||r.outletDistance!==1||r.head<0)throw Error('Invalid sea outlet')}
        else if(!next||next.outletDistance!==r.outletDistance-1||next.head>=r.head)throw Error('Uphill or cyclic flow');
    }
    if(m.profileId==='inland-valley'){
        if(m.cells.some(c=>c.kind==='sea')||!m.network)throw Error('Inland profile mismatch');
        const {anchors,bridge,roads}=m.network,map=new Map(anchors.map(a=>[a.id,a.cell]));
        if(map.size!==4||new Set(map.values()).size!==4||[...map.values()].some(i=>!land(m.cells[i])))throw Error('Invalid anchors');
        const span=[bridge.from,...bridge.cells,bridge.to];if(!land(m.cells[bridge.from])||!land(m.cells[bridge.to])||!bridge.cells.some(i=>m.cells[i].kind==='river')||span.slice(1).some((i,k)=>!neighbors(span[k]).includes(i))||bridge.cells.some(i=>land(m.cells[i])||['sea','cliff'].includes(m.cells[i].kind)))throw Error('Invalid bridge');
        let crossed=false;const reached=new Set(['market']);
        for(const r of roads){if(r.cells[0]!==map.get('market')||r.cells.at(-1)!==map.get(r.to)||r.cells.some(i=>!land(m.cells[i])))throw Error('Invalid road');for(let k=1;k<r.cells.length;k++){const a=r.cells[k-1],b=r.cells[k];if(neighbors(a).includes(b))continue;if(!((a===bridge.from&&b===bridge.to)||(a===bridge.to&&b===bridge.from)))throw Error('Illegal crossing');crossed=true}reached.add(r.to)}
        if(!crossed||reached.size!==map.size)throw Error('Incomplete route network');
    }
    return true;
}
export function renderProfilePilot(m){
    const palette={sea:'#789ba8',river:'#789ba8',wetland:'#758f78',cliff:'#77786d',hillside:'#a3a184',upland:'#788665',woodland:'#879b70',lowland:'#b9bf96'};
    const point=i=>[22.5+(i%N)*5,47.5+Math.floor(i/N)*5];
    const grid=m.cells.map(c=>'<rect x="'+(20+c.x*5)+'" y="'+(45+c.y*5)+'" width="5.1" height="5.1" fill="'+palette[c.kind]+'"/>').join('');
    const contours=[];for(const [i,c] of m.cells.entries())for(const j of neighbors(i).filter(j=>j>i)){const b=m.cells[j];if(['sea','river'].includes(c.kind)||['sea','river'].includes(b.kind)||Math.floor(c.elevation/10)===Math.floor(b.elevation/10))continue;const [x,y]=point(i);contours.push('<path d="M'+(j===i+1?x+2.5:x-2.5)+' '+(j===i+1?y-2.5:y+2.5)+'l'+(j===i+1?'0 5':'5 0')+'" stroke="#485646" stroke-width=".4" opacity=".5"/>')}
    const roads=(m.network?.roads??[]).map(r=>'<polyline points="'+r.cells.map(i=>point(i).join(',')).join(' ')+'" fill="none" stroke="#e9dfbf" stroke-width="3" stroke-linejoin="round"/>').join('');
    const bridge=m.network?.bridge;const crossing=bridge?'<path d="M'+point(bridge.from).join(' ')+'L'+point(bridge.to).join(' ')+'" stroke="#805942" stroke-width="4"/>':'';
    const labels=(m.network?.anchors??[]).map(a=>{const [x,y]=point(a.cell);return '<circle cx="'+x+'" cy="'+y+'" r="4" fill="#923f34"/><text x="'+(x+5)+'" y="'+(y-6)+'" font-size="11" fill="#303d34" stroke="#e5e0cd" stroke-width="2" paint-order="stroke">'+a.id+'</text>'}).join('');
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 550 560"><rect width="550" height="560" fill="#e5e0cd"/><text x="20" y="29" font-family="serif" font-size="20" fill="#303d34">'+m.profileId.toUpperCase()+' · PROFILE PILOT</text>'+grid+contours.join('')+roads+crossing+labels+'<text x="20" y="545" font-size="11" fill="#303d34">Seed '+m.seed+' · 960 m square · development fixture only</text></svg>';
}
