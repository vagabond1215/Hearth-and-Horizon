import { readdirSync, readFileSync } from 'node:fs';
import { resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const IDENTIFIER = /\b(?:\w+_GIL(?:_\w*)?|gil[A-Z]\w*|[A-Za-z]\w*Gil(?:[A-Z]\w*)?|Gil[A-Z]\w*|gil|Gil|GIL|CURRENCY_KEYS|conquestPoints|imperialStanding|alliedNotes|bayld|sparks|accolades)\b/g;
const SECONDARY = /\b(?:conquestPoints|imperialStanding|alliedNotes|bayld|sparks|accolades)\b/;
const WALLET = /\bwallet\b|\bCURRENCY_KEYS\b|\bcreateWallet\b|\bvalidatePersistedPlayerWallet\b/;
const EXCLUDED = new Set(['.git', 'node_modules', 'coverage', 'dist', 'docs', 'artifacts', '.cache']);
const EXTENSION = /\.(?:js|mjs|cjs|json|html|yaml|yml)$/;

function collect(directory, result) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
        if (EXCLUDED.has(entry.name)) continue;
        const path = resolve(directory, entry.name);
        if (entry.isDirectory()) collect(path, result);
        else if (entry.isFile() && EXTENSION.test(entry.name)) result.push(path);
    }
}

export function auditMonetaryReferences(root = ROOT) {
    const paths = [];
    collect(root, paths);
    const records = [];
    for (const path of paths.sort()) {
        const name = relative(root, path).replaceAll('\\', '/');
        if (name === 'scripts/auditMonetaryReferences.mjs' || name === 'tests/monetaryReferenceAudit.test.js') continue;
        const lines = readFileSync(path, 'utf8').split(/\r?\n/);
        const identifiers = new Set();
        const secondaryLines = [];
        const walletLines = [];
        let hits = 0;
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            const matches = [...line.matchAll(IDENTIFIER)].map(match => match[0]);
            if (matches.length) {
                hits += matches.length;
                matches.forEach(match => identifiers.add(match));
            }
            if (SECONDARY.test(line)) secondaryLines.push(i + 1);
            if (WALLET.test(line)) walletLines.push(i + 1);
        }
        if (hits || walletLines.length) records.push({ path: name, hits, identifiers: [...identifiers].sort(), secondaryLines, walletLines });
    }
    return { filesScanned: paths.length - paths.filter(path => /(?:auditMonetaryReferences\.mjs|monetaryReferenceAudit\.test\.js)$/.test(path)).length, records };
}

export function formatMonetaryAudit(audit) {
    return [
        `MONETARY_AUDIT scanned=${audit.filesScanned} matching=${audit.records.length}`,
        ...audit.records.map(record => `MONETARY_REFERENCE ${JSON.stringify(record)}`),
    ].join('\n');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    console.log(formatMonetaryAudit(auditMonetaryReferences()));
}
