import {generateTerrainPilot,validateTerrainPilot,renderTerrainPilot} from './terrainPilot.mjs';
import {generateInfrastructurePilot,validateInfrastructurePilot} from './infrastructurePilot.mjs';
// G2b1: explicit water connectivity and port access on the existing coastal profile.
// This is a discrete drainage diagnostic, not a physical flow or maritime simulation.
const N=96;
function neighbors(i){const x=i%N,y=Math.floor(i/N);return [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([a,b])=>a>=0&&a<N&&b>=0&&b<N).map(([a,b])=>b*N+a)}
const wet=c=>c.kind==='sea'||c.kind==='river';
export function deriveHydrology(m){
    validateTerrainPilot(m);
    // Multi-source distance-to-sea along water only; every river sample must reach an outlet.
    const distance=new Int32Array(m.cells.length).fill(-1),q=[];
    for(const [i,c] of m.cells.entries())if(c.kind==='sea'){distance[i]=0;q.push(i)}
    for(let k=0;k<q.length;k++)for(const j of neighbors(q[k]))if(wet(m.cells[j])&&distance[j]<0){distance[j]=distance[q[k]]+1;q.push(j)}
    const river=[];
    for(const [i,c] of m.cells.entries())if(c.kind==='river'){
        if(distance[i]<1)throw Error('River lacks sea outlet');
        const next=neighbors(i).filter(j=>wet(m.cells[j])&&distance[j]===distance[i]-1).sort((a,b)=>m.cells[a].elevation-m.cells[b].elevation||a-b)[0];
        if(next===undefined)throw Error('Missing downstream water link');
        river.push({cell:i,downstream:next,outletDistance:distance[i]});
    }
    const outlets=river.filter(r=>m.cells[r.downstream].kind==='sea').map(r=>r.cell);
    return {river,outlets};
}
export function generateWaterfrontPilot(seed=5905836){
    const infrastructure=generateInfrastructurePilot(seed),m=infrastructure.terrain,hydrology=deriveHydrology(m);
    const approach=infrastructure.anchors.find(a=>a.id==='quay-approach').cell;
    // A designated access corridor may cross flood/wetland cells but never cliffs or river.
    // Find shortest coastal access from the existing dry approach; a boardwalk/raised causeway
    // is a provisional infrastructure designation, not a permission for ordinary development.
    const q=[approach],prev=new Int32Array(m.cells.length).fill(-1);prev[approach]=approach;
    let landing=-1;
    for(let k=0;k<q.length;k++){
        const i=q[k],c=m.cells[i];
        if(c.kind==='sea'){landing=i;break}
        for(const j of neighbors(i)){
            const b=m.cells[j];if(prev[j]>=0||b.kind==='river'||b.kind==='cliff'||(b.kind!=='sea'&&b.slope>=22))continue;
            prev[j]=i;q.push(j);
        }
    }
    if(landing<0)throw Error('No feasible shore access');
    const path=[];for(let i=landing;i!==approach;i=prev[i])path.push(i);path.push(approach);path.reverse();
    const steps=path.slice(1).map((i,k)=>({from:path[k],to:i,kind:m.cells[i].kind==='sea'?'pier':m.cells[i].flood||m.cells[i].kind==='wetland'||m.cells[i].suitability===0?'raised-access':'land-access'}));
    const result={version:1,kind:'development-waterfront-fixture',seed,infrastructure,hydrology,waterfront:{id:'quay-access-01',approach,landing,steps}};
    validateWaterfrontPilot(result);return result;
}
export function validateWaterfrontPilot(m){
    validateInfrastructurePilot(m.infrastructure);const t=m.infrastructure.terrain,actual=deriveHydrology(t);
    if(JSON.stringify(actual)!==JSON.stringify(m.hydrology))throw Error('Invalid water topology');
    const w=m.waterfront,anchor=m.infrastructure.anchors.find(a=>a.id==='quay-approach');
    if(w.approach!==anchor.cell||t.cells[w.landing]?.kind!=='sea'||!w.steps.length)throw Error('Invalid waterfront anchors');
    let i=w.approach;
    for(const [k,s] of w.steps.entries()){
        const c=t.cells[s.to];
        if(s.from!==i||!neighbors(i).includes(s.to)||!c||c.kind==='river'||c.kind==='cliff'||(c.kind!=='sea'&&c.slope>=22))throw Error('Invalid waterfront step');
        const expected=c.kind==='sea'?'pier':c.flood||c.kind==='wetland'||c.suitability===0?'raised-access':'land-access';
        if(s.kind!==expected||(s.kind==='pier'&&k!==w.steps.length-1))throw Error('Invalid access designation');
        i=s.to;
    }
    if(i!==w.landing)throw Error('Waterfront misses landing');return true;
}
export function renderWaterfrontPilot(m){
    const t=m.infrastructure.terrain,base=renderTerrainPilot(t).replace('BRASSHAVEN · TERRAIN','BRASSHAVEN · WATERFRONT').replace('Provisional geography only · no settlement or canonical terrain assignment','Development-only water topology and shore access');
    const point=i=>[22.5+(i%N)*5,47.5+Math.floor(i/N)*5];
    const lines=m.waterfront.steps.map(s=>'<path d="M'+point(s.from).join(' ')+'L'+point(s.to).join(' ')+'" fill="none" stroke="'+(s.kind==='land-access'?'#efe2b9':s.kind==='raised-access'?'#b57642':'#714d38')+'" stroke-width="4" stroke-linecap="round"/>').join('');
    const [x,y]=point(m.waterfront.landing);
    return base.replace('</svg>',lines+'<circle cx="'+x+'" cy="'+y+'" r="5" fill="#854438" stroke="#e5e0cd"/><text x="'+(x+8)+'" y="'+(y-8)+'" font-size="11" fill="#303d34" stroke="#e5e0cd" stroke-width="2" paint-order="stroke">Landing</text></svg>');
}
