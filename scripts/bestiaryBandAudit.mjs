import {listPlaces} from '../js/text/data/places.js';
import {listCanonicalSpecies,listCanonicalPopulations} from '../js/text/data/ecologyRegistry.js';
import {createSeedEnemies} from '../js/text/data/seedEntities.js';
import {listLootTables} from '../js/text/data/lootTables.js';
import {listCanonicalItems} from '../js/text/data/canonicalItemRegistry.js';
import {listProductionDefinitions} from '../js/text/data/productionCatalog.js';
import {auditBestiaryBands} from './bestiaryBandEvidence.mjs';
console.log(JSON.stringify(auditBestiaryBands({places:listPlaces(),species:listCanonicalSpecies(),populations:listCanonicalPopulations(),enemies:createSeedEnemies(),lootTables:listLootTables(),items:listCanonicalItems(),processes:listProductionDefinitions()}),null,2));
