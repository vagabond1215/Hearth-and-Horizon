import { ITEM_KINDS, normalizeItem, validateItemConsumption } from './itemSchema.js';

export const EMBERWASH_PRODUCTION_ITEM_CATALOG_VERSION = 5;

const DEFINITIONS = Object.freeze({
    'item-emberwash-glasswing-flakes':item({id:'item-emberwash-glasswing-flakes',name:'Clean Glasswing Chitin Flakes',kind:ITEM_KINDS.MATERIAL,tags:['animal-product','chitin','filler','component','emberwash'],valueCoin:10,sourceId:'process-emberwash-glasswing-flakes',action:'process',sinks:['craftIngredient','processInput','trade']}),
    'item-emberwash-small-game-kit':item({id:'item-emberwash-small-game-kit',name:"Small-Game Capture Kit",kind:ITEM_KINDS.EQUIPMENT,tags:["equipment","tool","field","trapping"],valueCoin:38,sourceId:'craft-emberwash-small-game-kit',action:'craft',fieldTool:true,sinks:["equipment","trade"]}),
    'item-emberwash-cooked-hare':item({id:'item-emberwash-cooked-hare',name:"Cooked Dust Hare Portion",kind:ITEM_KINDS.CONSUMABLE,tags:["food","cooked","emberwash"],valueCoin:12,sourceId:'cook-emberwash-dust-hare',action:'craft',consumption:{mode:'direct',hazard:'none',preparation:[],notes:'Fully prepared and cooked portion.'},sinks:["consume","trade"]}),
    'item-emberwash-hare-pelt':item({id:'item-emberwash-hare-pelt',name:"Dust Hare Pelt",kind:ITEM_KINDS.MATERIAL,tags:["animal-product","component","emberwash"],valueCoin:9,sourceId:'cook-emberwash-dust-hare',action:'craft',sinks:["processInput","craftIngredient","trade"]}),
    'item-emberwash-cooked-quail':item({id:'item-emberwash-cooked-quail',name:"Cooked Quail Portion",kind:ITEM_KINDS.CONSUMABLE,tags:["food","cooked","emberwash"],valueCoin:14,sourceId:'cook-emberwash-washrunner-quail',action:'craft',consumption:{mode:'direct',hazard:'none',preparation:[],notes:'Fully prepared and cooked portion.'},sinks:["consume","trade"]}),
    'item-emberwash-quail-feathers':item({id:'item-emberwash-quail-feathers',name:"Washrunner Feather Bundle",kind:ITEM_KINDS.MATERIAL,tags:["animal-product","component","emberwash"],valueCoin:4,sourceId:'cook-emberwash-washrunner-quail',action:'craft',sinks:["processInput","craftIngredient","trade"]}),
    'item-emberwash-hare-fur-patch':item({id:'item-emberwash-hare-fur-patch',name:"Hare Fur Patch",kind:ITEM_KINDS.MATERIAL,tags:["animal-product","component","emberwash"],valueCoin:16,sourceId:'process-emberwash-hare-fur-patch',action:'process',sinks:["processInput","craftIngredient","trade"]}),
    'item-emberwash-cooked-lizard':item({id:'item-emberwash-cooked-lizard',name:'Cooked Copperback Portion',kind:ITEM_KINDS.CONSUMABLE,tags:['food','cooked','reptile','emberwash'],valueCoin:12,sourceId:'cook-emberwash-copperback',action:'craft',consumption:{mode:'direct',hazard:'none',preparation:[],notes:'Fully cleaned and cooked portion.'},sinks:['consume','trade']}),
    'item-emberwash-small-lizard-skin':item({id:'item-emberwash-small-lizard-skin',name:'Small Copperback Skin',kind:ITEM_KINDS.MATERIAL,tags:['hide','reptile','emberwash'],valueCoin:3,sourceId:'cook-emberwash-copperback',action:'craft',sinks:['processInput','trade']}),
    'item-emberwash-lizard-leather-patch':item({id:'item-emberwash-lizard-leather-patch',name:'Lizard Leather Patch',kind:ITEM_KINDS.MATERIAL,tags:['leather','repair','emberwash'],valueCoin:13,sourceId:'process-emberwash-small-lizard-patch',action:'process',sinks:['craftIngredient','trade']}),
    'item-emberwash-abrasion-plate':item({id:'item-emberwash-abrasion-plate',name:"Abrasion Plate",kind:ITEM_KINDS.MATERIAL,tags:["plate","component","emberwash"],valueCoin:55,sourceId:'process-emberwash-abrasion-plate',action:'process',sinks:["craftIngredient","trade"]}),
    'item-emberwash-saltglass-reagent':item({id:'item-emberwash-saltglass-reagent',name:"Saltglass Reagent",kind:ITEM_KINDS.MATERIAL,tags:["reagent","research","emberwash"],valueCoin:38,sourceId:'process-emberwash-saltglass-reagent',action:'process',sinks:["trade"]}),

    'item-emberwash-emberpod-meal': item({
        id: 'item-emberwash-emberpod-meal', name: 'Ground Emberpod Meal', kind: ITEM_KINDS.MATERIAL,
        tags: ['food', 'meal', 'grain-substitute', 'emberwash'], valueCoin: 18,
        sourceId: 'process-emberwash-emberpod-meal', action: 'process',
        consumption: { mode: 'processRequired', hazard: 'none', preparation: ['cook-or-bake'], notes: 'Ground meal is meant for the cookpot or griddle rather than eaten dry.' },
        sinks: ['processInput', 'craftIngredient', 'trade'],
    }),
    'item-emberwash-trail-cakes': item({
        id: 'item-emberwash-trail-cakes', name: 'Emberpod Trail Cakes', kind: ITEM_KINDS.CONSUMABLE,
        tags: ['food', 'baked', 'travel', 'emberwash'], valueCoin: 26,
        sourceId: 'cook-emberwash-trail-cakes', action: 'craft',
        consumption: { mode: 'direct', hazard: 'none', preparation: [], notes: 'The cakes are fully baked and ready for the trail.' },
        sinks: ['consume', 'trade'],
    }),
    'item-emberwash-dried-cinder-pear': item({
        id: 'item-emberwash-dried-cinder-pear', name: 'Dried Cinder Pear Strips', kind: ITEM_KINDS.CONSUMABLE,
        tags: ['food', 'dried', 'fruit', 'travel', 'emberwash'], valueCoin: 22,
        sourceId: 'process-emberwash-dry-cinder-pear', action: 'process',
        consumption: { mode: 'direct', hazard: 'none', preparation: [], notes: 'Peeled fruit has been properly dried and is ready to eat.' },
        sinks: ['consume', 'craftIngredient', 'trade'],
    }),
    'item-emberwash-dried-desert-sage': item({
        id: 'item-emberwash-dried-desert-sage', name: 'Dried Emberwash Desert Sage', kind: ITEM_KINDS.MATERIAL,
        tags: ['herb', 'dried', 'remedy', 'fieldcraft', 'emberwash'], valueCoin: 22,
        sourceId: 'process-emberwash-dry-desert-sage', action: 'process',
        sinks: ['processInput', 'craftIngredient', 'trade'],
    }),
    'item-emberwash-cinderbrush-cord': item({
        id: 'item-emberwash-cinderbrush-cord', name: 'Cinderbrush Cord', kind: ITEM_KINDS.MATERIAL,
        tags: ['fiber', 'cordage', 'repair', 'emberwash'], valueCoin: 24,
        sourceId: 'process-emberwash-cinderbrush-cord', action: 'process',
        sinks: ['processInput', 'craftIngredient', 'repair', 'trade'],
    }),
    'item-emberwash-caravan-salt': item({
        id: 'item-emberwash-caravan-salt', name: 'Emberwash Caravan Salt', kind: ITEM_KINDS.MATERIAL,
        tags: ['salt', 'preservation', 'trade', 'emberwash'], valueCoin: 24,
        sourceId: 'process-emberwash-caravan-salt', action: 'process',
        sinks: ['craftIngredient', 'preservation', 'trade'],
    }),
    'item-emberwash-red-ochre-pigment': item({
        id: 'item-emberwash-red-ochre-pigment', name: 'Emberwash Red Ochre Pigment', kind: ITEM_KINDS.MATERIAL,
        tags: ['pigment', 'earth', 'marking', 'emberwash'], valueCoin: 28,
        sourceId: 'process-emberwash-red-ochre-pigment', action: 'process',
        sinks: ['processInput', 'craftIngredient', 'trade'],
    }),
    'item-emberwash-gypsum-plaster': item({
        id: 'item-emberwash-gypsum-plaster', name: 'Burnt Emberwash Gypsum Plaster', kind: ITEM_KINDS.MATERIAL,
        tags: ['gypsum', 'plaster', 'construction', 'repair', 'emberwash'], valueCoin: 30,
        sourceId: 'process-emberwash-gypsum-plaster', action: 'process',
        sinks: ['processInput', 'craftIngredient', 'construction', 'repair', 'trade'],
    }),
    'item-emberwash-dustwrap-repair-kit': item({
        id: 'item-emberwash-dustwrap-repair-kit', name: 'Emberwash Dustwrap Repair Kit', kind: ITEM_KINDS.MATERIAL,
        tags: ['fieldcraft', 'cloth', 'repair', 'travel', 'emberwash'], valueCoin: 48,
        sourceId: 'craft-emberwash-dustwrap-repair-kit', action: 'craft',
        sinks: ['repair', 'contract', 'trade'],
    }),
    'item-emberwash-cistern-patch-compound': item({
        id: 'item-emberwash-cistern-patch-compound', name: 'Cinderwell Cistern Patch Compound', kind: ITEM_KINDS.MATERIAL,
        tags: ['plaster', 'waterworks', 'repair', 'construction', 'emberwash'], valueCoin: 52,
        sourceId: 'craft-emberwash-cistern-patch', action: 'craft',
        sinks: ['construction', 'repair', 'contract', 'trade'],
    }),
});

