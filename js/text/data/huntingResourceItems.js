import { ITEM_KINDS, normalizeItem } from './itemSchema.js';

export const HUNTING_RESOURCE_ITEM_CATALOG_VERSION = 13;

const DEFINITIONS = Object.freeze({
    'item-emberwash-ridge-lizard-hide':hunted({id:'item-emberwash-ridge-lizard-hide',name:'Ridge Lizard Hide',tags:['material','hide','reptile','emberwash'],valueCoin:18,sourceId:'enemy-emberwash-copperback-giant',placeId:'emberwash-north-wash',action:'skin',sinks:['processInput','trade']}),
    'item-emberwash-ridge-lizard-meat':hunted({id:'item-emberwash-ridge-lizard-meat',name:'Fresh Ridge Lizard Meat',tags:['material','food','meat','reptile','emberwash'],valueCoin:15,sourceId:'enemy-emberwash-copperback-giant',placeId:'emberwash-north-wash',action:'butcher',consumption:{mode:'processRequired',hazard:'pathogenRisk',preparation:['cook'],notes:'Raw reptile meat requires thorough cooking.'},sinks:['processInput','trade']}),
    'item-coppergrass-stormcrest-roc-flight-feather':hunted({id:'item-coppergrass-stormcrest-roc-flight-feather',name:"Stormcrest Flight Feather",tags:["material","feather","bird","coppergrass"],valueCoin:57,sourceId:'enemy-coppergrass-stormcrest-roc',placeId:'coppergrass-steppe',action:'pluck',sinks:['processInput','trade']}),
    'item-coppergrass-stormcrest-roc-talon':hunted({id:'item-coppergrass-stormcrest-roc-talon',name:"Stormcrest Talon",tags:["material","claw","bone","coppergrass"],valueCoin:48,sourceId:'enemy-coppergrass-stormcrest-roc',placeId:'coppergrass-steppe',action:'butcher',sinks:['processInput','trade']}),
    'item-great-mere-siltglass-leviathan-scale':hunted({id:'item-great-mere-siltglass-leviathan-scale',name:"Siltglass Scale",tags:["material","scale","aquatic","great-mere"],valueCoin:83,sourceId:'enemy-great-mere-siltglass-leviathan',placeId:'reedcrown-isle',action:'butcher',sinks:['processInput','trade']}),
    'item-great-mere-siltglass-leviathan-oil':hunted({id:'item-great-mere-siltglass-leviathan-oil',name:"Siltglass Oil Sac",tags:["material","oil","fat","aquatic","great-mere"],valueCoin:65,sourceId:'enemy-great-mere-siltglass-leviathan',placeId:'reedcrown-isle',action:'butcher',sinks:['processInput','trade']}),
    'item-starfen-archive-oathbound-plate':hunted({id:'item-starfen-archive-oathbound-plate',name:"Oathbound Inscribed Plate",tags:["material","metal","inscription","construct","starfen"],valueCoin:95,sourceId:'enemy-starfen-archive-oathbound',placeId:'sunken-archive',action:'salvage',type:'salvage',sinks:['processInput','trade']}),
    'item-starfen-archive-oathbound-seal':hunted({id:'item-starfen-archive-oathbound-seal',name:"Fractured Archive Seal",tags:["material","seal","construct","evidence","starfen"],valueCoin:0,sourceId:'enemy-starfen-archive-oathbound',placeId:'sunken-archive',action:'salvage',type:'salvage',sinks:['quest','processInput']}),
    'item-ironspine-whiteout-colossus-binding-stone':hunted({id:'item-ironspine-whiteout-colossus-binding-stone',name:"Whiteout Binding Stone",tags:["material","stone","core","construct","ironspine"],valueCoin:130,sourceId:'enemy-ironspine-whiteout-colossus',placeId:'ironspine-high-meadow',action:'salvage',type:'salvage',sinks:['processInput','trade']}),
    'item-ironspine-whiteout-colossus-joint':hunted({id:'item-ironspine-whiteout-colossus-joint',name:"Whiteout Joint Fragment",tags:["material","fitting","construct","ironspine"],valueCoin:90,sourceId:'enemy-ironspine-whiteout-colossus',placeId:'ironspine-high-meadow',action:'salvage',type:'salvage',sinks:['processInput','trade']}),
    'item-gloamwood-hollowcap-strider-spore-pod':hunted({id:'item-gloamwood-hollowcap-strider-spore-pod',name:"Hollowcap Spore Pod",tags:["material","fungus","spore","gloamwood"],valueCoin:41,sourceId:'enemy-gloamwood-hollowcap-strider',placeId:'gloamwood-deep',action:'extract',sinks:['processInput','trade']}),
    'item-gloamwood-hollowcap-strider-mycelium':hunted({id:'item-gloamwood-hollowcap-strider-mycelium',name:"Hollowcap Mycelium",tags:["material","fungus","fiber","gloamwood"],valueCoin:35,sourceId:'enemy-gloamwood-hollowcap-strider',placeId:'gloamwood-deep',action:'extract',sinks:['processInput','trade']}),
    'item-ironspine-frostmantle-drake-hide':hunted({id:'item-ironspine-frostmantle-drake-hide',name:"Frostmantle Scaled Hide",tags:["material","hide","scale","reptile","ironspine"],valueCoin:54,sourceId:'enemy-ironspine-frostmantle-drake',placeId:'ironspine-high-meadow',action:'skin',sinks:['processInput','trade']}),
    'item-ironspine-frostmantle-drake-claw':hunted({id:'item-ironspine-frostmantle-drake-claw',name:"Frostmantle Claw",tags:["material","claw","bone","ironspine"],valueCoin:30,sourceId:'enemy-ironspine-frostmantle-drake',placeId:'ironspine-high-meadow',action:'butcher',sinks:['processInput','trade']}),
    'item-redstone-cindervein-sentinel-fitting':hunted({id:'item-redstone-cindervein-sentinel-fitting',name:"Cindervein Fitting",tags:["material","metal","fitting","construct","redstone"],valueCoin:47,sourceId:'enemy-redstone-cindervein-sentinel',placeId:'deepvein-mine',action:'salvage',type:'salvage',sinks:['processInput','trade']}),
    'item-redstone-cindervein-sentinel-core':hunted({id:'item-redstone-cindervein-sentinel-core',name:"Spent Cindervein Core",tags:["material","core","construct","redstone"],valueCoin:75,sourceId:'enemy-redstone-cindervein-sentinel',placeId:'deepvein-mine',action:'salvage',type:'salvage',sinks:['processInput','trade']}),
    'item-emberwash-saltglass-scorpion-carapace':hunted({id:'item-emberwash-saltglass-scorpion-carapace',name:"Saltglass Carapace",tags:["material","chitin","carapace","arachnid","emberwash"],valueCoin:25,sourceId:'enemy-emberwash-saltglass-scorpion',placeId:'emberwash-saltpan-verge',action:'butcher',sinks:['processInput','trade']}),
    'item-emberwash-saltglass-scorpion-venom-gland':hunted({id:'item-emberwash-saltglass-scorpion-venom-gland',name:"Saltglass Venom Gland",tags:["material","venom","gland","arachnid","emberwash"],valueCoin:28,sourceId:'enemy-emberwash-saltglass-scorpion',placeId:'emberwash-saltpan-verge',action:'extract',sinks:['processInput','trade']}),
    'item-deepvein-loomspider-silk-sac':hunted({id:'item-deepvein-loomspider-silk-sac',name:"Loomspider Silk Sac",tags:["material","silk","fiber","gland","arachnid","lower-deepvein"],valueCoin:31,sourceId:'enemy-deepvein-loomspider',placeId:'lower-deepvein-echoing-shelf',action:'extract',sinks:['processInput','trade']}),
    'item-deepvein-loomspider-chitin':hunted({id:'item-deepvein-loomspider-chitin',name:"Loomspider Chitin",tags:["material","chitin","carapace","arachnid","lower-deepvein"],valueCoin:20,sourceId:'enemy-deepvein-loomspider',placeId:'lower-deepvein-echoing-shelf',action:'butcher',sinks:['processInput','trade']}),
    'item-delta-tideplate-crab-shell':hunted({id:'item-delta-tideplate-crab-shell',name:"Tideplate Shell",tags:["material","shell","carapace","crustacean","starfen-delta"],valueCoin:32,sourceId:'enemy-delta-tideplate-crab',placeId:'starfen-brackish-coast',action:'butcher',sinks:['processInput','trade']}),
    'item-delta-tideplate-crab-meat':hunted({id:'item-delta-tideplate-crab-meat',name:"Fresh Tideplate Crab Meat",tags:["material","meat","food","crustacean","starfen-delta"],valueCoin:22,sourceId:'enemy-delta-tideplate-crab',placeId:'starfen-brackish-coast',action:'butcher',consumption:{mode:'processRequired',hazard:'pathogenRisk',preparation:['cook'],notes:'Raw coastal crustacean meat must be cooked thoroughly.'},sinks:['processInput','trade']}),

    'item-waymeet-cairnveil-hound-veil-residue':hunted({id:'item-waymeet-cairnveil-hound-veil-residue',name:'Cairnveil Residue',tags:['material','spectral','residue','waymeet-marches'],valueCoin:30,sourceId:'enemy-waymeet-cairnveil-hound',placeId:'waymeet-south-marches',action:'gather',type:'spectralResidue',sinks:['processInput','trade']}),

    'item-headwater-reedstalker-skin': hunted({id:'item-headwater-reedstalker-skin',name:'Reedstalker Skin',tags:['material','hide','amphibian','headwater'],valueCoin:22,sourceId:'enemy-headwater-reedstalker',placeId:'headwater-upper-vale',action:'skin',sinks:['processInput','trade']}),
    'item-headwater-reedstalker-membrane': hunted({id:'item-headwater-reedstalker-membrane',name:'Reedstalker Membrane',tags:['material','membrane','amphibian','headwater'],valueCoin:14,sourceId:'enemy-headwater-reedstalker',placeId:'headwater-upper-vale',action:'butcher',sinks:['craftIngredient','trade']}),
    'item-great-mere-crayback-shell': hunted({id:'item-great-mere-crayback-shell',name:'Mereplate Shell',tags:['material','shell','carapace','crustacean','great-mere'],valueCoin:19,sourceId:'enemy-great-mere-crayback',placeId:'great-mere-westshore',action:'butcher',sinks:['processInput','trade']}),
    'item-great-mere-crayback-meat': hunted({id:'item-great-mere-crayback-meat',name:'Fresh Crayback Meat',tags:['material','meat','food','crustacean','great-mere'],valueCoin:16,sourceId:'enemy-great-mere-crayback',placeId:'great-mere-westshore',action:'butcher',consumption:{mode:'processRequired',hazard:'pathogenRisk',preparation:['cook'],notes:'Raw freshwater crustacean meat requires thorough cooking.'},sinks:['processInput','trade']}),
    'item-coppergrass-windfang-pelt': hunted({id:'item-coppergrass-windfang-pelt',name:'Windfang Pelt',tags:['material','hide','fur','beast','coppergrass'],valueCoin:24,sourceId:'enemy-coppergrass-windfang',placeId:'coppergrass-steppe',action:'skin',sinks:['processInput','trade']}),
    'item-coppergrass-windfang-fang': hunted({id:'item-coppergrass-windfang-fang',name:'Windfang Fang',tags:['material','bone','fang','beast','coppergrass'],valueCoin:11,sourceId:'enemy-coppergrass-windfang',placeId:'coppergrass-steppe',action:'butcher',sinks:['craftIngredient','trade']}),
    'item-elderwood-amberwing-chitin': hunted({ id:'item-elderwood-amberwing-chitin', name:'Amberwing Chitin', tags:['material','chitin','insect','elderwood'], valueCoin:13, sourceId:'enemy-elderwood-amberwing', placeId:'west-elderwood', action:'butcher', sinks:['processInput','trade'] }),
    'item-elderwood-amberwing-venom-gland': hunted({ id:'item-elderwood-amberwing-venom-gland', name:'Amberwing Venom Gland', tags:['material','venom','gland','insect','elderwood'], valueCoin:17, sourceId:'enemy-elderwood-amberwing', placeId:'west-elderwood', action:'extract', sinks:['processInput','trade'] }),
    'item-crownfields-burrowmaw-cuticle': hunted({ id:'item-crownfields-burrowmaw-cuticle', name:"Burrowmaw Cuticle", tags:["material","cuticle","vermiform","crownfields"], valueCoin:6, sourceId:'enemy-crownfields-burrowmaw', placeId:'crownfields', action:'extract', sinks:['processInput','trade'] }),
    'item-crownfields-burrowmaw-soil-gel': hunted({ id:'item-crownfields-burrowmaw-soil-gel', name:"Burrowmaw Soil Gel", tags:["material","gel","vermiform","crownfields"], valueCoin:5, sourceId:'enemy-crownfields-burrowmaw', placeId:'crownfields', action:'extract', sinks:['processInput','trade'] }),
    'item-slatewater-ridge-crawler-carapace': hunted({ id:'item-slatewater-ridge-crawler-carapace', name:"Slateback Carapace", tags:["material","carapace","chitin","slatewater"], valueCoin:15, sourceId:'enemy-slatewater-ridge-crawler', placeId:'slatewater-foothills', action:'butcher', sinks:['processInput','trade'] }),
    'item-slatewater-ridge-crawler-abrasive-plate': hunted({ id:'item-slatewater-ridge-crawler-abrasive-plate', name:"Slateback Abrasive Plate", tags:["material","abrasive","carapace","slatewater"], valueCoin:9, sourceId:'enemy-slatewater-ridge-crawler', placeId:'slatewater-foothills', action:'butcher', sinks:['processInput','trade'] }),
    'item-starfen-miregel-gel': hunted({ id:'item-starfen-miregel-gel',name:'Miregel Binding Gel',tags:['material','gel','amorphous','starfen'],valueCoin:9,sourceId:'enemy-starfen-miregel',placeId:'west-starfen',action:'extract',sinks:['processInput','trade'] }),
    'item-starfen-miregel-membrane': hunted({ id:'item-starfen-miregel-membrane',name:'Miregel Membrane',tags:['material','membrane','amorphous','starfen'],valueCoin:10,sourceId:'enemy-starfen-miregel',placeId:'west-starfen',action:'extract',sinks:['processInput','trade'] }),
    'wild-rabbit-hide': hunted({
        id: 'wild-rabbit-hide', name: 'Wild Rabbit Hide', tags: ["material","hide","beast"], valueCoin: 8,
        type: 'body', action: 'skin', sources: [{"sourceId":"enemy-brush-hare","placeId":"west-elderwood"}],
        sinks: ['trade'],
    }),
    'goblin-scrap': hunted({
        id: 'goblin-scrap', name: 'Goblin Scrap', tags: ["material","beastman"], valueCoin: 12,
        type: 'carriedInventory', action: 'search', sources: [{"sourceId":"enemy-mossback-goblin","placeId":"west-elderwood"},{"sourceId":"enemy-ashcap-scavenger","placeId":"south-redstone-reach"},{"sourceId":"enemy-reedmask-acolyte","placeId":"west-starfen"}],
        sinks: ['trade'],
    }),
    'orcish-scale': hunted({
        id: 'orcish-scale', name: 'Orcish Scale', tags: ["material","beastman"], valueCoin: 18,
        type: 'carriedInventory', action: 'search', sources: [{"sourceId":"enemy-redfang-raider","placeId":"redfang-camp"}],
        sinks: ['trade'],
    }),
    'worm-segment': hunted({
        id: 'worm-segment', name: 'Worm Segment', tags: ["material","vermiform"], valueCoin: 7,
        type: 'body', action: 'extract', sources: [{"sourceId":"enemy-redstone-burrower","placeId":"south-redstone-reach"}],
        sinks: ['trade'],
    }),
    'mandragora-sprout': hunted({
        id: 'mandragora-sprout', name: 'Mandragora Sprout', tags: ["material","plantoid"], valueCoin: 7,
        type: 'body', action: 'extract', sources: [{"sourceId":"enemy-starfen-rootling","placeId":"west-starfen"}],
        sinks: ['trade'],
    }),
    'bat-wing': hunted({
        id: 'bat-wing', name: 'Bat Wing', tags: ["material","beast"], valueCoin: 9,
        type: 'body', action: 'extract', sources: [{"sourceId":"enemy-sootwing-bat","placeId":"deepvein-mine"},{"sourceId":"enemy-vaultwing-bat","placeId":"sunken-archive"}],
        sinks: ['trade'],
    }),
    'item-elderwood-barkboar-hide': hunted({
        id: 'item-elderwood-barkboar-hide', name: 'Barkboar Hide', tags: ['material', 'hide', 'beast', 'elderwood'], valueCoin: 16,
        sourceId: 'enemy-elderwood-barkboar', placeId: 'west-elderwood', action: 'skin',
        sinks: ['processInput', 'craftIngredient', 'repair', 'trade'],
    }),
    'item-redstone-ibex-hide': hunted({
        id: 'item-redstone-ibex-hide', name: 'Ridge Ibex Hide', tags: ['material', 'hide', 'beast', 'redstone'], valueCoin: 18,
        sourceId: 'enemy-redstone-ridge-ibex', placeId: 'south-redstone-reach', action: 'skin',
        sinks: ['processInput', 'craftIngredient', 'repair', 'trade'],
    }),
    'item-starfen-heron-feather': hunted({
        id: 'item-starfen-heron-feather', name: 'Mirecrest Feather', tags: ['material', 'feather', 'bird', 'starfen'], valueCoin: 14,
        sourceId: 'enemy-starfen-mire-heron', placeId: 'west-starfen', action: 'pluck',
        sinks: ['craftIngredient', 'trade'],
    }),
});

