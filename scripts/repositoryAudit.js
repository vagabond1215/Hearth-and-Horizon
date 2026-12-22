import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { SYSTEM_VERSIONS, VERSION } from '../js/text/version.js';

const SCRIPT_PATH = fileURLToPath(import.meta.url);
const DEFAULT_ROOT = path.resolve(path.dirname(SCRIPT_PATH), '..');
const EXPECTED_CHECK = 'npm run audit:repo && npm test && npm run census && npm run benchmark && npm run benchmark:sample';

function readText(rootDir, relativePath) {
    return fs.readFileSync(path.join(rootDir, relativePath), 'utf8');
}

const CONTRACTS = [
    ['Product', 'current_product_version', VERSION.product],
    ['Package', 'current_package_version', VERSION.package],
    ['Account Save', 'current_account_save', VERSION.accountSave],
    ['Game State', 'current_game_state', VERSION.gameState],
    ['Data', 'current_data_version', VERSION.data],
    ['Benchmark', 'current_benchmark_version', VERSION.benchmark],
];

const AUTHORITIES = {
    instructions: 'AGENTS.md',
    handoff: 'docs/THREAD_HANDOFF.md',
    execution_pipeline: 'docs/EXECUTION_PIPELINE.md',
    design_direction: 'docs/DEVELOPMENT_DIRECTION.md',
    roadmap: 'docs/ROADMAP.md',
    architecture: 'docs/ARCHITECTURE.md',
    runtime_version: 'js/text/version.js',
    quality_gates: 'docs/QUALITY_GATES.md',
    version_protocol: 'docs/VERSIONING_AND_RELEASE_ROADMAP.md',
    system_catalog: 'docs/SYSTEM_CATALOG.md',
    resource_lifecycle: 'docs/RESOURCE_LIFECYCLE.md',
    performance_budget: 'docs/PERFORMANCE_BUDGET.md',
    world_policy: 'docs/WORLD_IDENTITY_AND_CONTENT_POLICY.md',
};

