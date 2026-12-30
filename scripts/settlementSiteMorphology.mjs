import {deriveSiteEvidence} from './settlementSiteInput.mjs';
// Candidate morphology only. Explicit raster evidence is not legal connectivity.
export function selectSiteMorphology(site){
 const e=deriveSiteEvidence(site);
 if(e.status==='invalid')return e;
 const invalid=reason=>({...e,status:'invalid',errors:[reason]});
 for(const key of ['crossings','landings','junctions'])if(site[key]!==undefined&&!Array.isArray(site[key]))return invalid('invalid '+key);
 const land=new Set(e.buildable), w=site.frame.width;
 const adjacent=(a,b)=>Math.abs(a%w-b%w)+Math.abs(Math.floor(a/w)-Math.floor(b/w))===1;
 const water=new Map(site.water.map(v=>[v.id,v]));
 const candidates=[],rejected=[];
 const add=(family,ids)=>candidates.push({family,evidenceIds:ids});
 const reject=(id,reason)=>rejected.push({id,reason});
 const component=i=>e.components.findIndex(c=>c.includes(i));
 const ids=new Set([...site.water,...site.approaches,...site.protected,...site.anchors].map(v=>v.id));
 for(const v of [...(site.crossings??[]),...(site.landings??[]),...(site.junctions??[])]){
  if(!v||typeof v.id!=='string'||!v.id.trim()||ids.has(v.id))return {...e,status:'invalid',errors:['invalid or duplicate opportunity ID']};
  ids.add(v.id);
 }
 for(const c of site.crossings??[]){
  const feature=water.get(c.waterId),p=c.cells;
  if(feature?.kind!=='river'||!Array.isArray(p)||p.length<3||new Set(p).size!==p.length||!land.has(p[0])||!land.has(p.at(-1))||component(p[0])===component(p.at(-1))||!p.slice(1,-1).some(i=>feature.cells.includes(i))||!p.slice(1,-1).every(i=>feature.cells.includes(i)||(site.cells[i]?.valid&&site.cells[i].flood&&['wetland','lowland','woodland','upland','hillside'].includes(site.cells[i].kind)&&!site.water.some(v=>v.cells.includes(i))))||!p.slice(1).every((i,k)=>adjacent(p[k],i))||p.some(i=>site.protected.some(v=>v.cell===i)||site.anchors.some(v=>v.cell===i))||!['surveyed-candidate','native-pilot-candidate'].includes(c.evidence)){
   reject(c.id,'crossing evidence insufficient');continue;
  }
  add('river-crossing',[c.id,c.waterId]);
 }
 for(const l of site.landings??[]){
  const feature=water.get(l.waterId);
  if(!feature||!['coast','lake'].includes(feature.kind)||!land.has(l.landCell)||!feature.cells.includes(l.waterCell)||!adjacent(l.landCell,l.waterCell)||l.sheltered!==true||l.evidence!=='surveyed-candidate'){
   reject(l.id,'landing evidence insufficient');continue;
  }
  add('waterfront',[l.id,l.waterId]);
 }
 const approaches=new Map(site.approaches.filter(a=>e.approaches.some(b=>b.id===a.id&&b.status==='candidate')).map(a=>[a.id,a]));
 for(const j of site.junctions??[]){
  const paths=j.paths;
  if(!land.has(j.cell)||!Array.isArray(paths)||paths.length<2||!paths.every(p=>p&&approaches.has(p.approachId)&&Array.isArray(p.cells)&&p.cells[0]===approaches.get(p.approachId).cell&&p.cells.at(-1)===j.cell&&p.cells.every(i=>land.has(i))&&p.cells.slice(1).every((i,k)=>adjacent(p.cells[k],i)))||new Set(paths.map(p=>approaches.get(p.approachId).routeId)).size<2){
   reject(j.id,'junction evidence insufficient');continue;
  }
  add('crossroads',[j.id,...paths.map(p=>p.approachId)]);
 }
 for(const a of approaches.values())if(!candidates.some(c=>c.family==='linear'&&c.evidenceIds.includes(a.routeId)))add('linear',[a.routeId]);
 if(site.purpose==='farming'&&e.buildable.some(i=>site.cells[i].slope<9&&site.cells[i].moisture>=.33&&site.cells[i].kind!=='woodland'))add('dispersed-agricultural',[]);
 if(e.buildable.length&&e.buildable.length<site.cells.length/2)add('terrain-constrained',[]);
 return {...e,status:candidates.length?'candidate':'unresolved',candidates,rejected,selected:null};
}
