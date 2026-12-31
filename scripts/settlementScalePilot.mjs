import {generateProfilePilot,validateProfilePilot,renderProfilePilot} from './geographyProfilePilot.mjs';
import {adaptInlandProfileSite} from './settlementSiteNativeAdapter.mjs';
import {selectSiteMorphology} from './settlementSiteMorphology.mjs';
// G3b: connected field masks, distinct development budgets, protected land.
const N=96;
export const settlementProfiles=Object.freeze({
    homestead:{core:1,outer:0,fields:2,radius:5,spacing:4,access:3,shops:0,workshops:0},
    hamlet:{core:5,outer:3,fields:3,radius:10,spacing:3,access:3,shops:0,workshops:1},
    village:{core:12,outer:22,fields:8,radius:26,spacing:2.5,access:3,shops:3,workshops:2},
    town:{core:42,outer:36,fields:6,radius:28,spacing:1.5,access:5,shops:9,workshops:6},
    city:{core:95,outer:65,fields:4,radius:33,spacing:1,access:7,shops:20,workshops:14},
    capital:{core:150,outer:100,fields:4,radius:38,spacing:1,access:9,shops:30,workshops:20}
});
for(const p of Object.values(settlementProfiles))Object.freeze(p);
const xy=i=>[i%N,Math.floor(i/N)];
const distance=(a,b)=>Math.hypot(a%N-b%N,Math.floor(a/N)-Math.floor(b/N));
function near(i){const [x,y]=xy(i);return [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([a,b])=>a>=0&&a<N&&b>=0&&b<N).map(([a,b])=>b*N+a)}
function random(seed,i,salt){let n=(seed^Math.imul(i+1,374761393)^Math.imul(salt,668265263))>>>0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295}
const dry=c=>c&&!c.flood&&c.suitability>=55&&c.slope<15&&!['sea','river','wetland','cliff'].includes(c.kind);
const arable=c=>dry(c)&&c.slope<9&&c.moisture>=.33&&c.kind!=='woodland';
const roads=t=>new Set([...t.network.roads.flatMap(r=>r.cells),...t.network.bridge.cells]);
function connected(cells){const s=new Set(cells),q=[cells[0]],seen=new Set(q);for(let k=0;k<q.length;k++)for(const j of near(q[k]))if(s.has(j)&&!seen.has(j)){seen.add(j);q.push(j)}return seen.size===s.size}
function boundary(cells){const edges=new Map();for(const i of cells){const [x,y]=xy(i),p=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]];for(let k=0;k<4;k++){const a=p[k],b=p[(k+1)%4],key=a.join(',')+';'+b.join(','),rev=b.join(',')+';'+a.join(',');if(edges.has(rev))edges.delete(rev);else edges.set(key,[a,b])}}return [...edges.values()]}
function approach(t,start,goals,blocked,max){const q=[[start]],seen=new Set([start]);for(let k=0;k<q.length;k++){const p=q[k],i=p.at(-1);if(goals.has(i))return p;if(p.length>max)continue;for(const j of near(i))if(!seen.has(j)&&!blocked.has(j)&&dry(t.cells[j])){seen.add(j);q.push([...p,j])}}return null}
function shape(seed,i,kind){const [x,y]=xy(i),w=kind==='workshop'?.78:kind==='shop'?.7:.48+random(seed,i,20)*.18,h=.47+random(seed,i,21)*.24;const a=.5-w/2,b=.5-h/2;const cut=.06+random(seed,i,22)*.08;return [[x+a+cut,y+b],[x+a+w,y+b],[x+a+w,y+b+h-cut],[x+a+w-cut,y+b+h],[x+a,y+b+h],[x+a,y+b+cut]].map(p=>p.map(v=>+v.toFixed(4)))}
function distToRoad(i,goals){let best=Infinity;for(const j of goals){best=Math.min(best,distance(i,j));if(best<=5)break}return best}
// Experimental policy: supported crossing focuses development at its native endpoint.
function sitePlacement(terrain,context){
 const site=adaptInlandProfileSite(terrain,context),e=selectSiteMorphology(site);
 if(e.status==='invalid')throw Error('Invalid site opportunity evidence');
 const crossing=e.candidates.some(c=>c.family==='river-crossing');
 if(context.placementPolicy!==undefined&&context.placementPolicy!=='hybrid-crossing')throw Error('Unknown experimental placement policy');
 const hybrid=crossing&&context.placementPolicy==='hybrid-crossing';
 const market=terrain.network.anchors.find(a=>a.id==='market').cell;
 const farm=terrain.network.anchors.find(a=>a.id==='farm').cell;
 const focus=crossing?terrain.network.bridge.from:terrain.network.anchors.find(a=>a.id==='market').cell;
 const bank=e.components.find(c=>c.includes(focus));
 if(!bank)throw Error('No buildable development focus');
 const allowed=new Set(bank);
 if(crossing)for(const i of e.components.find(c=>c.includes(terrain.network.bridge.to))??[])allowed.add(i);
 // Only admit the existing market and farm components through explicit
 // validated native routes. Roads can traverse non-buildable land; they
 // do not make it buildable. No new roads or crossings are created.
 if(hybrid){
  const north=terrain.network.roads.find(r=>r.to==='north-exit')?.cells??[];
  const endpoint=north.indexOf(focus);
  const marketPath=endpoint>=0?north.slice(0,endpoint+1):[];
  const farmPath=terrain.network.roads.find(r=>r.to==='farm')?.cells??[];
  const contiguous=path=>path.length>0&&path.slice(1).every((i,k)=>near(path[k]).includes(i));
  if(marketPath[0]!==market||!contiguous(marketPath)||farmPath[0]!==market||farmPath.at(-1)!==farm||!contiguous(farmPath))throw Error('Missing native hybrid service connection');
  for(const anchor of [market,farm]){
   const part=e.components.find(c=>c.includes(anchor));
   if(!part)throw Error('No buildable hybrid service area');
   for(const i of part)allowed.add(i);
  }
 }
 const reserved=new Set([...site.protected,...site.anchors].map(a=>a.cell)),road=roads(terrain);
 if([...reserved].some(i=>road.has(i)))throw Error('Protected feature conflicts with native road candidate');
 const summary={family:hybrid?'hybrid-crossing':crossing?'river-crossing':'market-bank-control',focus,siteId:site.siteId,sourceRevision:site.sourceRevision,canonical:false,legalEdge:false};
 if(hybrid)Object.assign(summary,{residentialFocus:market,agriculturalFocus:farm});
 return {allowed,reserved,focus,hybrid,summary,evidence:e};
}
// Report achieved development without implying that a lot is a resident
// or attributing a shortfall to an unmeasured physical cause.
function placementDiagnostics(m,p){
 const cfg=settlementProfiles[m.scale],e=p.evidence,context=m.siteContext;
 const requested={coreLots:cfg.core,outerLots:cfg.outer,fields:cfg.fields,shops:cfg.shops,workshops:cfg.workshops};
 const achieved={coreLots:m.lots.filter(l=>l.phase==='core').length,outerLots:m.lots.filter(l=>l.phase==='outer').length,fields:m.fields.length,shops:m.lots.filter(l=>l.kind==='shop').length,workshops:m.lots.filter(l=>l.kind==='workshop').length};
 const unmet=Object.fromEntries(Object.keys(requested).map(k=>[k,Math.max(0,requested[k]-achieved[k])]));
 const unresolved=[];
 if(!context.approaches.length)unresolved.push({kind:'missing-approaches'});
 for(const a of e.approaches)if(a.status==='unresolved')unresolved.push({kind:'unresolved-approach',id:a.id});
 if(!e.candidates.some(c=>c.family==='river-crossing'))unresolved.push({kind:'no-supported-crossing'});
 for(const item of e.rejected)unresolved.push({kind:'rejected-opportunity',...item});
 if(context.purpose!=='farming')unresolved.push({kind:'purpose-specific-placement-not-modeled',purpose:context.purpose});
 unresolved.push({kind:'population-mapping-not-modeled'});
 return {status:Object.values(unmet).some(Boolean)?'partial':'budget-met',requested,achieved,unmet,requestedPopulation:context.requestedPopulation,achievedPopulation:null,eligibleCells:p.allowed.size,protectedOrAnchorCells:p.reserved.size,candidates:e.candidates,unresolved,canonical:false,legalEdge:false};
}
export function generateSettlementScalePilot(seed=5905836,scale='village',siteTerrain=null,siteContext=null){
    if(!Object.hasOwn(settlementProfiles,scale))throw Error('Unknown settlement scale');
    const config=settlementProfiles[scale],terrain=siteTerrain??generateProfilePilot(seed,'inland-valley');
    validateProfilePilot(terrain);
    if(terrain.profileId!=='inland-valley'||terrain.seed!==seed||!terrain.network)throw Error('Unsupported settlement site terrain');
    const placement=siteContext===null?null:sitePlacement(terrain,siteContext);
    if(siteContext?.ruralPolicy!==undefined&&siteContext.ruralPolicy!=='frontage-first')throw Error('Unknown rural placement policy');
    const frontageFirst=siteContext?.ruralPolicy==='frontage-first';
    const earlyFields=siteContext?.fieldReservation==='before-outer';
    if(siteContext?.fieldReservation!==undefined&&(!['before-outer','farm-distance'].includes(siteContext.fieldReservation)||!frontageFirst))throw Error('Invalid field reservation policy');
    const eligible=i=>!placement||placement.allowed.has(i);
    const excluded=placement?terrain.cells.flatMap((c,i)=>eligible(i)?[]:[i]):[];
    const road=roads(terrain),bridge=new Set(terrain.network.bridge.cells),goals=new Set([...road].filter(i=>!bridge.has(i)&&dry(terrain.cells[i])&&eligible(i)));
    const market=placement?.focus??terrain.network.anchors.find(a=>a.id==='market').cell,residential=placement?.summary.residentialFocus??market,farm=terrain.network.anchors.find(a=>a.id==='farm').cell;
    const reserves=new Set(terrain.cells.map((c,i)=>c.kind==='woodland'&&(!placement||!road.has(i))&&distToRoad(i,goals)>5?i:-1).filter(i=>i>=0));
    for(const i of placement?.reserved??[])reserves.add(i);
    const civic=terrain.cells.map((c,i)=>i).filter(i=>eligible(i)&&dry(terrain.cells[i])&&!road.has(i)&&!reserves.has(i)&&distance(i,residential)<=3).sort((a,b)=>distance(a,residential)-distance(b,residential)||a-b).slice(0,scale==='homestead'?0:scale==='hamlet'?1:4);
    for(const i of civic)reserves.add(i);
    // Multi-source dry access distance: ordering heuristic only, never a
    // substitute for actual occupancy-aware access validation.
    const frontage=new Map();
    if(frontageFirst){
        const queue=[...goals];for(const i of queue)frontage.set(i,0);
        for(let k=0;k<queue.length;k++){
            const i=queue[k],d=frontage.get(i);
            for(const j of near(i))if(!frontage.has(j)&&eligible(j)&&dry(terrain.cells[j])&&!reserves.has(j)){frontage.set(j,d+1);queue.push(j)}
        }
    }
    const byFrontage=(a,b)=>frontageFirst?(frontage.get(a)??N*N)-(frontage.get(b)??N*N):0;
    const occupied=new Set(),access=new Set(),lots=[],fields=[],fieldUsed=new Set();
    const candidates=terrain.cells.map((c,i)=>i).filter(i=>eligible(i)&&dry(terrain.cells[i])&&!road.has(i)&&!reserves.has(i)&&Math.min(distance(i,market),distance(i,residential))<=config.radius);
    function place(i,kind,phase){if(occupied.has(i)||access.has(i)||fieldUsed.has(i))return false;const path=approach(terrain,i,goals,new Set([...occupied,...reserves,...excluded,...fieldUsed]),config.access);if(!path||path.length<2)return false;lots.push({id:'lot-'+i,cell:i,kind,phase,access:path,polygon:shape(seed,i,kind)});occupied.add(i);for(const j of path.slice(1,-1))access.add(j);return true}
    const coreRadius=Math.max(3,Math.sqrt(config.core)*1.6);
    const core=candidates.filter(i=>distance(i,market)<=coreRadius).sort((a,b)=>byFrontage(a,b)||distance(a,market)-distance(b,market)||random(seed,a,1)-random(seed,b,1)||a-b);
    for(const i of core){if(lots.length>=(placement?.hybrid?Math.min(config.core,config.shops+config.workshops):config.core))break;if(scale==='homestead'||random(seed,i,2)>.1)place(i,lots.length<config.shops?'shop':lots.length<config.shops+config.workshops?'workshop':'house','core')}
    if(placement?.hybrid){
      const homes=candidates.filter(i=>distance(i,residential)<=coreRadius).sort((a,b)=>byFrontage(a,b)||distance(a,residential)-distance(b,residential)||random(seed,a,1)-random(seed,b,1)||a-b);
      for(const i of homes){if(lots.length>=config.core)break;if(scale==='homestead'||random(seed,i,2)>.1)place(i,'house','core')}
    }
    function placeFields(){
    const fieldCandidates=terrain.cells.map((c,i)=>i).filter(i=>eligible(i)&&arable(terrain.cells[i])&&distance(i,farm)<20).sort((a,b)=>(siteContext?.fieldReservation==='farm-distance'?0:byFrontage(a,b))||distance(a,farm)-distance(b,farm)||random(seed,a,5)-random(seed,b,5)||a-b);
    for(const gate of fieldCandidates){
        if(fields.length>=config.fields)break;
        const blocked=new Set([...occupied,...reserves,...fieldUsed,...excluded]);
        if(blocked.has(gate)||access.has(gate)||road.has(gate))continue;
        const path=approach(terrain,gate,goals,blocked,6);if(!path||path.length<2)continue;
        const pathSet=new Set(path.slice(1)),cells=[gate],own=new Set(cells),target=7+Math.floor(random(seed,gate,6)*11);
        while(cells.length<target){const fringe=[...new Set(cells.flatMap(near))].filter(i=>!own.has(i)&&!blocked.has(i)&&!access.has(i)&&!pathSet.has(i)&&!road.has(i)&&arable(terrain.cells[i])&&distance(i,gate)<=4);if(!fringe.length)break;fringe.sort((a,b)=>distance(a,gate)*.5+random(seed,a,gate)-distance(b,gate)*.5-random(seed,b,gate)||a-b);own.add(fringe[0]);cells.push(fringe[0])}
        if(cells.length<6)continue;fields.push({id:'field-'+gate,gate,cells,access:path,boundary:boundary(cells)});for(const i of cells)fieldUsed.add(i);for(const i of path.slice(1,-1))access.add(i);
    }
    }
    if(earlyFields)placeFields();
    const coreCount=lots.length;
    const outer=candidates.filter(i=>distance(i,residential)>coreRadius&&(!placement?.hybrid||distance(i,residential)<=config.radius)&&distance(i,farm)>2).sort((a,b)=>byFrontage(a,b)||random(seed,a,3)-random(seed,b,3)||a-b);
    for(const i of outer){if(lots.length-coreCount>=config.outer)break;if(lots.some(l=>distance(l.cell,i)<config.spacing))continue;if(random(seed,i,4)<.12)continue;place(i,'house','outer')}
    if(!lots.length)throw Error('No viable settlement');
    if(!earlyFields)placeFields();
    const m={version:1,kind:'development-scale-fixture',seed,scale,terrain,lots,fields,reserves:[...reserves].sort((a,b)=>a-b),civic,accessCells:[...access].sort((a,b)=>a-b)};if(placement){m.siteContext=JSON.parse(JSON.stringify(siteContext));m.sitePlacement=placement.summary;m.siteDiagnostics=placementDiagnostics(m,placement);}validateSettlementScalePilot(m);return m;
}
export function validateSettlementScalePilot(m){
    if(m.siteContext?.fieldReservation!==undefined&&(!['before-outer','farm-distance'].includes(m.siteContext.fieldReservation)||m.siteContext.ruralPolicy!=='frontage-first'))throw Error('Invalid field reservation policy');
    validateProfilePilot(m.terrain);const cfg=settlementProfiles[m.scale],t=m.terrain,road=roads(t),bridge=new Set(t.network.bridge.cells),reserves=new Set(m.reserves),used=new Set(),ids=new Set(),access=new Set();
    if(m.siteContext!==undefined){
        const p=sitePlacement(t,m.siteContext);
        if(JSON.stringify(p.summary)!==JSON.stringify(m.sitePlacement)||JSON.stringify(placementDiagnostics(m,p))!==JSON.stringify(m.siteDiagnostics)||[...p.reserved].some(i=>!reserves.has(i))||[...m.lots.flatMap(l=>[l.cell,...l.access]),...m.fields.flatMap(f=>[...f.cells,...f.access]),...m.civic].some(i=>!p.allowed.has(i)))throw Error('Invalid site placement');
    }else if(m.sitePlacement!==undefined||m.siteDiagnostics!==undefined)throw Error('Missing site context');
    if(!cfg||!m.lots.length||m.lots.filter(l=>l.phase==='core').length>cfg.core||m.lots.filter(l=>l.phase==='outer').length>cfg.outer||m.fields.length>cfg.fields||m.reserves.length!==reserves.size)throw Error('Invalid scale budget');
    if(m.civic.some(i=>!reserves.has(i))||m.reserves.some(i=>!t.cells[i]||road.has(i)))throw Error('Invalid reserve');
    for(const l of m.lots){if(ids.has(l.id)||used.has(l.cell)||road.has(l.cell)||reserves.has(l.cell)||!dry(t.cells[l.cell])||!['house','shop','workshop'].includes(l.kind)||!['core','outer'].includes(l.phase))throw Error('Invalid lot');ids.add(l.id);used.add(l.cell);const [x,y]=xy(l.cell);if(l.polygon.length!==6||l.polygon.some(p=>!p.every(Number.isFinite)||p[0]<=x||p[0]>=x+1||p[1]<=y||p[1]>=y+1))throw Error('Invalid footprint')}
    for(const f of m.fields){if(ids.has(f.id)||f.cells.length<6||!f.cells.includes(f.gate)||new Set(f.cells).size!==f.cells.length||!connected(f.cells)||JSON.stringify(f.boundary)!==JSON.stringify(boundary(f.cells)))throw Error('Invalid field geometry');ids.add(f.id);for(const i of f.cells){if(used.has(i)||road.has(i)||reserves.has(i)||!arable(t.cells[i]))throw Error('Invalid field occupation');used.add(i)}}
    for(const l of [...m.lots,...m.fields]){const p=l.access;if(p[0]!==(l.cell??l.gate)||p.length<2||p.length>(l.cell===undefined?7:cfg.access+1)||!road.has(p.at(-1))||bridge.has(p.at(-1)))throw Error('Invalid access');for(let k=1;k<p.length;k++){const i=p[k];if(!near(p[k-1]).includes(i)||!dry(t.cells[i])||used.has(i)||reserves.has(i))throw Error('Blocked access');if(k<p.length-1)access.add(i)}}
    if(JSON.stringify([...access].sort((a,b)=>a-b))!==JSON.stringify(m.accessCells))throw Error('Access mismatch');return true;
}
export function renderSettlementScalePilot(m){
    const base=renderProfilePilot(m.terrain).replace('INLAND-VALLEY · PROFILE PILOT','INLAND VALLEY · '+m.scale.toUpperCase());
    const point=i=>[22.5+(i%N)*5,47.5+Math.floor(i/N)*5],p=([x,y])=>[20+x*5,45+y*5];
    const civic=m.civic.map(i=>{const [x,y]=xy(i);return '<rect x="'+(20+x*5)+'" y="'+(45+y*5)+'" width="5" height="5" fill="#d8cc9f"/>'}).join('');
    const fields=m.fields.map(f=>f.cells.map(i=>{const [x,y]=xy(i);return '<rect x="'+(20+x*5)+'" y="'+(45+y*5)+'" width="5" height="5" fill="#c5b477"/>'}).join('')+f.boundary.map(([a,b])=>'<path d="M'+p(a).join(' ')+'L'+p(b).join(' ')+'" stroke="#82794d" stroke-width=".6" fill="none"/>').join('')).join('');
    const access=[...m.lots,...m.fields].map(l=>'<polyline points="'+l.access.map(i=>point(i).join(',')).join(' ')+'" fill="none" stroke="#e5d6af" stroke-width="1.4"/>').join('');
    const buildings=m.lots.map(l=>'<polygon points="'+l.polygon.map(v=>p(v).join(',')).join(' ')+'" fill="'+(l.kind==='house'?'#665e50':l.kind==='shop'?'#9b664a':'#656d72')+'" stroke="#41483f" stroke-width=".4"/>').join('');
    return base.replace('</svg>',civic+fields+access+buildings+'<text x="20" y="555" font-size="9" fill="#303d34">'+m.lots.length+' lots · '+m.fields.length+' fields · '+m.reserves.length+' protected samples</text></svg>');
}
