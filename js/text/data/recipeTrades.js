import { TRADE_DEFINITIONS, getProductionTradeOperation } from './tradeWorkshopCatalog.js';

// Explicit exceptions to skill and workplace defaults. Never infer a trade from a place name.
const classifications = new Map();
function classify(parent, specialty, ids) {
    for (const id of ids) classifications.set(id, Object.freeze({ parent, specialty }));
}
classify('Textileworking', 'Textiles', [
    'process-starfen-archive-silk-binding',
    'craft-starfen-silk-waterproof-wrap',
    'process-crownfields-flax-packing-pad',
    'craft-redstone-bunchgrass-thatch-mat',
    'craft-emberwash-saltgrass-shade-mat',
    'craft-emberwash-feather-dustwrap',
    'craft-emberwash-lizard-dustwrap',
    'craft-emberwash-plated-dustwrap',
    'craft-emberwash-dustwrap-repair-kit',
    'craft-deepvein-silk-carrying-panel',
    'process-crownfields-linen-cloth',
    'craft-crownfields-woad-linen',
    'craft-starfen-indigo-linen',
    'craft-coppergrass-crimson-linen',
    'craft-ironspine-frostmantle-reinforcement',
    'craft-delta-woven-reed-matting',
    'craft-waymeet-feather-padded-pack-mat',
    'craft-waymeet-sedge-pack-mat',
    'process-material-hemp-canvas',
    'craft-material-hemp-net-webbing',
    'craft-material-flax-lamp-wick',
]);
classify('Stoneworking', 'Stonework', [
    'process-redstone-stonewisp-powder',
    'process-slatewater-blue-slate-tile',
    'craft-slatewater-glazed-blue-slate-plaque',
    'process-waymeet-dress-roadstone',
    'craft-material-whetstone',
]);
classify('Alchemy and Apothecary', 'Compounding', [
    'process-elderwood-amberwing-reagent',
    'process-starfen-miregel-sealant',
    'process-redstone-drythorn-resin-sealant',
    'process-emberwash-panbloom-dye-bath',
    'process-elderwood-bluebell-dye-bath',
    'process-emberwash-saltglass-reagent',
    'process-emberwash-red-ochre-pigment',
    'process-crownfields-woad-pigment',
    'process-elderwood-orchid-absolute',
    'process-redstone-crocus-pigment',
    'process-starfen-indigo-pigment',
    'craft-starfen-moonlotus-orchid-perfume',
    'process-coppergrass-madder-pigment',
    'process-slatewater-lichen-pigment',
    'process-great-mere-siltglass-oil',
    'process-great-mere-shell-lime',
    'process-delta-shell-lime',
    'process-gloamwood-bitterbark-tannin',
    'process-material-quicklime',
    'process-material-alum-mordant',
    'process-material-wood-ash-potash',
]);
classify('Metalworking', 'Smelting', [
    'process-redstone-iron-bloom',
    'process-material-tin-ingot',
    'process-material-lead-ingot',
    'process-material-gold-ingot',
    'process-material-bronze-ingot',
    'process-material-brass-ingot',
    'process-material-pewter-ingot',
]);
classify('Textileworking', 'Cordage', [
    'process-starfen-reed-cord',
    'process-emberwash-cinderbrush-cord',
    'process-lower-deepvein-pale-silk-cord',
    'process-lower-deepvein-glowmoss-wick-cord',
    'process-great-mere-rush-cord',
    'craft-great-mere-tarred-net-line',
    'process-material-hemp-twine',
    'process-material-hemp-cord',
    'process-material-hemp-rope',
    'process-material-hemp-hawser',
]);
classify('Alchemy and Apothecary', 'Herbal Preparation', [
    'craft-timbercross-willowherb-poultice',
    'process-emberwash-dry-desert-sage',
    'process-headwater-dry-meadowsweet',
    'process-waymeet-dry-heather',
]);
classify('Textileworking', 'Weaving', [
    'craft-timbercross-sedge-mat',
]);
classify('Leatherworking', 'Tanning', [
    'process-emberwash-hare-fur-patch',
    'process-emberwash-small-lizard-patch',
    'process-emberwash-ridge-lizard-patches',
]);
classify('Leatherworking', 'Leathercraft', [
    'craft-emberwash-fur-dustwrap',
]);
classify('Provisioning', 'Preservation', [
    'process-emberwash-caravan-salt',
    'process-lower-deepvein-refine-cave-salt',
    'process-delta-refine-sea-salt',
]);
classify('Textileworking', 'Spinning', [
    'process-deepvein-loomsilk-thread',
    'process-crownfields-flax-thread',
    'process-material-hemp-fiber',
    'process-material-hemp-yarn',
    'process-material-nettle-thread',
]);
classify('Jewelcraft', 'Lapidary', [
    'process-lower-deepvein-polish-quartz',
    'process-redstone-fire-opal-cut',
    'craft-redstone-fire-opal-brooch',
    'process-coppergrass-windglass-cabochon',
    'craft-coppergrass-windglass-travel-charm',
    'process-great-mere-polish-pearl',
]);
classify('Woodworking', 'Carpentry', [
    'craft-headwater-scute-willow-creel',
    'craft-headwater-willow-creel',
    'craft-material-giant-cane-poles',
    'craft-marsh-fishing-rod',
]);
classify('Woodworking', 'Charcoal making', [
    'process-material-charcoal',
    'process-material-charcoal-slatewater-spruce',
    'process-material-charcoal-starfen-willow',
    'process-material-charcoal-coppergrass-thornwood',
    'process-material-charcoal-ironspine-stonepine',
]);
classify('Woodworking', 'Bowmaking', [
    'craft-material-yew-bow-stave',
]);
classify('Woodworking', 'Cooperage', [
    'craft-material-hazel-hoop-bundle',
    'craft-material-oak-cooper-stave-set',
]);
classify('Metalworking', 'Toolmaking', [
    'craft-field-knife',
    'craft-prospector-pick',
    'craft-woodsman-hatchet',
    'craft-digging-spade',
    'craft-reed-sickle',
    'craft-bronze-pick',
]);
classify('Metalworking', 'Weaponsmithing', ['craft-bronze-sword', 'craft-bronze-axe', 'craft-bronze-dagger']);
classify('Metalworking', 'Armorsmithing', [
    'craft-bronze-cap', 'craft-bronze-harness', 'craft-bronze-subligar', 'craft-bronze-mittens', 'craft-iron-buckler',
]);

