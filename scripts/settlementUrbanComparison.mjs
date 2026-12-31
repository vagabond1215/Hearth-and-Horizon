import {deriveUrbanBlocks} from './settlementUrbanBlocks.mjs';
import {deriveUrbanSubdivision} from './settlementUrbanSubdivision.mjs';
import {deriveUrbanFunctions} from './settlementUrbanFunctions.mjs';
import {deriveUrbanCirculation} from './settlementUrbanCirculation.mjs';
// Read-only comparison of the same native development fixture.
const sum=(items,fn)=>items.reduce((n,v)=>n+fn(v),0);
export function urbanComparison(detail){
 const sector=deriveUrbanBlocks(detail,{respectSectors:true}),district=deriveUrbanBlocks(detail),bounded=deriveUrbanSubdivision(detail),uniform=deriveUrbanFunctions(detail,{policy:'uniform'}),functional=deriveUrbanFunctions(detail),circulation=deriveUrbanCirculation(detail);
 const blocks=p=>({components:p.blocks.length,cells:sum(p.blocks,b=>b.cells.length),largest:Math.max(...p.blocks.map(b=>b.cells.length)),parcels:sum(p.blocks,b=>b.parcelIds.length)});
 const allocation=p=>({allocated:sum(p.regions,b=>b.cells.length),unresolved:sum(p.interiors,b=>b.cells.length),reserved:p.reserved.length,partial:p.regions.filter(b=>b.unmetCells).length,requested:sum(p.regions,b=>b.cells.length+b.unmetCells)});
 return {sector,district,bounded,uniform,functional,circulation,metrics:{sector:blocks(sector),district:blocks(district),bounded:allocation(bounded),uniform:allocation(uniform.plan),functional:allocation(functional.plan),circulation:{destinations:circulation.destinations.length,pairs:circulation.pairs.length,raw:circulation.pairs.filter(p=>p.raw).length,scoped:circulation.pairs.filter(p=>p.scoped).length,turns:circulation.pairs.filter(p=>p.raw?.turningUnresolved).length,interiorUnknown:circulation.interiorGroups.length}}};
}
const terrainColors={river:'#7298ae',sea:'#7298ae',wetland:'#9cb19b',upland:'#b9b99c',hillside:'#c7b79b',woodland:'#a8b59a',lowland:'#d9d0b0',cliff:'#92928a'};
const districtColors={'brasshaven-market-ring':'#e6cc91','brasshaven-delvers-ward':'#d4aa92','brasshaven-iron-quay':'#a8c4ce'};
const roleColors={'service-bearing-address':'#a95e46','other-authored-address':'#c08d63','threshold-forecourt':'#bfa76c','market-open-space':'#789967','industrial-yard':'#9b829f','freight-staging-yard':'#709bb1','unassigned-building-shell':'#dfc197','unassigned-yard':'#c2ca9f'};
const cellPath=(cells,w)=>cells.map(i=>'M'+(i%w-.5)+','+(Math.floor(i/w)-.5)+'h1v1h-1z').join('');
const line=p=>'M'+p.map(v=>v.join(',')).join('L');
const path=(d,fill,stroke='none',width=0,dash='')=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
const layer=(name,body)=>'<g data-layer="'+name+'">'+body+'</g>';
const text=(x,y,s,size=13)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="#30362d">'+s+'</text>';
function perimeter(cells,w){
 const own=new Set(cells),edges=[];
 for(const i of cells){const x=i%w,y=Math.floor(i/w),a=[x-.5,y-.5],b=[x+.5,y-.5],c=[x+.5,y+.5],d=[x-.5,y+.5];
  if(!own.has(i-w))edges.push([a,b]);if(x===w-1||!own.has(i+1))edges.push([b,c]);if(!own.has(i+w))edges.push([c,d]);if(x===0||!own.has(i-1))edges.push([d,a]);}
 return edges.map(line).join('');
}
export function renderUrbanComparison(detail){
 const c=urbanComparison(detail),s=detail.spatial,t=s.terrain,w=t.width;
 const xy=i=>[i%w,Math.floor(i/w)];
 const coords=[...s.districts.flatMap(d=>d.cells.map(xy)),...s.routes.flatMap(r=>r.points)];
 const xmin=Math.max(0,Math.floor(Math.min(...coords.map(p=>p[0])))-2),xmax=Math.min(w-1,Math.ceil(Math.max(...coords.map(p=>p[0])))+2),ymin=Math.max(0,Math.floor(Math.min(...coords.map(p=>p[1])))-2),ymax=Math.min(t.height-1,Math.ceil(Math.max(...coords.map(p=>p[1])))+2);
 const scale=Math.min(6,400/(xmax-xmin+1),340/(ymax-ymin+1)),pw=440,ph=Math.ceil(scale*(ymax-ymin+1))+70,legendY=36+2*ph+2,height=legendY+52;
 const terrain=new Map();
 for(let y=ymin;y<=ymax;y++)for(let x=xmin;x<=xmax;){const k=t.cells[y*w+x].kind;let end=x+1;while(end<=xmax&&t.cells[y*w+end].kind===k)end++;const n=end-x;terrain.set(k,(terrain.get(k)??'')+'M'+(x-.5)+','+(y-.5)+'h'+n+'v1h-'+n+'z');x=end;}
 const visible=cells=>cells.filter(i=>i%w>=xmin&&i%w<=xmax&&Math.floor(i/w)>=ymin&&Math.floor(i/w)<=ymax);
 const base=layer('terrain',[...terrain].map(([k,v])=>path(v,terrainColors[k]??'#ddd')).join(''))+
 layer('districts',s.districts.map(d=>path(cellPath(d.cells,w),districtColors[d.id])+path(perimeter(d.cells,w),'none','#736e61',.15)).join(''));
 const reserves=layer('reservations',path(cellPath(visible(detail.roadReserveCells),w),'#b5aa91')+path(cellPath(visible(detail.infrastructureReserveCells),w),'#bb896f')+path(cellPath(visible(detail.accessReserveCells),w),'#e5c68a'));
 const roads=layer('routes',s.routes.map(r=>{const p=s.portals.find(v=>v.id===r.id),scoped=p.kind==='district-crossing';return path(line(r.points),'none',scoped?'#426d62':'#8e6a42',.55,scoped?'':'1 .6')}).join(''));
 const seeds=layer('frontage',detail.parcels.map(p=>path(line(p.polygon)+'z','#f1d9a9','#625447',.12)+(p.footprint?path(line(p.footprint)+'z','#574c42'):'' )+path(line(p.access.points),'none','#254c73',.18)).join(''));
 const marks=layer('destinations',c.circulation.destinations.map(d=>{const p=detail.parcels.find(p=>p.id===d.id),a=s.anchors.find(a=>'threshold:'+a.id===d.id),v=p?xy(p.cell):xy(a.cell);return '<circle cx="'+v[0]+'" cy="'+v[1]+'" r=".33" fill="#263e55" stroke="#fff" stroke-width=".08"/>'}).join(''));
 const boundaries=layer('sector-boundaries',s.sectors.map(v=>path(perimeter(v.cells,w),'none','#706f77',.08,'.35 .25')).join(''));
 function blockLayer(p){return layer('blocks',p.blocks.map((b,i)=>path(cellPath(b.cells,w),['#c8bc8a','#b2c9aa','#d5ad91','#a9bdce','#c7aac5'][i%5])+path(perimeter(b.cells,w),'none','#544f46',.19)).join(''))}
 function allocationLayer(p,roles=[]){const byId=new Map(roles.map(r=>[r.parcelId,r.role]));return layer('unresolved',p.interiors.map(v=>path(cellPath(v.cells,w),'#c0c9bd')+path(perimeter(v.cells,w),'none','#859182',.07)).join(''))+layer('regions',p.regions.map(v=>path(cellPath(v.cells,w),roleColors[byId.get(v.seedParcelId)]??'#e3c28f')+path(perimeter(v.cells,w),'none','#625447',.13)).join(''))}
 const labels=layer('anchors',s.anchors.map(a=>{const [x,y]=xy(a.cell);return '<circle cx="'+x+'" cy="'+y+'" r=".4" fill="#30362d"/>'}).join(''));
 const panels=[
 ['Sector-cut control',blockLayer(c.sector),c.metrics.sector.components+' components | '+c.metrics.sector.cells+' cells'],
 ['District continuity',blockLayer(c.district),c.metrics.district.components+' components | largest '+c.metrics.district.largest+' cells'],
 ['Bounded subdivision 16 / 3',allocationLayer(c.bounded),c.metrics.bounded.allocated+' allocated | '+c.metrics.bounded.unresolved+' unresolved cells'],
 ['Uniform function budgets',allocationLayer(c.uniform.plan,c.uniform.roles),c.metrics.uniform.allocated+' / 360 cells | '+c.metrics.uniform.unresolved+' unresolved'],
 ['Function-sensitive budgets',allocationLayer(c.functional.plan,c.functional.roles),c.metrics.functional.allocated+' / 360 cells | '+c.metrics.functional.unresolved+' unresolved'],
 ['Candidate circulation scope','',c.metrics.circulation.raw+' raw pairs | '+c.metrics.circulation.scoped+' district-scope pairs']
 ];
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1320 '+height+'" width="1320" height="'+height+'" font-family="sans-serif"><rect width="1320" height="'+height+'" fill="#f4f1e8"/>'+text(18,25,'Brasshaven | G3 comparative geometry | seed '+s.seed,20)+panels.map(([title,overlay,caption],i)=>'<g transform="translate('+(i%3*pw)+' '+(36+Math.floor(i/3)*ph)+')">'+text(14,22,title,17)+'<g transform="translate(14 32) scale('+scale+') translate('+(.5-xmin)+' '+(.5-ymin)+')" stroke-linejoin="round" stroke-linecap="round">'+base+overlay+boundaries+reserves+roads+seeds+marks+labels+'</g>'+text(14,ph-12,caption)+'</g>').join('')+
 [['#426d62','District route'],['#8e6a42','Other approach'],['#254c73','Local frontage'],['#c0c9bd','Unresolved land'],['#bb896f','Infrastructure'],['#a95e46','Service address'],['#789967','Market space'],['#9b829f','Industrial yard'],['#709bb1','Freight yard'],['#e5c68a','Access reserve']].map(([color,label],i)=>'<rect x="'+(18+(i%5)*260)+'" y="'+(legendY+Math.floor(i/5)*18)+'" width="12" height="12" fill="'+color+'"/>'+text(35+(i%5)*260,legendY+11+Math.floor(i/5)*18,label,12)).join('')+text(18,height-5,'Same urban extent and 45 seed parcels throughout | 10 m cells | distant reservations omitted from view | noncanonical',11)+'</svg>';
}
