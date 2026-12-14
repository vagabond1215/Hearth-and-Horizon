import test from 'node:test';
import assert from 'node:assert/strict';
import { auditMonetaryReferences, formatMonetaryAudit } from '../scripts/auditMonetaryReferences.mjs';

test('monetary reference audit inventories real source, schema, tests and browser fixtures', () => {
    const audit = auditMonetaryReferences();
    assert.ok(audit.filesScanned > 100);
    for (const path of [
        'js/text/data/systemConstants.js',
        'js/text/systems/playerWalletPersistence.js',
        'js/text/systems/shopEngine.js',
        'tests/currentSchemaPlayerWallet.test.js',
    ]) assert.ok(audit.records.some(record => record.path === path), path);
    assert.equal(new Set(audit.records.map(record => record.path)).size, audit.records.length);
    // Diagnostic inventory, not a zero-legacy assertion until the scoped migration is complete.
    console.log(formatMonetaryAudit(audit));
});
