// Isolated development preview. No game state, storage, clock or action dispatch.
const names={'brasshaven-market-ring':'Market Ring','brasshaven-delvers-ward':'Delvers’ Ward','brasshaven-iron-quay':'Iron Quay','brasshaven-foundry-hall':'Foundry Hall'};
const address=p=>p.placeId+':'+p.coordinate.x+','+p.coordinate.y;
export function previewKnowledge(spatial,profile='arrival'){
 const current=spatial.grid.find(g=>g.placeId==='brasshaven-market-ring'&&g.coordinate.x===2&&g.coordinate.y===2);
 const sector=current.sectorId;
 const adjacent=spatial.sectorPortals.filter(p=>p.from===sector||p.to===sector).map(p=>p.from===sector?p.to:p.from).filter(id=>spatial.sectors.find(s=>s.id===id).districtId===current.placeId);
 const expanded=profile==='acquainted';
 const poi=spatial.pois.find(p=>p.name==='Dessa Rivet');
 return {current, districts:[current.placeId],sectors:[sector,...(expanded?adjacent:[])],streets:expanded?[sector,...adjacent]:[sector],poiIds:expanded?[poi.id]:[],identityIds:[],occupationIds:expanded?[poi.id]:[],routeIds:[]};
}
export function projectPreview(spatial,detail,k){
 const current=k.current;
 const districts=spatial.districts.filter(d=>k.districts.includes(d.id)).map(d=>({id:d.id,name:names[d.id]}));
 const sectors=spatial.sectors.filter(s=>k.sectors.includes(s.id)&&k.districts.includes(s.districtId)).map(s=>({id:s.id,districtId:s.districtId,cells:s.cells}));
 const known=new Set(sectors.map(s=>s.id));
 const streets=spatial.sectors.filter(s=>known.has(s.id)&&k.streets.includes(s.id)).map(s=>({sectorId:s.id,cells:s.routeCells,edges:spatial.roadEdges.filter(e=>s.routeCells.includes(e.a)&&s.routeCells.includes(e.b)).map(e=>[e.a,e.b])}));
 const pois=spatial.pois.filter(p=>k.poiIds.includes(p.id)&&known.has(p.placement.sectorId)).map(p=>{
 const group=detail.groups.find(g=>g.id===address(p));
 const parcel=detail.parcels.find(v=>v.id===group?.parcelId);
 return {id:p.id,sectorId:p.placement.sectorId,cell:parcel?.cell??p.placement.cell,label:k.identityIds.includes(p.id)?p.name:k.occupationIds.includes(p.id)?'Known '+(p.typeKey==='VENDOR'?'merchant':'contact'):'Known point of interest',occupation:k.occupationIds.includes(p.id)?p.typeKey:null};
 });
 const routes=spatial.portals.filter(p=>k.routeIds.includes(p.id)&&k.districts.includes(p.from)&&k.districts.includes(p.to)).map(p=>({from:names[p.from],to:names[p.to],legalEdge:false}));
 return {current:{district:names[current.placeId],sectorId:current.sectorId,cell:current.cell},districts,sectors,streets,pois,routes,nearby:pois.filter(p=>p.sectorId===current.sectorId),area:pois};
}
export function reviewAccess(spatial,detail){
 return detail.groups.map(g=>({address:g.id,status:g.originalApproach.cell===null?'interior-retained':g.parcelId?'pedestrian-candidate':'unresolved',tenancy:'unverified',buildingScale:'unverified',freightAccess:'unverified',legalEdge:false}));
}
