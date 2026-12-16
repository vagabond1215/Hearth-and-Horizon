// G5c2c development fixtures: constructed access, not a runtime travel graph.
import {compareInfrastructure} from './infrastructureEconomicsPilot.mjs';
export const infrastructureTypes=Object.freeze({
 'pack-trail':{modes:['foot','pack-animal','freight'],requires:[],maxGrade:28},
 steps:{modes:['foot'],requires:['masonry'],maxGrade:100},
 ladder:{modes:['foot'],requires:['carpentry'],vertical:true},
 walkway:{modes:['foot'],requires:['carpentry'],maxGrade:15},
 terrace:{modes:[],requires:['masonry'],landWork:true},
 'retaining-wall':{modes:[],requires:['masonry'],landWork:true},
 'inclined-lift':{modes:['freight'],requires:['winch','guideway'],maxGrade:150},
 'vertical-lift':{modes:['freight'],requires:['winch','lift-frame'],vertical:true}
});
const finitePoint=p=>p&&[p.x,p.y,p.elevation].every(Number.isFinite);
export function infrastructureCandidate({id,type,from,to,capital,capacity,fixedAnnual,unitCost,terrainFeasible=false,access='restricted',operatingMinutes,payload,maintenanceDays=0}){
 const spec=infrastructureTypes[type];
 if(!spec||typeof id!=='string'||!id||!finitePoint(from)||!finitePoint(to)||![capital,capacity,fixedAnnual,unitCost,operatingMinutes,payload,maintenanceDays].every(v=>Number.isFinite(v)&&v>=0)||!['public','restricted','private'].includes(access)||maintenanceDays>365)throw Error('Invalid infrastructure candidate');
 const run=Math.hypot(to.x-from.x,to.y-from.y),rise=to.elevation-from.elevation,grade=run?100*rise/run:null;
 const geometryFeasible=spec.landWork?run>0:spec.vertical?run<=1&&Math.abs(rise)>0:run>0&&Math.abs(grade)<=spec.maxGrade;
 return {id,type,from:{...from},to:{...to},geometry:{run,rise,length:Math.hypot(run,rise),grade},modes:[...spec.modes],requires:[...spec.requires],capital,capacity,fixedAnnual,unitCost,access,operatingMinutes,payload,maintenanceDays,terrainFeasible:terrainFeasible===true&&geometryFeasible,geometryFeasible,landWork:!!spec.landWork,legalEdge:false,status:'development-candidate'};
}
export function selectInfrastructure({mode,demand,years,budget,technologies,marginPerUnit,candidates}){
 if(!['foot','pack-animal','freight'].includes(mode)||!Number.isFinite(marginPerUnit)||marginPerUnit<0||new Set(candidates.map(c=>c.id)).size!==candidates.length)throw Error('Invalid selection scenario');
 const eligible=candidates.filter(c=>!c.landWork&&c.modes.includes(mode));
 const results=compareInfrastructure({demand,years,budget,technologies,alternatives:eligible}).map(r=>{
 const netBenefit=r.delivered*marginPerUnit-r.lifecycleCost;
 const blockers=[...r.blockers];if(netBenefit<0)blockers.push('economic-return');
 return {...r,netBenefit,blockers,feasible:!blockers.length};
 }).sort((a,b)=>Number(b.feasible)-Number(a.feasible)||b.netBenefit-a.netBenefit||(a.id<b.id?-1:a.id>b.id?1:0));
 return {mode,selected:results.find(r=>r.feasible)?.id??null,results,excluded:candidates.filter(c=>!eligible.includes(c)).map(c=>c.id),status:'scenario-only'};
}
export function demonstrateInfrastructure(){
 // Illustrative local coordinates in meters and explicitly assumed site feasibility.
 const low={x:0,y:0,elevation:20},high={x:100,y:0,elevation:40},vertical={x:0,y:0,elevation:40};
 const make=(id,type,to,capital,capacity,fixedAnnual,unitCost,operatingMinutes,payload)=>infrastructureCandidate({id,type,from:low,to,capital,capacity,fixedAnnual,unitCost,operatingMinutes,payload,terrainFeasible:true});
 const candidates=[
 make('pack','pack-trail',high,100,120,30,5,15,1),
 make('steps','steps',high,180,1000,20,.2,8,1),
 make('ladder','ladder',vertical,80,100,15,.5,6,1),
 make('walkway','walkway',{x:100,y:0,elevation:25},250,1000,30,.2,5,1),
 make('terrace','terrace',high,500,0,40,0,0,0),
 make('wall','retaining-wall',high,350,0,20,0,0,0),
 make('incline','inclined-lift',high,2500,1000,180,1,4,10),
 make('vertical','vertical-lift',vertical,3500,1200,250,.8,3,12)
 ];
 const freight=candidates.filter(c=>c.id!=='vertical'||c.to.elevation===high.elevation); // vertical alternative uses a distinct landing; not the same route.
 const sameEndpoints=freight.filter(c=>c.to.x===high.x&&c.to.y===high.y&&c.to.elevation===high.elevation);
 const scenario=(mode,demand,budget,technologies,marginPerUnit)=>selectInfrastructure({mode,demand,years:5,budget,technologies,marginPerUnit,candidates:sameEndpoints});
 return {kind:'development-infrastructure-scenarios',assumptions:'Illustrative costs, capacity, technology and site feasibility; no canonical assignments',candidates,scenarios:{outpost:scenario('freight',60,500,[],10),quarry:scenario('freight',700,4000,['winch','guideway'],10),pedestrian:scenario('foot',300,500,['masonry'],3),unprofitable:scenario('freight',60,500,[],1)}};
}
