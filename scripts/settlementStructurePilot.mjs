export function planStructures(model,frontage){
 if(model.canonical!==false||frontage.canonical!==false||model.seed!==frontage.seed||model.alignment!==frontage.alignment)throw Error("Mismatched candidates");
 const {width,cellMeters}=model.frame,byId=new Map(frontage.parcels.map(p=>[p.id,p]));
 const structures=[],openPlots=[];
 for(const p of model.plots){
 const q=byId.get(p.id);if(!q||!p.cells.includes(q.cell))throw Error("Missing frontage");
 if(!["commercial","workshop-commercial","building-use-unassigned"].includes(p.use)){openPlots.push({plotId:p.id,use:p.use,status:"no-structure-proposed"});continue}
 const [x,y]=q.access.doorPoint;
 const old=q.footprint;
 if(!old?.length){openPlots.push({plotId:p.id,use:p.use,status:"missing-footprint"});continue}
 const xs=old.map(v=>v[0]),ys=old.map(v=>v[1]);
 const horizontal=Math.abs(y-Math.min(...ys))<1e-6||Math.abs(y-Math.max(...ys))<1e-6;
 const axis=horizontal?1:0,sign=old.reduce((a,v)=>a+v[axis],0)/old.length>[x,y][axis]?1:-1;
 const span=p.use==="building-use-unassigned"?.6:.8,depth=p.use==="workshop-commercial"?.42:p.use==="commercial"?.38:.34;
 const a=horizontal?[x-span/2,y]:[x,y-span/2],b=horizontal?[x+span/2,y]:[x,y+span/2];
 const c=[...b],d=[...a];c[axis]+=sign*depth;d[axis]+=sign*depth;
 const footprint=[a,b,c,d].map(v=>v.map(n=>Number(n.toFixed(6))));
 const cx=q.cell%width,cy=Math.floor(q.cell/width);
 if(!footprint.every(([u,v])=>Math.abs(u-cx)<=.45+1e-8&&Math.abs(v-cy)<=.45+1e-8)){openPlots.push({plotId:p.id,use:p.use,status:"footprint-space-unresolved"});continue}
 const areaM2=Number((span*depth*cellMeters**2).toFixed(2));
 structures.push({id:"candidate-structure:"+p.id,plotId:p.id,entranceId:"candidate-entrance:"+p.id,use:p.use,footprint,areaM2,remainingEnvelopeM2:Number((p.areaEnvelopeM2-areaM2).toFixed(2)),occupancy:"unassigned",construction:"unbuilt-candidate",legalEdge:false});
 }
 return {kind:"development-settlement-structures",canonical:false,legalEdge:false,seed:model.seed,alignment:model.alignment,frame:model.frame,structures,openPlots};
}
