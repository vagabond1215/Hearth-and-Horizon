// Development-only original geometry pilot; not a Watabou export or runtime map.
const districts = [
    {id:'brasshaven-market-ring',name:'Market Ring',color:'#c4ae78',count:10,polygon:[[75,115],[190,75],[310,100],[350,185],[305,295],[155,325],[65,245]]},
    {id:'brasshaven-foundry-hall',name:'Foundry Hall',color:'#ba8777',count:5,polygon:[[190,75],[245,25],[375,35],[440,115],[350,185],[310,100]]},
    {id:'brasshaven-delvers-ward',name:'Delvers’ Ward',color:'#8eaa85',count:5,polygon:[[155,325],[305,295],[350,365],[290,445],[155,460],[65,390],[65,245]]},
    {id:'brasshaven-iron-quay',name:'Iron Quay',color:'#86aebc',count:5,polygon:[[350,185],[440,115],[480,175],[465,265],[410,340],[350,365],[305,295]]}
];
const canonicalPairs = [[0,1,20],[0,2,20],[0,3,25]];
const EPS=1e-7;
function area(p){return p.reduce((a,v,i)=>{const w=p[(i+1)%p.length];return a+v[0]*w[1]-w[0]*v[1]},0)/2}
function inside(p,q){let yes=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>q[1])!==(b[1]>q[1])&&q[0]<(b[0]-a[0])*(q[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes}return yes}
function clip(p,a,b){const f=q=>2*(b[0]-a[0])*q[0]+2*(b[1]-a[1])*q[1]-(b[0]**2+b[1]**2-a[0]**2-a[1]**2);const out=[];for(let i=0;i<p.length;i++){const x=p[i],y=p[(i+1)%p.length],u=f(x),v=f(y);if(u<=EPS)out.push(x);if((u< -EPS&&v>EPS)||(u>EPS&&v< -EPS)){const t=u/(u-v);out.push([x[0]+t*(y[0]-x[0]),x[1]+t*(y[1]-x[1])])}}return out}
function shared(a,b){let sum=0;for(let i=0;i<a.length;i++){const p=a[i],q=a[(i+1)%a.length],dx=q[0]-p[0],dy=q[1]-p[1],len=Math.hypot(dx,dy);if(len<EPS)continue;for(let j=0;j<b.length;j++){const r=b[j],s=b[(j+1)%b.length];if(Math.abs(dx*(r[1]-p[1])-dy*(r[0]-p[0]))/len>1e-5||Math.abs(dx*(s[1]-p[1])-dy*(s[0]-p[0]))/len>1e-5)continue;const proj=t=>((t[0]-p[0])*dx+(t[1]-p[1])*dy)/len;const u=proj(r),v=proj(s);sum+=Math.max(0,Math.min(len,Math.max(u,v))-Math.max(0,Math.min(u,v)))}}return sum}
export function generateSettlementPilot(seed=5905836){
    let x=seed>>>0;const rng=()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296};
    const sectors=[];
    for(const d of districts){
        // Farthest candidate sampling avoids near-duplicate seeds and tiny slivers.
        const xs=d.polygon.map(p=>p[0]),ys=d.polygon.map(p=>p[1]),sites=[];
        while(sites.length<d.count){let best=null,score=-1;for(let k=0;k<180;k++){const q=[Math.min(...xs)+rng()*(Math.max(...xs)-Math.min(...xs)),Math.min(...ys)+rng()*(Math.max(...ys)-Math.min(...ys))];if(!inside(d.polygon,q))continue;const v=sites.length?Math.min(...sites.map(p=>Math.hypot(p[0]-q[0],p[1]-q[1]))):rng();if(v>score){best=q;score=v}}if(!best)throw Error('No valid site');sites.push(best)}
        for(let i=0;i<sites.length;i++){let polygon=d.polygon.map(p=>[...p]);for(let j=0;j<sites.length;j++)if(i!==j)polygon=clip(polygon,sites[i],sites[j]);if(polygon.length<3||Math.abs(area(polygon))<1)throw Error('Degenerate cell');sectors.push({id:d.id+'-sector-'+String(i+1).padStart(2,'0'),districtId:d.id,site:sites[i],polygon,poiIds:[]})}
    }
    const edges=[];
    for(let i=0;i<sectors.length;i++)for(let j=i+1;j<sectors.length;j++){const a=sectors[i],b=sectors[j];if(a.districtId===b.districtId&&shared(a.polygon,b.polygon)>3)edges.push({from:a.id,to:b.id,kind:'street',seconds:20})}
    for(const [a,b,seconds] of canonicalPairs){let best=null,max=0;for(const p of sectors.filter(s=>s.districtId===districts[a].id))for(const q of sectors.filter(s=>s.districtId===districts[b].id)){const n=shared(p.polygon,q.polygon);if(n>max){best=[p,q];max=n}}if(!best||max<3)throw Error('Missing crossing');edges.push({from:best[0].id,to:best[1].id,kind:'district-crossing',seconds})}
    const result={version:1,kind:'development-fixture',source:'original clipped Voronoi pilot; not Watabou export',seed,districts:districts.map(({count,...d})=>d),sectors,edges};
    validateSettlementPilot(result);return result;
}
export function validateSettlementPilot(m){
    if(m.sectors.length!==25||new Set(m.sectors.map(s=>s.id)).size!==25)throw Error('Invalid sector count or IDs');
    for(const d of m.districts){const cells=m.sectors.filter(s=>s.districtId===d.id);const sum=cells.reduce((a,s)=>a+Math.abs(area(s.polygon)),0);if(Math.abs(sum-Math.abs(area(d.polygon)))>1e-5)throw Error('Coverage mismatch '+d.id)}
    const byId=new Map(m.sectors.map(s=>[s.id,s]));const seen=new Set([m.sectors[0].id]);let changed=true;while(changed){changed=false;for(const e of m.edges){if(!byId.has(e.from)||!byId.has(e.to)||shared(byId.get(e.from).polygon,byId.get(e.to).polygon)<=3)throw Error('Invalid edge');if(seen.has(e.from)!==seen.has(e.to)){seen.add(e.from);seen.add(e.to);changed=true}}}if(seen.size!==m.sectors.length)throw Error('Disconnected map');
    const cross=m.edges.filter(e=>e.kind==='district-crossing');if(cross.length!==3||cross.some(e=>byId.get(e.from).districtId!==districts[0].id)||new Set(cross.map(e=>byId.get(e.to).districtId)).size!==3)throw Error('Canonical crossing mismatch');
    return true;
}
export function renderSettlementPilot(m){
    const byId=new Map(m.sectors.map(s=>[s.id,s]));const points=p=>p.map(q=>q.map(n=>n.toFixed(2)).join(',')).join(' ');
    const body=m.sectors.map(s=>{const d=m.districts.find(d=>d.id===s.districtId);return '<polygon points="'+points(s.polygon)+'" fill="'+d.color+'" stroke="#343c3d" stroke-width="3" stroke-linejoin="round"/>'}).join('');
    const routes=m.edges.map(e=>{const a=byId.get(e.from).site,b=byId.get(e.to).site;return '<path d="M'+a.join(' ')+' L'+b.join(' ')+'" stroke="'+(e.kind==='district-crossing'?'#fff0bd':'#4f5954')+'" stroke-width="'+(e.kind==='district-crossing'?3:1.5)+'" stroke-dasharray="4 4" opacity=".8"/>'}).join('');
    const nodes=m.sectors.map(s=>'<circle cx="'+s.site[0]+'" cy="'+s.site[1]+'" r="3.5" fill="#293232"/><text x="'+s.site[0]+'" y="'+(s.site[1]-7)+'" font-size="9" text-anchor="middle" fill="#253030">'+s.id.slice(-2)+'</text>').join('');
    const labels=m.districts.map((d,i)=>'<g transform="translate(535 '+(145+i*45)+')"><rect width="16" height="16" rx="3" fill="'+d.color+'"/><text x="25" y="13" font-size="15" fill="#e8e4d5">'+d.name+'</text></g>').join('');
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 550"><rect width="760" height="550" fill="#263332"/><path d="M510 0 Q475 95 515 175 T500 355 Q470 460 520 550 H760 V0Z" fill="#365b66" opacity=".65"/><g transform="translate(0 55)">'+body+routes+nodes+'</g><text x="24" y="32" font-size="23" fill="#e8e4d5" font-family="serif">BRASSHAVEN · SECTOR PILOT</text><text x="535" y="115" font-size="12" fill="#e8e4d5">DISTRICT LEGEND</text>'+labels+'<text x="535" y="356" font-size="12" fill="#e8e4d5">25 sectors</text><text x="535" y="377" font-size="12" fill="#e8e4d5">3 district crossings</text><text x="535" y="398" font-size="12" fill="#e8e4d5">Dashed lines: routes</text><text x="24" y="535" font-size="11" fill="#c6c5b5">Original procedural geometry · seed '+m.seed+' · development fixture only</text></svg>';
}
