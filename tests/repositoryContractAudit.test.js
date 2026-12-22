import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';

import { collectRepositoryContractIssues, formatRepositoryAudit } from '../scripts/repositoryAudit.js';

test('repository contract audit keeps runtime package profile docs and hosted Check synchronized', () => {
    assert.deepEqual(collectRepositoryContractIssues(), []);
    assert.match(formatRepositoryAudit().text, /Status: PASS/);
});

// Exercise the same reader with one in-memory edit. No working files are touched.
function fixture(file, edit) {
    let used = false;
    const issues = collectRepositoryContractIssues({
        readFile(root, name) {
            const original = readFileSync(join(root, name), 'utf8').replace(/\r\n/g, '\n');
            if (name !== file) return original;
            const changed = edit(original);
            assert.notEqual(changed, original, 'Fixture no longer matches ' + file);
            used = true;
            return changed;
        },
    });
    assert.ok(used, file);
    return issues;
}

const profile = 'PROJECT_PROFILE.yaml';
const catalog = 'docs/SYSTEM_CATALOG.md';
const handoff = 'docs/THREAD_HANDOFF.md';
const workflow = '.github/workflows/check.yml';

test('historical snapshots and CRLF do not override the current summary', () => {
    assert.deepEqual(fixture(handoff, s => (s + '\n## History\n```text\nProduct: 0.9.500.2\nData: 82\n```\n').replaceAll('\n', '\r\n')), []);
    assert.deepEqual(fixture(profile, s => s + '\narchive:\n  current_game_state: 21\n'), []);
});

test('each of the six current contracts must match exactly, once, in its own section', () => {
    for (const label of ['Product', 'Package', 'Account Save', 'Game State', 'Data', 'Benchmark']) {
        const field = new RegExp('^' + label + ':.*$', 'm');
        const stale = fixture(handoff, s => s.replace(field, '$&0') + '\n## History\n' + s.match(field)[0]);
        assert.ok(stale.some(issue => issue.includes('current ' + label)), label);
        assert.ok(fixture(handoff, s => s.replace(field, '$&\n$&')).length, label);
    }
});

const cases = [
    ['profile duplicate', profile, '  current_data_version:', '  current_data_version: 82\n  current_data_version:', /Duplicate profile field/],
    ['profile missing', profile, 'current_benchmark_version:', 'prior_benchmark_version:', /quality.current_benchmark/],
    ['profile wrong section', profile, 'quality:\n', 'historical_quality:\n', /quality.current_product/],
    ['authority substitution', profile, 'roadmap: docs/ROADMAP.md', 'roadmap: docs/QUALITY_GATES.md', /authority.roadmap/],
    ['missing reference', profile, 'docs/ZONE_PLAN_WAYMEET_MARCHES.md', 'docs/MISSING.md', /Missing repository file/],
    ['phase promotion', profile, 'first_playable_accepted: false', 'first_playable_accepted: true', /first_playable_accepted/],
    ['roadmap status drift', 'docs/ROADMAP.md', 'first-playable | unaccepted', 'first-playable | accepted', /roadmap acceptance/],
    ['unknown revision', catalog, '`progression` 0.8.1', '`progression` 9.9.9', /revision/],
    ['missing system', catalog, '#### Character progression', '### Character progression', /Incomplete/],
    ['duplicate system', catalog, '`progression` 0.8.1', '`activityAdvance` 0.7.0', /Duplicate inventory ID/],
    ['invented system', catalog, '`progression` 0.8.1', '`noSuchKey` 0.8.1', /Unknown inventory ID/],
    ['unrelated caller', catalog, '../js/text/systems/rewardEngine.js', '../js/main.js', /does not import/],
    ['missing test', catalog, '../tests/playerDangerRecoveryFlow.test.js', '../tests/absent.test.js', /Invalid inventory reference/],
    ['missing evidence level', catalog, '**Integrated** · E2', '**Integrated** · unknown', /Missing inventory evidence/],
    ['assignment conflict', handoff, 'Assignment: ', 'Assignment: different-', /inconsistent assignment/],
    ['invalid lifecycle', profile, 'latest_bounded_unit_status: ', 'latest_bounded_unit_status: unknown-', /profile assignment/],
    ['missing hosted SHA', handoff, 'Hosted evidence: ', 'Hosted evidence: short-', /hosted evidence identity/],
    ['wrong benchmark job', 'docs/PERFORMANCE_BUDGET.md', '| Job ', '| Job 7', /benchmark evidence/],
    ['commented command', workflow, 'run: npm test', '# run: npm test', /command order/],
    ['skipped step', workflow, 'run: npm test', 'if: false\n        run: npm test', /command order/],
    ['duplicate command', workflow, 'run: npm test', 'run: npm test\n        run: npm test', /command order/],
    ['local check drift', 'package.json', 'npm run audit:repo && npm test', 'npm test', /check sequence/],
];
for (const [label, file, from, to, expected] of cases) {
    test('audit rejects ' + label, () => {
        assert.match(fixture(file, s => s.replace(from, to)).join('\n'), expected);
    });
}

test('hosted run commands must occur in the local check order', () => {
    const issues = fixture(workflow, s => s.replace('run: npm test', 'TEMP')
        .replace('run: npm run census', 'run: npm test').replace('TEMP', 'run: npm run census'));
    assert.match(issues.join('\n'), /command order/);
});

test('current lifecycle summary lists every direct timed-task owner once', () => {
    const systems = new URL('../js/text/systems/', import.meta.url);
    const owners = readdirSync(systems).filter(file => file.endsWith('.js') && file !== 'timedTaskEngine.js')
        .filter(file => readFileSync(new URL(file, systems), 'utf8').includes('startTimedTask'));
    const policy = readFileSync(new URL('../docs/RESOURCE_LIFECYCLE.md', import.meta.url), 'utf8');
    const current = policy.split('## Timed-task ownership — current contract')[1].split('\n## ')[0];
    const listed = [...current.matchAll(/^- `(\w+\.js)`/gm)].map(match => match[1]);
    assert.deepEqual(listed.sort(), owners.sort());
});
