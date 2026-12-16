import {generateProfilePilot,validateProfilePilot,renderProfilePilot} from './geographyProfilePilot.mjs';

// Development-only rural land occupation. One sample is 10 m square; footprints
// are inset within reserved land. No canonical households, services, or POIs.
const N=96;
const id=(x,y)=>y*N+x;
const xy=i=>[i%N,Math.floor(i/N)];
const dist=(a,b)=>Math.hypot(a%N-b%N,Math.floor(a/N)-Math.floor(b/N));
function neighbors(i){const [x,y]=xy(i);return [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([a,b])=>a>=0&&a<N&&b>=0&&b<N).map(([a,b])=>id(a,b))}
function random(seed,i,salt){let n=(seed^Math.imul(i+1,374761393)^Math.imul(salt,668265263))>>>0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296}
const dry=c=>c&&!c.flood&&c.suitability>=55&&c.slope<15&&!['sea','river','wetland','cliff'].includes(c.kind);
const farmable=c=>dry(c)&&c.slope<9&&c.kind!=='woodland'&&c.moisture>=.33;
function roadCells(m){return new Set([...m.network.roads.flatMap(r=>r.cells),...m.network.bridge.cells])}
function reserveAccess(m,roads,start,occupied,limit=3){
    const q=[[start]],seen=new Set([start]);
    for(let k=0;k<q.length;k++){
        const path=q[k],i=path.at(-1);
        if(roads.has(i)&&!m.network.bridge.cells.includes(i))return path;
        if(path.length>limit)continue;
        for(const j of neighbors(i))if(!seen.has(j)&&!occupied.has(j)&&dry(m.cells[j])){seen.add(j);q.push([...path,j])}
    }return null;
}
function footprint(m,i,kind){const [x,y]=xy(i),w=kind==='workshop'?0.78:kind==='shop'?0.72:0.48+random(m.seed,i,91)*.21,h=kind==='workshop'?.74:.46+random(m.seed,i,92)*.25;const dx=(1-w)*(.25+.5*random(m.seed,i,93)),dy=(1-h)*(.25+.5*random(m.seed,i,94));return [[x+dx,y+dy],[x+dx+w,y+dy],[x+dx+w,y+dy+h],[x+dx,y+dy+h]].map(p=>p.map(v=>+v.toFixed(4)))}
export function generateGrowthPilot(seed=5905836){
    const terrain=generateProfilePilot(seed,'inland-valley'),roads=roadCells(terrain),market=terrain.network.anchors.find(a=>a.id==='market').cell,farm=terrain.network.anchors.find(a=>a.id==='farm').cell;
    const occupied=new Set(),access=new Set(),lots=[],fields=[];
    const reserve=(i,kind,path)=>{
        const lot={id:'lot-'+i,cell:i,kind,access:path,polygon:footprint(terrain,i,kind)};
        lots.push(lot);occupied.add(i);for(const j of path.slice(1,-1))access.add(j);
    };
    // Phase 1: commercial nucleus with direct or short dry approach to roads.
    const candidates=terrain.cells.map((c,i)=>i).filter(i=>!roads.has(i)&&dry(terrain.cells[i])&&dist(i,market)<=7);
    candidates.sort((a,b)=>dist(a,market)-dist(b,market)||random(seed,a,1)-random(seed,b,1)||a-b);
    for(const i of candidates){if(lots.length>=12)break;if(access.has(i)||random(seed,i,2)<.26)continue;const path=reserveAccess(terrain,roads,i,occupied,2);if(!path)continue;reserve(i,lots.length<3?'shop':lots.length<5?'workshop':'house',path)}
    if(lots.length<5)throw Error('Insufficient settlement nucleus');
    // Phase 2: low-density roadside residences and outlying holdings.
    const roadside=terrain.cells.map((c,i)=>i).filter(i=>!roads.has(i)&&dry(terrain.cells[i])&&dist(i,market)>7&&dist(i,market)<26&&dist(i,farm)>3);
    roadside.sort((a,b)=>random(seed,a,3)-random(seed,b,3)||a-b);
    for(const i of roadside){if(lots.length>=34)break;if(occupied.has(i)||access.has(i)||random(seed,i,4)>.35||lots.some(l=>dist(l.cell,i)<2.5))continue;const path=reserveAccess(terrain,roads,i,occupied,3);if(!path)continue;reserve(i,'house',path)}
    // Phase 3: contiguous rectangular field plots, reserved separately from buildings.
    const fieldUsed=new Set();
    const fieldCandidates=terrain.cells.map((c,i)=>i).filter(i=>dist(i,farm)<=18&&farmable(terrain.cells[i]));
    fieldCandidates.sort((a,b)=>dist(a,farm)-dist(b,farm)||random(seed,a,5)-random(seed,b,5)||a-b);
    for(const i of fieldCandidates){
        if(fields.length>=8)break;const [x,y]=xy(i),w=3+Math.floor(random(seed,i,6)*3),h=2+Math.floor(random(seed,i,7)*3);
        if(x+w>N||y+h>N)continue;const cells=[];
        for(let dy=0;dy<h;dy++)for(let dx=0;dx<w;dx++)cells.push(id(x+dx,y+dy));
        if(cells.some(j=>!farmable(terrain.cells[j])||roads.has(j)||occupied.has(j)||access.has(j)||fieldUsed.has(j)))continue;
        // Field gate has a short legal path to the existing route network.
        const blocked=new Set([...occupied,...fieldUsed,...cells]);let gate=null,path=null;
        for(const j of cells.filter(j=>neighbors(j).some(k=>!cells.includes(k)))){blocked.delete(j);const p=reserveAccess(terrain,roads,j,blocked,5);blocked.add(j);if(p&&(!path||p.length<path.length)){gate=j;path=p}}
        if(!path)continue;
        fields.push({id:'field-'+i,cells,gate,access:path,polygon:[[x+.1,y+.1],[x+w-.1,y+.1],[x+w-.1,y+h-.1],[x+.1,y+h-.1]]});
        for(const j of cells)fieldUsed.add(j);for(const j of path.slice(1,-1))access.add(j);
    }
    const result={version:1,kind:'development-growth-fixture',seed,terrain,lots,fields,accessCells:[...access].sort((a,b)=>a-b)};
    validateGrowthPilot(result);return result;
}
export function validateGrowthPilot(m){
    validateProfilePilot(m.terrain);
    const t=m.terrain,roads=roadCells(t),lots=new Set(),fields=new Set(),ids=new Set(),access=new Set();
    if(t.profileId!=='inland-valley'||m.lots.length<5||m.lots.length>34||m.fields.length>8)throw Error('Invalid growth limits');
    for(const l of m.lots){
        if(ids.has(l.id)||lots.has(l.cell)||roads.has(l.cell)||!dry(t.cells[l.cell])||!['house','shop','workshop'].includes(l.kind))throw Error('Invalid occupied lot');
        ids.add(l.id);lots.add(l.cell);
        const [x,y]=xy(l.cell);if(l.polygon.length!==4||l.polygon.some(p=>!p.every(Number.isFinite)||p[0]<=x||p[0]>=x+1||p[1]<=y||p[1]>=y+1))throw Error('Footprint escapes lot');
    }
    for(const f of m.fields){
        if(ids.has(f.id)||!f.cells.includes(f.gate)||!f.cells.length)throw Error('Invalid field');ids.add(f.id);
        for(const i of f.cells){if(fields.has(i)||lots.has(i)||roads.has(i)||!farmable(t.cells[i]))throw Error('Invalid field cell');fields.add(i)}
        const seen=new Set([f.cells[0]]),q=[f.cells[0]],own=new Set(f.cells);for(let k=0;k<q.length;k++)for(const j of neighbors(q[k]))if(own.has(j)&&!seen.has(j)){seen.add(j);q.push(j)}if(seen.size!==own.size)throw Error('Disconnected field');
    }
    for(const l of [...m.lots,...m.fields]){
        const p=l.access,start=l.cell??l.gate;
        if(p[0]!==start||p.length<2||!roads.has(p.at(-1))||t.network.bridge.cells.includes(p.at(-1))||p.length>(l.cell===undefined?6:4))throw Error('Invalid access endpoint');
        for(let k=1;k<p.length;k++){const j=p[k];if(!neighbors(p[k-1]).includes(j)||!dry(t.cells[j])||lots.has(j)||fields.has(j))throw Error('Blocked access');if(k<p.length-1)access.add(j)}
    }
    if(JSON.stringify([...access].sort((a,b)=>a-b))!==JSON.stringify(m.accessCells))throw Error('Access reservation mismatch');
    return true;
}
export function renderGrowthPilot(m){
    const base=renderProfilePilot(m.terrain).replace('INLAND-VALLEY · PROFILE PILOT','INLAND VALLEY · RURAL GROWTH');
    const point=i=>[22.5+(i%N)*5,47.5+Math.floor(i/N)*5];
    const poly=p=>p.map(([x,y])=>(20+x*5).toFixed(2)+','+(45+y*5).toFixed(2)).join(' ');
    const fields=m.fields.map(f=>'<polygon points="'+poly(f.polygon)+'" fill="#c5b477" stroke="#82794d" stroke-width=".6"/>'+f.cells.map(i=>{const [x,y]=point(i);return '<path d="M'+(x-2)+' '+(y-2)+'l4 4" stroke="#9c8b55" stroke-width=".45"/>'}).join('')).join('');
    const paths=[...m.lots,...m.fields].map(l=>'<polyline points="'+l.access.map(i=>point(i).join(',')).join(' ')+'" fill="none" stroke="#e5d6af" stroke-width="1.4"/>').join('');
    const buildings=m.lots.map(l=>'<polygon points="'+poly(l.polygon)+'" fill="'+(l.kind==='house'?'#665e50':l.kind==='shop'?'#9b664a':'#656d72')+'" stroke="#41483f" stroke-width=".45"/>').join('');
    return base.replace('</svg>',fields+paths+buildings+'<text x="20" y="555" font-size="9" fill="#303d34">'+m.lots.length+' occupied lots · '+m.fields.length+' fields · provisional scenery</text></svg>');
}
