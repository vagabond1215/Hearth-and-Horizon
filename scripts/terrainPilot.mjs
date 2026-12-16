// Original development-time terrain fixture. No runtime or canonical elevation claims.
// Elevation in illustrative meters; horizontal samples are 10 m apart.
// A coastal upland profile with a deliberately graded river and protected wetlands.
const N=96, CELL=10;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
function hash(seed,x,y){let n=(seed^Math.imul(x,374761393)^Math.imul(y,668265263))>>>0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295}
function noise(seed,x,y){const i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j);return mix(mix(hash(seed,i,j),hash(seed,i+1,j),u),mix(hash(seed,i,j+1),hash(seed,i+1,j+1),u),v)}
function relief(seed,x,y){return (noise(seed,x/22,y/22)-.5)*16+(noise(seed^73,x/9,y/9)-.5)*6}
function coast(seed,y){return 79+5*Math.sin(y/13)+3*(noise(seed,5,y/19)-.5)}
function channel(seed,x){return 34+9*Math.sin(x/19)+4*(noise(seed^91,x/24,1)-.5)}
function rawElevation(seed,x,y){
    const shore=coast(seed,y);
    const hill=92*Math.exp(-((x-15)**2/420+(y-15)**2/480));
    const ridge=47*Math.exp(-((x-23)**2/300+(y-76)**2/360));
    let e=9+(shore-x)*.38+hill+ridge+relief(seed,x,y);
    // Engineered profile for this pilot, not a fluid/drainage simulation.
    const r=Math.abs(y-channel(seed,x)),bed=5.8-.065*x;
    e=mix(bed,e,smooth(clamp((r-1.6)/8,0,1)));
    if(x>=shore)e=-1-(x-shore)*.65;
    return e;
}
export function generateTerrainPilot(seed=5905836){
    if(!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff)throw Error('Invalid seed');
    const cells=[];
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
        const elevation=rawElevation(seed,x,y),shore=coast(seed,y),r=Math.abs(y-channel(seed,x));
        const sea=x>=shore,river=!sea&&r<=1.6;
        const dx=(rawElevation(seed,x+1,y)-rawElevation(seed,x-1,y))/(2*CELL),dy=(rawElevation(seed,x,y+1)-rawElevation(seed,x,y-1))/(2*CELL);
        const slope=Math.atan(Math.hypot(dx,dy))*180/Math.PI;
        const moisture=clamp(.28+.4*noise(seed^311,x/16,y/16)+.32*Math.exp(-r/5)+.25*Math.exp(-Math.abs(shore-x)/5),0,1);
        const flood=!sea&&!river&&(r<5||shore-x<4)&&elevation<12;
        const wetland=!sea&&!river&&((flood&&moisture>.55)||(elevation<12&&moisture>.76));
        const kind=sea?'sea':river?'river':wetland?'wetland':slope>=30?'cliff':slope>=15?'hillside':elevation>=45?'upland':moisture<.47?'woodland':'lowland';
        const blocked=sea||river||wetland||flood||slope>=22;
        const suitability=blocked?0:Math.round(clamp(100-slope*2.5-moisture*22,0,100));
        cells.push({x,y,elevation:+elevation.toFixed(2),slope:+slope.toFixed(2),moisture:+moisture.toFixed(3),kind,flood,suitability});
    }
    const result={version:1,kind:'development-terrain-fixture',seed,width:N,height:N,cellMeters:CELL,profile:'coastal upland and river corridor (provisional)',cells};
    validateTerrainPilot(result);return result;
}
export function validateTerrainPilot(m){
    if(m.width!==N||m.height!==N||m.cells.length!==N*N||m.cellMeters!==CELL)throw Error('Invalid terrain dimensions');
    for(const [i,c] of m.cells.entries()){
        if(c.x!==i%N||c.y!==Math.floor(i/N)||![c.elevation,c.slope,c.moisture,c.suitability].every(Number.isFinite)||c.moisture<0||c.moisture>1||c.slope<0||c.slope>90||c.suitability<0||c.suitability>100)throw Error('Invalid terrain sample');
        if((['sea','river','wetland','cliff'].includes(c.kind)||c.flood)&&c.suitability!==0)throw Error('Unsafe buildable cell');
    }
    for(const kind of ['sea','river','wetland','lowland','upland'])if(!m.cells.some(c=>c.kind===kind))throw Error('Missing terrain '+kind);
    // Verify the river's designated centerline reaches the sea without gaps.
    for(let x=0;x<N;x++){const y=Math.round(channel(m.seed,x)),c=m.cells[y*N+x];if(c.kind!=='river'&&c.kind!=='sea')throw Error('Broken river centerline')}
    return true;
}
export function renderTerrainPilot(m,mode='terrain'){
    if(!['terrain','suitability','elevation'].includes(mode))throw Error('Invalid layer');
    const palette={sea:'#789ba8',river:'#789ba8',wetland:'#758f78',cliff:'#77786d',hillside:'#a3a184',upland:'#788665',woodland:'#879b70',lowland:'#b9bf96'};
    const fill=c=>['sea','river'].includes(c.kind)?palette[c.kind]:mode==='suitability'?(c.suitability===0?'#aa7868':c.suitability>=65?'#739770':'#c7b17a'):mode==='elevation'?['#d1ccaa','#b8bd96','#9ca77e','#82916e','#6d7e60','#53654f'][clamp(Math.floor(c.elevation/18),0,5)]:palette[c.kind];
    const scale=5,grid=m.cells.map(c=>'<rect x="'+(c.x*scale)+'" y="'+(c.y*scale)+'" width="5.1" height="5.1" fill="'+fill(c)+'"/>').join('');
    // Draw contour segments on cell boundaries, not a smoothed contour solver.
    const contours=[];
    if(mode!=='suitability')for(const c of m.cells){if(['sea','river'].includes(c.kind))continue;for(const [dx,dy] of [[1,0],[0,1]]){if(c.x+dx>=N||c.y+dy>=N)continue;const b=m.cells[(c.y+dy)*N+c.x+dx];if(['sea','river'].includes(b.kind)||Math.floor(c.elevation/10)===Math.floor(b.elevation/10))continue;const x=(c.x+dx)*scale,y=(c.y+dy)*scale;contours.push('<path d="M'+x+' '+y+'l'+(dy*scale)+' '+(dx*scale)+'" stroke="#485646" stroke-width=".4" opacity=".5"/>')}}
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 690 560"><rect width="690" height="560" fill="#e5e0cd"/><text x="20" y="29" font-family="serif" font-size="21" fill="#303d34">BRASSHAVEN · '+mode.toUpperCase()+'</text><g transform="translate(20 45)">'+grid+contours.join('')+'</g><text x="520" y="70" font-size="13" font-weight="bold" fill="#303d34">DEVELOPMENT PILOT</text>'+ (mode==='suitability'?[['#739770','Suitable'],['#c7b17a','Constrained'],['#aa7868','Excluded'],['#789ba8','Water']]:mode==='elevation'?[['#d1ccaa','0–18 m'],['#b8bd96','18–36 m'],['#9ca77e','36–54 m'],['#82916e','54–72 m'],['#6d7e60','72–90 m'],['#53654f','90+ m'],['#789ba8','Water']]:Object.entries(palette).map(([k,v])=>[v,k])).map(([color,label],i)=>'<rect x="520" y="'+(90+i*23)+'" width="15" height="15" fill="'+color+'"/><text x="543" y="'+(102+i*23)+'" font-size="12" fill="#303d34">'+label+'</text>').join('')+'<text x="520" y="330" font-size="11" fill="#303d34">Seed '+m.seed+'</text><text x="520" y="350" font-size="11" fill="#303d34">960 × 960 m</text><text x="520" y="370" font-size="11" fill="#303d34">10 m samples</text><text x="20" y="545" font-size="11" fill="#303d34">Provisional geography only · no settlement or canonical terrain assignment</text></svg>';
}
