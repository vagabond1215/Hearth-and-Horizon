import {generateBrasshavenDistrictPilot,validateBrasshavenDistrictPilot,renderBrasshavenDistrictPilot} from './brasshavenDistrictPilot.mjs';
// Development projection only. Grid addresses remain authoritative; physical
// samples are candidate approaches, not buildings, permissions or travel targets.
const N=96,interior='brasshaven-foundry-hall',market='brasshaven-market-ring';
const coordKey=c=>c.x+','+c.y;
const xy=i=>[i%N,Math.floor(i/N)];
function derive(d,canonical,services){
    const places=new Map(canonical.places.map(p=>[p.id,p])),owners=new Map(d.sectors.flatMap(s=>s.routeCells.map(i=>[i,s.id]))),districts=new Map(d.districts.map(v=>[v.id,v]));
    const sectors=new Map(d.sectors.map(s=>[s.id,s]));
    const address=(placeId,coordinate,cell)=>({placeId,coordinate,sectorId:owners.get(cell),cell,space:'outdoor-approach'});
    const indoor=(placeId,coordinate)=>({placeId,coordinate,space:'interior-grid',sectorId:null,cell:null});
    const portalFor=(a,b)=>d.portals.find(p=>(p.from===a&&p.to===b)||(p.from===b&&p.to===a));
    function endpoint(link,placeId){
        const p=portalFor(link.from,link.to);if(!p)throw Error('Missing canonical portal');
        const coordinate=placeId===link.from?link.departFrom:link.arriveAt;
        if(placeId===interior)return indoor(placeId,coordinate);
        if(!districts.has(placeId))return {placeId,coordinate,space:'external-grid',sectorId:null,cell:null};
        const cell=p.from===placeId?p.fromCell:p.toCell;
        if(sectors.get(owners.get(cell))?.districtId!==placeId)throw Error('Portal ownership mismatch');
        return address(placeId,coordinate,cell);
    }
    const connections=canonical.links.map(l=>({...l,portalId:portalFor(l.from,l.to)?.id,departure:endpoint(l,l.from),arrival:endpoint(l,l.to)}));
    const grid=[];
    for(const p of places.values()){
        const district=districts.get(p.id);
        const fixed=new Map();
        for(const c of connections)for(const a of [c.departure,c.arrival])if(a.placeId===p.id&&a.cell!==null){
            const k=coordKey(a.coordinate);if(fixed.has(k)&&fixed.get(k)!==a.cell)throw Error('Conflicting canonical coordinate');fixed.set(k,a.cell);
        }
        if(district){const k=coordKey(p.start);if(!fixed.has(k))fixed.set(k,district.anchor)}
        const cells=d.sectors.filter(s=>s.districtId===p.id).flatMap(s=>s.routeCells);
        const bounds=district?{minX:Math.min(...district.cells.map(i=>xy(i)[0])),maxX:Math.max(...district.cells.map(i=>xy(i)[0])),minY:Math.min(...district.cells.map(i=>xy(i)[1])),maxY:Math.max(...district.cells.map(i=>xy(i)[1]))}:null;
        for(let y=0;y<p.height;y++)for(let x=0;x<p.width;x++){
            const coordinate={x,y};if(!district){grid.push(indoor(p.id,coordinate));continue}
            const tx=bounds.minX+x/(p.width-1)*(bounds.maxX-bounds.minX),ty=bounds.minY+y/(p.height-1)*(bounds.maxY-bounds.minY);
            const cell=fixed.get(coordKey(coordinate))??[...cells].sort((a,b)=>Math.hypot(xy(a)[0]-tx,xy(a)[1]-ty)-Math.hypot(xy(b)[0]-tx,xy(b)[1]-ty)||a-b)[0];
            grid.push(address(p.id,coordinate,cell));
        }
    }
    const lookup=(placeId,coordinate)=>{const a=grid.find(a=>a.placeId===placeId&&coordKey(a.coordinate)===coordKey(coordinate));if(!a)throw Error('Missing grid mapping');return a};
    const pois=canonical.pois.map(p=>({...p,placement:lookup(p.placeId,p.coordinate),facilityIds:services.facilities.filter(f=>f.poiId===p.id).map(f=>f.id)}));
    // Authored mine gate has a different canonical grid coordinate from the
    // travel exit. Retain both, explicitly link the gate to the threshold.
    for(const p of pois)if(p.id==='poi-bastok-mines-zeruhn-gate')p.relatedPortalId=portalFor(p.placeId,'deepvein-mine').id;
    const markers=connections.filter(c=>places.has(c.from)).map(c=>({id:'connection-'+c.id,connectionId:c.id,placeId:c.from,coordinate:c.departFrom,placement:c.departure,portalId:c.portalId}));
    const stops=services.regionalStops.map(s=>({...s,placement:s.coordinate?lookup(s.placeId,s.coordinate):null,status:s.coordinate?'provisional-grid-approach':'unresolved-coordinate'}));
    return {grid,pois,connections,markers,stops};
}
export function generateBrasshavenPlacementPilot(canonical,services,seed=5905836){
    const district=generateBrasshavenDistrictPilot(seed),m={version:1,kind:'development-brasshaven-placement',seed,district,...derive(district,canonical,services)};validateBrasshavenPlacementPilot(m,canonical,services);return m;
}
export function validateBrasshavenPlacementPilot(m,canonical,services){
    validateBrasshavenDistrictPilot(m.district);
    const e=derive(m.district,canonical,services);
    for(const k of Object.keys(e))if(JSON.stringify(m[k])!==JSON.stringify(e[k]))throw Error('Placement differs from canonical projection: '+k);
    if(m.grid.length!==91||m.pois.length!==19||m.connections.length!==10||m.markers.length!==8||m.stops.length!==3)throw Error('Incomplete inventory');
    const ids=new Set(m.pois.map(p=>p.id));if(ids.size!==19||[...services.facilities,...services.shops,...services.guilds].some(f=>!ids.has(f.poiId)))throw Error('Missing service association');
    return true;
}
export function renderBrasshavenPlacementPilot(m){
    const base=renderBrasshavenDistrictPilot(m.district).replace('BRASSHAVEN · DISTRICT PILOT','BRASSHAVEN · POI APPROACHES');
    const groups=new Map();for(const p of m.pois){const i=p.placement.cell;if(i===null)continue;groups.set(i,(groups.get(i)??0)+1)}
    const points=[...groups].map(([i,n])=>{const [x,y]=xy(i),a=22.5+x*5,b=47.5+y*5;return '<circle cx="'+a+'" cy="'+b+'" r="4" fill="#4f6259" stroke="#fff"/><text x="'+a+'" y="'+(b+2.5)+'" text-anchor="middle" font-size="6" fill="#fff">'+n+'</text>'}).join('');
    return base.replace('</svg>',points+'</svg>');
}