// Material-specific operations reviewed against canonical inputs and outputs.
classify('Leatherworking', 'Hide curing', ['process-redstone-sunscale-lining']);
classify('Leatherworking', 'Leathercraft', ['craft-coppergrass-windfang-grip']);
classify('Textileworking', 'Cordage', ['craft-coppergrass-fiber-grip']);
classify('Textileworking', 'Textiles', [
    'craft-starfen-miregel-wrap',
    'craft-starfen-waterproof-wrap',
]);
classify('Woodworking', 'Toolmaking', ['craft-coppergrass-talon-tool-fitting']);
classify('Stoneworking', 'Stonework', ['process-slatewater-mineral-plate']);

// Regional material and finished-product classifications.
classify('Textileworking', 'Cordage', ['craft-emberwash-small-game-kit', 'process-gloamwood-bramble-binding']);
classify('Textileworking', 'Weaving', ['craft-great-mere-laminate-creel']);
classify('Alchemy and Apothecary', 'Compounding', ['process-gloamwood-hollowcap-binder']);
classify('Provisioning', 'Preservation', ['craft-waymeet-preserving-bundle']);
classify('Construction', 'Roadworks', ['craft-waymeet-road-fascine', 'craft-waymeet-wheel-rut-repair-kit']);
classify('Glassworking', 'Glassmaking', ['process-material-clear-glass-batch']);

// Specialized operations retain their authored proficiency and facility requirements.
classify('Alchemy and Apothecary', 'Medicinal preparations', ['craft-ironspine-frost-lichen-salve', 'craft-gloamwood-field-dressing-roll']);
classify('Metalworking', 'Alloying', ['process-material-solder-bar', 'process-material-steel-bar']);
classify('Metalworking', 'Wire drawing', ['process-material-silver-wire']);
classify('Metalworking', 'Sheet metal', ['process-material-bronze-sheet']);
classify('Metalworking', 'Weaponsmithing', ['craft-material-steel-blade-blank']);
classify('Metalworking', 'Fine metalwork', ['craft-material-cloudsilver-spellwire']);

// Ceramic preparation, dye reference samples and marine repair products.
classify('Ceramics', 'Clay preparation', ['process-slatewater-white-clay-slip']);
classify('Ceramics', 'Glazing', ['craft-slatewater-silver-glaze']);
classify('Textileworking', 'Dyeing', ['craft-regional-dyers-sample-book']);
classify('Construction', 'Marine repair', ['craft-delta-marine-repair-panel', 'craft-delta-ordinary-repair-panel']);

// These labels organize Craft. Only the recipe and facility authorities set mechanical requirements.
export function recipeTrade(definition) {
    const { id, proficiencyId, requiredStationTags, kind } = definition;
    const op = getProductionTradeOperation(id);
    if (op.classification === 'pilot') {
        const trade = TRADE_DEFINITIONS[op.tradeId];
        const parent = { smithing: 'Metalworking', carpentry: 'Woodworking' }[op.tradeId] ?? trade.name;
        const specialty = trade.branches[op.branchId] ?? trade.focuses[op.focusId] ?? trade.name;
        return { parent, specialty };
    }
    if (classifications.has(id)) return classifications.get(id);
    if (proficiencyId === 'cooking') return { parent: 'Provisioning', specialty: kind === 'processing' ? 'Preparation' : 'Cooking' };
    if (proficiencyId === 'metalworking') return { parent: 'Metalworking', specialty: 'Smithing' };
    if (requiredStationTags.includes('woodshop')) return { parent: 'Woodworking', specialty: 'Carpentry' };
    if (requiredStationTags.includes('tannery')) return { parent: 'Leatherworking', specialty: kind === 'processing' ? 'Tanning' : 'Leathercraft' };
    return { parent: 'Other', specialty: 'Unclassified' };
}