export function getEmberwashProductionItem(id) {
    const entry = DEFINITIONS[String(id ?? '').trim()] ?? null;
    return entry ? normalizeItem(entry) : null;
}

export function listEmberwashProductionItems() {
    return Object.values(DEFINITIONS).map((entry) => normalizeItem(entry));
}

export function validateEmberwashProductionItems() {
    const issues = [];
    const ids = new Set();
    for (const entry of listEmberwashProductionItems()) {
        if (ids.has(entry.id)) issues.push(`Duplicate Emberwash production item ${entry.id}.`);
        ids.add(entry.id);
        for (const issue of validateItemConsumption(entry)) issues.push(`${entry.id} ${issue}`);
    }
    return issues;
}

function item({ id, name, kind, tags, valueCoin, sourceId, action, consumption = null, sinks, fieldTool = false }) {
    return Object.freeze({
        id,
        name,
        kind,
        quantity: 1,
        maxStack: 99,
        valueCoin,
        tags: Object.freeze([...tags]),
        consumption,
        provenance: Object.freeze([Object.freeze({
            type: 'crafting',
            sourceId,
            placeId: null,
            action,
            data: Object.freeze({ catalogVersion: EMBERWASH_PRODUCTION_ITEM_CATALOG_VERSION }),
        })]),
        sinks: Object.freeze(sinks.map((type) => Object.freeze({ type, data: Object.freeze({}) }))),
        equipmentSlot: fieldTool ? 'mainHand' : null,
        allowedSlots: Object.freeze(fieldTool ? ['mainHand'] : []),
        ...(fieldTool ? {family:'tool',archetype:'fieldTool',subtype:'captureKit',stackable:false,maxStack:1} : {}),
        requirements: Object.freeze({ minLevel: 1, allowedJobs: [], allowedRaces: [] }),
        flags: Object.freeze(fieldTool ? ['equipmentOnly'] : []),
        modifiers: Object.freeze({}),
        metadata: Object.freeze({
            confidence: 'intentionalSimplification',
            source: 'Hearth & Horizon Emberwash production',
            notes: 'Original arid-frontier production output connected to provisions, cloth repair, cordage, pigment, plaster, cistern work, and trade.',
        }),
    });
}
