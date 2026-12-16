// Practical development road candidates; detailed engineering remains diagnostic.
import {searchContinuousRoad,roundRoad,inspectCorridor} from './engineeredRoadPilot.mjs';
import {inspectAlignment} from './roadAlignmentPilot.mjs';
export const roadClasses=Object.freeze({
 freight:Object.freeze({preferredGrade:8,maxGrade:15,widthMeters:3,radii:[12,6,3]}),
 local:Object.freeze({preferredGrade:10,maxGrade:20,widthMeters:2,radii:[8,4,2]}),
 pack:Object.freeze({preferredGrade:15,maxGrade:28,widthMeters:1,radii:[4,2,1]})
});
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export function practicalRoad(t,start,end,roadClass='freight'){
 const p=roadClasses[roadClass];if(!p)throw Error('Unknown road class');
 const options={maxGrade:p.maxGrade,preferredGrade:p.preferredGrade};
 const route=searchContinuousRoad(t,start,end,options);
 if(!route)return {status:'construction-or-relocation-needed',roadClass};
 const points=route.points,knots=[points[0]];
 // Greedy line-of-sight shortcuts: keep elevation reversals and grades bounded.
 for(let i=0;i<points.length-1;){let j=Math.min(i+12,points.length-1);
 for(;j>i+1;j--){const direct=inspectAlignment(t,[points[i],points[j]],options);if(!direct)continue;
 const prior=inspectAlignment(t,points.slice(i,j+1),options);
 if(direct.ascent+direct.descent<=prior.ascent+prior.descent+.5&&direct.gradeDeviation<=prior.gradeDeviation+2)break;}
 knots.push(points[j]);i=j;}
 const compact=[knots[0]];for(let i=1;i<knots.length-1;i++){const a=knots[i-1],b=knots[i],c=knots[i+1];if(Math.abs((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]))>1e-8)compact.push(b);}compact.push(knots.at(-1));
 const check=pts=>inspectCorridor(t,pts,{maxGrade:p.maxGrade,widthMeters:p.widthMeters,stepMeters:1});
 let chosen=null;
 for(const r of p.radii){const rounded=roundRoad(compact,t.cellMeters,r,1);if(!rounded)continue;const metrics=check(rounded.points);if(metrics){chosen={points:rounded.points,metrics,radiusMeters:r,arcs:rounded.arcs};break;}}
 if(!chosen){for(const candidate of [compact,points]){const metrics=check(candidate);if(metrics){chosen={points:candidate,metrics,radiusMeters:null,arcs:[]};break;}}}
 if(!chosen)return {status:'construction-or-relocation-needed',roadClass,route};
 const direct=length(points[0],points.at(-1))*t.cellMeters;
 const warnings=[];if(chosen.metrics.maxGrade>p.preferredGrade)warnings.push('steeper-than-preferred');if(chosen.radiusMeters===null)warnings.push('unrounded-turns');if(chosen.metrics.length/direct>2.5)warnings.push('long-detour');
 // No implicit access grants: a candidate is not a built road.
 return {status:'development-candidate',roadClass,...chosen,detourRatio:chosen.metrics.length/direct,warnings};
}
export function practicalBrasshaven(coast){
 return coast.routes.map((r,i)=>({from:r.from,to:r.to,...practicalRoad(coast.terrain,r.cells[0],r.cells.at(-1),i===2?'local':'freight')}));
}
export function renderPracticalRoads(coast,roads){
 const t=coast.terrain,colors={sea:'#789ba8',river:'#789ba8',wetland:'#758f78',cliff:'#77786d',hillside:'#a3a184',upland:'#788665',woodland:'#879b70',lowland:'#b9bf96'};
 const point=p=>[20+(p[0]+.5)*5,45+(p[1]+.5)*5];
 const cells=t.cells.map(c=>'<rect x="'+(20+c.x*5)+'" y="'+(45+c.y*5)+'" width="5.1" height="5.1" fill="'+colors[c.kind]+'"/>').join('');
 const lines=roads.filter(r=>r.status==='development-candidate').map(r=>'<polyline points="'+r.points.map(p=>point(p).join(',')).join(' ')+'" fill="none" stroke="#6c5840" stroke-width="4" stroke-linejoin="round"/><polyline points="'+r.points.map(p=>point(p).join(',')).join(' ')+'" fill="none" stroke="#f4e1b5" stroke-width="2.5" stroke-linejoin="round"/>').join('');
 const labels=coast.anchors.map(a=>{const [x,y]=point([a.cell%t.width,Math.floor(a.cell/t.width)]);return '<circle cx="'+x+'" cy="'+y+'" r="3" fill="#78482e"/><text x="'+(x+4)+'" y="'+(y-5)+'" font-size="10" fill="#26352b" stroke="#e8e2c9" stroke-width="2" paint-order="stroke">'+a.id.replace('brasshaven-','')+'</text>'}).join('');
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 550 560"><rect width="550" height="560" fill="#e8e2c9"/><text x="20" y="28" font-size="20" font-family="serif">BRASSHAVEN · PRACTICAL ROAD CANDIDATES</text>'+cells+lines+labels+'<text x="20" y="545" font-size="11">Seed '+coast.seed+' · development only · '+roads.filter(r=>r.status==='development-candidate').length+'/5 candidate routes</text></svg>';
}
