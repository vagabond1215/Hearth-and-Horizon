import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { VERSION } from '../js/text/version.js';

import { assessJourney, JOURNEY_STEPS, THORNWALL_STEPS, BASIC_HUNT_STEPS, LOCALITY_REPAIR_STEPS, T2B_QA_STEP, T2C_QA_STEP, COPPER_QA_STEPS, WIRE_TRADE_STEPS, MISTMERE_FISHING_STEPS, VILLAGE_JOURNEY_STEPS } from './browserJourney.mjs';

const journey = process.argv.includes('--journey');
const thornwall = process.argv.includes('--thornwall');
const qa = process.argv.includes('--qa');
const trade = process.argv.includes('--trade');
const basicHunt = process.argv.includes('--basic-hunt');
const localityRepair = process.argv.includes('--locality-repair');
if (localityRepair && (!journey || thornwall || qa || trade || basicHunt || process.argv.includes('--wire-trade'))) throw new Error('--locality-repair requires ordinary Brasshaven journey');
if (basicHunt && (!journey || !thornwall || qa || trade)) throw new Error('--basic-hunt requires normal --journey --thornwall');
if (trade && (!journey || !thornwall || qa)) throw new Error('--trade requires normal --journey --thornwall');
if (qa && !journey) throw new Error('--qa requires --journey');
const copperQa = qa && !thornwall;
const wireTrade = process.argv.includes('--wire-trade');
const mistmereFishing = process.argv.includes('--mistmere-fishing');
const villageJourney = process.argv.includes('--mistmere-villages');
if (villageJourney && (!journey || mistmereFishing || thornwall || qa || trade || basicHunt || localityRepair || wireTrade))
    throw new Error('--mistmere-villages requires an ordinary independent journey');
if (mistmereFishing && (!journey || thornwall || qa || trade || basicHunt || localityRepair || wireTrade)) throw new Error('--mistmere-fishing requires an ordinary independent journey');
if (wireTrade && (!journey || thornwall || qa || trade)) throw new Error('--wire-trade requires normal Brasshaven --journey');
const characterName = journey ? 'R2 Wayfarer' : 'R1 Wayfarer';
const out = resolve(journey ? (villageJourney ? 'artifacts/browser-mistmere-villages' : mistmereFishing ? 'artifacts/browser-mistmere-fishing' : localityRepair ? 'artifacts/browser-locality-repair' : thornwall ? (basicHunt ? 'artifacts/browser-basic-hunt' : qa ? 'artifacts/browser-thornwall-qa' : trade ? 'artifacts/browser-thornwall-trade' : 'artifacts/browser-thornwall') : copperQa ? 'artifacts/browser-brasshaven-copper-qa' : wireTrade ? 'artifacts/browser-brasshaven-wire-trade' : 'artifacts/browser-journey') : 'artifacts/browser-baseline');
await mkdir(out, { recursive: true });
const report = {
    scope: villageJourney ? 'Fresh Mistmere adopted village travel and trade; scripted E3 probe, not human playtest' : mistmereFishing ? 'Fresh Mistmere natural fishing and cooking; scripted E3 probe, not human playtest' : localityRepair ? 'R4 free locality navigation regression; scripted E3, not human playtest' : basicHunt ? 'R2 natural Brush Hare population hunt and raw recovery; scripted E3, not human playtest' : wireTrade ? 'T2e natural Brasshaven copper wire and trade; scripted E3, not human playtest' : copperQa ? 'T2d Brasshaven raw-material-assisted copperworking and recycling; NOT E3' : trade ? 'T2a unassisted trade and manufacturing; scripted E3, not human playtest' : qa ? 'DEV1 assisted integrated browser mechanics; NOT E3 reachability' : journey ? 'R2 scripted fresh-character reachability; not human playtest' : 'R1 browser startup and continuity smoke; not First Playable acceptance',
    commit: process.env.GITHUB_SHA || execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
    version: VERSION, node: process.version, platform: process.platform,
    browser: null, steps: [], diagnostics: [], viewports: [], storageKeys: [],
};
const steps = ['runtime', 'serve', 'fresh landing', 'local profile', 'character creation', 'game shell', 'primary navigation', ...(journey ? (villageJourney ? VILLAGE_JOURNEY_STEPS : mistmereFishing ? MISTMERE_FISHING_STEPS : localityRepair ? LOCALITY_REPAIR_STEPS : basicHunt ? BASIC_HUNT_STEPS : thornwall ? [...THORNWALL_STEPS, ...(qa ? [T2B_QA_STEP,T2C_QA_STEP] : [])] : copperQa ? COPPER_QA_STEPS : wireTrade ? WIRE_TRADE_STEPS : JOURNEY_STEPS) : ['journal sections', 'compact views', 'adaptive scene', 'paced locality search', 'save and reopen', 'locality decision pause and reopen', 'narrow viewport'])];
if (!journey) steps.splice(steps.indexOf('journal sections'), 0, 'modal interaction');
for (const name of steps) report.steps.push({ name, status: 'NOT RUN' });
let server, browser, context, page, active, origin;
const checkpoint = async (name, fn) => {
    active = report.steps.find(s => s.name === name);
    assert.ok(active, 'Unregistered browser checkpoint: ' + name);
    await fn();
    active.status = 'PASS';
    active = null;
};
const shot = name => page.screenshot({ path: resolve(out, name + '.png'), fullPage: true, timeout: 10000 });
const visible = async locator => { await locator.waitFor({ state: 'visible', timeout: 12000 }); };
const assertFocused = async locator => assert.ok(await locator.evaluate(el => el === document.activeElement),
    'Expected keyboard focus on ' + locator);
