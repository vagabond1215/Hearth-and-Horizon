export function landUse(sp,f,m,profiles){
 if([sp,f,m].some(a=>a.canonical!==false||a.seed!==sp.seed||a.alignment!==sp.alignment))throw Error("Mismatched candidates");
 const sectors=new Map(sp.sectors.map(a=>[a.id,a])),parcels=new Map(f.parcels.map(a=>[a.id,a]));
 const uses={"commercial":"commercial","workshop-commercial":"artisan","market-open-space":"public-space","industrial-yard":"industrial","freight-staging-yard":"transportation","threshold-forecourt":"public-space"};
 const plots=m.plots.map(p=>{const sector=sectors.get(p.sectorId),q=parcels.get(p.id);if(!sector||!q)throw Error("Missing source");return {plotId:p.id,sectorId:p.sectorId,primary:uses[p.use]??null,secondary: p.use==="workshop-commercial"?["commercial"]:[],status:uses[p.use]?"source-supported-candidate":"unassigned",cells:p.cells,legalEdge:false}});
 return {kind:"development-settlement-land-use",canonical:false,legalEdge:false,seed:sp.seed,alignment:sp.alignment,profiles:sp.districts.map(d=>({districtId:d.id,...profiles[d.id],status:"proposed"})),plots,agriculture:{status:"unresolved",reason:"Dry land alone does not establish farm suitability or ownership"},interiors:{status:"separate",reason:"Foundry Hall is not an outdoor district"}};
}