// Only the project's top-level blocks and simple two-space scalar fields are audited.
function profileFields(text, issues) {
    const fields = new Map();
    const sections = new Set();
    let section;
    for (const line of text.split('\n')) {
        if (/^\S/.test(line) && !line.startsWith('#')) {
            section = /^(\w+):\s*$/.exec(line)?.[1];
            if (section && sections.has(section)) issues.push(`Duplicate profile section: ${section}`);
            if (section) sections.add(section);
        }
        const match = /^  (\w+):\s*(.*)$/.exec(line);
        if (!section || !match) continue;
        const key = section + '.' + match[1];
        if (fields.has(key)) issues.push(`Duplicate profile field: ${key}`);
        fields.set(key, match[2].trim().replace(/^(['"])(.*)\1$/, '$2'));
    }
    return fields;
}

function section(text, heading, issues) {
    const parts = text.split('\n## ' + heading + '\n');
    if (parts.length !== 2) issues.push(`Expected one section: ${heading}`);
    return parts[1]?.split('\n## ')[0] ?? '';
}

function checkSummary(file, text, issues) {
    // A current summary is a text fence containing contract labels. Historical
    // sections are outside the designated opening section in each authority.
    const heading = {
        'README.md': 'Current maturity — Integrated Gameplay Prototype',
        [AUTHORITIES.handoff]: 'Checkpoint',
        [AUTHORITIES.system_catalog]: 'Current baseline',
    }[file];
    const current = heading ? section(text, heading, issues) : text.split('\n## ')[0];
    const blocks = [...current.matchAll(/^```text\n([\s\S]*?)^```[ \t]*$/gm)]
        .map(match => match[1]).filter(block => /^(Product|Package|Account Save|Game State|Data|Benchmark):/m.test(block));
    if (blocks.length !== 1) issues.push(`${file}: expected one current contract block`);
    const lines = (blocks[0] ?? '').split('\n').map(line => line.trim());
    for (const [label, , value] of CONTRACTS) {
        const entries = lines.filter(line => line.startsWith(label + ':'));
        if (entries.length !== 1 || entries[0].slice(label.length + 1).trim() !== String(value)) {
            issues.push(`${file}: expected one current ${label} = ${value}`);
        }
    }
}

function checkInventory(text, read, issues) {
    const inventory = section(text, 'Technical maturity inventory', issues);
    const entries = inventory.split(/^#### /m).slice(1);
    const ids = new Set();
    for (const entry of entries) {
        const match = /^.+ — `(\w+)` (\S+)$/m.exec(entry.split('\n')[0]);
        if (!match) {
            issues.push('Malformed inventory heading: ' + entry.split('\n')[0]);
            continue;
        }
        const [, id, revision] = match;
        if (ids.has(id)) issues.push('Duplicate inventory ID: ' + id);
        ids.add(id);
        if (!Object.hasOwn(SYSTEM_VERSIONS, id) || SYSTEM_VERSIONS[id] !== revision) {
            issues.push(`Unknown inventory ID or revision: ${id} ${revision}`);
        }
        if (!/^\*\*(Integrated|Instrumented)\*\* · E[0-5]\b.*\]\(\.\.\/tests\/[\w.-]+\.test\.js\)/m.test(entry)) {
            issues.push('Missing inventory evidence: ' + id);
        }
        const pair = /^\[[^\]]+\]\(\.\.\/((?:js|scripts)\/[\w/]+\.js)\) → \[[^\]]+\]\(\.\.\/((?:js|scripts)\/[\w/]+\.js)\)/m.exec(entry);
        if (!pair) {
            issues.push('Missing inventory source pair: ' + id);
        } else {
            const [, caller, owner] = pair;
            const imports = read(caller).matchAll(/\bfrom\s+['"](\.[^'"]+)['"]/g);
            if (![...imports].some(([, source]) => path.posix.join(path.posix.dirname(caller), source) === owner)) {
                issues.push('Inventory caller does not import owner: ' + id);
            }
        }
    }
    if (ids.size < 20) issues.push('Incomplete Package B inventory');
    for (const [, target] of inventory.matchAll(/\]\(([^)]+)\)/g)) {
        if (/^(#|https:\/\/)/.test(target)) continue;
        const file = path.posix.normalize('docs/' + target.split('#')[0]);
        if (!/^(js|scripts|tests|docs|\.github\/workflows)\/[\w./-]+\.(m?js|md|yml)$/.test(file) || !read(file)) {
            issues.push('Invalid inventory reference: ' + target);
        }
    }
}

function checkAssignment(fields, read, issues) {
    const track = fields.get('progression.current_track');
    const unit = fields.get('progression.latest_bounded_unit');
    const status = fields.get('progression.latest_bounded_unit_status');
    const trackStatus = fields.get('progression.current_track_status');
    const work = fields.get('git.current_normal_work');
    if (!track || !unit || !['active', 'blocked', 'complete-local'].includes(status)
        || (status === 'complete-local'
            ? trackStatus !== 'complete-local-safe-partial' || work !== 'awaiting-explicit-selection'
            : trackStatus !== status || work !== unit)) {
        issues.push('Inconsistent profile assignment or status');
    }
    for (const file of [AUTHORITIES.handoff, AUTHORITIES.execution_pipeline]) {
        const lines = section(read(file), 'Current assignment', issues).split('\n').filter(line => line.startsWith('Assignment:'));
        if (lines.length !== 1 || lines[0] !== `Assignment: ${track} | ${unit} | ${status}`) {
            issues.push(file + ': inconsistent assignment');
        }
    }
    const checkpoint = section(read(AUTHORITIES.handoff), 'Checkpoint', issues);
    const records = checkpoint.split('\n').filter(line => line.startsWith('Hosted evidence:'));
    if (records.length !== 1 || !/^Hosted evidence: [a-f0-9]{40} \| Check [1-9]\d* \| Job [1-9]\d* \| (success|failure|pending|cancelled)$/.test(records[0])) {
        issues.push('Invalid hosted evidence identity or result');
    }
    const budget = read(AUTHORITIES.performance_budget);
    const reference = section(budget, 'Benchmark ' + VERSION.benchmark + ' reference samples', issues);
    const samples = [...reference.matchAll(/^Evidence: ([a-f0-9]{40}) \| Check ([1-9]\d*) \| Job ([1-9]\d*) \| Benchmark (\d+)$/gm)];
    const [, sha, run, job, protocol] = samples[0] ?? [];
    if (samples.length !== 1 || Number(protocol) !== VERSION.benchmark
        || !reference.includes(`https://github.com/vagabond1215/Hearth-and-Horizon/actions/runs/${run}/job/${job})`)
        || (records[0]?.includes(`| Job ${job} |`) && records[0] !== `Hosted evidence: ${sha} | Check ${run} | Job ${job} | success`)) {
        issues.push('Inconsistent benchmark evidence identity');
    }
}

export function collectRepositoryContractIssues({ rootDir = DEFAULT_ROOT, readFile = readText } = {}) {
    const issues = [];
    const cache = new Map();
    function read(file) {
        if (!cache.has(file)) {
            try {
                cache.set(file, readFile(rootDir, file).replace(/\r\n/g, '\n'));
            } catch (error) {
                if (error.code !== 'ENOENT') throw error;
                issues.push('Missing repository file: ' + file);
                cache.set(file, '');
            }
        }
        return cache.get(file);
    }
    const packageJson = JSON.parse(read('package.json') || '{}');
    if (VERSION.product !== VERSION.package || packageJson.version !== VERSION.package) issues.push('Product/package version mismatch');
    if (packageJson.engines?.node !== '>=24') issues.push('package.json engines.node must remain >=24');
    if (packageJson.scripts?.check !== EXPECTED_CHECK) issues.push('Unexpected package.json check sequence');

    const workflow = read('.github/workflows/check.yml');
    const jobs = workflow.split('\njobs:\n')[1]?.split(/^  test:$/m) ?? [];
    const job = jobs[1]?.split(/\n(?= {0,2}\S)/)[0] ?? '';
    const steps = job.split('\n    steps:\n');
    const commands = [...(steps[1] ?? '').matchAll(/^        run: (.+)$/gm)].map(match => match[1].trim());
    if (jobs.length !== 2 || steps.length !== 2 || commands.join(' && ') !== EXPECTED_CHECK
        || commands.length !== EXPECTED_CHECK.split(' && ').length || /^ +(continue-on-error: true|if:)/m.test(job)) {
        issues.push('Unexpected hosted Check command order');
    }

    const fields = profileFields(read('PROJECT_PROFILE.yaml'), issues);
    function expect(key, value) {
        if (fields.get(key) !== String(value)) issues.push(`Expected ${key} = ${value}`);
    }
    for (const [, key, value] of CONTRACTS) expect('quality.' + key, value);
    for (const [key, file] of Object.entries(AUTHORITIES)) {
        expect('authority.' + key, file);
    }
    for (const [key, file] of fields) {
        if (!key.startsWith('authority.') || !file) continue;
        if (!/^(?:AGENTS\.md|(?:docs|js)\/[\w/-]+\.(?:md|js))$/.test(file) || !read(file)) {
            issues.push('Invalid authority: ' + key);
        }
    }
    expect('repository.name', 'vagabond1215/Hearth-and-Horizon');
    expect('repository.default_branch', 'main');
    expect('project.phase', 'pre-alpha-0.1-integrated-prototype');
    expect('progression.current_phase', '0.1');
    expect('progression.first_playable_accepted', false);
    expect('progression.next_roadmap_gate', 'first-playable');
    expect('progression.next_roadmap_gate_status', 'unaccepted');
    const roadmap = read(AUTHORITIES.roadmap);
    const acceptance = roadmap.split('\n## ')[0].split('\n').filter(line => line.startsWith('Acceptance:'));
    if (acceptance.length !== 1 || acceptance[0] !== 'Acceptance: 0.1 | first-playable | unaccepted'
        || VERSION.released !== false || SYSTEM_VERSIONS.versionManifest !== VERSION.product) {
        issues.push('Inconsistent roadmap acceptance or release status');
    }
    for (const file of ['README.md', AUTHORITIES.handoff, AUTHORITIES.execution_pipeline,
        AUTHORITIES.roadmap, AUTHORITIES.system_catalog, AUTHORITIES.version_protocol]) {
        checkSummary(file, read(file), issues);
    }
    checkInventory(read(AUTHORITIES.system_catalog), read, issues);
    checkAssignment(fields, read, issues);
    return issues;
}

export function formatRepositoryAudit({ rootDir = DEFAULT_ROOT } = {}) {
    const issues = collectRepositoryContractIssues({ rootDir });
    const lines = [
        'Hearth & Horizon Repository Contract Audit',
        `Product: ${VERSION.product}`,
        `Package: ${VERSION.package}`,
        `Account Save: ${VERSION.accountSave}`,
        `Game State: ${VERSION.gameState}`,
        `Data: ${VERSION.data}`,
        `Benchmark: ${VERSION.benchmark}`,
    ];
    if (issues.length === 0) lines.push('Status: PASS');
    else {
        lines.push(`Status: FAIL (${issues.length} issue${issues.length === 1 ? '' : 's'})`);
        for (const issue of issues) lines.push(`- ${issue}`);
    }
    return { issues, text: lines.join('\n') };
}

if (process.argv[1] && path.resolve(process.argv[1]) === SCRIPT_PATH) {
    const result = formatRepositoryAudit();
    console.log(result.text);
    if (result.issues.length > 0) process.exitCode = 1;
}
