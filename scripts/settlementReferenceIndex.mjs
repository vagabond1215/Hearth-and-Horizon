const key=(p,c)=>`${p}:${c.x},${c.y}`;
export function buildReferenceIndex(sp,f,{settlementId,sourceCommit,frame,revision=1}){
 if(sp.canonical!==false||f.canonical!==false||sp.seed!==f.seed||sp.alignment!==f.alignment)throw Error("Incompatible candidate sources");
 const addresses=sp.grid.map(g=>({...g,id:key(g.placeId,g.coordinate)}));
 const model={kind:"development-settlement-reference-index",revision,canonical:false,legalEdge:false,sourceCommit,settlementId,frame,districts:sp.districts.map(d=>({id:d.id})),sectors:sp.sectors.map(a=>({id:a.id,districtId:a.districtId})),roads:sp.routes.map(a=>({id:a.id,from:a.from,to:a.to,legalEdge:false})),addresses,plots:f.parcels.map(p=>({id:p.id,sectorId:p.sectorId,cell:p.cell,status:"reservation",structureIds:[],entranceId:"candidate-entrance:"+p.id,legalEdge:false})),entrances:f.parcels.map(p=>({id:"candidate-entrance:"+p.id,plotId:p.id,roadId:p.access.routeId,roadPoint:p.access.roadPoint,doorPoint:p.access.doorPoint,status:"unapproved",legalEdge:false})),structures:[],groups:f.groups.map(g=>({id:g.id,addressId:key(g.placeId,g.coordinate),plotId:g.parcelId??null,poiIds:g.poiIds,legalEdge:false})),pois:sp.pois.map(p=>({id:p.id,addressId:key(p.placeId,p.coordinate),structureId:null})),stops:sp.stops.map(p=>({id:p.stopId,routeId:p.routeId,addressId:p.coordinate?key(p.placeId,p.coordinate):null,entranceId:null})),portals:sp.portals,issues:[]};
 validateReferenceIndex(model);return model;
}
export function validateReferenceIndex(m){
 if(m.canonical!==false||m.legalEdge!==false)throw Error("Candidate authority violation");
 const tables={};for(const name of ["districts","sectors","roads","addresses","plots","entrances","structures","groups","pois","stops","portals"]){const rows=m[name];const map=new Map();for(const row of rows){if(typeof row.id!=="string"||!row.id||map.has(row.id))throw Error("Invalid or duplicate "+name+" ID");if(row.legalEdge===true)throw Error("Candidate authority violation");map.set(row.id,row)}tables[name]=map}
 const requireRef=(name,id)=>{if(!tables[name].has(id))throw Error("Missing "+name+" reference: "+id);return tables[name].get(id)};
 const cell=c=>{if(!Number.isInteger(c)||c<0||c>=m.frame.width*m.frame.height)throw Error("Invalid cell")};
 for(const a of m.sectors)requireRef("districts",a.districtId);
 for(const a of m.addresses){if(a.id!==key(a.placeId,a.coordinate))throw Error("Address key mismatch");if(a.space==="outdoor-approach"){cell(a.cell);if(requireRef("sectors",a.sectorId).districtId!==a.placeId)throw Error("Address district mismatch")}else if(a.cell!==null||a.sectorId!==null)throw Error("Non-outdoor address has outdoor geometry")}
 for(const p of m.plots){cell(p.cell);requireRef("sectors",p.sectorId);if(requireRef("entrances",p.entranceId).plotId!==p.id)throw Error("Entrance plot mismatch");for(const id of p.structureIds)if(requireRef("structures",id).plotId!==p.id)throw Error("Structure plot mismatch")}
 for(const e of m.entrances){requireRef("plots",e.plotId);requireRef("roads",e.roadId);for(const p of [e.roadPoint,e.doorPoint])if(!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite))throw Error("Invalid entrance point")}
 for(const a of m.structures)if(!requireRef("plots",a.plotId).structureIds.includes(a.id))throw Error("Missing reciprocal structure");
 for(const g of m.groups){requireRef("addresses",g.addressId);if(g.plotId!==null)requireRef("plots",g.plotId);for(const id of g.poiIds)if(requireRef("pois",id).addressId!==g.addressId)throw Error("Group POI address mismatch")}
 for(const p of m.pois){requireRef("addresses",p.addressId);if(p.structureId!==null)requireRef("structures",p.structureId)}
 for(const p of m.stops){if(p.addressId!==null)requireRef("addresses",p.addressId);if(p.entranceId!==null)requireRef("entrances",p.entranceId)}
 return true;
}
