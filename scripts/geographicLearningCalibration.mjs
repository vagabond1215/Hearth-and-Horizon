import {measureSettlementStreets,measureStreetApproach} from './settlementStreetMetrics.mjs';
import {buildRouteLearningComparison} from './routeLearningComparison.mjs';
import {createRouteMemory,creditRouteMemoryVisit} from '../js/text/systems/routeMemoryEngine.js';
import {localitySearchDuration} from '../js/text/systems/localityNarrative.js';

// Synthetic diagnostic only. Do not map geometry to a live memory profile.
const sourceRevision='synthetic-g6b-v1';
const round=n=>Number(n.toFixed(6));
const quantile=(counts,q)=>{let n=0;return counts.findIndex(c=>(n+=c)>=q*counts.reduce((a,b)=>a+b,0))};
function geometry(kind){
 const points={a:[0,0],b:[100,0],c:[200,0],d:[300,0],e:[400,0]},links=[['a','b'],['b','c'],['c','d'],['d','e']];
 if(['ordinary','intricate'].includes(kind)){Object.assign(points,{n:[200,-100],s:[200,100]});links.push(['c','n'],['c','s']);}
 if(kind==='intricate'){Object.assign(points,{p:[100,100],q:[300,100]});links.push(['b','p'],['p','q'],['q','d']);}
 if(kind==='partial'){points.u=[200,50];links.push(['c','u']);}
 if(kind==='long-straight')for(const p of Object.values(points))p[0]*=2;
 const graph={canonical:false,legalEdge:false,scopeId:kind,sourceRevision,coverage:kind==='partial'?'partial':'complete',
 nodes:Object.entries(points).map(([id,pointMeters])=>({id,pointMeters,levelId:'ground'})),
 segments:links.map(([fromNodeId,toNodeId],i)=>({id:'s'+i,fromNodeId,toNodeId,kind:kind==='partial'&&i===4?'unresolved':'public-street',streetId:null,centerlineMeters:[points[fromNodeId],points[toNodeId]]}))};
 const street=measureSettlementStreets(graph),approach=measureStreetApproach(graph,'a',['s0','s1','s2','s3']);
 return {id:kind,coverage:graph.coverage,measuredApproach:{lengthMeters:approach.lengthMeters,decisionNodes:approach.decisionNodes,decisionBits:round(approach.decisionBits)},completeApproachComplexity:graph.coverage==='complete'?round(approach.decisionBits):null,measuredLoops:street.measured.independentLoops,assignedProfile:null};
}
// Frozen pool analytical mirror of localityEngine's current sighted POI
// weights, purposeful retrace multiplier and ambient outcome. Not an
// evolving search simulation; no eligibility, action or memory grants.
function searchCase(id,alternatives,rank=2){
 const targetWeight=(6-rank+1)*4,alternativeWeight=alternatives*5,ambientWeight=2,total=targetWeight+alternativeWeight+ambientWeight,p=targetWeight/total;
 const expectedActions=1/p;
 const q=x=>Math.ceil(Math.log(1-x)/Math.log(1-p));
 // Mean of the existing discrete uniform explore duration range (60..180).
 const meanSeconds=Array.from({length:121},(_,i)=>localitySearchDuration('explore',(i+.5)/121)).reduce((a,b)=>a+b,0)/121;
 return {id,alternatives,visibilityRank:rank,targetWeight,alternativeWeight,ambientWeight,targetChance:round(p),alternateChance:round(alternativeWeight/total),ambientChance:round(ambientWeight/total),meanActions:round(expectedActions),medianActions:q(.5),p90Actions:q(.9),meanFictionalSeconds:round(expectedActions*meanSeconds)};
}
export function buildGeographicLearningCalibration(){
 const baseline=buildRouteLearningComparison(sourceRevision),profiles=baseline.profiles.map(p=>({...p,deterministicSample:{...p.deterministicSample,median:quantile(p.deterministicSample.counts,.5),p90:quantile(p.deterministicSample.counts,.9)}}));
 const cases=['simple','ordinary','intricate','long-straight','partial'].map(geometry);
 cases.push({id:'unknown',coverage:'unknown',measuredApproach:null,completeApproachComplexity:null,measuredLoops:null,assignedProfile:null});
 // Explicit identical business-profile control for all synthetic geometry
 // conditions; no geography-derived profile choice. Same keys and days.
 const business=profiles.find(p=>p.name==='business');
 const duplicate=createRouteMemory('g6b-duplicate','business',{basePercent:20,minimumVisits:3,guaranteedVisits:7});
 creditRouteMemoryVisit(duplicate,0);
 const reopened=JSON.parse(JSON.stringify(duplicate));
 const sameDay=creditRouteMemoryVisit(reopened,0,{rng:()=>{throw Error('Duplicate rolled')}});
 return {schema:'development-geographic-learning-calibration-v1',sourceRevision,canonical:false,legalEdge:false,
 X:{cases,profiles,identicalProfileControl:{profile:'business',caseIds:cases.map(c=>c.id),median:business.analytical.median,p90:business.analytical.p90,sampleMedian:business.deterministicSample.median,sampleP90:business.deterministicSample.p90,geometryEffect:'unmodeled'},sameDayAfterReopen:{credited:sameDay.credited,visitDays:reopened.visitDays},alreadyFamiliar:{newQualifyingDays:0,policy:'preserve-existing-familiarity'}},
 Y:{assumption:'fixed sighted eligible local POI pool, no guidance, retrace, independent draws; no state evolution or interruptions',cases:[searchCase('two-alternatives',2),searchCase('six-alternatives',6),searchCase('twelve-alternatives',12),searchCase('prominent-type',6,1),searchCase('less-visible-type',6,3)],geometryEffect:'unmodeled',physicalSightlines:'unmodeled',actualTravelTime:null},
 physicalAttachments:{B1:null,B2:null}};
}
