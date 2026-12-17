export const LOOT_TABLES = Object.freeze({
    emberwashCopperbackRecovery:lootTable('emberwashCopperbackRecovery','Copperback Ridge Lizard Recoveries',[
        drop('item-emberwash-ridge-lizard-hide','Ridge Lizard Hide','material',0.8,{tags:['material','hide','reptile','emberwash'],valueCoin:18,recoveryAction:'skin'}),
        drop('item-emberwash-ridge-lizard-meat','Fresh Ridge Lizard Meat','material',0.85,{tags:['material','food','meat','reptile','emberwash'],valueCoin:15,recoveryAction:'butcher',quantity:2}),
    ]),
    coppergrassStormcrestRecovery:lootTable('coppergrassStormcrestRecovery',"Stormcrest Roc Deferred Recoveries",[drop('item-coppergrass-stormcrest-roc-flight-feather',"Stormcrest Flight Feather",'material',0.72,{tags:["material","feather","bird","coppergrass"],valueCoin:57,recoveryAction:'pluck'}),drop('item-coppergrass-stormcrest-roc-talon',"Stormcrest Talon",'material',0.42,{tags:["material","claw","bone","coppergrass"],valueCoin:48,recoveryAction:'butcher'})]),
    greatMereSiltglassRecovery:lootTable('greatMereSiltglassRecovery',"Siltglass Leviathan Deferred Recoveries",[drop('item-great-mere-siltglass-leviathan-scale',"Siltglass Scale",'material',0.75,{tags:["material","scale","aquatic","great-mere"],valueCoin:83,recoveryAction:'butcher'}),drop('item-great-mere-siltglass-leviathan-oil',"Siltglass Oil Sac",'material',0.55,{tags:["material","oil","fat","aquatic","great-mere"],valueCoin:65,recoveryAction:'butcher'})]),
    starfenOathboundRecovery:lootTable('starfenOathboundRecovery',"Archive Oathbound Deferred Recoveries",[drop('item-starfen-archive-oathbound-plate',"Oathbound Inscribed Plate",'material',0.8,{tags:["material","metal","inscription","construct","starfen"],valueCoin:95,recoveryAction:'salvage'}),drop('item-starfen-archive-oathbound-seal',"Fractured Archive Seal",'material',0.35,{tags:["material","seal","construct","evidence","starfen"],valueCoin:0,recoveryAction:'salvage'})]),
    ironspineWhiteoutRecovery:lootTable('ironspineWhiteoutRecovery',"Whiteout Colossus Deferred Recoveries",[drop('item-ironspine-whiteout-colossus-binding-stone',"Whiteout Binding Stone",'material',0.65,{tags:["material","stone","core","construct","ironspine"],valueCoin:130,recoveryAction:'salvage'}),drop('item-ironspine-whiteout-colossus-joint',"Whiteout Joint Fragment",'material',0.8,{tags:["material","fitting","construct","ironspine"],valueCoin:90,recoveryAction:'salvage'})]),
    gloamwoodHollowcapRecovery:lootTable('gloamwoodHollowcapRecovery',"Hollowcap Strider Deferred Recoveries",[drop('item-gloamwood-hollowcap-strider-spore-pod',"Hollowcap Spore Pod",'material',0.62,{tags:["material","fungus","spore","gloamwood"],valueCoin:41,recoveryAction:'extract'}),drop('item-gloamwood-hollowcap-strider-mycelium',"Hollowcap Mycelium",'material',0.8,{tags:["material","fungus","fiber","gloamwood"],valueCoin:35,recoveryAction:'extract'})]),
    ironspineFrostmantleRecovery:lootTable('ironspineFrostmantleRecovery',"Frostmantle Drake Deferred Recoveries",[drop('item-ironspine-frostmantle-drake-hide',"Frostmantle Scaled Hide",'material',0.78,{tags:["material","hide","scale","reptile","ironspine"],valueCoin:54,recoveryAction:'skin'}),drop('item-ironspine-frostmantle-drake-claw',"Frostmantle Claw",'material',0.48,{tags:["material","claw","bone","ironspine"],valueCoin:30,recoveryAction:'butcher'})]),
    redstoneCinderveinRecovery:lootTable('redstoneCinderveinRecovery',"Cindervein Sentinel Deferred Recoveries",[drop('item-redstone-cindervein-sentinel-fitting',"Cindervein Fitting",'material',0.82,{tags:["material","metal","fitting","construct","redstone"],valueCoin:47,recoveryAction:'salvage'}),drop('item-redstone-cindervein-sentinel-core',"Spent Cindervein Core",'material',0.35,{tags:["material","core","construct","redstone"],valueCoin:75,recoveryAction:'salvage'})]),
    emberwashSaltglassRecovery:lootTable('emberwashSaltglassRecovery',"Saltglass Scorpion Recoveries",[drop('item-emberwash-saltglass-scorpion-carapace',"Saltglass Carapace",'material',0.8,{tags:["material","chitin","carapace","arachnid","emberwash"],valueCoin:25,recoveryAction:'butcher'}),drop('item-emberwash-saltglass-scorpion-venom-gland',"Saltglass Venom Gland",'material',0.45,{tags:["material","venom","gland","arachnid","emberwash"],valueCoin:28,recoveryAction:'extract'})]),
    deepveinLoomspiderRecovery:lootTable('deepveinLoomspiderRecovery',"Deepvein Loomspider Recoveries",[drop('item-deepvein-loomspider-silk-sac',"Loomspider Silk Sac",'material',0.74,{tags:["material","silk","fiber","gland","arachnid","lower-deepvein"],valueCoin:31,recoveryAction:'extract'}),drop('item-deepvein-loomspider-chitin',"Loomspider Chitin",'material',0.65,{tags:["material","chitin","carapace","arachnid","lower-deepvein"],valueCoin:20,recoveryAction:'butcher'})]),
    deltaTideplateRecovery:lootTable('deltaTideplateRecovery',"Tideplate Crab Recoveries",[drop('item-delta-tideplate-crab-shell',"Tideplate Shell",'material',0.8,{tags:["material","shell","carapace","crustacean","starfen-delta"],valueCoin:32,recoveryAction:'butcher'}),drop('item-delta-tideplate-crab-meat',"Fresh Tideplate Crab Meat",'material',0.72,{tags:["material","meat","food","crustacean","starfen-delta"],valueCoin:22,recoveryAction:'butcher'})]),

    waymeetCairnveilRecovery:lootTable('waymeetCairnveilRecovery','Cairnveil Residue',[drop('item-waymeet-cairnveil-hound-veil-residue','Cairnveil Residue','material',0.65,{tags:['material','spectral','residue','waymeet-marches'],valueCoin:30,recoveryAction:'gather'})]),

    headwaterReedstalkerRecovery: lootTable('headwaterReedstalkerRecovery','Coldstream Reedstalker Recoveries',[
        drop('item-headwater-reedstalker-skin','Reedstalker Skin','material',0.75,{tags:['material','hide','amphibian','headwater'],valueCoin:22,recoveryAction:'skin'}),
        drop('item-headwater-reedstalker-membrane','Reedstalker Membrane','material',0.55,{tags:['material','membrane','amphibian','headwater'],valueCoin:14,recoveryAction:'butcher'}),
    ]),
    greatMereCraybackRecovery: lootTable('greatMereCraybackRecovery','Mereplate Crayback Recoveries',[
        drop('item-great-mere-crayback-shell','Mereplate Shell','material',0.82,{tags:['material','shell','carapace','crustacean','great-mere'],valueCoin:19,recoveryAction:'butcher'}),
        drop('item-great-mere-crayback-meat','Fresh Crayback Meat','material',0.76,{tags:['material','meat','food','crustacean','great-mere'],valueCoin:16,recoveryAction:'butcher'}),
    ]),
    coppergrassWindfangRecovery: lootTable('coppergrassWindfangRecovery','Windfang Recoveries',[
        drop('item-coppergrass-windfang-pelt','Windfang Pelt','material',0.80,{tags:['material','hide','fur','beast','coppergrass'],valueCoin:24}),
        drop('item-coppergrass-windfang-fang','Windfang Fang','material',0.52,{tags:['material','bone','fang','beast','coppergrass'],valueCoin:11}),
    ]),
    elderwoodAmberwingRecovery: lootTable('elderwoodAmberwingRecovery', 'Amberwing Giant Bee Recoveries', [
        drop('item-elderwood-amberwing-chitin', 'Amberwing Chitin', 'material', 0.72, { tags:['material','chitin','insect','elderwood'], valueCoin:13, recoveryAction:'butcher' }),
        drop('item-elderwood-amberwing-venom-gland', 'Amberwing Venom Gland', 'material', 0.42, { tags:['material','venom','gland','insect','elderwood'], valueCoin:17, recoveryAction:'extract' }),
    ]),
    crownfieldsBurrowmawRecovery: lootTable('crownfieldsBurrowmawRecovery', 'Hedgebank Burrowmaw Recoveries', [
        drop('item-crownfields-burrowmaw-cuticle', "Burrowmaw Cuticle", 'material', 0.78, { tags:["material","cuticle","vermiform","crownfields"], valueCoin:6 }),
        drop('item-crownfields-burrowmaw-soil-gel', "Burrowmaw Soil Gel", 'material', 0.5, { tags:["material","gel","vermiform","crownfields"], valueCoin:5 }),
    ]),
    slatewaterRidgeCrawlerRecovery: lootTable('slatewaterRidgeCrawlerRecovery', 'Slateback Ridge Crawler Recoveries', [
        drop('item-slatewater-ridge-crawler-carapace', "Slateback Carapace", 'material', 0.78, { tags:["material","carapace","chitin","slatewater"], valueCoin:15 }),
        drop('item-slatewater-ridge-crawler-abrasive-plate', "Slateback Abrasive Plate", 'material', 0.5, { tags:["material","abrasive","carapace","slatewater"], valueCoin:9 }),
    ]),
    starterBeast: lootTable('starterBeast', 'Starter Beast Drops', [
        drop('wild-rabbit-hide', 'Wild Rabbit Hide', 'material', 0.65, { tags: ['material', 'hide', 'beast'], valueCoin: 8 }),
    ]),
    starterGoblin: lootTable('starterGoblin', 'Starter Goblin Drops', [
        drop('goblin-scrap', 'Goblin Scrap', 'material', 0.45, { tags: ['material', 'beastman'], valueCoin: 12 }),
    ]),
    starterOrc: lootTable('starterOrc', 'Starter Orc Drops', [
        drop('orcish-scale', 'Orcish Scale', 'material', 0.35, { tags: ['material', 'beastman'], valueCoin: 18 }),
    ]),
    starterWorm: lootTable('starterWorm', 'Starter Worm Drops', [
        drop('worm-segment', 'Worm Segment', 'material', 0.55, { tags: ['material', 'vermiform'], valueCoin: 7 }),
    ]),
    starterMandragora: lootTable('starterMandragora', 'Starter Mandragora Drops', [
        drop('mandragora-sprout', 'Mandragora Sprout', 'material', 0.55, { tags: ['material', 'plantoid'], valueCoin: 7 }),
    ]),
    starterBat: lootTable('starterBat', 'Starter Bat Drops', [
        drop('bat-wing', 'Bat Wing', 'material', 0.55, { tags: ['material', 'beast'], valueCoin: 9 }),
    ]),
    starfenMiregel: lootTable('starfenMiregel', 'Miregel Ooze Recoveries', [
        drop('item-starfen-miregel-gel', 'Miregel Binding Gel', 'material', 0.85, { tags: ['material','gel','amorphous','starfen'], valueCoin: 9 }),
        drop('item-starfen-miregel-membrane', 'Miregel Membrane', 'material', 0.65, { tags: ['material','membrane','amorphous','starfen'], valueCoin: 10 }),
    ]),
    gloamwoodRootbound: lootTable('gloamwoodRootbound', 'Rootbound Bramble Recoveries', [
        drop('item-gloamwood-bramble-fiber', 'Bramble Fiber', 'material', 0.85, { tags: ['material','fiber','plantoid','gloamwood'], valueCoin: 16 }),
        drop('item-gloamwood-rootbound-sap', 'Rootbound Sap', 'material', 0.65, { tags: ['material','sap','plantoid','gloamwood'], valueCoin: 19 }),
    ]),
    elderwoodBarkboar: lootTable('elderwoodBarkboar', 'Barkboar Recoveries', [
        drop('item-elderwood-barkboar-hide', 'Barkboar Hide', 'material', 0.78, { tags: ['material', 'hide', 'beast', 'elderwood'], valueCoin: 16 }),
    ]),
    redstoneRidgeIbex: lootTable('redstoneRidgeIbex', 'Ridge Ibex Recoveries', [
        drop('item-redstone-ibex-hide', 'Ridge Ibex Hide', 'material', 0.74, { tags: ['material', 'hide', 'beast', 'redstone'], valueCoin: 18 }),
    ]),
    starfenMireHeron: lootTable('starfenMireHeron', 'Mirecrest Heron Recoveries', [
        drop('item-starfen-heron-feather', 'Mirecrest Feather', 'material', 0.8, { tags: ['material', 'feather', 'bird', 'starfen'], valueCoin: 14 }),
    ]),
    headwaterRedDeer: lootTable('headwaterRedDeer', 'Headwater Red Deer Recoveries', [
        drop('item-headwater-red-deer-hide', 'Headwater Red Deer Hide', 'material', 0.82, { tags: ['material', 'hide', 'beast', 'game', 'headwater'], valueCoin: 22 }),
        drop('item-headwater-red-deer-venison', 'Fresh Headwater Venison', 'material', 0.9, { tags: ['meat', 'food', 'game', 'beast', 'headwater'], valueCoin: 17 }),
        drop('item-headwater-red-deer-antler', 'Headwater Red Deer Antler', 'material', 0.68, { tags: ['material', 'antler', 'bone', 'game', 'headwater'], valueCoin: 20 }),
    ]),
    ironspineSnowhorn: lootTable('ironspineSnowhorn', 'Snowhorn Ibex Recoveries', [
        drop('item-ironspine-snowhorn-hide', 'Snowhorn Ibex Hide', 'material', 0.82, { tags: ['material', 'hide', 'beast', 'ironspine'], valueCoin: 24 }),
        drop('item-ironspine-snowhorn-meat', 'Fresh Snowhorn Meat', 'material', 0.88, { tags: ['meat', 'food', 'game', 'beast', 'ironspine'], valueCoin: 16 }),
    ]),
    ironspineCliffBear: lootTable('ironspineCliffBear', 'Cliff Bear Recoveries', [
        drop('item-ironspine-cliff-bear-hide', 'Cliff Bear Hide', 'material', 0.72, { tags: ['material', 'hide', 'fur', 'beast', 'ironspine'], valueCoin: 42 }),
        drop('item-ironspine-bear-fat', 'Cliff Bear Fat', 'material', 0.76, { tags: ['material', 'fat', 'beast', 'ironspine'], valueCoin: 18 }),
    ]),
    ironspineFroststepLynx: lootTable('ironspineFroststepLynx', 'Froststep Lynx Recoveries', [
        drop('item-ironspine-froststep-pelt', 'Froststep Lynx Pelt', 'material', 0.7, { tags: ['material', 'hide', 'fur', 'beast', 'ironspine'], valueCoin: 48 }),
    ]),
});

export function getLootTable(tableId) {
    return LOOT_TABLES[tableId] ?? null;
}

export function listLootTables() {
    return Object.values(LOOT_TABLES);
}

function lootTable(id, name, drops) {
    return Object.freeze({ id, name, drops: Object.freeze(drops) });
}

function drop(id, name, kind, chance, options = {}) {
    return Object.freeze({
        id,
        name,
        kind,
        chance,
        quantity: options.quantity ?? 1,
        valueCoin: options.valueCoin ?? 0,
        tags: Object.freeze(options.tags ?? []),
        ...(options.recoveryAction ? { recoveryAction: options.recoveryAction } : {}),
    });
}
