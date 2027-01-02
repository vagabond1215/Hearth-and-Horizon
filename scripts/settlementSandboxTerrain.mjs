// Independent sandbox terrain; no canonical geography or hydrological simulation.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function hash(seed,x,y){let n=(seed^Math.imul(x,374761393)^Math.imul(y,668265263))>>>0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
function noise(seed,x,y){const i=Math.floor(x),j=Math.floor(y),smooth=t=>t*t*(3-2*t),u=smooth(x-i),v=smooth(y-j),mix=(a,b,t)=>a+(b-a)*t;return mix(mix(hash(seed,i,j),hash(seed,i+1,j),u),mix(hash(seed,i,j+1),hash(seed,i+1,j+1),u),v);}
export function generateSandboxTerrain({seed,width,height,cellMeters,baseElevationMeters,reliefMeters,moisture,coast=false}){
 if(!Number.isInteger(seed)||seed<0||seed>0xffffffff||![width,height].every(v=>Number.isInteger(v)&&v>=8&&v<=128)||!Number.isFinite(cellMeters)||cellMeters<5||cellMeters>100||!Number.isFinite(baseElevationMeters)||baseElevationMeters<1||baseElevationMeters>4000||!Number.isFinite(reliefMeters)||reliefMeters<0||reliefMeters>1000||!Number.isFinite(moisture)||moisture<0||moisture>1||typeof coast!=='boolean')throw Error('Invalid sandbox terrain configuration');
 const shore=y=>width*(.72+.12*(noise(seed^71,0,y/12)-.5));
 const elevation=(x,y)=>{
  const e=baseElevationMeters+reliefMeters*(.7*(noise(seed,x/18,y/18)-.5)+.3*(noise(seed^53,x/6,y/6)-.5));
  if(!coast)return e;
  const distance=shore(y)-x;
  return distance<=0?distance*cellMeters*.1:Math.max(.1,e)*clamp(distance/5,0,1);
 };
 const cells=[];
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const e=elevation(x,y),sea=coast&&x>=shore(y),dx=(elevation(x+1,y)-elevation(x-1,y))/(2*cellMeters),dy=(elevation(x,y+1)-elevation(x,y-1))/(2*cellMeters);
  const slope=Math.atan(Math.hypot(dx,dy))*180/Math.PI,m=clamp(moisture+.3*(noise(seed^311,x/12,y/12)-.5),0,1);
  const flood=coast&&!sea&&e<2&&shore(y)-x<3;
  const kind=sea?'sea':slope>=30?'cliff':slope>=15?'hillside':e>=45?'upland':m>.6?'woodland':'lowland';
  const suitability=sea||flood||slope>=22?0:Math.round(clamp(100-slope*2.5-m*22,0,100));
  cells.push({x,y,elevation:+e.toFixed(2),slope:+slope.toFixed(2),moisture:+m.toFixed(3),kind,flood,suitability});
 }
 return {version:1,kind:'development-sandbox-terrain',seed,width,height,cellMeters,cells,canonical:false,legalEdge:false,diagnostics:{hydrology:'unresolved',floodModel:coast?'provisional-coastal-screen':'not-modeled'}};
}
