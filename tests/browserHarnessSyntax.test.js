import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

test('browser baseline and shared journey scripts parse before hosted browser execution', () => {
    for (const name of ['browserBaseline.mjs', 'browserJourney.mjs']) {
        const path = fileURLToPath(new URL('../scripts/' + name, import.meta.url));
        const result = spawnSync(process.execPath, ['--check', path], { encoding: 'utf8' });
        assert.ifError(result.error);
        assert.equal(result.status, 0, name + ': ' + result.stderr);
    }
});
