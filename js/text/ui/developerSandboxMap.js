// Render just the selected layer. Runs of like cells share a path per class.
// Geometry is in frame cells, with metric parcels and center-sampled routes.
const terrainColors={sea:'#507d99',lake:'#70adc4',river:'#245981',wetland:'#498c84',cliff:'#686261',hillside:'#ae835f',upland:'#a69f73',woodland:'#60825a',lowland:'#c9ca9e'};
const biomeColors={grassland:'#b9ce82','temperate-forest':'#518053','boreal-forest':'#335e59',desert:'#dda960',tundra:'#dce4ef','tropical-forest':'#157144',wetland:'#579e94'};
const landColors={residential:'#d08f70',commercial:'#f6c85e',industrial:'#9775b7',agricultural:'#92b453',civic:'#668ad2',open:'#d6eabe',unallocated:'#8a847d'};
const layers={
 'land-use':'Land use',terrain:'Terrain',elevation:'Elevation',hydrology:'Water & flood',
 biomes:'Biomes',districts:'Districts',roads:'Infrastructure',density:'Residential density',
 buildings:'Parcels & buildings',buildability:'Buildability'
};
const background='#343f43',road='#ffefba',reserved='#e6964e';
const water=c=>['sea','lake','river'].includes(c.kind);
const box=(x,y,w,h)=>`M${x} ${y}h${w}v${h}h-${w}Z`;
const path=(d,color,attr='')=>d?`<path fill="${color}" d="${d}" ${attr}/>`:'';

export function renderSandboxLayer(candidate,layer,overlay=true){
 const {layout,land,parcels,nonresidential}=candidate,t=layout.terrain,m=t.cellMeters;
 const keys=[],colors=new Map(),groups=new Map();
 function paint(i,label,color){
  colors.set(label,color);
  keys[i]=label;
 }
 const heights=layer==='elevation'?t.cells.map(c=>c.elevation):[];
 const min=Math.min(...heights),max=Math.max(...heights);
 const infrastructure=['buildability','roads'].includes(layer);
 for(const [i,c] of t.cells.entries()){
  if(layer==='terrain')paint(i,c.kind,terrainColors[c.kind]);
  else if(layer==='elevation'){
   const k=max===min?0:Math.min(7,Math.floor((c.elevation-min)*8/(max-min)));
   const bound=j=>(min+j*(max-min)/8).toFixed(2);
   paint(i,max===min?min+' m':bound(k)+'–'+bound(k+1)+' m',`hsl(${165-k*18} 26% ${29+k*8}%)`);
  }else if(water(c))paint(i,c.kind,terrainColors[c.kind]);
  else if(layer==='hydrology'){
   if(c.kind==='wetland')paint(i,'wetland · flood',terrainColors.wetland);
   else if(c.flood)paint(i,'flood screen','#e59d58');
   else paint(i,'other land','#c4c9ac');
  }else if(layer==='biomes'){
   const id=t.biomes.cover[i];
   paint(i,id??'unclassified',biomeColors[id]??background);
  }else if(infrastructure){
   if(c.flood||c.slope>=22||c.suitability<=0||['wetland','cliff'].includes(c.kind))paint(i,'excluded','#874b48');
   else if(c.suitability<45)paint(i,'below expansion threshold','#b0987b');
   else paint(i,'suitable terrain','#779a79');
  }else paint(i,layer==='density'?'other land':'outside allocation',background);
 }
 if(layer==='districts')layout.districts.forEach((d,j)=>{
  for(const i of d.cells)paint(i,d.id,['#c9a6df','#ecc17c'][j]);
 });
 if(infrastructure){
  for(const i of layout.allReservedCells??layout.masks.reserved)paint(i,'reserved',reserved);
  for(const e of layout.roadEdges)for(const i of [e.a,e.b])paint(i,'street index','#c69e66');
 }
 if(['land-use','buildings','density'].includes(layer))for(const a of land.assignments){
  if(layer!=='density')paint(a.cell,a.use,landColors[a.use]);
  else if(a.use==='residential'){
   const k=[1500,5000,10000,20000,Infinity].findIndex(n=>a.density<n);
   paint(a.cell,['<1,500','1,500–<5,000','5,000–<10,000','10,000–<20,000','20,000+'][k],
    ['#fff1be','#fdc376','#f6875d','#d34552','#8d2151'][k]);
  }
 }
 for(let i=0;i<t.cells.length;){
  const {x,y}=t.cells[i],key=keys[i];
  let length=1;
  while(x+length<t.width&&keys[i+length]===key)length++;
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(box(x,y,length,1));
  i+=length;
 }
 const legend=new Map();
 let shapes='<g shape-rendering="crispEdges">';
 for(const [key,runs] of groups){
  legend.set(key,colors.get(key));
  shapes+=path(runs.join(''),colors.get(key));
 }
 shapes+='</g>';
 let note='';
 if(layer==='buildings'){
  const plots=[],buildings=[],lanes=[];
  const metric=b=>box(b.x/m,b.y/m,b.width/m,b.height/m);
  for(const p of [...(parcels?.parcels??[]),...(nonresidential?.plots??[])]){
   plots.push(metric(p.plot));
   if(p.building)buildings.push(metric(p.building));
  }
  for(const l of parcels?.lanes??[])lanes.push(metric(l.geometry));
  if(plots.length)legend.set('plot boundary','#fff4da');
  if(buildings.length)legend.set('envelope','#422e30');
  if(lanes.length)legend.set('internal lane','#ead6b7');
  shapes+=path(plots.join(''),'none','stroke="#fff4da" stroke-width=".025"')+path(buildings.join(''),'#422e30')+path(lanes.join(''),'#ead6b7');
  if(!plots.length)note=parcels?'No feasible plots.':'Enable architecture to generate plots.';
 }
 if(layer==='density')note='Target people per residential km² before building constraints.';
 if(layer==='hydrology')note='Channels and wetlands take precedence over flood shading. Discharge and boundary continuity unresolved.';
 if(overlay||layer==='roads'){
  const lines=layout.routes.map(r=>r.points.map(([x,y],i)=>(i?'L':'M')+(x+.5)+' '+(y+.5)).join('')).join('');
  if(lines){
   legend.set('screened road',road);
   shapes+=path(lines,'none','stroke="#513930" stroke-width=".42"')+path(lines,'none','stroke="'+road+'" stroke-width=".24"');
  }else if(layer==='roads')note='No connecting road generated.';
 }
 const entries=[...legend];
 if(layer==='elevation')entries.sort(([a],[b])=>parseFloat(a)-parseFloat(b));
 return `<svg role="img" aria-label="${layer} candidate map" viewBox="0 0 ${t.width} ${t.height}" style="aspect-ratio:${t.width}/${t.height}">
 ${shapes}</svg><div class="map-legend">${entries.map(([label,color])=>`<span><i style="background:${color}"></i>${label}</span>`).join('')}</div>
 <p class="muted">${note}</p>`;
}

