// Fixed edition identities and membership are durable study-key contracts.
// Add a new edition rather than expanding an acquired edition.
const volumes = Object.freeze([
    ['basic-smithing', 'Basic Metalworking', 'forge', ['craft-copper-trail-clasp', 'salvage-copper-trail-clasp', 'process-copper-scrap-remelt']],
    ['apprentice-smithing', 'Apprentice Metalworking', 'forge', ['process-material-copper-wire', 'craft-material-iron-nail-set', 'craft-material-iron-hinge-set']],
    ['journeyman-smithing', 'Journeyman Metalworking', 'forge', ['process-material-silver-ingot', 'process-material-silver-wire']],
    ['master-smithing', 'Master Metalworking', 'forge', ['craft-material-cloudsilver-spellwire', 'craft-material-steel-blade-blank']],
    ['fine-metal', 'Fine Metalwork', 'forge', ['craft-material-silver-setting-kit'], 'Specialty tome'],
    ['basic-leather', 'Basic Leatherworking', 'tannery', ['process-elderwood-tanned-hide', 'craft-elderwood-hide-binding', 'craft-elderwood-forester-gloves']],
    ['leather-patterns', 'Leather Armor Patterns', 'tannery', ['craft-leather-vest', 'craft-leather-trousers', 'craft-elderwood-waywarden-mantle'], 'Specialty tome'],
    ['basic-wood', 'Basic Woodworking', 'woodshop', ['craft-elderwood-resin-board', 'process-elderwood-resin-pitch', 'craft-elderwood-trail-repair-bundle', 'craft-elderwood-hunters-bracer']],
    ['basic-provisions', 'Basic Provisioning', 'kitchen', ['cook-starfen-bluekelp-broth', 'cook-silverfin-sweetroot-stew']],
    ['fish-preparation', 'Fish Preparation', 'kitchen', ['process-starfen-clean-silverfin', 'cook-starfen-cleaned-silverfin-broth']],
    ['base-metal-alloys', 'Base Metals and Alloys', 'forge', ['process-material-tin-ingot', 'process-material-lead-ingot', 'process-material-bronze-ingot', 'process-material-pewter-ingot', 'process-material-solder-bar'], 'Specialty tome'],
].map(([id, name, station, recipes, kind = 'Trade book']) => Object.freeze({
    id: 'book-' + id, name, station, recipes: Object.freeze(recipes), kind,
})));
const editions = new Map(volumes.flatMap(book => book.recipes.map(id => [id, book])));

export function listRecipeEditions() {
    return volumes;
}

export function getRecipeEditionForRecipe(id) {
    return editions.get(id) ?? null;
}
