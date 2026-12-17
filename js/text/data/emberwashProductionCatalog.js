export const EMBERWASH_PRODUCTION_CATALOG_VERSION = 6;

const DEFINITIONS = Object.freeze({
    'process-emberwash-glasswing-flakes':process({id:'process-emberwash-glasswing-flakes',name:'Clean and Crush Glasswing Casings',kind:'processing',durationSeconds:180,minProficiency:2,requiredStationTags:['workshop'],proficiencyId:'crafting',proficiencyGain:2,inputs:[{itemId:'item-emberwash-glasswing-exuviae',quantity:2}],outputs:[{itemId:'item-emberwash-glasswing-flakes',quantity:1}]}),
    'process-emberwash-glasswing-abrasion-plate':process({id:'process-emberwash-glasswing-abrasion-plate',name:'Bind Glasswing-Filled Mineral Abrasion Plate',kind:'processing',durationSeconds:360,minProficiency:4,requiredStationTags:['workshop'],proficiencyId:'crafting',proficiencyGain:3,inputs:[{itemId:'item-emberwash-glasswing-flakes',quantity:1},{itemId:'item-emberwash-gypsum-nodule',quantity:2},{itemId:'item-emberwash-cinderbrush-fiber',quantity:2}],outputs:[{itemId:'item-emberwash-abrasion-plate',quantity:1}]}),
    'craft-emberwash-small-game-kit':process({id:'craft-emberwash-small-game-kit',name:"Assemble Small-Game Capture Kit",kind:'crafting',durationSeconds:240,minProficiency:1,requiredStationTags:['workshop'],proficiencyId:'crafting',proficiencyGain:2,inputs:[{"itemId":"item-emberwash-cinderbrush-cord","quantity":2},{"itemId":"item-emberwash-cinderbrush-fiber","quantity":1}],outputs:[{"itemId":"item-emberwash-small-game-kit","quantity":1}]}),
    'cook-emberwash-dust-hare':process({id:'cook-emberwash-dust-hare',name:"Dress and Cook Dust Hare",kind:'cooking',durationSeconds:240,minProficiency:2,requiredStationTags:['kitchen'],proficiencyId:'cooking',proficiencyGain:2,inputs:[{"itemId":"item-emberwash-dust-hare","quantity":1}],outputs:[{"itemId":"item-emberwash-cooked-hare","quantity":2},{"itemId":"item-emberwash-hare-pelt","quantity":1}]}),
    'cook-emberwash-washrunner-quail':process({id:'cook-emberwash-washrunner-quail',name:"Dress and Cook Washrunner Quail",kind:'cooking',durationSeconds:210,minProficiency:1,requiredStationTags:['kitchen'],proficiencyId:'cooking',proficiencyGain:2,inputs:[{"itemId":"item-emberwash-washrunner-quail","quantity":1}],outputs:[{"itemId":"item-emberwash-cooked-quail","quantity":1},{"itemId":"item-emberwash-quail-feathers","quantity":1}]}),
    'process-emberwash-hare-fur-patch':process({id:'process-emberwash-hare-fur-patch',name:"Prepare Hare Fur Patch",kind:'processing',durationSeconds:240,minProficiency:2,requiredStationTags:['workshop'],proficiencyId:'crafting',proficiencyGain:2,inputs:[{"itemId":"item-emberwash-hare-pelt","quantity":1},{"itemId":"item-emberwash-caravan-salt","quantity":1}],outputs:[{"itemId":"item-emberwash-hare-fur-patch","quantity":1}]}),
    'craft-emberwash-fur-dustwrap':process({id:'craft-emberwash-fur-dustwrap',name:"Assemble Fur-Patched Dustwrap Kit",kind:'crafting',durationSeconds:300,minProficiency:2,requiredStationTags:['workshop'],proficiencyId:'crafting',proficiencyGain:2,inputs:[{"itemId":"item-emberwash-hare-fur-patch","quantity":1},{"itemId":"item-emberwash-cinderbrush-cord","quantity":1},{"itemId":"item-emberwash-dried-desert-sage","quantity":1}],outputs:[{"itemId":"item-emberwash-dustwrap-repair-kit","quantity":1}]}),
    'craft-emberwash-feather-dustwrap':process({id:'craft-emberwash-feather-dustwrap',name:"Assemble Feather-Padded Dustwrap Kit",kind:'crafting',durationSeconds:300,minProficiency:2,requiredStationTags:['workshop'],proficiencyId:'crafting',proficiencyGain:2,inputs:[{"itemId":"item-emberwash-quail-feathers","quantity":3},{"itemId":"item-emberwash-cinderbrush-cord","quantity":1},{"itemId":"item-emberwash-dried-desert-sage","quantity":1}],outputs:[{"itemId":"item-emberwash-dustwrap-repair-kit","quantity":1}]}),
    'cook-emberwash-copperback':process({id:'cook-emberwash-copperback',name:"Clean and Cook Copperback Lizard",kind:'cooking',durationSeconds:180,minProficiency:1,requiredStationTags:['kitchen'],proficiencyId:'cooking',proficiencyGain:2,inputs:[{"itemId":"item-emberwash-copperback-lizard","quantity":1}],outputs:[{"itemId":"item-emberwash-cooked-lizard","quantity":1},{"itemId":"item-emberwash-small-lizard-skin","quantity":1}]}),
    'cook-emberwash-ridge-lizard':process({id:'cook-emberwash-ridge-lizard',name:"Roast Ridge Lizard Meat",kind:'cooking',durationSeconds:210,minProficiency:1,requiredStationTags:['kitchen'],proficiencyId:'cooking',proficiencyGain:2,inputs:[{"itemId":"item-emberwash-ridge-lizard-meat","quantity":1}],outputs:[{"itemId":"item-emberwash-cooked-lizard","quantity":2}]}),
    'process-emberwash-small-lizard-patch':process({id:'process-emberwash-small-lizard-patch',name:"Cure Small Lizard Skin Patch",kind:'processing',durationSeconds:240,minProficiency:2,requiredStationTags:['workshop'],proficiencyId:'crafting',proficiencyGain:2,inputs:[{"itemId":"item-emberwash-small-lizard-skin","quantity":2},{"itemId":"item-emberwash-caravan-salt","quantity":1}],outputs:[{"itemId":"item-emberwash-lizard-leather-patch","quantity":1}]}),
    'process-emberwash-ridge-lizard-patches':process({id:'process-emberwash-ridge-lizard-patches',name:"Cure Ridge Lizard Leather Patches",kind:'processing',durationSeconds:240,minProficiency:2,requiredStationTags:['workshop'],proficiencyId:'crafting',proficiencyGain:2,inputs:[{"itemId":"item-emberwash-ridge-lizard-hide","quantity":1},{"itemId":"item-emberwash-caravan-salt","quantity":1}],outputs:[{"itemId":"item-emberwash-lizard-leather-patch","quantity":2}]}),
    'craft-emberwash-lizard-dustwrap':process({id:'craft-emberwash-lizard-dustwrap',name:"Assemble Leather-Patched Dustwrap Repair Kit",kind:'crafting',durationSeconds:300,minProficiency:2,requiredStationTags:['workshop'],proficiencyId:'crafting',proficiencyGain:2,inputs:[{"itemId":"item-emberwash-lizard-leather-patch","quantity":1},{"itemId":"item-emberwash-cinderbrush-cord","quantity":1},{"itemId":"item-emberwash-dried-desert-sage","quantity":1}],outputs:[{"itemId":"item-emberwash-dustwrap-repair-kit","quantity":1}]}),
    'process-emberwash-abrasion-plate':process({id:'process-emberwash-abrasion-plate',name:"Bind Saltglass Abrasion Plate",kind:'processing',durationSeconds:360,proficiencyId:'crafting',minProficiency:4,proficiencyGain:3,requiredStationTags:['workshop'],inputs:[{"itemId":"item-emberwash-saltglass-scorpion-carapace","quantity":2}],outputs:[{itemId:'item-emberwash-abrasion-plate',quantity:1}]}),
    'process-emberwash-mineral-abrasion-plate':process({id:'process-emberwash-mineral-abrasion-plate',name:"Bind Mineral Abrasion Plate",kind:'processing',durationSeconds:360,proficiencyId:'crafting',minProficiency:4,proficiencyGain:3,requiredStationTags:['workshop'],inputs:[{"itemId":"item-emberwash-gypsum-nodule","quantity":3},{"itemId":"item-emberwash-cinderbrush-fiber","quantity":2}],outputs:[{itemId:'item-emberwash-abrasion-plate',quantity:1}]}),
    'process-emberwash-saltglass-reagent':process({id:'process-emberwash-saltglass-reagent',name:"Prepare Saltglass Research Sample",kind:'processing',durationSeconds:300,proficiencyId:'crafting',minProficiency:4,proficiencyGain:3,requiredStationTags:['workshop'],inputs:[{"itemId":"item-emberwash-saltglass-scorpion-venom-gland","quantity":1},{"itemId":"item-crownfields-cider-vinegar","quantity":1}],outputs:[{itemId:'item-emberwash-saltglass-reagent',quantity:1}]}),
    'craft-emberwash-plated-dustwrap':process({id:'craft-emberwash-plated-dustwrap',name:"Assemble Plated Dustwrap Repair Kit",kind:'crafting',durationSeconds:300,proficiencyId:'crafting',minProficiency:4,proficiencyGain:3,requiredStationTags:['workshop'],inputs:[{"itemId":"item-emberwash-abrasion-plate","quantity":1},{"itemId":"item-emberwash-cinderbrush-cord","quantity":1},{"itemId":"item-crownfields-linen-cloth","quantity":1}],outputs:[{itemId:'item-emberwash-dustwrap-repair-kit',quantity:1}]}),

    'process-emberwash-emberpod-meal': process({
        id: 'process-emberwash-emberpod-meal', name: 'Grind Emberpod Meal', kind: 'processing', durationSeconds: 180,
        proficiencyId: 'cooking', proficiencyGain: 1, requiredStationTags: ['kitchen'],
        inputs: [{ itemId: 'item-emberwash-emberpod', quantity: 2 }],
        outputs: [{ itemId: 'item-emberwash-emberpod-meal', quantity: 2 }],
    }),
    'cook-emberwash-trail-cakes': process({
        id: 'cook-emberwash-trail-cakes', name: 'Bake Emberpod Trail Cakes', kind: 'cooking', durationSeconds: 240,
        proficiencyId: 'cooking', minProficiency: 1, proficiencyGain: 2, requiredStationTags: ['kitchen'],
        inputs: [{ itemId: 'item-emberwash-emberpod-meal', quantity: 2 }, { itemId: 'item-redstone-rock-salt', quantity: 1 }],
        outputs: [{ itemId: 'item-emberwash-trail-cakes', quantity: 2 }],
    }),
    'process-emberwash-dry-cinder-pear': process({
        id: 'process-emberwash-dry-cinder-pear', name: 'Dry Cinder Pear Strips', kind: 'processing', durationSeconds: 210,
        proficiencyId: 'cooking', proficiencyGain: 1, requiredStationTags: ['kitchen'],
        inputs: [{ itemId: 'item-emberwash-cinder-pear', quantity: 2 }],
        outputs: [{ itemId: 'item-emberwash-dried-cinder-pear', quantity: 2 }],
    }),
    'process-emberwash-dry-desert-sage': process({
        id: 'process-emberwash-dry-desert-sage', name: 'Dry Emberwash Desert Sage', kind: 'processing', durationSeconds: 180,
        proficiencyId: 'crafting', proficiencyGain: 1, requiredStationTags: ['workshop'],
        inputs: [{ itemId: 'item-emberwash-desert-sage', quantity: 2 }],
        outputs: [{ itemId: 'item-emberwash-dried-desert-sage', quantity: 2 }],
    }),
    'process-emberwash-cinderbrush-cord': process({
        id: 'process-emberwash-cinderbrush-cord', name: 'Twist Cinderbrush Cord', kind: 'processing', durationSeconds: 240,
        proficiencyId: 'crafting', proficiencyGain: 2, requiredStationTags: ['workshop'],
        inputs: [{ itemId: 'item-emberwash-cinderbrush-fiber', quantity: 2 }],
        outputs: [{ itemId: 'item-emberwash-cinderbrush-cord', quantity: 1 }],
    }),
    'process-emberwash-caravan-salt': process({
        id: 'process-emberwash-caravan-salt', name: 'Refine Emberwash Caravan Salt', kind: 'processing', durationSeconds: 240,
        proficiencyId: 'crafting', proficiencyGain: 2, requiredStationTags: ['workshop'],
        inputs: [{ itemId: 'item-emberwash-salt-crust', quantity: 2 }],
        outputs: [{ itemId: 'item-emberwash-caravan-salt', quantity: 1 }],
    }),
    'process-emberwash-red-ochre-pigment': process({
        id: 'process-emberwash-red-ochre-pigment', name: 'Grind Emberwash Red Ochre Pigment', kind: 'processing', durationSeconds: 210,
        proficiencyId: 'crafting', proficiencyGain: 2, requiredStationTags: ['workshop'],
        inputs: [{ itemId: 'item-emberwash-red-ochre', quantity: 2 }],
        outputs: [{ itemId: 'item-emberwash-red-ochre-pigment', quantity: 1 }],
    }),
    'process-emberwash-gypsum-plaster': process({
        id: 'process-emberwash-gypsum-plaster', name: 'Burn Emberwash Gypsum Plaster', kind: 'processing', durationSeconds: 300,
        proficiencyId: 'crafting', minProficiency: 1, proficiencyGain: 2, requiredStationTags: ['workshop'],
        inputs: [{ itemId: 'item-emberwash-gypsum-nodule', quantity: 2 }],
        outputs: [{ itemId: 'item-emberwash-gypsum-plaster', quantity: 1 }],
    }),
    'craft-emberwash-dustwrap-repair-kit': process({
        id: 'craft-emberwash-dustwrap-repair-kit', name: 'Assemble Emberwash Dustwrap Repair Kit', kind: 'crafting', durationSeconds: 300,
        proficiencyId: 'crafting', minProficiency: 2, proficiencyGain: 3, requiredStationTags: ['workshop'],
        inputs: [
            { itemId: 'item-emberwash-cinderbrush-cord', quantity: 1 },
            { itemId: 'item-crownfields-linen-cloth', quantity: 1 },
            { itemId: 'item-emberwash-dried-desert-sage', quantity: 1 },
        ],
        outputs: [{ itemId: 'item-emberwash-dustwrap-repair-kit', quantity: 1 }],
    }),
    'craft-emberwash-cistern-patch': process({
        id: 'craft-emberwash-cistern-patch', name: 'Mix Cinderwell Cistern Patch Compound', kind: 'crafting', durationSeconds: 300,
        proficiencyId: 'crafting', minProficiency: 2, proficiencyGain: 3, requiredStationTags: ['workshop'],
        inputs: [
            { itemId: 'item-emberwash-gypsum-plaster', quantity: 1 },
            { itemId: 'item-emberwash-cinderbrush-cord', quantity: 1 },
            { itemId: 'item-emberwash-red-ochre-pigment', quantity: 1 },
        ],
        outputs: [{ itemId: 'item-emberwash-cistern-patch-compound', quantity: 1 }],
    }),
});

export function getEmberwashProcessDefinition(id) {
    return DEFINITIONS[String(id ?? '').trim()] ?? null;
}

export function listEmberwashProcessDefinitions() {
    return Object.values(DEFINITIONS);
}

function process(definition) {
    return deepFreeze({
        id: definition.id,
        name: definition.name,
        kind: definition.kind,
        durationSeconds: definition.durationSeconds,
        proficiencyId: definition.proficiencyId,
        minProficiency: definition.minProficiency ?? 0,
        proficiencyGain: definition.proficiencyGain,
        requiredToolTags: [...(definition.requiredToolTags ?? [])],
        requiredStationTags: [...(definition.requiredStationTags ?? [])],
        inputs: definition.inputs.map((entry) => ({ ...entry })),
        outputs: definition.outputs.map((entry) => ({ ...entry })),
    });
}

function deepFreeze(value) {
    if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
    for (const child of Object.values(value)) deepFreeze(child);
    return Object.freeze(value);
}
