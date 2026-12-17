// Read-only development audit: reports authored evidence, never grants resources.
export function auditResourceEvidence({places,sources,populations,species,items,processes,lootTables,shops,pois,routes}){
 const index=(rows)=>new Map(rows.map(r=>[r.id,r]));
 const byPlace=index(places),bySpecies=index(species),byItem=index(items),byPoi=index(pois);
 const regions=new Map(),itemEvidence=new Map();
 const region=id=>{const p=byPlace.get(id),name=p?.region??'Unresolved place';if(!regions.has(name))regions.set(name,{region:name,places:new Set(),biomeTags:new Set(),sources:[],populations:[],shops:[],routes:new Set()});const a=regions.get(name);a.places.add(id);return a;};
 const evidence=id=>{if(!itemEvidence.has(id))itemEvidence.set(id,{itemId:id,name:byItem.get(id)?.name??null,gathering:[],recovery:[],recipes:[],recipeUses:[],vendors:[]});return itemEvidence.get(id);};
 for(const p of places)region(p.id);
 for(const i of items)evidence(i.id);
 for(const s of sources){const a=region(s.placeId);for(const tag of s.biomeTags??[])a.biomeTags.add(tag);a.sources.push({id:s.id,itemId:s.outputItemId,type:s.type,placeId:s.placeId,action:s.action});evidence(s.outputItemId).gathering.push(s.id);}
 for(const p of populations){const a=region(p.placeId);for(const tag of p.biomeTags??[])a.biomeTags.add(tag);a.populations.push({id:p.id,speciesId:p.speciesId,name:bySpecies.get(p.speciesId)?.name??null,placeId:p.placeId});}
 for(const p of processes){for(const o of p.outputs??[])evidence(o.itemId).recipes.push(p.id);for(const i of p.inputs??[])evidence(i.itemId).recipeUses.push(p.id);}
 for(const t of lootTables)for(const d of t.drops??[])evidence(d.id).recovery.push(t.id);
 for(const s of shops){const poi=byPoi.get(s.poiId);if(poi)region(poi.placeId).shops.push(s.poiId);for(const i of s.items??[])evidence(i.id).vendors.push(s.poiId);}
 for(const route of routes)for(const stop of route.stops??[])region(stop.placeId).routes.add(route.id);
 const sorted=a=>[...a].sort();return {regions:[...regions.values()].sort((a,b)=>a.region.localeCompare(b.region)).map(r=>({...r,places:sorted(r.places),biomeTags:sorted(r.biomeTags),routes:sorted(r.routes)})),items:[...itemEvidence.values()].sort((a,b)=>a.itemId.localeCompare(b.itemId)),limitations:['Catalog evidence only: does not prove legal access, commodity volumes, recipe reachability, operating capacity or household sufficiency.','Biome tags are source and population habitats, not region-wide climate classifications.','Loot records are evidence of recovery definitions, not proof of encounter availability.','Vendor listings are not proof of sustainable local production.']};
}