export function renderSandboxMap(candidate){
 const {width,height,cellMeters:m}=candidate.layout.terrain;
 const buttons=[['out','−','Zoom out'],['in','+','Zoom in'],['left','←','Pan west'],['up','↑','Pan north'],['down','↓','Pan south'],['right','→','Pan east'],['reset','Reset','Reset view']];
 return `<section class="sandbox-map" style="--map-width:${60*width/height}vh">
 <div class="map-tools"><label>Layer <select data-map-layer>${Object.entries(layers).map(([k,label])=>`<option value="${k}">${label}</option>`).join('')}</select></label>
 <label class="sandbox-check"><input type="checkbox" data-road-overlay ${candidate.layout.routes.length?'checked':'disabled'}> Roads</label>
 <div>${buttons.map(([action,symbol,label])=>`<button type="button" class="quiet-button" aria-label="${label}" title="${label}" data-map-action="${action}" ${action==='in'?'':'disabled'}>${symbol}</button>`).join('')}</div></div>
 <div class="map-scale"><span>${width*m/4} m</span>${width*m} × ${height*m} m · ${m} m/cell · N ↑</div>
 <div class="map-layer">${renderSandboxLayer(candidate,'land-use')}</div></section>`;
}

// Reuse the app's delegated events. Zoom and pan only update the viewport.
export function updateSandboxMap(map,candidate,action){
 const {width,height,cellMeters}=candidate.layout.terrain;
 const layer=map.querySelector('[data-map-layer]').value;
 const overlay=map.querySelector('[data-road-overlay]');
 const view=map.querySelector('svg').viewBox.baseVal;
 let zoom=Number(map.dataset.zoom??1),x=view.x,y=view.y;
 if(!action){
  overlay.disabled=layer==='roads'||!candidate.layout.routes.length;
  map.querySelector('.map-layer').innerHTML=renderSandboxLayer(candidate,layer,overlay.checked);
 }else if(action==='reset'){
  zoom=1;x=y=0;
 }else if(action==='in'||action==='out'){
  zoom=Math.min(32,Math.max(1,zoom*(action==='in'?2:.5)));
 }else{
  x+=({left:-1,right:1}[action]??0)*view.width/4;
  y+=({up:-1,down:1}[action]??0)*view.height/4;
 }
 // On long narrow frames, first enlarge the short axis within the available space.
 const w=Math.min(width,Math.max(width,height*.625)/zoom);
 const h=Math.min(height,Math.max(height,width/2)/zoom);
 if(action==='in'||action==='out'){
  x+=(view.width-w)/2;y+=(view.height-h)/2;
 }
 x=Math.min(width-w,Math.max(0,x));
 y=Math.min(height-h,Math.max(0,y));
 map.dataset.zoom=zoom;
 const svg=map.querySelector('svg');
 svg.setAttribute('viewBox',[x,y,w,h].join(' '));
 svg.style.aspectRatio=w+'/'+h;
 map.style.setProperty('--map-width',60*w/h+'vh');
 map.querySelector('.map-scale span').textContent=Number((w*cellMeters/4).toFixed(3))+' m';
 const limits={left:x===0,right:x===width-w,up:y===0,down:y===height-h,in:zoom===32,out:zoom===1,reset:zoom===1};
 for(const button of map.querySelectorAll('[data-map-action]'))button.disabled=limits[button.dataset.mapAction];
}
