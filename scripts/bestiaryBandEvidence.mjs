// Development diagnostic only: region-level bands are planning bins, not player-facing gates.
export const bands=[[1,5],[6,10],[11,20],[21,40],[41,60],[61,80],[81,99]];
export function auditBestiaryBands({places,species,populations,enemies,lootTables,items,processes}){
 const byPlace=new Map(places.map(p=>[p.id,p])),bySpecies=new Map(species.map(s=>[s.id,s])),byEnemy=new Map(enemies.map(e=>[e.id,e])),byLoot=new Map(lootTables.map(t=>[t.id,t])),byItem=new Map(items.map(i=>[i.id,i]));
 const regions=new Map();
 for(const p of places)if(!regions.has(p.region))regions.set(p.region,{region:p.region,species:new Set(),habitats:new Set(),families:new Set(),bins:bands.map(([min,max])=>({min,max,templates:new Set(),families:new Set(),items:new Set()}))});
 const ranges=new Map();
 for(const pop of populations){const p=byPlace.get(pop.placeId),s=bySpecies.get(pop.speciesId);if(!p||!s)continue;const reg=regions.get(p.region);reg.species.add(s.id);reg.families.add(s.familyId);for(const tag of pop.biomeTags??[])reg.habitats.add(tag);
 if(!ranges.has(s.id))ranges.set(s.id,new Set());ranges.get(s.id).add(p.region);
 const e=byEnemy.get(s.encounterTemplateId);if(!e)continue;const bin=reg.bins.find(b=>e.level>=b.min&&e.level<=b.max);if(!bin)continue;bin.templates.add(e.id);bin.families.add(s.familyId);for(const d of byLoot.get(e.lootTableId)?.drops??[])if(byItem.has(d.id))bin.items.add(d.id);
 }
 const sorted=s=>[...s].sort();return [...regions.values()].map(r=>({region:r.region,species:sorted(r.species),families:sorted(r.families),habitats:sorted(r.habitats),regionExclusiveSpecies:sorted([...r.species].filter(id=>ranges.get(id).size===1)),bands:r.bins.map(b=>({min:b.min,max:b.max,templates:sorted(b.templates),families:sorted(b.families),items:sorted(b.items),recipeInputs:sorted([...b.items].filter(id=>processes.some(p=>p.inputs?.some(i=>i.itemId===id))))}))}));
}
