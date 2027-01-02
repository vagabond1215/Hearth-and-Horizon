// SVG candidate visualization; geometry is frame-local, never runtime movement.
const terrainColors={sea:'#779eb5',lake:'#779eb5',river:'#527fa2',wetland:'#829c91',cliff:'#77766f',hillside:'#a49b81',upland:'#9ba384',woodland:'#77926b',lowland:'#c6c8a0'};
const biomeColors={grassland:'#b9c98a','temperate-forest':'#64875c','boreal-forest':'#416d63',desert:'#d9bd85',tundra:'#c2c7bf','tropical-forest':'#367c49',wetland:'#739b91'};
const landColors={residential:'#b58c73',commercial:'#d7b66b',industrial:'#9693a4',agricultural:'#8daa62',civic:'#8d9ebd',open:'#b9c6a5'};
const districtColors=['#b5a1c5','#d2b17c','#92aab9'];
const layers=['terrain','elevation','hydrology','biomes','districts','land-use','buildings'];
const rect=(x,y,w,h,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
export function renderSandboxMap(candidate){
 const {layout,land,parcels,nonresidential}=candidate,t=layout.terrain,m=t.cellMeters;
 const min=Math.min(...t.cells.map(c=>c.elevation)),max=Math.max(...t.cells.map(c=>c.elevation));
 const district=new Map(layout.districts.flatMap((d,i)=>d.cells.map(j=>[j,districtColors[i%districtColors.length]])));
 const uses=new Map(land.assignments.map(a=>[a.cell,landColors[a.use]]));
 const roads=layout.roadEdges.map(e=>{const a=t.cells[e.a],b=t.cells[e.b];return `<path d="M${a.x+.5} ${a.y+.5} L${b.x+.5} ${b.y+.5}" stroke="#f7ead2" stroke-width=".18" stroke-linecap="round"/>`;}).join('');
 const buildings=[...(parcels?.parcels??[]),...(nonresidential?.plots??[])].filter(p=>p.building).map(({building:b})=>rect(b.x/m,b.y/m,b.width/m,b.height/m,'#66584c')).join('');
 const fill=(c,i,layer)=>{
  const base=terrainColors[c.kind]??'#aaa';
  if(layer==='elevation'){const n=Math.round(220-150*(c.elevation-min)/Math.max(1,max-min));return `rgb(${n},${n},${n})`;}
  if(layer==='hydrology')return c.flood?'#d19b73':['sea','river','lake','wetland'].includes(c.kind)?base:'#d8d9c9';
  if(layer==='biomes')return biomeColors[t.biomes?.cover[i]]??base;
  if(layer==='districts')return district.get(i)??base;
  if(layer==='land-use'||layer==='buildings')return uses.get(i)??base;
  return base;
 };
 return `<section class="sandbox-map"><h4>Candidate map layers</h4><p class="muted">Each cell is ${m} m. Buildings appear only when architecture is enabled.</p>${layers.map(layer=>`<details ${layer==='land-use'?'open':''}><summary>${layer}</summary><svg role="img" aria-label="${layer} candidate map" viewBox="0 0 ${t.width} ${t.height}" xmlns="http://www.w3.org/2000/svg">${t.cells.map((c,i)=>rect(c.x,c.y,1,1,fill(c,i,layer))).join('')}${['districts','land-use','buildings'].includes(layer)?roads:''}${layer==='buildings'?buildings:''}</svg></details>`).join('')}</section>`;
}
