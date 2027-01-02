// G5c3 development-only land potential and production readiness.
const clamp=n=>Math.max(0,Math.min(1,n));
export function assessLandUse(c,{soilFertility=null,waterAccess=null,forageQuality=null}={}){
 if(!c||!Number.isFinite(c.slope)||!Number.isFinite(c.moisture))throw Error('Invalid terrain');
 for(const v of [soilFertility,waterAccess,forageQuality])if(v!==null&&(!Number.isFinite(v)||v<0||v>1))throw Error('Invalid land factor');
 const water=['river','sea','lake'].includes(c.kind),excluded=water||c.flood||['wetland','cliff'].includes(c.kind);
 const farm=excluded||c.slope>12?0:soilFertility===null||waterAccess===null?null:clamp(soilFertility*waterAccess*(1-c.slope/18));
 const ranch=excluded||c.slope>25?0:forageQuality===null||waterAccess===null?null:clamp(forageQuality*waterAccess*(1-c.slope/35));
 return {farmPotential:farm,ranchPotential:ranch,feature:water?'waterway':c.flood?'floodplain':c.kind,developmentOnly:true};
}
export function assessProduction({id,resource,potential,developed,capacity,access,demand,unitMargin,capitalAvailable,capitalRequired,requirements,available}){
 if(typeof id!=='string'||!id||typeof resource!=='string'||!resource||!['unknown','absent','present'].includes(potential)||typeof developed!=='boolean'||typeof access!=='boolean'||![demand,capitalAvailable,capitalRequired].every(v=>Number.isFinite(v)&&v>=0)||!Number.isFinite(unitMargin)||!capacity||!Object.keys(capacity).length||Object.values(capacity).some(v=>!Number.isFinite(v)||v<0)||!Array.isArray(requirements)||!Array.isArray(available))throw Error('Invalid production inputs');
 const missing=requirements.filter(r=>!available.includes(r));
 const blockers=[];if(potential!=='present')blockers.push('resource-'+potential);if(!access)blockers.push('access');if(!developed)blockers.push('undeveloped');if(missing.length)blockers.push('missing-capability');
 const bottleneck=Math.min(...Object.values(capacity));if(bottleneck===0)blockers.push('capacity');
 const production=blockers.length?0:Math.min(bottleneck,demand);
 const investmentBlockers=[];if(potential!=='present')investmentBlockers.push('resource-'+potential);if(demand===0||unitMargin<=0)investmentBlockers.push('economic-demand');if(capitalAvailable<capitalRequired)investmentBlockers.push('capital');if(!access)investmentBlockers.push('access');if(missing.length)investmentBlockers.push('missing-capability');
 return {id,resource,potential,developed,production,bottleneck,blockers,missing,investmentBlockers,developmentOpportunity:potential==='present'&&production<demand&&unitMargin>0,investmentReady:investmentBlockers.length===0,status:'development-only',grantsItems:false};
}
export function demonstrateLandEconomy(){
 const common={resource:'iron',potential:'present',developed:false,capacity:{labor:0,extraction:0,processing:0,transport:0},access:false,demand:100,unitMargin:3,capitalAvailable:20,capitalRequired:100,requirements:['mining','haulage'],available:[]};
 return {kind:'illustrative-land-economy',region:'Redstone Reach',biome:'dry continental upland',assumptions:'Synthetic site factors and capacity units; no new canonical deposits or farms',land:[
 {id:'river-bench',...assessLandUse({kind:'lowland',slope:3,moisture:.6},{soilFertility:.9,waterAccess:.9,forageQuality:.8})},
 {id:'dry-pasture',...assessLandUse({kind:'upland',slope:15,moisture:.3},{soilFertility:.3,waterAccess:.7,forageQuality:.8})},
 {id:'floodplain',...assessLandUse({kind:'lowland',flood:true,slope:1,moisture:.8},{soilFertility:1,waterAccess:1,forageQuality:1})},
 {id:'unassessed',...assessLandUse({kind:'lowland',slope:3,moisture:.5})}
 ],sites:[assessProduction({id:'unworked-deposit',...common}),assessProduction({...common,id:'working-mine',developed:true,capacity:{labor:80,extraction:120,processing:60,transport:40},access:true,capitalAvailable:200,available:['mining','haulage']}),assessProduction({...common,id:'unknown-deposit',potential:'unknown'})]};
}