export function getHuntingResourceItem(itemId) {
    const entry = DEFINITIONS[String(itemId ?? '').trim()] ?? null;
    return entry ? normalizeItem(entry) : null;
}

export function listHuntingResourceItems() {
    return Object.values(DEFINITIONS).map((entry) => normalizeItem(entry));
}

function hunted({ id, name, tags, valueCoin, sourceId, placeId, action, sinks, consumption = null, type = 'body', sources = [{ sourceId, placeId }] }) {
    return Object.freeze({
        id,
        name,
        kind: ITEM_KINDS.MATERIAL,
        quantity: 1,
        maxStack: 99,
        valueCoin,
        tags: Object.freeze([...tags]),
        ...(consumption ? { consumption } : {}),
        provenance: Object.freeze(sources.map(source => Object.freeze({
            type, ...source, action,
            data: Object.freeze({ catalogVersion: HUNTING_RESOURCE_ITEM_CATALOG_VERSION }),
        }))),
        sinks: Object.freeze(sinks.map((type) => Object.freeze({ type, data: Object.freeze({}) }))),
        metadata: Object.freeze({
            confidence: 'intentionalSimplification',
            source: 'Hearth & Horizon regional hunting breadth',
            notes: 'Canonical material template; runtime recovery replaces provenance with the actual defeated-creature opportunity.',
        }),
    });
}
