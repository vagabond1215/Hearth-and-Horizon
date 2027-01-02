// Candidate biome cover, independent of terrain kind and legal access.
const profiles={
 grassland:{temperature:[5,30],moisture:[.15,.8],elevation:[-100,3000]},
 'temperate-forest':{temperature:[4,24],moisture:[.4,1],elevation:[-100,2500]},
 'boreal-forest':{temperature:[-10,12],moisture:[.35,1],elevation:[-100,2500]},
 desert:{temperature:[10,45],moisture:[0,.25],elevation:[-100,3500]},
 tundra:{temperature:[-30,5],moisture:[0,1],elevation:[-100,5000]},
 'tropical-forest':{temperature:[20,40],moisture:[.65,1],elevation:[-100,1800]},
 wetland:{temperature:[-5,40],moisture:[.65,1],elevation:[-100,3000]}
};
export const SANDBOX_BIOME_IDS=Object.freeze(Object.keys(profiles));
const within=(v,r)=>v>=r[0]&&v<=r[1];
function hash(seed,x,y){let n=(seed^Math.imul(x,374761393)^Math.imul(y,668265263))>>>0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
export function composeSandboxBiomes(terrain,{weights,temperatureC,referenceElevationMeters=0}){
 if(!weights||typeof weights!=='object'||Array.isArray(weights)||!Object.keys(weights).length||Object.entries(weights).some(([k,v])=>!Object.hasOwn(profiles,k)||!Number.isFinite(v)||v<=0)||!Number.isFinite(temperatureC)||temperatureC< -50||temperatureC>50||!Number.isFinite(referenceElevationMeters))throw Error('Invalid biome configuration');
 const ids=Object.keys(weights).sort(),sum=ids.reduce((s,k)=>s+weights[k],0);
 if(!Number.isFinite(sum))throw Error('Invalid biome weights');
 const {cells,width,cellMeters,seed}=terrain;
 const land=cells.map((c,i)=>({c,i})).filter(({c})=>!['sea','lake','river'].includes(c.kind));
 const cover=Array(cells.length).fill(null),counts=Object.fromEntries(ids.map(k=>[k,0]));
 const targets=Object.fromEntries(ids.map(k=>[k,land.length*weights[k]/sum]));
 const eligibility=Object.fromEntries(ids.map(k=>[k,{eligibleCells:0,temperature:0,moisture:0,elevation:0,terrain:0}]));
 const candidates=new Map();
 for(const {c,i} of land){
  const temp=temperatureC-.0065*(c.elevation-referenceElevationMeters);
  candidates.set(i,ids.filter(k=>{
   const p=profiles[k],e=eligibility[k];
   const checks={temperature:within(temp,p.temperature),moisture:within(c.moisture,p.moisture),elevation:within(c.elevation,p.elevation),terrain:k==='wetland'?c.kind==='wetland':c.kind!=='wetland'};
   for(const key of Object.keys(checks))if(!checks[key])e[key]++;
   const ok=Object.values(checks).every(Boolean);if(ok)e.eligibleCells++;return ok;
  }));
 }
 // Scarce choices first, then seeded patches. Favor local neighbors within quota.
 const ordered=land.map(v=>({...v,rank:hash(seed,Math.floor(v.i%width/6),Math.floor(Math.floor(v.i/width)/6))})).sort((a,b)=>candidates.get(a.i).length-candidates.get(b.i).length||a.rank-b.rank||a.i-b.i);
 const neighbors=i=>[i%width>0?i-1:-1,i%width<width-1?i+1:-1,i-width,i+width].filter(j=>j>=0&&j<cells.length);
 for(const {i} of ordered){
  const eligible=candidates.get(i);if(!eligible.length)continue;
  const withinQuota=eligible.filter(k=>counts[k]<Math.ceil(targets[k]));
  const choices=withinQuota.length?withinQuota:eligible;
  const score=k=>neighbors(i).filter(j=>cover[j]===k).length*2+(targets[k]-counts[k])/Math.max(1,targets[k])+hash(seed^Math.imul(ids.indexOf(k)+1,7919),Math.floor(i%width/6),Math.floor(Math.floor(i/width)/6));
  choices.sort((a,b)=>score(b)-score(a)||a.localeCompare(b));
  const k=choices[0];cover[i]=k;counts[k]++;
 }
 let sharedEdges=0,matchingEdges=0;
 for(const {i} of land)if(cover[i])for(const j of neighbors(i))if(j>i&&cover[j]){sharedEdges++;if(cover[i]===cover[j])matchingEdges++;}
 return {revision:1,canonical:false,legalEdge:false,cover,coherence:{sharedEdges,matchingEdges,matchingShare:sharedEdges?matchingEdges/sharedEdges:null},landCells:land.length,unclassifiedCells:land.length-Object.values(counts).reduce((a,b)=>a+b,0),metrics:ids.map(id=>({id,requestedShare:weights[id]/sum,realizedShare:land.length?counts[id]/land.length:0,cells:counts[id],areaM2:counts[id]*cellMeters**2,eligibility:eligibility[id],targetCells:targets[id],shortfallCells:Math.max(0,targets[id]-counts[id]),status:counts[id]?'present':'unmet'})),model:'provisional-climate-envelope'};
}
