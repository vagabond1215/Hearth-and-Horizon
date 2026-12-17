import {listCanonicalEcologyFamilies,listCanonicalSpecies,listCanonicalPopulations} from '../js/text/data/ecologyRegistry.js';
import {createSeedEnemies} from '../js/text/data/seedEntities.js';
import {listLootTables} from '../js/text/data/lootTables.js';
import {listCanonicalItems} from '../js/text/data/canonicalItemRegistry.js';
import {listProductionDefinitions} from '../js/text/data/productionCatalog.js';
import {auditCreatureResources} from './creatureResourceEvidence.mjs';
const report=auditCreatureResources({families:listCanonicalEcologyFamilies(),species:listCanonicalSpecies(),populations:listCanonicalPopulations(),enemies:createSeedEnemies(),lootTables:listLootTables(),items:listCanonicalItems(),processes:listProductionDefinitions()});
process.stdout.write(JSON.stringify(report,null,2)+'\n');
