// Development-only regional site evidence. No movement or construction authority.
const nonempty=v=>typeof v==='string'&&v.trim().length>0;
const finite=Number.isFinite;
export function validateSiteInput(s){
 const errors=[];
 const require=(ok,msg)=>{if(!ok)errors.push(msg)};
 if(!s||typeof s!=='object')return {valid:false,errors:['missing site']};
 for(const k of ['regionId','siteId','sourceRevision','generatorRevision'])require(nonempty(s[k]),'missing '+k);
 require(Number.isSafeInteger(s.seed),'invalid seed');
 const f=s.frame;
 const frameOK=f&&Array.isArray(f.originMeters)&&f.originMeters.length===2&&f.originMeters.every(finite)&&finite(f.cellMeters)&&f.cellMeters>0&&Number.isSafeInteger(f.width)&&f.width>0&&Number.isSafeInteger(f.height)&&f.height>0&&f.axis==='x-east-y-south'&&f.sampleConvention==='cell-center';
 require(frameOK,'invalid frame');
 const n=frameOK?f.width*f.height:0;
 const index=i=>Number.isSafeInteger(i)&&i>=0&&i<n;
 require(Array.isArray(s.cells)&&s.cells.length===n,'invalid terrain coverage');
 for(const [i,c] of (Array.isArray(s.cells)?s.cells:[]).entries()){
  require(c&&typeof c.valid==='boolean'&&(!c.valid||([c.elevation,c.slope,c.moisture,c.suitability].every(finite)&&c.slope>=0&&c.moisture>=0&&c.moisture<=1&&c.suitability>=0&&c.suitability<=100&&typeof c.flood==='boolean'&&nonempty(c.kind))),'invalid cell '+i);
 }
 const ids=new Set();
 for(const key of ['water','approaches','protected','anchors']){
  require(Array.isArray(s[key]),'missing '+key);
  for(const a of Array.isArray(s[key])?s[key]:[]){
   if(!a||!nonempty(a.id)||ids.has(a.id)){errors.push('invalid or duplicate feature ID');continue}
   ids.add(a.id);
   if(key==='water'){
    require(['river','coast','lake'].includes(a.kind)&&Array.isArray(a.cells)&&a.cells.length>0&&a.cells.every(index)&&new Set(a.cells).size===a.cells.length,'invalid water '+a.id);
   }else if(key==='approaches'){
    require(nonempty(a.routeId)&&index(a.cell)&&['land','ferry','unknown'].includes(a.mode),'invalid approach '+a.id);
    if(index(a.cell)){const x=a.cell%f.width,y=Math.floor(a.cell/f.width);require(x===0||y===0||x===f.width-1||y===f.height-1,'approach not on boundary '+a.id)}
   }else require(index(a.cell),'invalid feature cell '+a.id);
  }
 }
 require(Number.isSafeInteger(s.requestedPopulation)&&s.requestedPopulation>=0,'invalid population budget');
 require(nonempty(s.purpose),'missing purpose');
 return {valid:errors.length===0,errors};
}
export function deriveSiteEvidence(s){
 const validation=validateSiteInput(s);
 if(!validation.valid)return {status:'invalid',...validation,canonical:false,legalEdge:false};
 const blocked=new Set([...s.water.flatMap(w=>w.cells),...s.protected.map(p=>p.cell),...s.anchors.map(a=>a.cell)]);
 const buildable=s.cells.flatMap((c,i)=>c.valid&&!c.flood&&c.suitability>=55&&c.slope<15&&!['sea','river','wetland','cliff'].includes(c.kind)&&!blocked.has(i)?[i]:[]);
 const land=new Set(buildable),remaining=new Set(buildable),components=[];
 const w=s.frame.width,h=s.frame.height;
 for(const start of buildable){
  if(!remaining.delete(start))continue;
  const q=[start];
  for(let k=0;k<q.length;k++){const i=q[k],x=i%w,y=Math.floor(i/w);for(const j of [x>0?i-1:-1,x<w-1?i+1:-1,y>0?i-w:-1,y<h-1?i+w:-1])if(remaining.delete(j))q.push(j)}
  components.push(q.sort((a,b)=>a-b));
 }
 const approaches=s.approaches.map(a=>({id:a.id,routeId:a.routeId,status:a.mode==='land'&&land.has(a.cell)?'candidate': 'unresolved'}));
 return {status:'candidate',canonical:false,legalEdge:false,sourceRevision:s.sourceRevision,siteId:s.siteId,buildable,components,approaches,waterIds:s.water.map(w=>w.id),protectedIds:s.protected.map(p=>p.id),anchorIds:s.anchors.map(a=>a.id)};
}
