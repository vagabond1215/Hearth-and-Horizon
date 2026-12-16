import { generateSettlementPilot, validateSettlementPilot } from './settlementSectorPilot.mjs';

// Independent development-only geometry. Units are illustrative, not meters.
const profiles = [
    [45,100,3,1.3,.08,'#68665d'],
    [120,260,4,2.0,.13,'#79665d'],
    [55,135,3,1.5,.12,'#636d5c'],
    [110,280,4,2.3,.18,'#586a6c'],
];
const EPS=1e-7;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function signed(p){return p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-a[1]*b[0]},0)/2}
const area=p=>Math.abs(signed(p));
const orient=p=>signed(p)<0?[...p].reverse():p;
function clean(p){let q=p.filter((v,i)=>Math.hypot(...sub(v,p[(i+p.length-1)%p.length]))>EPS);let changed=true;while(changed&&q.length>3){changed=false;for(let i=0;i<q.length;i++)if(Math.abs(cross(q[(i+q.length-1)%q.length],q[i],q[(i+1)%q.length]))<EPS){q.splice(i,1);changed=true;break}}return q}
function convex(p){return p.every((v,i)=>cross(v,p[(i+1)%p.length],p[(i+2)%p.length])>=-EPS)}
function contains(p,v){return p.every((a,i)=>cross(a,p[(i+1)%p.length],v)>=-EPS)}
// Ear clipping is only needed for concave sectors. Convex sectors retain whole blocks.
function pieces(p){const q=orient(clean(p));if(convex(q))return [q];const work=[...q],out=[];while(work.length>3){let found=false;for(let i=0;i<work.length;i++){const a=work[(i+work.length-1)%work.length],b=work[i],c=work[(i+1)%work.length];if(cross(a,b,c)<=EPS)continue;const tri=[a,b,c];if(work.some(v=>v!==a&&v!==b&&v!==c&&contains(tri,v)))continue;out.push(tri);work.splice(i,1);found=true;break}if(!found)throw Error('Cannot decompose sector')}out.push(work);if(Math.abs(out.reduce((s,p)=>s+area(p),0)-area(q))>1e-5)throw Error('Decomposition lost area');return out}
function clip(p,n,k){const out=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],u=dot(a,n)-k,v=dot(b,n)-k;if(u<=EPS)out.push(a);if((u<-EPS&&v>EPS)||(u>EPS&&v<-EPS)){const t=u/(u-v);out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])}}return clean(out)}
function inset(p,d){let out=p;for(let i=0;i<p.length&&out.length>=3;i++){const a=p[i],v=sub(p[(i+1)%p.length],a),l=Math.hypot(...v);if(l<EPS)continue;const n=[v[1]/l,-v[0]/l];out=clip(out,n,dot(a,n)-d)}return out.length>=3&&area(out)>EPS?out:[]}
function intersection(a,b){let out=a;for(let i=0;i<b.length&&out.length>=3;i++){const v=sub(b[(i+1)%b.length],b[i]),n=[v[1],-v[0]];out=clip(out,n,dot(b[i],n))}return out}
function divide(p,min,max,gap,rng,depth=0){if(area(p)<=max||depth>=10)return [p];let dir=[1,0],length=0;for(let i=0;i<p.length;i++){const v=sub(p[(i+1)%p.length],p[i]),l=Math.hypot(...v);if(l>length){length=l;dir=[v[0]/l,v[1]/l]}}const vals=p.map(v=>dot(v,dir)),lo=Math.min(...vals),hi=Math.max(...vals),k=lo+(hi-lo)*(.43+rng()*.14);const a=clip(p,dir,k-gap/2),b=clip(p,dir.map(v=>-v),-k-gap/2);if(a.length<3||b.length<3||area(a)<min||area(b)<min)return [p];return [...divide(a,min,max,gap,rng,depth+1),...divide(b,min,max,gap,rng,depth+1)]}
export function generateSettlementDetail(seed=5905836){
    const base=generateSettlementPilot(seed);let x=(seed^0x72ab19cd)>>>0;const rng=()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296};
    const blocks=[],buildings=[],openSpaces=[];
    for(const s of base.sectors){const [min,max,setback,gap,vacancy,color]=profiles[base.districts.findIndex(d=>d.id===s.districtId)];for(const [i,piece] of pieces(s.polygon).entries()){
        const polygon=inset(piece,setback);if(polygon.length<3||area(polygon)<min)continue;
        const blockId=s.id+'-block-'+(i+1);blocks.push({id:blockId,sectorId:s.id,polygon});
        if(s.id==='brasshaven-market-ring-sector-06'){openSpaces.push({blockId,kind:'plaza',polygon});continue}
        for(const lot of divide(polygon,min,max,gap,rng)){if(rng()<vacancy){openSpaces.push({blockId,kind:'yard',polygon:lot});continue}const footprint=inset(lot,.55);if(footprint.length<3||area(footprint)<min*.35)continue;buildings.push({id:blockId+'-building-'+(buildings.length+1),blockId,sectorId:s.id,polygon:footprint,color})}
    }}
    const m={...base,version:2,source:'Original polygon setback and recursive lot subdivision',blocks,buildings,openSpaces};validateSettlementDetail(m);return m;
}
export function validateSettlementDetail(m){
    validateSettlementPilot(m);const sectors=new Map(m.sectors.map(s=>[s.id,pieces(s.polygon)])),blocks=new Map(),ids=new Set(),groups=new Map();
    for(const b of m.blocks){if(blocks.has(b.id)||!convex(b.polygon)||!sectors.get(b.sectorId)?.some(p=>b.polygon.every(v=>contains(p,v))))throw Error('Invalid block');blocks.set(b.id,b)}
    for(const b of [...m.buildings,...m.openSpaces]){const block=blocks.get(b.blockId);if(!block||!convex(b.polygon)||area(b.polygon)<=EPS||b.polygon.some(v=>!contains(block.polygon,v)))throw Error('Invalid footprint or space');if(b.id){if(ids.has(b.id))throw Error('Duplicate building');ids.add(b.id)}const group=groups.get(b.blockId)??[];for(const p of group)if(area(intersection(p,b.polygon))>EPS)throw Error('Overlapping footprints or spaces');group.push(b.polygon);groups.set(b.blockId,group)}
    return true;
}
export function renderSettlementDetail(m){
    const points=p=>p.map(v=>v.map(n=>n.toFixed(2)).join(',')).join(' ');
    const polygon=(p,fill,stroke,width)=>'<polygon points="'+points(p)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
    const sectors=m.sectors.map(s=>polygon(s.polygon,'#d5cfb9','#c3bba4',.45)).join('');
    const blocks=m.blocks.map(b=>polygon(b.polygon,'#b9b59e','none',0)).join('');
    const spaces=m.openSpaces.map(o=>polygon(o.polygon,o.kind==='plaza'?'#e1d6b5':'#9b9f83','#a4a48c',.4)).join('');
    const buildings=m.buildings.map(b=>polygon(b.polygon,b.color,'#414a45',.35)).join('');
    const labels=[[200,180,'Market Ring'],[320,73,'Foundry Hall'],[199,391,'Delvers’ Ward'],[411,235,'Iron Quay']].map(([x,y,t])=>'<text x="'+x+'" y="'+y+'" font-size="11" font-weight="bold" text-anchor="middle" fill="#343c35" stroke="#ddd8c3" stroke-width="3" paint-order="stroke">'+t+'</text>').join('');
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 535 520"><rect width="535" height="520" fill="#8d967c"/><path d="M510 0Q475 95 515 175T500 355Q470 460 520 520H535V0Z" fill="#819da2"/><g transform="translate(0 25)">'+sectors+blocks+spaces+buildings+labels+'</g><text x="15" y="22" font-size="18" font-family="serif" fill="#303a33">BRASSHAVEN</text><text x="15" y="505" font-size="9" fill="#303a33">Development fixture · '+m.buildings.length+' footprints · seed '+m.seed+'</text></svg>';
}
