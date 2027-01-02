import {composeSandboxBiomes} from './settlementSandboxBiomes.mjs';
import {screenSandboxWetGround} from './settlementSandboxWetGround.mjs';
import {analyzeSandboxDrainage,screenSandboxRivers} from './settlementSandboxDrainage.mjs';
// Independent sandbox terrain; no canonical geography or hydrological simulation.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function hash(seed,x,y){let n=(seed^Math.imul(x,374761393)^Math.imul(y,668265263))>>>0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
function noise(seed,x,y){const i=Math.floor(x),j=Math.floor(y),smooth=t=>t*t*(3-2*t),u=smooth(x-i),v=smooth(y-j),mix=(a,b,t)=>a+(b-a)*t;return mix(mix(hash(seed,i,j),hash(seed,i+1,j),u),mix(hash(seed,i,j+1),hash(seed,i+1,j+1),u),v);}
export function generateSandboxTerrain({seed,width,height,cellMeters,baseElevationMeters,reliefMeters,moisture,coast=false,features=[],minimumCatchmentCells,minimumCatchmentAreaM2,biomeConfig=null}){
 if(!Number.isInteger(seed)||seed<0||seed>0xffffffff||![width,height].every(v=>Number.isInteger(v)&&v>=8&&v<=128)||!Number.isFinite(cellMeters)||cellMeters<5||cellMeters>100||!Number.isFinite(baseElevationMeters)||baseElevationMeters<1||baseElevationMeters>4000||!Number.isFinite(reliefMeters)||reliefMeters<0||reliefMeters>1000||!Number.isFinite(moisture)||moisture<0||moisture>1||typeof coast!=='boolean')throw Error('Invalid sandbox terrain configuration');
 if(!Array.isArray(features)||new Set(features).size!==features.length||features.some(v=>!['coast','hills','valley','lake','river','wetland'].includes(v)))throw Error('Unsupported or duplicate geographical feature');
 coast=coast||features.includes('coast');
 const selected=[...new Set([...features,...(coast?['coast']:[])])].sort();
 const lake=selected.includes('lake'),hills=selected.includes('hills'),valley=selected.includes('valley');
 const lakeX=width*(.27+.06*hash(seed,1,2)),lakeY=height*(.4+.2*hash(seed,3,4));
 const lakeRadius=(x,y)=>Math.hypot((x-lakeX)/(width*.13),(y-lakeY)/(height*.17));
 const lakeLevel=Math.max(.5,baseElevationMeters*.65);
 const shore=y=>width*(.72+.12*(noise(seed^71,0,y/12)-.5));
 const elevation=(x,y)=>{
  let e=baseElevationMeters+reliefMeters*(.7*(noise(seed,x/18,y/18)-.5)+.3*(noise(seed^53,x/6,y/6)-.5));
  if(hills)e+=Math.max(5,reliefMeters*.35)*Math.exp(-((x-width*.43)**2/(width*.18)**2+(y-height*.25)**2/(height*.22)**2));
  if(valley)e-=Math.max(3,reliefMeters*.25)*Math.exp(-(((y-height*.72)/Math.max(1,height*.12))**2));
  if(lake){const r=lakeRadius(x,y),blend=clamp((r-1)/.65,0,1);e=r<=1?lakeLevel-(1-r)*Math.max(1,cellMeters*.15):lakeLevel+Math.max(.5,e-lakeLevel)*blend;}
  if(!coast)return e;
  const distance=shore(y)-x;
  return distance<=0?distance*cellMeters*.1:Math.max(.1,e)*clamp(distance/5,0,1);
 };
 const cells=[];
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const e=elevation(x,y),sea=coast&&x>=shore(y),lakeWater=lake&&!sea&&lakeRadius(x,y)<=1,dx=(elevation(x+1,y)-elevation(x-1,y))/(2*cellMeters),dy=(elevation(x,y+1)-elevation(x,y-1))/(2*cellMeters);
  const slope=Math.atan(Math.hypot(dx,dy))*180/Math.PI,m=clamp(moisture+.3*(noise(seed^311,x/12,y/12)-.5),0,1);
  const flood=!sea&&!lakeWater&&((coast&&e<2&&shore(y)-x<3)||(lake&&lakeRadius(x,y)<1.2&&e<lakeLevel+1));
  const kind=sea?'sea':lakeWater?'lake':slope>=30?'cliff':slope>=15?'hillside':e>=45?'upland':m>.6?'woodland':'lowland';
  // Downstream consumers screen the published two-decimal slope.
  const sampledSlope=+slope.toFixed(2);
  const suitability=sea||lakeWater||flood||sampledSlope>=22?0:Math.round(clamp(100-slope*2.5-m*22,0,100));
  cells.push({x,y,elevation:+e.toFixed(2),slope:sampledSlope,moisture:+m.toFixed(3),kind,flood,suitability});
 }
 const drainage=analyzeSandboxDrainage({width,height,cellMeters,cells});
 const rivers=selected.includes('river')?screenSandboxRivers({cells,cellMeters},drainage,{minimumCatchmentCells,minimumCatchmentAreaM2}):null;
 if(rivers)for(const i of rivers.cells){cells[i].kind='river';cells[i].suitability=0;}
 const wetGround=screenSandboxWetGround({width,height,cells},{wetlands:selected.includes('wetland')});
 for(const i of wetGround.floodCells){cells[i].flood=true;cells[i].suitability=0;}
 for(const i of wetGround.wetlandCells)cells[i].kind='wetland';
 const counts=Object.fromEntries(['sea','lake','river','wetland','cliff','hillside','upland','woodland','lowland'].map(k=>[k,cells.filter(c=>c.kind===k).length]));
 const featureMetrics=Object.fromEntries([['coast','sea'],['lake','lake'],['river','river'],['wetland','wetland']].map(([feature,kind])=>[feature,{requested:selected.includes(feature),cells:counts[kind],areaM2:counts[kind]*cellMeters**2,status:counts[kind]?'present':selected.includes(feature)?'unmet':'not-requested'}]));
 for(const feature of ['hills','valley'])featureMetrics[feature]={requested:selected.includes(feature),status:selected.includes(feature)?'modifier-applied-extent-unmeasured':'not-requested',cells:null,areaM2:null};
 const biomes=biomeConfig===null?null:composeSandboxBiomes({cells,width,cellMeters,seed},biomeConfig);
 return {biomes,drainage,rivers,wetGround,version:1,kind:'development-sandbox-terrain',seed,width,height,cellMeters,cells,canonical:false,legalEdge:false,diagnostics:{features:selected,featureMetrics,terrainAreaM2:cells.length*cellMeters**2,buildableAreaM2:cells.filter(c=>c.suitability>0&&!c.flood).length*cellMeters**2,floodScreenedAreaM2:cells.filter(c=>c.flood).length*cellMeters**2,featureCells:{coast:cells.filter(c=>c.kind==='sea').length,lake:cells.filter(c=>c.kind==='lake').length},river:rivers?.status??'not-requested',hydrology:'candidate-drainage-only',wetland:wetGround.status,floodModel:'provisional-adjacent-water-screen'}};
}