const screen = name => page.locator('#app[data-screen="' + name + '"]');
const metrics = async name => {
    report.viewports.push(await page.evaluate(label => ({
        label, width: innerWidth, height: innerHeight,
        documentWidth: document.documentElement.scrollWidth,
        horizontalOverflow: Math.max(0, document.documentElement.scrollWidth - innerWidth),
    }), name));
};
function diagnostic(kind, message) {
    report.diagnostics.push({ kind, message: String(message).slice(0, 600) });
}
function attachDiagnostics(page) {
    page.on('pageerror', error => diagnostic('page error', error.message));
    page.on('console', msg => { if (['error', 'warning'].includes(msg.type())) diagnostic('console ' + msg.type(), msg.text()); });
    page.on('requestfailed', req => diagnostic('request failed', req.url() + ' ' + req.failure()?.errorText));
    page.on('response', response => {
        if (response.url().startsWith(origin) && response.status() >= 400 && !response.url().endsWith('/favicon.ico')) {
            diagnostic('HTTP error', response.status() + ' ' + response.url());
        }
    });
}
try {
    await checkpoint('runtime', async () => {
        assert.ok(Number(process.versions.node.split('.')[0]) >= 24, 'Node 24+ required');
        const { chromium } = await import('playwright');
        browser = await chromium.launch({ headless: true });
        report.browser = 'Chromium ' + browser.version();
    });
    await checkpoint('serve', async () => {
        const reservation = createServer();
        await new Promise((resolve, reject) => {
            reservation.once('error', reject);
            reservation.listen(0, '127.0.0.1', resolve);
        });
        const port = reservation.address().port;
        await new Promise(resolve => reservation.close(resolve));
        origin = 'http://127.0.0.1:' + port;
        server = spawn(process.execPath, ['scripts/serve.js'], { env: { ...process.env, HOST: '127.0.0.1', PORT: String(port), HEARTH_HORIZON_QA: qa ? '1' : '0' }, stdio: ['ignore', 'pipe', 'pipe'] });
        server.stderr.on('data', chunk => diagnostic('server stderr', chunk));
        server.on('error', err => diagnostic('server error', err.message));
        let ready = false;
        for (let i = 0; i < 100 && server.exitCode === null; i++) {
            try {
                const response = await fetch(origin, { signal: AbortSignal.timeout(500) });
                if (response.ok && (await response.text()).includes('Hearth &amp; Horizon')) { ready = true; break; }
            } catch {}
            await delay(100);
        }
        assert.ok(ready, 'Production development server did not serve index.html');
    });
    context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    page = await context.newPage();
    page.setDefaultTimeout(12000);
    attachDiagnostics(page);
    await checkpoint('fresh landing', async () => {
        await page.goto(origin, { waitUntil: 'load' });
        await visible(screen('menu'));
        await visible(page.getByRole('heading', { name: 'Hearth & Horizon', exact: true }));
        assert.equal(await page.evaluate(() => Object.hasOwn(localStorage, 'hearthHorizonAccounts')), false);
        await visible(page.getByRole('button', { name: 'Create Local Account', exact: true }));
        await shot('01-landing-desktop');
    });
    await checkpoint('local profile', async () => {
        await page.getByRole('button', { name: 'Create Local Account', exact: true }).click();
        await assertFocused(page.getByLabel('Account name', { exact: true }));
        await visible(page.getByText('This pre-alpha local profile is not secure authentication. Use a throwaway passphrase, never a real password.', { exact: true }));
        assert.equal(await page.getByLabel('Passphrase', { exact: true }).getAttribute('aria-describedby'), 'local-account-warning');
        await page.getByLabel('Account name', { exact: true }).fill(journey ? 'R2 Disposable' : 'R1 Disposable');
        await page.getByLabel('Passphrase', { exact: true }).fill('test-only-not-a-real-password');
        await page.getByRole('button', { name: 'Create Account', exact: true }).click();
        await visible(page.getByText('No characters yet.', { exact: true }));
        await visible(page.getByRole('button', { name: 'Create Character', exact: true }));
        report.storageKeys = await page.evaluate(() => Object.keys(localStorage).sort());
        assert.ok(report.storageKeys.includes(qa ? 'hearthHorizonQaAccounts' : 'hearthHorizonAccounts'));
        assert.equal(report.storageKeys.includes(qa ? 'hearthHorizonAccounts' : 'hearthHorizonQaAccounts'), false);
        assert.equal(await page.locator('.qa-mode-banner').count(), qa ? 1 : 0);
        await shot('02-local-profile');
    });
    await checkpoint('character creation', async () => {
        await page.getByRole('button', { name: 'Create Character', exact: true }).click();
        await visible(screen('creator'));
        await page.locator('[data-creator-choice="nation"][data-value="' + ((mistmereFishing || villageJourney) ? 'mistmere' : thornwall ? 'thornwall' : 'brasshaven') + '"]').click();
        await page.getByLabel('Name', { exact: true }).fill(characterName);
        await shot('03-creator');
        await page.getByRole('button', { name: 'Create Character', exact: true }).click();
        await visible(screen('creatorIntro'));
        await visible(page.getByRole('heading', { name: characterName, exact: true }));
        await shot('04-introduction');
        const entrance = await page.locator('.intro-prose p').allTextContents();
        assert.ok(entrance.length >= 4);
        await page.getByRole('button', { name: 'Begin Journey', exact: true }).click();
        assert.deepEqual(await page.locator('.current-situation .activity-feed-lines p').allTextContents(), entrance);
    });
    let place;
    await checkpoint('game shell', async () => {
        await visible(screen('game'));
        await visible(page.locator('.scene-view'));
        await visible(page.locator('.character-heading strong').filter({ hasText: characterName }));
        place = await page.locator('.place-heading strong').innerText();
        assert.match(place, (mistmereFishing || villageJourney) ? /Mistmere/i : thornwall ? /Thornwall/i : /Brasshaven/i);
        assert.doesNotMatch(await page.locator('.scene-view').innerText(), /storage chest|joiner's workbench|field satchel|Sweetroot bed|Start · (Smelt|Craft|Make)/i);
        report.startingPlace = place;
        await metrics('desktop');
        await shot('05-scene-desktop');
    });
    await checkpoint('primary navigation', async () => {
        const nav = page.getByRole('navigation', { name: 'Game views' });
        for (const label of ['Character', 'Spellbook', 'Journal', 'Codex', 'Craft', 'World', 'Area']) {
            const btn = nav.getByRole('button', { name: label, exact: true });
            await btn.click();
            assert.ok((await btn.getAttribute('class')).split(/\s+/).includes('selected'), label + ' not selected');
            await visible(page.locator('.primary-view'));
            if (label === 'Journal') assert.doesNotMatch(await page.locator('.primary-view').innerText(), /storage chest|joiner's workbench|field satchel|Sweetroot bed/i);
            if (label === 'Craft') assert.doesNotMatch(await page.locator('.primary-view').innerText(), /Draw Copper Wire|Stitch Forester Grip Gloves/i);
        }
        if (!journey) {
            await page.locator('#omnibox-input').fill('/home enter');
            await page.locator('#omnibox-input').press('Enter');
            assert.match(await page.locator('.activity-feed-lines').innerText(), /no established storage/i);
        }
    });
    if (!journey) {
        await checkpoint('modal interaction', async () => {
            const opener = page.getByRole('button', { name: 'Open menu' });
            const dialog = page.getByRole('dialog', { name: 'Settings', exact: true });
            const close = dialog.getByRole('button', { name: 'Close', exact: true });
            const theme = dialog.getByRole('button', { name: /^Theme:/ });
            const last = dialog.getByRole('button', { name: 'Clear all local data' });
            const viewport = page.viewportSize();
            for (const width of [1440, 390, 320]) {
                await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 });
                for (const dismissal of ['Escape', 'Enter']) {
                    await opener.press('Enter');
                    await page.getByRole('button', { name: 'Settings', exact: true }).press('Enter');
                    await visible(last);
                    await assertFocused(close);
                    await page.keyboard.press('Shift+Tab');
                    await assertFocused(last);
                    await page.keyboard.press('Tab');
                    await assertFocused(close);
                    await theme.press('Enter');
                    await assertFocused(theme);
                    // Probe the delegated boundary even if inert prevents user focus.
                    assert.ok(await page.evaluate(() => {
                        const form = document.querySelector('#omnibox-form');
                        const input = form.querySelector('input');
                        input.focus();
                        if (document.activeElement === input) return false;
                        input.value = '/wildlife';
                        form.requestSubmit();
                        document.querySelector('[data-view="character"]').click();
                        return form.isConnected && !!document.querySelector('[data-view="scene"].selected');
                    }), 'Background interaction escaped the dialog');
                    await close.press(dismissal);
                    assert.equal(await page.getByRole('dialog').count(), 0);
                    await assertFocused(opener);
                }
            }
            await page.setViewportSize(viewport);
        });
        await checkpoint('journal sections', async () => {
            const nav = page.getByRole('navigation', { name: 'Game views' });
            await nav.getByRole('button', { name: 'Journal', exact: true }).click();
            const journal = page.locator('.journal-view');
            const sections = page.getByRole('navigation', { name: 'Journal sections' });
            await visible(sections);
            assert.equal(await journal.getByRole('heading', { name: 'Journal', exact: true }).count(), 0);
            const all = sections.locator('[data-journal-section="all"]');
            const work = sections.locator('[data-journal-section="work"]');
            const before = await journal.locator('.opportunity-card').count();
            await work.click();
            assert.equal(await work.getAttribute('aria-pressed'), 'true');
            assert.ok(await journal.locator('.opportunity-card').count() <= before);
            await journal.getByRole('button', { name: 'Guide tips: On', exact: true }).click();
            assert.equal(await journal.locator('.opportunity-help').count(), 0);
            assert.equal(await work.getAttribute('aria-pressed'), 'true');
            await all.click();
            assert.equal(await journal.locator('.opportunity-card').count(), before);
            await journal.getByRole('button', { name: 'Guide tips: Off', exact: true }).click();
            await shot('05-journal-sections');
        });
    }
    if (!journey) {
        await checkpoint('compact views', async () => {
            const nav = page.getByRole('navigation', { name: 'Game views' });
            for (const [view, section] of [['Character', 'inventory'], ['Craft', 'trade'], ['Codex', 'contacts']]) {
                await nav.getByRole('button', { name: view, exact: true }).click();
                const primary = page.locator('.primary-view');
                assert.equal(await primary.locator('h1').count(), 0);
                const button = primary.locator('[data-view-section="' + section + '"]');
                await button.click();
                assert.equal(await button.getAttribute('aria-pressed'), 'true');
                if (view === 'Codex') {
                    const sections = primary.getByRole('navigation', { name: 'Codex sections' });
                    assert.equal(await sections.locator('[data-view-section="all"]').count(), 0);
                    assert.equal(await sections.getByRole('button').count(), 4);
                    for (const [id, label] of [['places', 'Places'], ['recipes', 'Recipes'], ['maps', 'Maps']]) {
                        const tab = sections.getByRole('button', { name: label, exact: true });
                        await tab.click();
                        assert.equal(await tab.getAttribute('data-view-section'), id);
                        assert.equal(await tab.getAttribute('aria-pressed'), 'true');
                        assert.equal(await sections.locator('[aria-pressed="true"]').count(), 1);
                    }
                    assert.equal(await primary.getByRole('heading', { name: 'Maps', exact: true }).count(), 1);
                } else {
                    await primary.locator('[data-view-section="all"]').click();
                }
                await shot('05-compact-' + view.toLowerCase());
            }
            for (const view of ['Area', 'Spellbook', 'World']) {
                await nav.getByRole('button', { name: view, exact: true }).click();
                assert.equal(await page.locator('.primary-view h1').count(), 0);
            }
        });
    }
    if (!journey) {
        await checkpoint('adaptive scene', async () => {
            const nav = page.getByRole('navigation', { name: 'Game views' });
            await nav.getByRole('button', { name: 'Area', exact: true }).click();
            const scene = page.locator('.scene-view');
            assert.equal(await scene.getAttribute('data-scene-mode'), 'settlement');
            assert.equal(await page.locator('.context-bar').count(), 1);
            assert.equal(await scene.locator('.context-bar').count(), 1);
            const situation = scene.getByRole('region', {name:'Current Situation'});
            await visible(situation);
            const interactive = scene.locator('.scene-map-layout');
            assert.equal(await interactive.locator('.context-bar').count(), 1);
            assert.equal(await interactive.locator('.context-bar').evaluate(el => getComputedStyle(el).flexDirection), 'column');
            assert.equal(await interactive.evaluate(el => el.nextElementSibling.matches('.current-situation')), true);
            assert.equal(await scene.locator('.locality-directory h2').count(), 0);
            assert.equal(await scene.locator('[data-history-toggle]').getAttribute('aria-expanded'), 'false');
            assert.equal(await page.locator('.minimap').count(), 0);
            const addressMap = page.locator('.settlement-address-map');
            await visible(addressMap);
            assert.equal(await addressMap.locator('rect.map-current').count(),1);
            assert.equal(await addressMap.locator('circle').count(),0);
            assert.equal(await addressMap.locator('line, button').count(),0);
            assert.equal(await addressMap.locator('.immediate-location').count(), 0);
            const checkMapViewport = async () => {
                assert.equal(await addressMap.locator('svg').getAttribute('viewBox'), '0 0 240 160');
                assert.equal(await addressMap.locator('svg').evaluate(el => {
                    const bounds = el.getBoundingClientRect();
                    const layout = el.closest('.game-layout');
                    return bounds.width > 0 && bounds.height > 0
                        && Math.abs(bounds.width / bounds.height - 1.5) < .04
                        && bounds.width <= el.closest('.settlement-address-map').clientWidth + 1
                        && layout.children.length === 1
                        && !layout.querySelector('.status-column')
                        && (getComputedStyle(layout).display !== 'grid' || getComputedStyle(layout).gridTemplateColumns.split(' ').length === 1);
                }), true, 'Settlement map must have a stable 3:2 viewport and no empty status track');
            };
            await checkMapViewport();
            await page.setViewportSize({width:390,height:844});
            await checkMapViewport();
            await page.setViewportSize({width:1440,height:900});
            const directory = scene.getByRole('region', { name: 'Local directory' });
            await visible(directory);
            const nearbyTab = directory.getByRole('button', { name: 'Nearby', exact: true });
            const areaTab = directory.getByRole('button', { name: 'Area', exact: true });
            const beforeDirectoryTime = await page.locator('[data-world-time]').getAttribute('data-world-time');
            const beforeDirectoryActions = await scene.locator('.context-bar').innerText();
            assert.equal(await scene.getByRole('heading', {name:'Places',exact:true}).count(),0);
            const navigationRows = scene.locator('.scene-observations .scene-observation-row');
            for (const row of await navigationRows.all()) assert.equal(await row.locator('[data-information-action]').count(),1);
            assert.equal(await nearbyTab.getAttribute('aria-pressed'), 'true');
            await areaTab.click();
            assert.equal(await areaTab.getAttribute('aria-pressed'), 'true');
            assert.equal(await directory.locator('[aria-pressed="true"]').count(), 1);
            assert.equal(await directory.getByRole('list', {name:'Area known points'}).count(), 1);
            assert.equal(await directory.getByRole('list', {name:'Nearby known points'}).count(), 0);
            assert.equal(await areaTab.evaluate(el => el === document.activeElement), true);
            await shot('05-directory-area');
            await nearbyTab.click();
            assert.equal(await nearbyTab.getAttribute('aria-pressed'), 'true');
            assert.equal(await directory.getByRole('list', {name:'Nearby known points'}).count(), 1);
            assert.equal(await page.locator('[data-world-time]').getAttribute('data-world-time'), beforeDirectoryTime);
            assert.equal(await scene.locator('.context-bar').innerText(), beforeDirectoryActions);
            await shot('05-directory-nearby');
            await page.setViewportSize({width:390,height:844});
            await areaTab.click();
            await visible(directory.getByRole('list', {name:'Area known points'}));
            assert.equal(await directory.evaluate(el => el.scrollWidth <= el.clientWidth + 1), true);
            await shot('05-directory-narrow');
            await nearbyTab.click();
            await page.setViewportSize({width:1440,height:900});
            await nav.getByRole('button', { name: 'Journal', exact: true }).click();
            const pin = page.locator('.journal-view [data-pursuit-pin]:not([disabled])').first();
            await visible(pin);
            const id = await pin.getAttribute('data-pursuit-pin');
            await pin.click();
            await nav.getByRole('button', { name: 'Area', exact: true }).click();
            const pursuit = page.locator('.pursuit-panel');
            await visible(pursuit);
            await pursuit.locator('[data-pursuit-pin="' + id + '"]').click();
            assert.equal(await pursuit.count(), 0);
            await nav.getByRole('button', { name: 'Journal', exact: true }).click();
            await page.locator('[data-journal-section="chronicle"]').click();
            assert.equal(await page.locator('[data-journal-section="chronicle"]').getAttribute('aria-pressed'), 'true');
            await page.locator('[data-journal-section="all"]').click();
            await nav.getByRole('button', { name: 'Area', exact: true }).click();
            await shot('05-adaptive-scene');
        });
    }
    if (!journey) {
        await checkpoint('paced locality search', async () => {
            const contextActions = page.getByRole('region', { name: 'Context actions' });
            const look = contextActions.getByRole('button', { name: 'Observe', exact: true });
            const before = await page.locator('[data-world-time]').getAttribute('data-world-time');
            await look.click();
            const pending = page.locator('[data-locality-search]').first();
            await visible(pending);
            assert.equal(await pending.locator('.activity-meter, small').count(), 0);
            const arc = pending.locator('.locality-progress-arc');
            await visible(pending.locator('.locality-progress-ring'));
            const initialOffset = Number(await arc.getAttribute('stroke-dashoffset'));
            assert.ok(initialOffset >= 1 && initialOffset <= 100);
            await page.waitForFunction(initial => {
                const ring = document.querySelector('[data-locality-search] .locality-progress-arc');
                return ring && Number(ring.getAttribute('stroke-dashoffset')) < initial;
            }, initialOffset, { timeout: 3000 });
            assert.ok(Number(await arc.getAttribute('stroke-dashoffset')) >= 1);
            // Intermediate boundaries may now advance fictional time; discovery remains pending.
            assert.equal(await page.locator('.scene-view').getAttribute('data-scene-mode'), 'activity');
            assert.equal(await page.getByRole('button', { name: /^Finish ·/ }).count(), 0);
            assert.equal(await page.locator('[data-context-action]:not([disabled])').count(), 0);
            await shot('05-paced-locality-search');
            await pending.waitFor({ state: 'detached', timeout: 15000 });
            assert.notEqual(await page.locator('[data-world-time]').getAttribute('data-world-time'), before);
            assert.equal(await page.locator('.scene-view').getAttribute('data-scene-mode'), 'settlement');
            const current = page.locator('.current-situation .activity-feed-lines');
            const navigation = await page.locator('.scene-controls [data-context-action], .scene-controls [data-information-action]').allInnerTexts();
            assert.equal(new Set(navigation).size, navigation.length, 'duplicate approach after observation');
            const response = await current.innerText();
            assert.ok(response.trim());
            const toggle = page.locator('[data-history-toggle]');
            await toggle.press('Space');
            assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
            assert.ok(await toggle.evaluate(el => document.activeElement === el));
            await page.locator('[data-locality-directory="area"]').press('Enter');
            assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
            assert.equal(await current.innerText(), response);
            await shot('05-observation-history');
            await toggle.press('Enter');
            assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
            assert.equal(await current.innerText(), response);
        });
    }
    if (journey) {
        await assessJourney({ page, report, checkpoint, shot, thornwall, qa, trade, wireTrade, basicHunt, localityRepair, mistmereFishing, villageJourney, reopen: async () => {
            await page.close();
            page = await context.newPage();
            page.setDefaultTimeout(12000);
            attachDiagnostics(page);
            await page.goto(origin, { waitUntil: 'load' });
            await visible(screen('game'));
            return page;
        } });
    } else {
    await checkpoint('save and reopen', async () => {
        await page.getByRole('button', { name: 'Open menu', exact: true }).click();
        await page.getByRole('dialog').getByRole('button', { name: 'Save', exact: true }).first().click();
        report.storageKeys = await page.evaluate(() => Object.keys(localStorage).sort());
        assert.ok(report.storageKeys.includes('hearthHorizonAccounts'));
        assert.ok(report.storageKeys.includes('hearthHorizonAccountSession'));
        await page.close();
        page = await context.newPage();
        page.setDefaultTimeout(12000);
        attachDiagnostics(page);
        await page.goto(origin, { waitUntil: 'load' });
        await visible(screen('game'));
        await visible(page.locator('.character-heading strong').filter({ hasText: characterName }));
        assert.equal(await page.locator('.place-heading strong').innerText(), place);
        await shot('06-reopened');
    });
    await checkpoint('locality decision pause and reopen', async () => {
        const nav = page.getByRole('navigation', { name: 'Game views' });
        await nav.getByRole('button', { name: 'Area', exact: true }).click();
        const wander = () => page.getByRole('region', { name: 'Context actions' }).getByRole('button', { name: /^(Wander|Keep Wandering)$/ });
        for (const choice of ['continue', 'stop']) {
            const before = await page.locator('[data-world-time]').getAttribute('data-world-time');
            await wander().click();
            await page.getByRole('button', { name: 'Pause at next observation', exact: true }).click();
            const decision = page.locator('[data-locality-choice="continue"]');
            await visible(decision);
            const token = await decision.getAttribute('data-decision-token');
            const frozenTime = await page.locator('[data-world-time]').getAttribute('data-world-time');
            assert.notEqual(frozenTime, before);
            const arc = page.locator('[data-locality-search] .locality-progress-arc');
            const frozenOffset = await arc.getAttribute('stroke-dashoffset');
            await page.waitForTimeout(1100);
            assert.equal(await page.locator('[data-world-time]').getAttribute('data-world-time'), frozenTime);
            assert.equal(await arc.getAttribute('stroke-dashoffset'), frozenOffset);
            if (choice === 'continue') {
                await shot('06-locality-decision');
                await page.getByRole('button', { name: 'Open menu', exact: true }).click();
                await page.getByRole('dialog').getByRole('button', { name: 'Save', exact: true }).first().click();
                await page.close();
                page = await context.newPage();
                page.setDefaultTimeout(12000);
                attachDiagnostics(page);
                await page.goto(origin, { waitUntil: 'load' });
                await visible(screen('game'));
                await visible(page.locator('[data-locality-choice="continue"]'));
                assert.equal(await page.locator('[data-locality-choice="continue"]').getAttribute('data-decision-token'), token);
                assert.equal(await page.locator('[data-world-time]').getAttribute('data-world-time'), frozenTime);
                assert.equal(await page.locator('[data-locality-search] .locality-progress-arc').getAttribute('stroke-dashoffset'), frozenOffset);
            }
            await page.locator('[data-locality-choice="' + choice + '"]').click();
            await page.locator('[data-locality-search]').first().waitFor({ state: 'detached', timeout: 15000 });
            if (choice === 'stop') assert.equal(await page.locator('[data-world-time]').getAttribute('data-world-time'), frozenTime);
            else assert.notEqual(await page.locator('[data-world-time]').getAttribute('data-world-time'), frozenTime);
            assert.equal(await page.locator('.scene-view').getAttribute('data-scene-mode'), 'settlement');
        }
    });
    await checkpoint('narrow viewport', async () => {
        await page.setViewportSize({ width: 390, height: 844 });
        const nav = page.getByRole('navigation', { name: 'Game views' });
        await visible(nav);
        const labels = ['Area', 'Character', 'Spellbook', 'Journal', 'Codex', 'Craft', 'World'];
        assert.deepEqual(await nav.getByRole('button').evaluateAll(buttons => buttons.map(button => button.getAttribute('aria-label'))), labels);
        for (const [index, label] of labels.entries()) {
            const button = nav.getByRole('button', { name: label, exact: true });
            await button.press(index % 2 ? 'Enter' : 'Space');
            assert.equal(await nav.locator('[aria-current="page"]').getAttribute('aria-label'), label);
            assert.ok(await button.evaluate(el => el === document.activeElement
                && el.matches(':focus-visible') && getComputedStyle(el).outlineStyle !== 'none'), label + ' lost keyboard focus');
            assert.ok(await nav.evaluate(row => {
                const bounds = row.getBoundingClientRect();
                return row.scrollWidth <= row.clientWidth && bounds.left >= 0 && bounds.right <= innerWidth
                    && [...row.children].every(child => {
                        const rect = child.getBoundingClientRect();
                        // Flex tracks can round a fractional CSS pixel beyond the row.
                        return rect.width > 0 && rect.left >= 0 && rect.right <= innerWidth
                            && rect.top >= 0 && rect.bottom <= innerHeight
                            && child.scrollWidth <= child.clientWidth;
                    });
            }), label + ' selection clips narrow navigation');
        }
        await page.getByRole('button', { name: 'Journal', exact: true }).click();
        await visible(page.locator('.primary-view'));
        await metrics('narrow');
        const sections = page.getByRole('navigation', { name: 'Journal sections' });
        await visible(sections);
        await sections.locator('[data-journal-section="projects"]').click();
        assert.equal(await sections.locator('[data-journal-section="projects"]').getAttribute('aria-pressed'), 'true');
        await sections.locator('[data-journal-section="all"]').click();
        await shot('07-journal-narrow');
        await page.getByRole('button', { name: 'Area', exact: true }).click();
        assert.equal(await page.locator('.scene-view .context-bar').count(), 1);
        await shot('08-scene-narrow');
    });
    }
} catch (error) {
    if (active) { active.status = 'FAIL'; active.reason = String(error.message).slice(0, 1000); }
    else diagnostic('harness error', error.message);
    process.exitCode = 1;
} finally {
    if (report.diagnostics.some(d => ['page error', 'HTTP error', 'server error', 'harness error', 'request failed'].includes(d.kind))) process.exitCode = 1;
    report.outcome = process.exitCode ? 'FAIL' : 'PASS';
    await context?.close();
    await browser?.close();
    if (server && server.exitCode === null) {
        server.kill();
        await Promise.race([new Promise(resolve => server.once('exit', resolve)), delay(1500)]);
        if (server.exitCode === null && server.signalCode === null) server.kill('SIGKILL');
    }
    await writeFile(resolve(out, 'report.json'), JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify(report, null, 2));
}
