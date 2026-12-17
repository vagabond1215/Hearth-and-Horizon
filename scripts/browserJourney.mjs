// Scripted player journey only: progression uses ordinary rendered controls or public gameplay commands, never domain APIs.
export const THORNWALL_STEPS = [
    'orientation', 'field preparation', 'accept commitment', 'outbound journey',
    'gather sweetroot', 'return journey', 'deliver commitment', 'save progress and reopen',
    'post-save field encounter', 'post-victory equipment and harvesting', 'field health recovery',
    'gather resin and return', 'supplier commitment', 'post-combat save and reopen',
    'merchant purchase and sale', 'trade save and reopen',
    'glove field materials', 'glove Barkboar hunting', 'glove tannery production', 'glove delivery and reopen',
];
// Independent natural hunt: ordinary origin preparation, actual population encounter,
// successful recovery, and persistence. No Barkboar or crafting dependency.
export const BASIC_HUNT_STEPS = [
    ...THORNWALL_STEPS.slice(0, 8),
    'basic hunt preparation', 'basic hare hunt and material recovery', 'basic hunt save and reopen',
];
export const LOCALITY_REPAIR_STEPS = ['discover remembered district crossings', 'visit guild without losing routes', 'return to remembered district and reopen'];
export const T2B_QA_STEP = 'garment production from distinct lots';
export const T2C_QA_STEP = 'composite woodwork and mantle';
export const T2D_QA_STEP = 'copper production and lossy recycling';
export const COPPER_QA_STEPS = ['orientation', T2D_QA_STEP];
export const JOURNEY_STEPS = [
    'orientation', 'field preparation', 'accept commitment', 'outbound journey',
    'field encounter and recovery', 'gather copper', 'return journey',
    'forge production', 'deliver commitment', 'save progress and reopen',
];

export const MISTMERE_FISHING_STEPS = [
    'orientation', 'field preparation', 'accept commitment', 'outbound journey',
    'gather marrowleaf and sale materials', 'return journey', 'deliver commitment',
    'earn and purchase fishing rod', 'return to fishing grounds', 'fish and reopen active work',
    'return to culinary guild', 'cook broth', 'fishing save and reopen',
];

export const WIRE_TRADE_STEPS = [...JOURNEY_STEPS.slice(0,8), 'draw copper wire', 'wire market sale', 'wire trade save and reopen'];

export async function assessJourney({ page, report, checkpoint, shot, reopen, thornwall = false, qa = false, trade = false, wireTrade = false, basicHunt = false, localityRepair = false, mistmereFishing = false }) {
    const region = mistmereFishing ? 'Starfen' : thornwall ? 'Elderwood' : 'Redstone Reach';
    const destination = mistmereFishing ? 'West Starfen' : thornwall ? 'West Elderwood' : 'South Redstone Reach';
    const home = mistmereFishing ? 'Mistmere Canal Ward' : thornwall ? 'Thornwall Southgate' : 'Brasshaven Market Ring';
    const guide = mistmereFishing ? 'Reader Soli Venn' : thornwall ? 'Sera Talwin' : 'Varric';
    const contractName = mistmereFishing ? 'Marrowleaf for the Ward' : thornwall ? 'Sweetroot for Southgate' : 'Copper for the Ring';
    const copperQa = qa && !thornwall;
    const steps = mistmereFishing ? MISTMERE_FISHING_STEPS : localityRepair ? LOCALITY_REPAIR_STEPS : basicHunt ? BASIC_HUNT_STEPS : thornwall ? [...THORNWALL_STEPS, ...(qa ? [T2B_QA_STEP,T2C_QA_STEP] : [])] : copperQa ? COPPER_QA_STEPS : wireTrade ? WIRE_TRADE_STEPS : JOURNEY_STEPS;
    report.journey = { kind: mistmereFishing ? 'Ordinary Mistmere fishing and cooking (scripted E3 probe)' : localityRepair ? 'R4 free locality navigation regression (scripted E3)' : basicHunt ? 'R2 introductory population hunt and raw material recovery (scripted E3)' : wireTrade ? 'T2e unassisted copper wire production and trade (scripted E3)' : copperQa ? 'T2d Brasshaven raw-material-assisted mechanics (not E3)' : trade ? 'unassisted trade and manufacturing (scripted E3)' : qa ? 'QA-assisted integrated browser mechanics (not E3)' : 'scripted E3 reachability probe', developerInterventions: [], actions: [], observations: [], humanPlaytest: 'NOT RUN', maxDiscoveryActions: 16, maxTravelActions: 8, maxCombatActions: 80 };
    let phase = '';
    report.journey.sceneModes = [];
    const capturedSceneModes = new Set();
    const nav = label => page.getByRole('navigation', { name: 'Game views' }).getByRole('button', { name: label, exact: true });
    const context = () => page.getByRole('region', { name: 'Context actions' });
    const cards = () => page.locator('.opportunity-group').filter({ has: page.getByRole('heading', { name: new RegExp('^' + region + '( · current)?$') }) }).locator('.opportunity-card');
    const byCategory = category => cards().filter({ has: page.locator('small').filter({ hasText: new RegExp('^' + category + ' ·', 'i') }) });
    const contract = () => cards().filter({ hasText: contractName });
    const place = () => page.locator('.place-heading strong').innerText();
    const activity = () => page.locator('.activity-panel').innerText();
    async function observe(note) {
        const data = await page.evaluate(() => ({
            location: document.querySelector('.place-heading')?.innerText || '',
            time: document.querySelector('.time-status')?.innerText || '',
            activity: document.querySelector('.activity-panel')?.innerText || '',
            character: document.querySelector('.status-panel')?.innerText || '',
            view: document.querySelector('.primary-view')?.innerText?.slice(0, 9000) || '',
            events: document.querySelector('.activity-feed-lines')?.innerText?.slice(-2000) || '',
            controls: [...document.querySelectorAll('.context-bar button, .primary-view button')].filter(b => !b.disabled && b.getClientRects().length).map(b => b.innerText).slice(0, 50),
        }));
        report.journey.observations.push({ phase, note, ...data });
        return data;
    }
    async function click(locator) {
        if (await locator.count() !== 1 || !await locator.isVisible() || !await locator.isEnabled()) {
            throw new Error('Expected one enabled visible player action; found ' + await locator.count());
        }
        const label = (await locator.innerText()).trim();
        report.journey.actions.push({ phase, label, before: await place() });
        await locator.click();
        // Real browser pacing is part of the ordinary action, not a test bypass.
        if (await page.locator('[data-locality-search]').count()) {
            await page.locator('[data-locality-search]').first().waitFor({ state: 'detached', timeout: 15000 });
        }
        await observe('after ' + label);
    }
    async function view(label) {
        if (!(await nav(label).getAttribute('class')).split(/\s+/).includes('selected')) await click(nav(label));
    }
    // Only change primary views; never inject state, bypass time, or force a context.
    async function assertScene(expected) {
        const previous = (await page.getByRole('navigation', { name: 'Game views' }).locator('button.selected').innerText()).trim();
        await view('Area');
        const scene = page.locator('.scene-view');
        const actual = await scene.getAttribute('data-scene-mode');
        if (actual !== expected) throw new Error('Scene expected ' + expected + '; got ' + actual);
        if (await page.locator('.context-bar').count() !== 1 || await scene.locator('.context-bar').count() !== 1) throw new Error('Scene does not have one contextual action bar');
        const focal = { settlement: '.scene-description', venue: '.scene-venue-name', wilderness: '.scene-description', travel: '.scene-route', activity: '.area-command-column .activity-panel', combat: '.scene-combatant' }[expected];
        if (!(await scene.locator(focal).count())) throw new Error('Scene lacks expected focal element: ' + expected);
        if (expected === 'wilderness') {
            if (await page.locator('.status-column .area-field-minimap .minimap').count() !== 1 || await page.locator('.minimap').count() !== 1 || await page.getByLabel('Movement controls', { exact: true }).count() !== 1) throw new Error('Wilderness map or movement duplicated');
        }
        if (['activity', 'travel'].includes(expected)) {
            if (await page.locator('.activity-panel').count() !== 1) throw new Error('Activity progress duplicated');
            if (await page.locator('.minimap').count() || await page.getByLabel('Movement controls', { exact: true }).count()) throw new Error('Inactive movement controls distract from current activity');
        }
        if (!capturedSceneModes.has(expected)) {
            const measure = () => page.evaluate(() => ({ width: innerWidth, height: innerHeight, horizontalOverflow: Math.max(0, document.documentElement.scrollWidth - innerWidth) }));
            const checkReachability = async () => {
                const buttons = scene.locator('.context-bar button');
                for (let i = 0; i < await buttons.count(); i++) {
                    await buttons.nth(i).click({ trial: true, timeout: 5000 });
                    await buttons.nth(i).focus();
                    if (!(await buttons.nth(i).evaluate(el => document.activeElement === el))) throw new Error('Scene context control cannot receive focus: ' + expected);
                }
                await page.evaluate(() => window.scrollTo(0, 0));
            };
            const desktop = await measure();
            if (desktop.horizontalOverflow) throw new Error('Desktop Scene overflow: ' + expected);
            await checkReachability();
            await shot('scene-' + expected);
            const viewport = page.viewportSize();
            try {
                await page.setViewportSize({ width: 390, height: 844 });
                const narrow = await measure();
                if (narrow.horizontalOverflow) throw new Error('Narrow Scene overflow: ' + expected);
                if (await page.locator('.omnibox').evaluate(el => getComputedStyle(el).position === 'fixed')) throw new Error('Narrow command box overlays document content');
                await checkReachability();
                await shot('scene-' + expected + '-narrow');
                report.journey.sceneModes.push({ mode: expected, desktop, narrow, contextActionReachability: 'PASS', contextActionFocus: 'PASS', status: 'PASS' });
            } finally {
                if (viewport) await page.setViewportSize(viewport);
            }
            capturedSceneModes.add(expected);
        }
        await view(previous);
    }
    async function action(card, pattern) {
        const button = card.getByRole('button', { name: pattern });
        if (await button.count() !== 1) throw new Error('Expected unique visible card action ' + pattern + '; card: ' + (await card.count() === 1 ? (await card.innerText()).slice(0, 900) : 'card absent/ambiguous'));
        await click(button);
    }
    async function stage(name, run) {
        phase = name;
        await checkpoint(name, async () => {
            await observe('start');
            try { await run(); await observe('complete'); await shot('journey-' + String(steps.indexOf(name)+1).padStart(2,'0')); }
            catch (error) {
                await observe('stopped: ' + error.message);
                await shot('journey-blocker').catch(() => {});
                throw error;
            }
        });
    }
    async function travelTo(destination, lead = null) {
        await view('Journal');
        for (let i = 0; i < 8; i++) {
            if ((await place()) === destination && !/Traveling|Waiting to depart/.test(await activity())) {
                if (destination !== home) await assertScene('wilderness');
                return;
            }
            if (/Traveling|Waiting to depart/.test(await activity())) {
                await assertScene('travel');
                const finish = context().getByRole('button', { name: 'Finish Journey', exact: true });
                if (await finish.count() === 1) { await click(finish); continue; }
                // A short observation window only, not an assumption that real time should run the simulation.
                const before = await activity();
                await page.waitForTimeout(1500);
                const after = await activity();
                if ((await place()) === destination && !/Traveling|Waiting to depart/.test(after)) return;
                throw new Error('Active travel has no unique visible completion/advance action. Activity before/after 1.5s: ' + before + ' / ' + after);
            }
            const work = byCategory('livelihood');
            const next = (lead ? lead() : thornwall && destination === home ? contract() : work).getByRole('button', { name: /^(Travel|Return|Go to|Explore for|Walk to)/i });
            if (await next.count() === 1) { await click(next); continue; }
            const look = context().getByRole('button', { name: 'Observe', exact: true });
            if (await look.count() === 1) { await click(look); continue; }
            throw new Error('No visible livelihood route action to ' + destination);
        }
        throw new Error('Travel observation budget exhausted before ' + destination);
    }
    async function saveAndReopen() {
        await page.getByRole('button', { name: 'Open menu', exact: true }).click();
        await page.getByRole('dialog').getByRole('button', { name: 'Save', exact: true }).first().click();
        if (/Save failed/i.test(await page.locator('.activity-feed-lines').innerText())) throw new Error('Save refused by the live application');
        if (report.diagnostics.some(d => /Refusing to save|Unable to save local game/i.test(d.message))) throw new Error('Save emitted a validation or storage warning');
        page = await reopen();
        await page.locator('.status-panel').getByRole('heading', { name: 'R2 Wayfarer', exact: true }).waitFor();
    }
    async function equip(name) {
        await view('Character');
        await click(page.locator('.primary-view').getByRole('button', { name: 'Equip ' + name, exact: true }));
        const equipped = page.locator('.primary-view .opportunity-group').filter({ has: page.getByRole('heading', { name: 'Equipped', exact: true }) });
        if (!(await equipped.innerText()).includes(name)) throw new Error('Equipment not present in equipped list: ' + name);
    }
    async function hp() {
        const match = (await page.locator('.status-panel').innerText()).match(/HP\s+(\d+)\/(\d+)/);
        if (!match) throw new Error('Visible HP unavailable');
        return { current: Number(match[1]), max: Number(match[2]) };
    }
    try {
        if (localityRepair) {
            const world = () => page.locator('.world-view');
            const route = name => world().locator('.nearby-card').filter({ has: page.locator('strong').filter({ hasText: new RegExp('^' + name + '$') }) });
            const guild = () => world().locator('.nearby-card').filter({ hasText: 'Goldsmithing guild master' });
            const routeButton = name => route(name).locator('[data-information-action]');
            const market = 'Brasshaven Market Ring';
            const ward = 'Brasshaven Delvers’ Ward';
            const foundry = 'Brasshaven Foundry Hall';
            async function findCard(card, description) {
                await view('World');
                for (let i = 0; i < 32 && await card().count() === 0; i++) {
                    const look = context().getByRole('button', { name: 'Observe', exact: true });
                    const explore = context().getByRole('button', { name: /^(Keep Wandering|Wander)$/ });
                    if (await look.count() === 1) await click(look);
                    else if (await explore.count() === 1) await click(explore);
                    else throw new Error('No discovery action for ' + description);
                }
                if (await card().count() !== 1) throw new Error('Could not discover ' + description);
            }
            let retraceAttempts = 0;
            let retraceMisses = 0;
            async function retrace(button, description) {
                for (let i = 0; i < 60; i++) {
                    if (await button.count() !== 1) throw new Error('Missing remembered action for ' + description);
                    if (!/^Retrace your steps toward /.test(await button.innerText())) return;
                    const beforePlace = await place();
                    const beforeTime = await page.locator('.time-status').innerText();
                    await click(button);
                    retraceAttempts++;
                    if (await place() !== beforePlace) throw new Error('Retrace crossed district without separate action');
                    if (await page.locator('.time-status').innerText() === beforeTime) throw new Error('Retrace did not spend fictional time');
                    if (/^Retrace your steps toward /.test(await button.innerText())) retraceMisses++;
                }
                throw new Error('Ordinary retrace observation budget exhausted for ' + description);
            }
            async function cross(name) {
                await findCard(() => route(name), name);
                const button = routeButton(name);
                await retrace(button, name);
                if (!/^Follow the way into /.test(await button.innerText())) throw new Error('Expected crossing action for ' + name);
                await click(button);
                if (await place() !== name) throw new Error('Wrong crossing destination');
            }
            await stage('discover remembered district crossings', async () => {
                if (await place() !== market) throw new Error('Expected fresh Market Ring start');
                // Go to the ward and return by ordinary discovery/crossing controls.
                await cross(ward);
                await cross(market);
                await findCard(() => route(foundry), foundry);
                await findCard(guild, 'goldsmithing guild');
                if (await route(foundry).count() !== 1) throw new Error('Foundry route forgotten during further discovery');
            });
            await stage('visit guild without losing routes', async () => {
                const button = guild().locator('[data-information-action]');
                // If the last discovery was the district crossing, re-find the guild.
                await retrace(button, 'goldsmithing guild');
                if (/^(Approach|Go to|Make your way to|Go closer to)/.test(await button.innerText())) await click(button);
                if (!/^Step inside /.test(await button.innerText())) throw new Error('Guild entrance unavailable');
                await click(button);
                if (await context().getByRole('button', { name: 'Leave', exact: true }).count() !== 1) throw new Error('Guild has no leave action');
                if (await route(foundry).count() !== 1 || await routeButton(foundry).count()) throw new Error('Inside guild route should be remembered but crossing blocked');
                await click(context().getByRole('button', { name: 'Leave', exact: true }));
                if (await routeButton(foundry).count() !== 1 || !/^Retrace your steps toward /.test(await routeButton(foundry).innerText())) throw new Error('Remembered Foundry crossing not recoverable after leaving guild');
            });
            await stage('return to remembered district and reopen', async () => {
                const before = await page.locator('.time-status').innerText();
                await retrace(routeButton(foundry), foundry);
                if (await place() !== market || await page.locator('.time-status').innerText() === before) throw new Error('Re-find must spend ordinary fictional time without crossing');
                if (!/^Follow the way into /.test(await routeButton(foundry).innerText())) throw new Error('Re-found crossing does not expose separate entry');
                await saveAndReopen();
                await view('World');
                if (!/^Follow the way into /.test(await routeButton(foundry).innerText())) throw new Error('Re-found crossing lost after reopening');
                await click(routeButton(foundry));
                if (await place() !== foundry) throw new Error('Did not reach Foundry Hall');
                await saveAndReopen();
                if (await place() !== foundry) throw new Error('District crossing did not persist');
                await view('World');
                const network = world().locator('.locality-network');
                const marketNode = network.locator('[data-network-node="brasshaven-market-ring"]');
                if (await marketNode.count() !== 1 || await network.locator('[data-network-node="brasshaven-delvers-ward"]').count() !== 1) throw new Error('Learned network lost districts on crossing/reopen');
                if (await network.locator('[data-network-edge="brasshaven-market-ring->brasshaven-foundry-hall"]').count() !== 1) throw new Error('Learned outgoing edge lost');
                await marketNode.click();
                if (await place() !== foundry) throw new Error('Map inspection performed movement');
                if (await network.locator('#local-network-brasshaven-market-ring [data-information-action]').count()) throw new Error('Remote map offered direct service access');

                report.journey.localityRepair = { outcome: 'PASS', route: [market, ward, market, foundry], guildVisited: true, rememberedCrossingAfterLeave: true, refindSeparateFromCrossing: true, retraceAttempts, retraceMisses, learnedNetworkAfterReopen: true, reopened: true, developerInterventions: 0 };
            });
            return;
        }
        await stage('orientation', async () => {
            await assertScene('settlement');
            await view('Journal');
            const greeted = new Set();
            for (let i = 0; i < 16; i++) {
                if (await byCategory('orientation').count() === 0 && await byCategory('preparation').count() === 1) return;
                const greet = context().getByRole('button', { name: new RegExp('^Speak with .*' + guide, 'i') });
                if (await greet.count() === 1) { await click(greet); continue; }
                const unknownGreet = context().getByRole('button', { name: /^Speak with /i });
                const leave = context().getByRole('button', { name: 'Leave', exact: true });
                if (await leave.count() === 1) {
                    if (await unknownGreet.count() === 1) {
                        const label = await unknownGreet.innerText();
                        if (!greeted.has(label) && /^Speak with (a |an |the )/i.test(label)) {
                            greeted.add(label);
                            await click(unknownGreet); continue;
                        }
                    }
                    await click(leave); continue;
                }
                const enter = context().getByRole('button', { name: new RegExp('^Step inside .*' + guide, 'i') });
                if (await enter.count() === 1) { await click(enter); continue; }
                const contact = byCategory('orientation').getByRole('button', { name: /^(Approach|Speak with|Go to|Enter|Step inside|Make your way to|Retrace your steps|Look for)/i });
                if (await contact.count() === 1) { await click(contact); continue; }
                // Continue past unrelated entrances; do not repeatedly enter a known wrong venue.
                const continuation = context().getByRole('button', { name: 'Keep Wandering', exact: true });
                if (await continuation.count() === 1) { await click(continuation); continue; }
                const look = context().getByRole('button', { name: i < 8 ? 'Observe' : 'Wander', exact: true });
                if (await look.count() === 1) { await click(look); continue; }
                throw new Error('No visible orientation or discovery action');
            }
            if (await byCategory('orientation').count() === 0 && await byCategory('preparation').count() === 1) return;
            throw new Error('Guide not met within 16 ordinary discovery actions');
        });
        if (copperQa) {
            await stage(T2D_QA_STEP, async () => {
                if (await place() !== home) throw new Error('Copper QA must start in Brasshaven Market Ring');
                // Raw materials only; the live journal and workshop own discovery, entry and production.
                for (const [id, quantity] of [['item-redstone-copper-ore', 4], ['item-starfen-reed-fiber', 2]]) {
                    const command = '/dev giveitem ' + id + ' ' + quantity;
                    const input = page.locator('#omnibox-input');
                    await input.fill(command);
                    await input.press('Enter');
                    const output = await page.locator('.activity-feed-lines').innerText();
                    if (!output.includes('QA OK: Granted ' + quantity)) throw new Error('Copper raw grant failed ' + id);
                    report.journey.developerInterventions.push({ phase, command, output, evidence: 'ASSISTED' });
                }
                const smelt = 'Smelt Redstone Copper', clasp = 'Craft Copper Trail Clasp';
                const salvage = 'Salvage Copper Trail Clasp', remelt = 'Remelt Copper Scrap';
                const card = name => page.locator('.craft-view .opportunity-card').filter({ has: page.locator('strong').filter({ hasText: name }) });
                async function workshopView() {
                    await view('Craft');
                    const tab = page.locator('[data-view-section="workshop"]');
                    if (await tab.count() === 1 && await tab.getAttribute('aria-pressed') !== 'true') await click(tab);
                }
                async function expectCarried(recipe, requirement) {
                    const entry = card(recipe);
                    if (await entry.count() !== 1 || !(await entry.innerText()).includes(requirement)) {
                        throw new Error('Unexpected carried materials for ' + recipe + ': expected ' + requirement);
                    }
                }
                // Use the same authored Selka referral as the ordinary Brasshaven livelihood.
                // Stop before production so every job is driven by its classified workshop card.
                await view('Journal');
                for (let i = 0; i < 16; i++) {
                    const next = byCategory('livelihood').locator('[data-opportunity-action]');
                    if (await next.count() !== 1) throw new Error('Copper livelihood lacks a unique facility access action');
                    const label = await next.innerText();
                    if (label === 'Start · ' + smelt) break;
                    if (!/^(Go to|Enter|Step inside|Make your way to|Approach|Go closer to|Leave|Look for|Explore|Retrace your steps)/.test(label)) throw new Error('Unexpected copper referral action: ' + label);
                    await click(next);
                    if (i === 15) throw new Error('Brasshaven studio discovery budget exhausted');
                }
                await assertScene('venue');
                await workshopView();
                const completedJobs = [];
                async function doWork(name) {
                    const entry = card(name);
                    if (await entry.count() !== 1 || !/Grade 2/.test(await entry.innerText()) || !(await entry.innerText()).includes('Market Ring Fine-Metal Studio')) {
                        throw new Error('Classified studio recipe unavailable: ' + name);
                    }
                    await click(entry.getByRole('button', { name: 'Start · ' + name, exact: true }));
                    if (!(await entry.getAttribute('class')).split(/\s+/).includes('status-active')) throw new Error('Production not active: ' + name);
                    await click(context().getByRole('button', { name: /^Finish ·/ }));
                    if ((await entry.getAttribute('class')).split(/\s+/).includes('status-active')) throw new Error('Production still active: ' + name);
                    completedJobs.push(name);
                }
                await expectCarried(smelt, '2 Redstone Copper Ore (4 carried)');
                await expectCarried(clasp, '1 Starfen Reed Fiber (2 carried)');
                await expectCarried(clasp, '1 Redstone Copper Ingot (0 carried)');
                await doWork(smelt);
                await expectCarried(clasp, '1 Redstone Copper Ingot (1 carried)');
                await doWork(smelt);
                await expectCarried(smelt, '2 Redstone Copper Ore (0 carried)');
                await expectCarried(clasp, '1 Redstone Copper Ingot (2 carried)');
                await doWork(clasp);
                await expectCarried(salvage, '1 Copper Trail Clasp (1 carried)');
                await doWork(clasp);
                await expectCarried(clasp, '1 Redstone Copper Ingot (0 carried)');
                await expectCarried(clasp, '1 Starfen Reed Fiber (0 carried)');
                await expectCarried(salvage, '1 Copper Trail Clasp (2 carried)');
                await doWork(salvage);
                await expectCarried(remelt, '2 Copper Scrap (1 carried)');
                if (await card(remelt).getByRole('button', { name: 'Start · ' + remelt, exact: true }).count()) throw new Error('Remelt available with only one scrap');
                await doWork(salvage);
                await expectCarried(salvage, '1 Copper Trail Clasp (0 carried)');
                await expectCarried(remelt, '2 Copper Scrap (2 carried)');
                await doWork(remelt);
                await expectCarried(clasp, '1 Redstone Copper Ingot (1 carried)');
                await expectCarried(remelt, '2 Copper Scrap (0 carried)');
                await saveAndReopen();
                await workshopView();
                await expectCarried(clasp, '1 Redstone Copper Ingot (1 carried)');
                await expectCarried(remelt, '2 Copper Scrap (0 carried)');
                await expectCarried(salvage, '1 Copper Trail Clasp (0 carried)');
                report.journey.t2dRecycling = { outcome: 'PASS', scope: 'QA raw ore and reed grants; ordinary studio entry, seven timed jobs and save/reopen', completedJobs, finalIngot: 1, finalScrap: 0, provenance: 'Nested ancestry verified separately by focused E2 test; not exposed by browser inventory' };
            });
            return;
        }
        await stage('field preparation', async () => {
            await view('Journal');
            const prep = byCategory('preparation');
            if (await prep.getByRole('button', { name: /^Collect / }).count()) await action(prep, /^Collect /);
            if (await prep.getByRole('button', { name: /^Equip / }).count()) await action(prep, /^Equip /);
            if (!(await prep.innerText()).match(/preparation · complete/i)) throw new Error('Field preparation did not reach complete');
        });
        await stage('accept commitment', async () => {
            await action(contract(), new RegExp('^Accept · ' + contractName + '$'));
            if (!(await contract().innerText()).match(/commitment · (active|ready|blocked)/i)) throw new Error('Origin commitment did not become accepted');
            const leave = context().getByRole('button', { name: 'Leave', exact: true });
            if (await leave.count() === 1) await click(leave);
        });
        if (mistmereFishing) {
            const reedport = 'Mistmere Reedport';
            const recipeName = 'Cook Bluekelp Silverfin Broth';
            const brothName = 'Bluekelp Silverfin Broth';
            const rodName = 'Marsh Fishing Rod';
            const tradeSection = () => page.locator('.craft-view section[aria-labelledby="craft-trade-heading"]');
            const field = name => cards().filter({ has: page.locator('strong').filter({ hasText: new RegExp('^' + name + '
        if (thornwall) {
            await stage('gather sweetroot', async () => {
                await view('Journal');
                await action(contract(), /^Forage · Sweetroot Patch$/);
                await assertScene('activity');
                if (!(await contract().innerText()).match(/commitment · active/i)) throw new Error('Active Sweetroot gathering not reflected in commitment');
                await click(context().getByRole('button', { name: /^Finish ·.*Sweetroot Patch/i }));
                const details = contract().locator('details.opportunity-details');
                if (await details.count() === 1 && await details.getAttribute('open') === null) await details.locator('summary').click();
                if (!(await contract().innerText()).includes('✓ Carry 2 Elderwood Sweetroot')) throw new Error('Sweetroot delivery requirement not met');
                await view('Character');
                if (!(await page.locator('.primary-view').innerText()).match(/Elderwood Sweetroot/i)) throw new Error('Sweetroot not visible in inventory');
            });
            await stage('return journey', () => travelTo(home));
        } else {
        await stage('field encounter and recovery', async () => {
            await view('Journal');
            await action(byCategory('training'), /Seek a manageable field encounter/i);
            await assertScene('combat');
            const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
            if (await attack().count() !== 1) throw new Error('Encounter did not expose Attack');
            for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                await click(attack());
                const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                if (await wait.count() === 1) await click(wait);
            }
            if (await attack().count()) throw new Error('Encounter still active after combat action budget');
            const recover = byCategory('recovery').getByRole('button', { name: /^(Recover from defeat|Rest in safety|Catch your breath)$/i });
            if (await recover.count() === 1) {
                await click(recover);
                await click(context().getByRole('button', { name: /^Finish ·/ }));
            }
            if (await place() !== 'South Redstone Reach') throw new Error('Combat recovery returned character to another locality; field return not attempted in this scenario');
        });
        await stage('gather copper', async () => {
            await view('Journal');
            await action(byCategory('livelihood'), /^Mine .*copper ore/i);
            await assertScene('activity');
            await click(context().getByRole('button', { name: /^Finish ·/ }));
            await view('Character');
            if (!(await page.locator('.primary-view').innerText()).match(/Redstone Copper Ore/i)) throw new Error('Copper ore not visible in carried items after work');
        });
        await stage('return journey', () => travelTo('Brasshaven Market Ring'));
        await stage('forge production', async () => {
            await view('Journal');
            for (let i = 0; i < 8; i++) {
                const work = byCategory('livelihood');
                if ((await work.innerText()).match(/livelihood · complete/i)) break;
                if (await context().getByRole('button', { name: 'Leave', exact: true }).count() === 1) await assertScene('venue');
                const next = work.locator('[data-opportunity-action]');
                if (await context().getByRole('button', { name: /^Finish ·/ }).count() === 1) await click(context().getByRole('button', { name: /^Finish ·/ }));
                else if (await next.count() === 1) await click(next);
                else throw new Error('Forge opportunity lacks one actionable next step');
                if (i === 7) throw new Error('Forge work did not complete within action budget');
            }
            await view('Character');
            if (!(await page.locator('.primary-view').innerText()).match(/Redstone Copper Ingot/i)) throw new Error('Copper ingot not visible after smelting');
            await view('Craft');
            const productionTab = page.locator('[data-view-section="workshop"]');
            if (await productionTab.count() === 1) await click(productionTab);
            const setting = page.locator('.craft-view .opportunity-card').filter({ hasText: 'Shape Silver Settings' });
            // Inspect actual known studio requirements without seeding materials or bypassing ordinary work.
            if (await setting.count() !== 1 || !/Jewelcraft.*Grade 3.*Precision setting/i.test(await setting.innerText())) throw new Error('T1 studio recipe requirements not visible');
            report.journey.t1StudioPresentation = 'PASS';
        });
        }
        if (wireTrade) {
            const name = 'Draw Copper Wire';
            const card = () => page.locator('.craft-view .opportunity-card').filter({has:page.locator('strong').filter({hasText:name})});
            const tradeSection = () => page.locator('.primary-view section[aria-labelledby="craft-trade-heading"]');
            let afterSale;
            let merchant;
            async function workshopView() {
                await view('Craft');
                const tab=page.locator('[data-view-section="workshop"]');
                if(await tab.count()===1 && await tab.getAttribute('aria-pressed')!=='true') await click(tab);
            }
            async function tradeView() {
                await view('Craft');
                const tab=page.locator('[data-view-section="trade"]');
                if(await tab.count()===1 && await tab.getAttribute('aria-pressed')!=='true') await click(tab);
            }
            async function wallet() {
                const match=(await page.locator('.primary-view').innerText()).match(/(\d+) Coin on hand/i);
                if(!match) throw new Error('Visible settlement wallet unavailable');
                return Number(match[1]);
            }
            async function wireQuantity(quantity) {
                await view('Character');
                const text=await page.locator('.primary-view').innerText();
                if(!new RegExp('Drawn Copper Wire\\s+'+quantity+' · material').test(text)) throw new Error('Expected carried Drawn Copper Wire: '+quantity);
                if(/Redstone Copper Ingot/.test(text)) throw new Error('Consumed copper ingot still carried');
            }
            await stage('draw copper wire',async()=>{
                await assertScene('venue');await workshopView();
                if(await card().count()!==1 || !/Smithing.*Copper.*Grade 3.*Wire drawing.*Market Ring Fine-Metal Studio/i.test(await card().innerText())) throw new Error('Classified wire drawing card unavailable at Selka');
                if(!(await card().innerText()).includes('1 Redstone Copper Ingot (1 carried)')) throw new Error('Natural smelt did not supply wire ingot');
                await action(card(),/^Start · Draw Copper Wire$/);
                if(!(await card().getAttribute('class')).split(/\s+/).includes('status-active')) throw new Error('Wire work not active');
                await click(context().getByRole('button',{name:/^Finish ·/}));
                if((await card().getAttribute('class')).split(/\s+/).includes('status-active')) throw new Error('Wire work still active');
                await wireQuantity(2);
            });
            await stage('wire market sale',async()=>{
                const leave=context().getByRole('button',{name:'Leave',exact:true});
                if(await leave.count()===1) await click(leave);
                await tradeView();
                const shopName=/Market Ring (Toolworks|General Goods|Armorer)/;
                for(let i=0;i<24;i++){
                    const section=tradeSection();
                    if(await section.count()===1 && shopName.test(await section.innerText()) && await section.getByRole('button',{name:'Sell 1 · Drawn Copper Wire',exact:true}).count()===1) break;
                    const shop=context().getByRole('button',{name:/^Browse wares with (Tessa Rook|Mae Oris|Dessa Rivet)$/});
                    if(await shop.count()===1){await click(shop);continue;}
                    const visit=page.locator('.primary-view').getByRole('button',{name:/^(Approach|Retrace your steps toward) (Tessa Rook|Mae Oris|Dessa Rivet)$/});
                    if(await visit.count()){await click(visit.first());continue;}
                    const approach=context().getByRole('button',{name:/^(Approach|Speak with|Go to|Enter) (Tessa Rook|Mae Oris|Dessa Rivet)$/});
                    if(await approach.count()){await click(approach.first());continue;}
                    let advanced=false;
                    for(const label of ['Leave','Observe','Keep Wandering','Wander']){
                        const next=context().getByRole('button',{name:label,exact:true});
                        if(await next.count()===1 && await next.isEnabled()){await click(next);advanced=true;break;}
                    }
                    if(!advanced) throw new Error('No ordinary merchant discovery action');
                }
                const text=await tradeSection().innerText();
                merchant=text.match(shopName)?.[0];
                if(!merchant) throw new Error('Market Ring merchant discovery budget exhausted');
                const sale=tradeSection().locator('.nearby-card').filter({has:page.getByRole('button',{name:'Sell 1 · Drawn Copper Wire',exact:true})});
                if(await sale.count()!==1 || !/16 Coin each/.test(await sale.innerText())) throw new Error('Expected 16 Coin wire sale offer');
                const before=await wallet();
                if(before!==0) throw new Error('Wildlife encounter must not create Coin before wire sale');
                await click(sale.getByRole('button',{name:'Sell 1 · Drawn Copper Wire',exact:true}));
                afterSale=await wallet();if(afterSale!==before+16) throw new Error('Wire sale did not credit 16 Coin');
                report.journey.wireSale={merchant,before,afterSale,unitPrice:16,quantitySold:1};
                await wireQuantity(1);
            });
            await stage('wire trade save and reopen',async()=>{
                await saveAndReopen();await wireQuantity(1);
                if(!(await page.locator('.primary-view').innerText()).toLowerCase().includes('gear & training · '+afterSale+' coin')) throw new Error('Wire sale wallet not retained');
                await view('Journal');
                if((await contract().innerText()).match(/credited|remembered/i)) throw new Error('Wire route unexpectedly delivered the copper commission');
                if(report.journey.developerInterventions.length) throw new Error('Unassisted wire journey used developer interventions');
                report.journey.t2eWireTrade={outcome:'PASS',scope:'Natural copper mining, smelt, draw, one market sale and save/reopen',merchant,remainingWire:1,afterSale,developerInterventions:0,provenance:'Verified separately by E2'};
            });
            return;
        }
        await stage('deliver commitment', async () => {
            await view('Journal');
            await action(contract(), new RegExp('^Deliver · ' + contractName + '$'));
            if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Delivery did not show credited or remembered consequence');
        });
        await stage('save progress and reopen', async () => {
            await saveAndReopen();
            await view('Journal');
            if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Credited commitment not retained after reopening');
            await click(page.locator('[data-journal-section="chronicle"]'));
            if (!(await page.locator('.chronicle-list').innerText()).includes(contractName)) throw new Error('Completed commission missing from reopened Chronicle');
            await click(page.locator('[data-journal-section="all"]'));
        });
        if (basicHunt) {
            const hunt = report.journey.basicHunt = {
                outcome: 'NOT COMPLETE', species: 'Brush Hare', maxAttempts: 6,
                attempts: [], developerInterventions: 0,
                provenanceEvidence: 'Read-only inspection of ordinary disposable character save after UI Save/reopen; never used to drive progression.',
            };
            let previousAudit = null;
            const skinAction = /^Skin · Brush Hare$/i;
            const populationId = 'population-west-elderwood-brush-hare';
            const expectedSource = 'enemy-brush-hare';
            const hideId = 'wild-rabbit-hide';
            const feed = () => page.locator('.activity-feed-lines').innerText();
            async function playerCommand(command) {
                const input = page.locator('#omnibox-input');
                if (!await input.isVisible() || !await input.isEnabled()) throw new Error('Ordinary command input unavailable');
                report.journey.actions.push({ phase, label: command, before: await place() });
                await input.fill(command);
                await input.press('Enter');
                await observe('after ' + command);
            }
            async function inventoryHasHide() {
                await view('Character');
                // Keep the All section selected so later equip actions retain their normal controls.
                const text = await page.locator('.primary-view').innerText();
                const count = [...text.matchAll(/Wild Rabbit Hide\s+(\d+) · material/gi)]
                    .reduce((sum, match) => sum + Number(match[1]), 0);
                if (count > 1) throw new Error('More than one recovered hide visible');
                return count === 1;
            }
            async function restToFull() {
                await view('Journal');
                // Field rest restores 40% of missing HP, rounded up, so five
                // rests need not fully recover a badly wounded character.
                for (let rest = 0; rest < 10 && (await hp()).current < (await hp()).max; rest++) {
                    const before = await hp();
                    const recover = byCategory('recovery').getByRole('button', { name: /^Catch your breath$/i });
                    if (await recover.count() !== 1) throw new Error('Ordinary recovery unavailable for another hunt');
                    await click(recover);
                    await click(context().getByRole('button', { name: /^Finish ·/ }));
                    if ((await hp()).current <= before.current) throw new Error('Ordinary recovery failed to restore HP');
                }
                const health = await hp();
                if (health.current < health.max) throw new Error('Hunt rest budget exhausted');
            }
            // Only the already-saved disposable record is read, after normal UI save/reopen.
            // Do not write storage, consume RNG, change state, call a game API or use this
            // evidence to select player actions. Return only audit fields, not account data.
            async function inspectSavedHunt(expectedAttempts, yielded) {
                const raw = await page.evaluate(() => localStorage.getItem('hearthHorizonAccounts'));
                function decode(value) {
                    if (typeof value !== 'string' || !value.startsWith('base64-json-v1:')) throw new Error('Unexpected disposable save encoding');
                    return JSON.parse(Buffer.from(value.slice('base64-json-v1:'.length), 'base64').toString('utf8'));
                }
                const account = decode(raw);
                if (account.accounts.length !== 1 || account.accounts[0].characters.length !== 1) throw new Error('Hunt audit requires one disposable character');
                const state = decode(account.accounts[0].characters[0].encodedState);
                const bodies = state.resourceOpportunities.records.filter(entry => entry.sourceEnemyId === expectedSource);
                const ids = bodies.map(entry => entry.id);
                if (bodies.length !== expectedAttempts || new Set(ids).size !== ids.length ||
                    bodies.some(entry => entry.placeId !== 'west-elderwood' || entry.status !== 'exhausted' ||
                        !entry.actions.some(action => action.id === 'skin' && action.status === 'completed'))) {
                    throw new Error('Saved body recovery count, origin or exhausted ownership inconsistent');
                }
                const battle = state.activeBattle;
                if (battle?.phase !== 'victory' || battle.source !== 'population' ||
                    battle.sourcePopulationId !== populationId || battle.sourcePopulationConsumed !== true ||
                    battle.rewards?.resolved !== true || battle.rewards.coin !== 0 ||
                    battle.rewards.populationConsumption?.populationId !== populationId ||
                    battle.rewards.resourceOpportunities?.length !== 1 ||
                    battle.rewards.resourceOpportunities[0].id !== ids.at(-1)) {
                    throw new Error('Saved population victory or exactly-once body creation evidence inconsistent');
                }
                const hides = state.player.inventoryState.containers.inventory.items.filter(item => item.id === hideId);
                const quantity = hides.reduce((sum, item) => sum + item.quantity, 0);
                if (quantity !== Number(yielded) || state.player.wallet.coin !== 20) throw new Error('Saved hide quantity or wildlife cash inconsistent');
                if (yielded && !hides.some(item => item.provenance?.some(source =>
                    source.type === 'body' && source.sourceId === expectedSource &&
                    source.placeId === 'west-elderwood' && source.action === 'skin' &&
                    source.data?.opportunityId === ids.at(-1)))) {
                    throw new Error('Recovered hide lacks matching saved body provenance');
                }
                return { bodyIds: ids, hideQuantity: quantity, walletCoin: state.player.wallet.coin,
                    populationId, populationRemaining: battle.rewards.populationConsumption.remaining,
                    provenance: hides.flatMap(item => item.provenance ?? []) };
            }
            await stage('basic hunt preparation', async () => {
                await equip('Leather Vest');
                await equip('Bronze Sword');
                if (await inventoryHasHide()) throw new Error('Fresh hunt already has a hide');
                await travelTo(destination, () => byCategory('training'));
                await restToFull();
            });
            await stage('basic hare hunt and material recovery', async () => {
                for (let attempt = 1; attempt <= hunt.maxAttempts; attempt++) {
                    if (attempt > 1) {
                        await restToFull();
                        await equip('Bronze Sword');
                    }
                    await view('Journal');
                    // Public gameplay slash commands are ordinary player input, not dev or console injection.
                    await playerCommand('/wildlife');
                    if (!/Brush Hare[^\n]*available/i.test(await feed())) throw new Error('No available local hare population visible');
                    await playerCommand('/hunt Brush Hare');
                    await assertScene('combat');
                    const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
                    if (await attack().count() !== 1) throw new Error('Hare hunt did not expose Attack');
                    for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                        await click(attack());
                        const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                        if (await wait.count() === 1) await click(wait);
                    }
                    if (await attack().count() || (await hp()).current <= 0 || !/Battle ended: victory/i.test(await feed())) {
                        throw new Error('Basic hare hunt did not end in ordinary victory');
                    }
                    if (await inventoryHasHide()) throw new Error('Victory granted hide before physical recovery');
                    await equip('Field Knife');
                    await view('Journal');
                    const body = cards().filter({ has: page.getByRole('button', { name: skinAction }) });
                    await action(body, skinAction);
                    await click(context().getByRole('button', { name: /^Finish ·/ }));
                    const completion = await feed();
                    const yielded = await inventoryHasHide();
                    if (!/Recovery work completed/i.test(completion)) throw new Error('Hare recovery completion not visible');
                    if (!yielded && !/no usable material was recovered/i.test(completion)) throw new Error('No hide and no visible no-yield explanation');
                    await view('Journal');
                    if (await cards().getByRole('button', { name: skinAction }).count()) throw new Error('Exhausted hare offers a repeat skin action');
                    await saveAndReopen();
                    if (await inventoryHasHide() !== yielded) throw new Error('Hare hide inventory did not persist after reopen');
                    const audit = await inspectSavedHunt(attempt, yielded);
                    previousAudit = audit;
                    hunt.attempts.push({ attempt, outcome: yielded ? 'YIELD' : 'NO YIELD', ...audit });
                    if (yielded) return;
                }
                hunt.outcome = 'NO YIELD WITHIN BUDGET';
                throw new Error('No usable hare hide within six honest population hunts; not a guaranteed drop or a diagnosed combat defect');
            });
            await stage('basic hunt save and reopen', async () => {
                await view('Journal');
                if (await cards().getByRole('button', { name: skinAction }).count()) throw new Error('Reopened body still offers duplicate recovery');
                await saveAndReopen();
                if (!await inventoryHasHide()) throw new Error('Recovered raw hide missing after second reopen');
                const audit = await inspectSavedHunt(hunt.attempts.length, true);
                if (JSON.stringify(audit) !== JSON.stringify(previousAudit)) throw new Error('Second reopen changed recovery evidence');
                hunt.outcome = 'PASS';
                hunt.retained = audit;
            });
            return;
        }
        if (thornwall) {
            const supplier = () => cards().filter({ hasText: /Find Nessa Woodmere|Nessa Woodmere is a known local supplier/ });
            const gloves = () => cards().filter({ hasText: 'Grip for the Resin Crews' });
            async function assertAcceptedGloves() {
                const card = gloves();
                if (await card.count() !== 1 || await card.getByRole('button', { name: /^Accept · Grip for the Resin Crews$/ }).count() || !(await card.innerText()).match(/commitment · (active|ready|available|blocked)/i)) throw new Error('Gloves commission not retained as accepted and unfinished');
                const details = card.locator('details.opportunity-details');
                if (await details.count() === 1 && await details.getAttribute('open') === null) await details.locator('summary').click();
                if (!(await card.innerText()).includes('Commitment accepted')) throw new Error('Gloves acceptance requirement missing');
            }
            await stage('post-save field encounter', async () => {
                await equip('Leather Vest');
                await equip('Bronze Sword');
                await travelTo(destination, () => byCategory('training'));
                await action(byCategory('training'), /^Seek a manageable field encounter$/i);
                await assertScene('combat');
                const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
                if (await attack().count() !== 1) throw new Error('Encounter did not expose Attack');
                for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                    await click(attack());
                    const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                    if (await wait.count() === 1) await click(wait);
                }
                if (await attack().count()) throw new Error('Encounter still active after combat action budget');
                if (!/Battle ended: victory/i.test(await page.locator('.activity-feed-lines').innerText())) throw new Error('Thornwall encounter did not end in visible victory');
                const injured = await hp();
                if (injured.current >= injured.max) throw new Error('Victory did not leave a testable injury');
            });
            await stage('post-victory equipment and harvesting', async () => {
                await equip('Field Knife');
                await view('Journal');
                const body = cards().filter({ hasText: 'Recover useful material from Brush Hare' });
                await action(body, /^Skin · Brush Hare$/i);
                await click(context().getByRole('button', { name: /^Finish ·/ }));
                if (!/Recovery work completed/i.test(await page.locator('.activity-feed-lines').innerText())) throw new Error('Skinning completion not visible');
            });
            await stage('field health recovery', async () => {
                const before = await hp();
                await action(cards().filter({ hasText: 'Catch your breath' }), /^Catch your breath$/i);
                await assertScene('activity');
                await click(context().getByRole('button', { name: /^Finish ·/ }));
                const after = await hp();
                if (!(after.current > before.current && after.current <= after.max)) throw new Error('Field recovery did not restore HP');
            });
            await stage('gather resin and return', async () => {
                await action(byCategory('livelihood'), /^Forage at Amber Resin Grove$/i);
                await click(context().getByRole('button', { name: /^Finish ·/ }));
                await view('Character');
                if (!/Amber Resin/i.test(await page.locator('.primary-view').innerText())) throw new Error('Resin not visible in inventory');
                await travelTo(home, supplier);
            });
            await stage('supplier commitment', async () => {
                for (let i = 0; i < 8; i++) {
                    await view('Journal');
                    if (await gloves().getByRole('button', { name: /^Accept · Grip for the Resin Crews$/ }).count() === 1) break;
                    const button = supplier().locator('[data-opportunity-action]');
                    if (await button.count() !== 1) throw new Error('No unique supplier discovery action');
                    await click(button);
                }
                // The final permitted supplier interaction may open Craft.
                // Return to Journal before checking the resulting commission,
                // including when discovery consumed the entire action budget.
                await view('Journal');
                await action(gloves(), /^Accept · Grip for the Resin Crews$/);
                await assertAcceptedGloves();
            });
            await stage('post-combat save and reopen', async () => {
                await view('Craft');
                const wallet = await page.locator('.primary-view').innerText();
                if (!/20 Coin on hand/i.test(wallet)) throw new Error('Expected credited delivery without wildlife cash: 20 Coin');
                const previousLocation = await place();
                const previousTime = await page.locator('.time-status').innerText();
                const previousHp = await hp();
                await saveAndReopen();
                if (await place() !== previousLocation || await page.locator('.time-status').innerText() !== previousTime) throw new Error('Location or time did not persist after combat');
                if (JSON.stringify(await hp()) !== JSON.stringify(previousHp)) throw new Error('HP did not persist after combat and recovery');
                await view('Craft');
                if (!/20 Coin on hand/i.test(await page.locator('.primary-view').innerText())) throw new Error('Wallet did not persist after combat');
                await view('Character');
                const character = await page.locator('.primary-view').innerText();
                if (!/Amber Resin/i.test(character) || !/Field Knife/i.test(character)) throw new Error('Post-combat materials or equipment missing after reopen');
                await view('Journal');
                if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Sweetroot commitment continuity did not persist after combat');
                await assertAcceptedGloves();
            });
            let tradeWallet = null;
            const tradeSection = () => page.locator('.primary-view section[aria-labelledby="craft-trade-heading"]');
            async function wallet() {
                const match = (await page.locator('.primary-view').innerText()).match(/(\d+) Coin on hand/i);
                if (!match) throw new Error('Visible settlement wallet unavailable');
                return Number(match[1]);
            }
            await stage('merchant purchase and sale', async () => {
                await assertScene('venue');
                await click(context().getByRole('button', { name: 'Browse wares with Nessa Woodmere', exact: true }));
                if (!(await nav('Craft').getAttribute('class')).split(/\s+/).includes('selected')) throw new Error('Shop did not open Craft/Trade');
                if (!(await tradeSection().innerText()).includes('Elderwood Field Supplies')) throw new Error('Nessa storefront unavailable');
                const before = await wallet();
                if (before !== 20) throw new Error('Expected 20 Coin before shopping');
                const water = tradeSection().locator('.nearby-card').filter({ has: page.getByRole('button', { name: 'Buy · Flask of Water', exact: true }) });
                if (!(await water.innerText()).includes('8 Coin')) throw new Error('Water price unavailable');
                await click(water.getByRole('button', { name: 'Buy · Flask of Water', exact: true }));
                if (await wallet() !== before - 8) throw new Error('Purchase did not debit wallet');
                const resin = tradeSection().locator('.nearby-card').filter({ has: page.getByRole('button', { name: 'Sell 1 · Amber Resin', exact: true }) });
                const price = (await resin.innerText()).match(/(\d+) Coin each/i);
                if (!price || Number(price[1]) <= 0) throw new Error('Visible resin sale price unavailable');
                await click(resin.getByRole('button', { name: 'Sell 1 · Amber Resin', exact: true }));
                tradeWallet = before - 8 + Number(price[1]);
                if (await wallet() !== tradeWallet) throw new Error('Sale did not credit displayed price');
                await view('Character');
                const character = await page.locator('.primary-view').innerText();
                if (!character.toLowerCase().includes('gear & training · ' + tradeWallet + ' coin') || !character.includes('Flask of Water') || character.includes('Amber Resin')) throw new Error('Character wallet or inventory inconsistent after trade');
            });
            await stage('trade save and reopen', async () => {
                await saveAndReopen();
                await view('Character');
                const character = await page.locator('.primary-view').innerText();
                if (!character.toLowerCase().includes('gear & training · ' + tradeWallet + ' coin') || !character.includes('Flask of Water') || character.includes('Amber Resin')) throw new Error('Trade state did not persist');
                await view('Craft');
                if (await wallet() !== tradeWallet) throw new Error('Settlement wallet inconsistent after trade reload');
                await view('Journal');
                if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Sweetroot commitment continuity did not persist after trading');
                await assertAcceptedGloves();
            });

            await stage('glove field materials', async () => {
                await view('Journal');
                const leave = context().getByRole('button', { name: 'Leave', exact: true });
                if (await leave.count() === 1) await click(leave);
                await travelTo(destination, gloves);
                for (const source of ['Amber Resin Grove', 'Duskcap Ring']) {
                    if (source === 'Duskcap Ring') {
                        for (let i = 0; i < 24; i++) {
                            const wait = gloves().getByRole('button', { name: /^Wait · / });
                            if (await wait.count() !== 1) break;
                            if (!(await gloves().innerText()).includes('18:00–24:00')) throw new Error('Duskcap schedule not visible');
                            const before = await page.locator('.time-status').innerText();
                            await click(wait);
                            if (await page.locator('.time-status').innerText() === before) throw new Error('Ordinary wait did not advance the world clock');
                        }
                    }
                    await action(gloves(), new RegExp('^Forage · ' + source + '$', 'i'));
                    await click(context().getByRole('button', { name: /^Finish ·/ }));
                }
                await view('Character');
                if (!/Amber Resin/i.test(await page.locator('.primary-view').innerText()) || !/Duskcap/i.test(await page.locator('.primary-view').innerText())) throw new Error('Glove field ingredients not visible');
            });
            await stage('glove Barkboar hunting', async () => {
                await view('Journal');
                if (trade) {
                    const tradeLead = () => cards().filter({ hasText: 'Purchase Barkboar hides' });
                    // Five surplus lots cover both hides without wildlife cash; reserve one for production.
                    for (let i = 0; i < 5; i++) {
                        await action(byCategory('livelihood'), /^Forage at Amber Resin Grove$/i);
                        await click(context().getByRole('button', { name: /^Finish ·/ }));
                    }
                    await travelTo(home, tradeLead);
                    for (let i = 0; i < 24; i++) {
                        if (await context().getByRole('button', { name: 'Browse wares with Nessa Woodmere', exact: true }).count() === 1) break;
                        const next = tradeLead().locator('[data-opportunity-action]');
                        if (await next.count() !== 1) throw new Error('Hide trade lacks a visible route to Nessa');
                        await click(next);
                    }
                    await click(context().getByRole('button', { name: 'Browse wares with Nessa Woodmere', exact: true }));
                    const beforeSales = await wallet();
                    for (let i = 0; i < 5; i++) {
                        // Distinct harvest timestamps preserve distinct provenance stacks; sell one displayed lot at a time.
                        const lots = tradeSection().getByRole('button', { name: 'Sell 1 · Amber Resin', exact: true });
                        if (await lots.count() < 2) throw new Error('No surplus resin lot to sell while retaining one for production');
                        await click(lots.first());
                    }
                    const beforePurchase = await wallet();
                    if (beforePurchase !== beforeSales + 25 || beforePurchase < 40) throw new Error('Earned resin sale proceeds insufficient for hides');
                    for (let i = 0; i < 2; i++) await click(tradeSection().getByRole('button', { name: 'Buy · Barkboar Hide', exact: true }));
                    if (await wallet() !== beforePurchase - 40) throw new Error('Hide purchases did not debit 40 Coin');
                    report.journey.hideTrade = { earned: 25, paid: 40, beforeSales, beforePurchase, afterPurchase: await wallet(), developerInterventions: 0 };
                    await view('Character');
                    if (!/Barkboar Hide/i.test(await page.locator('.primary-view').innerText()) || !/Amber Resin/i.test(await page.locator('.primary-view').innerText())) throw new Error('Purchased hides or reserved resin missing');
                    await saveAndReopen();
                    await view('Craft');
                    if (await wallet() !== beforePurchase - 40) throw new Error('Hide purchase wallet not retained');
                    return;
                }
                if (qa) {
                    const command = '/dev giveitem item-elderwood-barkboar-hide 2';
                    const input = page.locator('#omnibox-input');
                    await input.fill(command);
                    await input.press('Enter');
                    const output = await page.locator('.activity-feed-lines').innerText();
                    if (!/QA OK: Granted 2/.test(output)) throw new Error('QA hide grant not confirmed: ' + output);
                    report.journey.developerInterventions.push({ phase, command, output, evidence: 'ASSISTED' });
                    if (await gloves().getByRole('button', { name: /^(Travel|Return|Go to).*Thornwall/i }).count() !== 1) throw new Error('Granted hides did not unlock normal tannery route');
                    return;
                }
                for (let attempt = 0; attempt < 8; attempt++) {
                    if (await gloves().getByRole('button', { name: /^(Travel|Return|Go to).*Thornwall/i }).count() === 1) return;
                    await equip('Bronze Sword');
                    await view('Journal');
                    // Ordinary field recovery is deliberate and costs simulation time.
                    for (let rest = 0; rest < 5; rest++) {
                        const health = await hp();
                        if (health.current >= health.max) break;
                        const recover = byCategory('recovery').getByRole('button', { name: /^Catch your breath$/i });
                        if (await recover.count() !== 1) break;
                        await click(recover);
                        await click(context().getByRole('button', { name: /^Finish ·/ }));
                    }
                    await action(gloves(), /^Hunt · Elderwood Barkboar$/i);
                    const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
                    if (await attack().count() !== 1) throw new Error('Barkboar hunt did not expose Attack');
                    for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                        await click(attack());
                        const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                        if (await wait.count() === 1) await click(wait);
                    }
                    if (await attack().count() || (await hp()).current <= 0) throw new Error('Barkboar hunt not won in ordinary combat');
                    await equip('Field Knife');
                    await view('Journal');
                    await action(gloves(), /^Skin · Elderwood Barkboar$/i);
                    await click(context().getByRole('button', { name: /^Finish ·/ }));
                }
                if (await gloves().getByRole('button', { name: /^(Travel|Return|Go to).*Thornwall/i }).count() !== 1) throw new Error('Two Barkboar hides not acquired within eight honest hunt attempts');
            });
            await stage('glove tannery production', async () => {
                await travelTo(home, gloves);
                await view('Journal');
                const delivery = () => gloves().getByRole('button', { name: /^Deliver · Grip for the Resin Crews$/ });
                // Separate ordinary navigation attempts from the six start/finish
                // work actions, which must not be consumed by random retrace misses.
                let navigationActions = 0;
                let workActions = 0;
                function spendNavigationAction() {
                    if (navigationActions >= 30) throw new Error('Glove workshop navigation budget exhausted');
                    navigationActions++;
                }
                function spendWorkAction() {
                    if (workActions >= 6) throw new Error('Glove production work budget exhausted before delivery');
                    workActions++;
                }
                while (await delivery().count() !== 1) {
                    const finish = context().getByRole('button', { name: /^Finish ·/ });
                    const enter = context().getByRole('button', { name: /^Step inside .*\(Edrin Bale\)$/i });
                    if (await finish.count() === 1) {
                        spendWorkAction();
                        await click(finish);
                    } else if (await enter.count() === 1) {
                        spendNavigationAction();
                        await click(enter);
                    } else {
                        const next = gloves().locator('[data-opportunity-action]');
                        if (await next.count() !== 1) throw new Error('No unique glove workshop action');
                        const label = await next.innerText();
                        if (/^Start · /.test(label)) spendWorkAction();
                        else spendNavigationAction();
                        await click(next);
                    }
                }
                report.journey.gloveWorkshopActions = { navigationActions, workActions };
                await view('Character');
                if (!/Forester Grip Gloves/i.test(await page.locator('.primary-view').innerText())) throw new Error('Crafted gloves not visible');
            });
            await stage('glove delivery and reopen', async () => {
                await view('Journal');
                const leave = context().getByRole('button', { name: 'Leave', exact: true });
                if (await leave.count() === 1) await click(leave);
                await view('Craft');
                const before = await wallet();
                await view('Journal');
                await action(gloves(), /^Deliver · Grip for the Resin Crews$/);
                if (!(await gloves().innerText()).match(/credited|remembered/i)) throw new Error('Gloves delivery not credited');
                await view('Craft');
                if (await wallet() !== before + 68) throw new Error('Glove commission reward incorrect');
                await saveAndReopen();
                await view('Journal');
                if (!(await gloves().innerText()).match(/credited|remembered/i)) throw new Error('Glove credit missing after reopen');
                await view('Craft');
                if (await wallet() !== before + 68) throw new Error('Glove reward missing after reopen');
            });
            if (qa) await stage(T2B_QA_STEP, async () => {
                // Assisted raw materials only; separate actual tanning jobs create distinct provenance lots.
                for (const [id,quantity] of [['item-elderwood-barkboar-hide',5],['item-elderwood-duskcap',3],['item-elderwood-amber-resin',2]]) {
                    const command = '/dev giveitem ' + id + ' ' + quantity;
                    const input = page.locator('#omnibox-input');
                    await input.fill(command); await input.press('Enter');
                    const output = await page.locator('.activity-feed-lines').innerText();
                    if (!output.includes('QA OK: Granted ' + quantity)) throw new Error('Garment QA raw grant failed: ' + id);
                    report.journey.developerInterventions.push({phase,command,output,evidence:'ASSISTED'});
                }
                await view('Craft');
                const workshop = page.locator('[data-view-section="workshop"]');
                if (await workshop.count() === 1) await click(workshop);
                const card = name => page.locator('.craft-view .opportunity-card').filter({has: page.locator('strong').filter({hasText: new RegExp('^'+name+'$')})});
                for (let i=0;i<8;i++) {
                    const entry=card('Stitch Leather Vest');
                    if (await entry.count()!==1) throw new Error('Classified vest absent from known workshop');
                    const next=entry.locator('[data-service-action]');
                    if (await next.count()!==1) break;
                    const label=await next.innerText();
                    if (!/^(Go to|Enter|Step inside|Make your way to|Approach|Leave|Retrace your steps)/.test(label)) break;
                    await click(next);
                }
                for (const name of ['Tan Barkboar Hide with Duskcap','Tan Barkboar Hide with Duskcap','Tan Barkboar Hide with Duskcap','Cure Barkboar Hide Binding','Cure Barkboar Hide Binding','Stitch Leather Vest','Stitch Leather Trousers']) {
                    const entry=card(name);
                    if (!/Leatherworking.*Grade 2/i.test(await entry.innerText())) throw new Error('Missing garment facility classification '+name);
                    if (name==='Stitch Leather Vest' && !/2 Dusk-Tanned Barkboar Hide \(3 carried\)/i.test(await entry.innerText())) throw new Error('Combined three separately produced hide lots not displayed');
                    await action(entry,new RegExp('^Start · '+name+'$'));
                    await click(context().getByRole('button',{name:/^Finish ·/}));
                }
                await view('Character');
                if (!/Leather Vest/i.test(await page.locator('.primary-view').innerText()) || !/Leather Trousers/i.test(await page.locator('.primary-view').innerText())) throw new Error('Crafted garment outputs not visible');
                await saveAndReopen();
                await view('Character');
                if (!/Leather Trousers/i.test(await page.locator('.primary-view').innerText())) throw new Error('Crafted trousers absent after reload');
                report.journey.t2bGarments = {outcome:'PASS',scope:'QA raw material grants; ordinary production and save/reopen',separateTanningJobs:3};
            });
            if (qa) {
                const card=name=>page.locator('.craft-view .opportunity-card').filter({has:page.locator('strong').filter({hasText:name})});
                async function workshopView(){await view('Craft');const tab=page.locator('[data-view-section="workshop"]');if(await tab.count()===1) await click(tab);}
                async function doWork(name){
                    const entry=card(name);
                    if(await entry.count()!==1 || !/Grade 2/.test(await entry.innerText())) throw new Error('Classified recipe missing: '+name);
                    await action(entry,new RegExp('^Start · '+name+'$'));
                    await click(context().getByRole('button',{name:/^Finish ·/}));
                }
                async function discoveryAction(attempt){
                    // Prefer systematic observation before repeat exploration; exact labels avoid ambiguity.
                    const labels=attempt<18?['Observe','Keep Wandering','Wander']:['Keep Wandering','Wander','Observe'];
                    for(const label of labels){
                        const next=context().getByRole('button',{name:label,exact:true});
                        if(await next.count()===1 && await next.isEnabled()) return next;
                    }
                    return context().getByRole('button',{name:'Observe',exact:true});
                }
                async function approachRecipe(name){
                    for(let i=0;i<30;i++){
                        const entry=card(name);
                        if(await entry.count()===1){
                            const next=entry.locator('[data-service-action]');
                            if(await next.count()===1){
                                const label=await next.innerText();
                                if(/^Start ·/.test(label)) return;
                                if(/^(Go to|Enter|Step inside|Make your way to|Approach|Go closer to|Leave|Look for|Explore|Retrace your steps)/.test(label)){await click(next);continue;}
                            }
                        }
                        const look=await discoveryAction(i);
                        if(await look.count()===1){await click(look);continue;}
                        throw new Error('Cannot locate workshop for '+name);
                    }
                    throw new Error('Workshop search budget exhausted for '+name);
                }
                async function district(destination){
                    const leave=context().getByRole('button',{name:'Leave',exact:true});if(await leave.count()===1) await click(leave);
                    await view('World');
                    for(let i=0;i<32;i++){
                        if(await place()===destination)return;
                        const go=page.locator('.world-view').getByRole('button',{name:new RegExp('^(Follow the way into |Retrace your steps toward )'+destination+'$')});
                        if(await go.count()===1){await click(go);continue;}
                        const look=await discoveryAction(i);
                        if(await look.count()===1){await click(look);continue;}
                        throw new Error('No ordinary district discovery action for '+destination);
                    }
                    throw new Error('District search budget exhausted for '+destination);
                }
                await stage(T2C_QA_STEP, async () => {
                // Only raw ingredients are assisted. No travel, finished materials, gear or proficiency grants.
                for(const [id,quantity] of [['item-elderwood-hardwood',3],['item-elderwood-amber-resin',6],['item-elderwood-barkboar-hide',3],['item-elderwood-duskcap',2]]) {
                    const command='/dev giveitem '+id+' '+quantity;
                    const input=page.locator('#omnibox-input');
                    await input.fill(command);await input.press('Enter');
                    const output=await page.locator('.activity-feed-lines').innerText();
                    if(!output.includes('QA OK: Granted '+quantity)) throw new Error('Composite raw grant failed '+id);
                    report.journey.developerInterventions.push({phase,command,output,evidence:'ASSISTED'});
                }
                await workshopView();await approachRecipe('Cure Barkboar Hide Binding');
                for(const name of ['Cure Barkboar Hide Binding','Tan Barkboar Hide with Duskcap','Tan Barkboar Hide with Duskcap']) await doWork(name);
                // Same-day greeting and reentry must not be used to master the route.
                // On return, the discovered facility remains visible and can be retraced.
                await click(context().getByRole('button',{name:'Speak with Edrin Bale',exact:true}));
                await district('Thornwall Crownward');await workshopView();await approachRecipe('Seal Elderwood Hardwood Board');
                for(const name of ['Seal Elderwood Hardwood Board','Seal Elderwood Hardwood Board','Seal Elderwood Hardwood Board','Cook Amber Resin Pitch','Assemble Elderwood Trail Repair Bundle',"Shape Hunter's Timber Bracer"]) await doWork(name);
                await district(home);await workshopView();
                if(await card('Craft Waywarden Weather Mantle').count()!==1) throw new Error('Previously discovered Southgate Tannery not retained on return');
                await approachRecipe('Craft Waywarden Weather Mantle');await doWork('Craft Waywarden Weather Mantle');
                await view('Character');
                if(!/Waywarden Weather Mantle/.test(await page.locator('.primary-view').innerText()) || !/Hunter's Timber Bracer/.test(await page.locator('.primary-view').innerText()))throw new Error('Composite gear missing');
                await saveAndReopen();await view('Character');
                if(!/Waywarden Weather Mantle/.test(await page.locator('.primary-view').innerText()))throw new Error('Mantle missing after reopen');
                report.journey.t2cComposite={outcome:'PASS',scope:'QA raw grants, real district crossings, uncertain return and ten timed production jobs'};
                });
            }
        }
    } finally {
        report.journey.actionCount = report.journey.actions.length;
    }
}
) }) });
            const worldCard = pattern => page.locator('.world-view .nearby-card').filter({ hasText: pattern });
            const proof = report.journey.mistmereFishing = { outcome: 'NOT RUN', paidWaits: 0, gatheringJobs: 0, sales: [], route: [], developerInterventions: 0 };
            async function leave() {
                const exit = context().getByRole('button', { name: 'Leave', exact: true });
                if (await exit.count() === 1) await click(exit);
            }
            async function playerCommand(command) {
                // Public gameplay commands only; no direct state or simulated clock access.
                if (!/^\/(?:wait \d+|travel Mistmere Reedport)$/.test(command)) throw new Error('Unexpected fishing journey command: ' + command);
                const input = page.locator('#omnibox-input');
                if (!await input.isVisible() || !await input.isEnabled()) throw new Error('Ordinary command input unavailable');
                report.journey.actions.push({ phase, label: command, before: await place() });
                await input.fill(command);
                await input.press('Enter');
                await observe('after ' + command);
            }
            async function waitHour() {
                const before = await page.locator('.time-status strong').innerText();
                await playerCommand('/wait 3600');
                if (await page.locator('.time-status strong').innerText() === before) throw new Error('Ordinary wait did not advance fictional time');
                proof.paidWaits++;
            }
            async function discover(attempt) {
                const labels = attempt < 18 ? ['Observe', 'Keep Wandering', 'Wander'] : ['Keep Wandering', 'Wander', 'Observe'];
                for (const label of labels) {
                    const next = context().getByRole('button', { name: label, exact: true });
                    if (await next.count() === 1 && await next.isEnabled()) { await click(next); return; }
                }
                throw new Error('No ordinary locality discovery action');
            }
            async function cross(name) {
                await leave();
                await view('World');
                for (let i = 0; i < 48; i++) {
                    if (await place() === name) { proof.route.push(name); return; }
                    const next = page.locator('.world-view').getByRole('button', { name: new RegExp('^(Follow the way into |Retrace your steps toward )' + name + '
        if (thornwall) {
            await stage('gather sweetroot', async () => {
                await view('Journal');
                await action(contract(), /^Forage · Sweetroot Patch$/);
                await assertScene('activity');
                if (!(await contract().innerText()).match(/commitment · active/i)) throw new Error('Active Sweetroot gathering not reflected in commitment');
                await click(context().getByRole('button', { name: /^Finish ·.*Sweetroot Patch/i }));
                const details = contract().locator('details.opportunity-details');
                if (await details.count() === 1 && await details.getAttribute('open') === null) await details.locator('summary').click();
                if (!(await contract().innerText()).includes('✓ Carry 2 Elderwood Sweetroot')) throw new Error('Sweetroot delivery requirement not met');
                await view('Character');
                if (!(await page.locator('.primary-view').innerText()).match(/Elderwood Sweetroot/i)) throw new Error('Sweetroot not visible in inventory');
            });
            await stage('return journey', () => travelTo(home));
        } else {
        await stage('field encounter and recovery', async () => {
            await view('Journal');
            await action(byCategory('training'), /Seek a manageable field encounter/i);
            await assertScene('combat');
            const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
            if (await attack().count() !== 1) throw new Error('Encounter did not expose Attack');
            for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                await click(attack());
                const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                if (await wait.count() === 1) await click(wait);
            }
            if (await attack().count()) throw new Error('Encounter still active after combat action budget');
            const recover = byCategory('recovery').getByRole('button', { name: /^(Recover from defeat|Rest in safety|Catch your breath)$/i });
            if (await recover.count() === 1) {
                await click(recover);
                await click(context().getByRole('button', { name: /^Finish ·/ }));
            }
            if (await place() !== 'South Redstone Reach') throw new Error('Combat recovery returned character to another locality; field return not attempted in this scenario');
        });
        await stage('gather copper', async () => {
            await view('Journal');
            await action(byCategory('livelihood'), /^Mine .*copper ore/i);
            await assertScene('activity');
            await click(context().getByRole('button', { name: /^Finish ·/ }));
            await view('Character');
            if (!(await page.locator('.primary-view').innerText()).match(/Redstone Copper Ore/i)) throw new Error('Copper ore not visible in carried items after work');
        });
        await stage('return journey', () => travelTo('Brasshaven Market Ring'));
        await stage('forge production', async () => {
            await view('Journal');
            for (let i = 0; i < 8; i++) {
                const work = byCategory('livelihood');
                if ((await work.innerText()).match(/livelihood · complete/i)) break;
                if (await context().getByRole('button', { name: 'Leave', exact: true }).count() === 1) await assertScene('venue');
                const next = work.locator('[data-opportunity-action]');
                if (await context().getByRole('button', { name: /^Finish ·/ }).count() === 1) await click(context().getByRole('button', { name: /^Finish ·/ }));
                else if (await next.count() === 1) await click(next);
                else throw new Error('Forge opportunity lacks one actionable next step');
                if (i === 7) throw new Error('Forge work did not complete within action budget');
            }
            await view('Character');
            if (!(await page.locator('.primary-view').innerText()).match(/Redstone Copper Ingot/i)) throw new Error('Copper ingot not visible after smelting');
            await view('Craft');
            const productionTab = page.locator('[data-view-section="workshop"]');
            if (await productionTab.count() === 1) await click(productionTab);
            const setting = page.locator('.craft-view .opportunity-card').filter({ hasText: 'Shape Silver Settings' });
            // Inspect actual known studio requirements without seeding materials or bypassing ordinary work.
            if (await setting.count() !== 1 || !/Jewelcraft.*Grade 3.*Precision setting/i.test(await setting.innerText())) throw new Error('T1 studio recipe requirements not visible');
            report.journey.t1StudioPresentation = 'PASS';
        });
        }
        if (wireTrade) {
            const name = 'Draw Copper Wire';
            const card = () => page.locator('.craft-view .opportunity-card').filter({has:page.locator('strong').filter({hasText:name})});
            const tradeSection = () => page.locator('.primary-view section[aria-labelledby="craft-trade-heading"]');
            let afterSale;
            let merchant;
            async function workshopView() {
                await view('Craft');
                const tab=page.locator('[data-view-section="workshop"]');
                if(await tab.count()===1 && await tab.getAttribute('aria-pressed')!=='true') await click(tab);
            }
            async function tradeView() {
                await view('Craft');
                const tab=page.locator('[data-view-section="trade"]');
                if(await tab.count()===1 && await tab.getAttribute('aria-pressed')!=='true') await click(tab);
            }
            async function wallet() {
                const match=(await page.locator('.primary-view').innerText()).match(/(\d+) Coin on hand/i);
                if(!match) throw new Error('Visible settlement wallet unavailable');
                return Number(match[1]);
            }
            async function wireQuantity(quantity) {
                await view('Character');
                const text=await page.locator('.primary-view').innerText();
                if(!new RegExp('Drawn Copper Wire\\s+'+quantity+' · material').test(text)) throw new Error('Expected carried Drawn Copper Wire: '+quantity);
                if(/Redstone Copper Ingot/.test(text)) throw new Error('Consumed copper ingot still carried');
            }
            await stage('draw copper wire',async()=>{
                await assertScene('venue');await workshopView();
                if(await card().count()!==1 || !/Smithing.*Copper.*Grade 3.*Wire drawing.*Market Ring Fine-Metal Studio/i.test(await card().innerText())) throw new Error('Classified wire drawing card unavailable at Selka');
                if(!(await card().innerText()).includes('1 Redstone Copper Ingot (1 carried)')) throw new Error('Natural smelt did not supply wire ingot');
                await action(card(),/^Start · Draw Copper Wire$/);
                if(!(await card().getAttribute('class')).split(/\s+/).includes('status-active')) throw new Error('Wire work not active');
                await click(context().getByRole('button',{name:/^Finish ·/}));
                if((await card().getAttribute('class')).split(/\s+/).includes('status-active')) throw new Error('Wire work still active');
                await wireQuantity(2);
            });
            await stage('wire market sale',async()=>{
                const leave=context().getByRole('button',{name:'Leave',exact:true});
                if(await leave.count()===1) await click(leave);
                await tradeView();
                const shopName=/Market Ring (Toolworks|General Goods|Armorer)/;
                for(let i=0;i<24;i++){
                    const section=tradeSection();
                    if(await section.count()===1 && shopName.test(await section.innerText()) && await section.getByRole('button',{name:'Sell 1 · Drawn Copper Wire',exact:true}).count()===1) break;
                    const shop=context().getByRole('button',{name:/^Browse wares with (Tessa Rook|Mae Oris|Dessa Rivet)$/});
                    if(await shop.count()===1){await click(shop);continue;}
                    const visit=page.locator('.primary-view').getByRole('button',{name:/^(Approach|Retrace your steps toward) (Tessa Rook|Mae Oris|Dessa Rivet)$/});
                    if(await visit.count()){await click(visit.first());continue;}
                    const approach=context().getByRole('button',{name:/^(Approach|Speak with|Go to|Enter) (Tessa Rook|Mae Oris|Dessa Rivet)$/});
                    if(await approach.count()){await click(approach.first());continue;}
                    let advanced=false;
                    for(const label of ['Leave','Observe','Keep Wandering','Wander']){
                        const next=context().getByRole('button',{name:label,exact:true});
                        if(await next.count()===1 && await next.isEnabled()){await click(next);advanced=true;break;}
                    }
                    if(!advanced) throw new Error('No ordinary merchant discovery action');
                }
                const text=await tradeSection().innerText();
                merchant=text.match(shopName)?.[0];
                if(!merchant) throw new Error('Market Ring merchant discovery budget exhausted');
                const sale=tradeSection().locator('.nearby-card').filter({has:page.getByRole('button',{name:'Sell 1 · Drawn Copper Wire',exact:true})});
                if(await sale.count()!==1 || !/16 Coin each/.test(await sale.innerText())) throw new Error('Expected 16 Coin wire sale offer');
                const before=await wallet();
                if(before!==0) throw new Error('Wildlife encounter must not create Coin before wire sale');
                await click(sale.getByRole('button',{name:'Sell 1 · Drawn Copper Wire',exact:true}));
                afterSale=await wallet();if(afterSale!==before+16) throw new Error('Wire sale did not credit 16 Coin');
                report.journey.wireSale={merchant,before,afterSale,unitPrice:16,quantitySold:1};
                await wireQuantity(1);
            });
            await stage('wire trade save and reopen',async()=>{
                await saveAndReopen();await wireQuantity(1);
                if(!(await page.locator('.primary-view').innerText()).toLowerCase().includes('gear & training · '+afterSale+' coin')) throw new Error('Wire sale wallet not retained');
                await view('Journal');
                if((await contract().innerText()).match(/credited|remembered/i)) throw new Error('Wire route unexpectedly delivered the copper commission');
                if(report.journey.developerInterventions.length) throw new Error('Unassisted wire journey used developer interventions');
                report.journey.t2eWireTrade={outcome:'PASS',scope:'Natural copper mining, smelt, draw, one market sale and save/reopen',merchant,remainingWire:1,afterSale,developerInterventions:0,provenance:'Verified separately by E2'};
            });
            return;
        }
        await stage('deliver commitment', async () => {
            await view('Journal');
            await action(contract(), new RegExp('^Deliver · ' + contractName + '$'));
            if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Delivery did not show credited or remembered consequence');
        });
        await stage('save progress and reopen', async () => {
            await saveAndReopen();
            await view('Journal');
            if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Credited commitment not retained after reopening');
            await click(page.locator('[data-journal-section="chronicle"]'));
            if (!(await page.locator('.chronicle-list').innerText()).includes(contractName)) throw new Error('Completed commission missing from reopened Chronicle');
            await click(page.locator('[data-journal-section="all"]'));
        });
        if (basicHunt) {
            const hunt = report.journey.basicHunt = {
                outcome: 'NOT COMPLETE', species: 'Brush Hare', maxAttempts: 6,
                attempts: [], developerInterventions: 0,
                provenanceEvidence: 'Read-only inspection of ordinary disposable character save after UI Save/reopen; never used to drive progression.',
            };
            let previousAudit = null;
            const skinAction = /^Skin · Brush Hare$/i;
            const populationId = 'population-west-elderwood-brush-hare';
            const expectedSource = 'enemy-brush-hare';
            const hideId = 'wild-rabbit-hide';
            const feed = () => page.locator('.activity-feed-lines').innerText();
            async function playerCommand(command) {
                const input = page.locator('#omnibox-input');
                if (!await input.isVisible() || !await input.isEnabled()) throw new Error('Ordinary command input unavailable');
                report.journey.actions.push({ phase, label: command, before: await place() });
                await input.fill(command);
                await input.press('Enter');
                await observe('after ' + command);
            }
            async function inventoryHasHide() {
                await view('Character');
                // Keep the All section selected so later equip actions retain their normal controls.
                const text = await page.locator('.primary-view').innerText();
                const count = [...text.matchAll(/Wild Rabbit Hide\s+(\d+) · material/gi)]
                    .reduce((sum, match) => sum + Number(match[1]), 0);
                if (count > 1) throw new Error('More than one recovered hide visible');
                return count === 1;
            }
            async function restToFull() {
                await view('Journal');
                // Field rest restores 40% of missing HP, rounded up, so five
                // rests need not fully recover a badly wounded character.
                for (let rest = 0; rest < 10 && (await hp()).current < (await hp()).max; rest++) {
                    const before = await hp();
                    const recover = byCategory('recovery').getByRole('button', { name: /^Catch your breath$/i });
                    if (await recover.count() !== 1) throw new Error('Ordinary recovery unavailable for another hunt');
                    await click(recover);
                    await click(context().getByRole('button', { name: /^Finish ·/ }));
                    if ((await hp()).current <= before.current) throw new Error('Ordinary recovery failed to restore HP');
                }
                const health = await hp();
                if (health.current < health.max) throw new Error('Hunt rest budget exhausted');
            }
            // Only the already-saved disposable record is read, after normal UI save/reopen.
            // Do not write storage, consume RNG, change state, call a game API or use this
            // evidence to select player actions. Return only audit fields, not account data.
            async function inspectSavedHunt(expectedAttempts, yielded) {
                const raw = await page.evaluate(() => localStorage.getItem('hearthHorizonAccounts'));
                function decode(value) {
                    if (typeof value !== 'string' || !value.startsWith('base64-json-v1:')) throw new Error('Unexpected disposable save encoding');
                    return JSON.parse(Buffer.from(value.slice('base64-json-v1:'.length), 'base64').toString('utf8'));
                }
                const account = decode(raw);
                if (account.accounts.length !== 1 || account.accounts[0].characters.length !== 1) throw new Error('Hunt audit requires one disposable character');
                const state = decode(account.accounts[0].characters[0].encodedState);
                const bodies = state.resourceOpportunities.records.filter(entry => entry.sourceEnemyId === expectedSource);
                const ids = bodies.map(entry => entry.id);
                if (bodies.length !== expectedAttempts || new Set(ids).size !== ids.length ||
                    bodies.some(entry => entry.placeId !== 'west-elderwood' || entry.status !== 'exhausted' ||
                        !entry.actions.some(action => action.id === 'skin' && action.status === 'completed'))) {
                    throw new Error('Saved body recovery count, origin or exhausted ownership inconsistent');
                }
                const battle = state.activeBattle;
                if (battle?.phase !== 'victory' || battle.source !== 'population' ||
                    battle.sourcePopulationId !== populationId || battle.sourcePopulationConsumed !== true ||
                    battle.rewards?.resolved !== true || battle.rewards.coin !== 0 ||
                    battle.rewards.populationConsumption?.populationId !== populationId ||
                    battle.rewards.resourceOpportunities?.length !== 1 ||
                    battle.rewards.resourceOpportunities[0].id !== ids.at(-1)) {
                    throw new Error('Saved population victory or exactly-once body creation evidence inconsistent');
                }
                const hides = state.player.inventoryState.containers.inventory.items.filter(item => item.id === hideId);
                const quantity = hides.reduce((sum, item) => sum + item.quantity, 0);
                if (quantity !== Number(yielded) || state.player.wallet.coin !== 20) throw new Error('Saved hide quantity or wildlife cash inconsistent');
                if (yielded && !hides.some(item => item.provenance?.some(source =>
                    source.type === 'body' && source.sourceId === expectedSource &&
                    source.placeId === 'west-elderwood' && source.action === 'skin' &&
                    source.data?.opportunityId === ids.at(-1)))) {
                    throw new Error('Recovered hide lacks matching saved body provenance');
                }
                return { bodyIds: ids, hideQuantity: quantity, walletCoin: state.player.wallet.coin,
                    populationId, populationRemaining: battle.rewards.populationConsumption.remaining,
                    provenance: hides.flatMap(item => item.provenance ?? []) };
            }
            await stage('basic hunt preparation', async () => {
                await equip('Leather Vest');
                await equip('Bronze Sword');
                if (await inventoryHasHide()) throw new Error('Fresh hunt already has a hide');
                await travelTo(destination, () => byCategory('training'));
                await restToFull();
            });
            await stage('basic hare hunt and material recovery', async () => {
                for (let attempt = 1; attempt <= hunt.maxAttempts; attempt++) {
                    if (attempt > 1) {
                        await restToFull();
                        await equip('Bronze Sword');
                    }
                    await view('Journal');
                    // Public gameplay slash commands are ordinary player input, not dev or console injection.
                    await playerCommand('/wildlife');
                    if (!/Brush Hare[^\n]*available/i.test(await feed())) throw new Error('No available local hare population visible');
                    await playerCommand('/hunt Brush Hare');
                    await assertScene('combat');
                    const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
                    if (await attack().count() !== 1) throw new Error('Hare hunt did not expose Attack');
                    for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                        await click(attack());
                        const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                        if (await wait.count() === 1) await click(wait);
                    }
                    if (await attack().count() || (await hp()).current <= 0 || !/Battle ended: victory/i.test(await feed())) {
                        throw new Error('Basic hare hunt did not end in ordinary victory');
                    }
                    if (await inventoryHasHide()) throw new Error('Victory granted hide before physical recovery');
                    await equip('Field Knife');
                    await view('Journal');
                    const body = cards().filter({ has: page.getByRole('button', { name: skinAction }) });
                    await action(body, skinAction);
                    await click(context().getByRole('button', { name: /^Finish ·/ }));
                    const completion = await feed();
                    const yielded = await inventoryHasHide();
                    if (!/Recovery work completed/i.test(completion)) throw new Error('Hare recovery completion not visible');
                    if (!yielded && !/no usable material was recovered/i.test(completion)) throw new Error('No hide and no visible no-yield explanation');
                    await view('Journal');
                    if (await cards().getByRole('button', { name: skinAction }).count()) throw new Error('Exhausted hare offers a repeat skin action');
                    await saveAndReopen();
                    if (await inventoryHasHide() !== yielded) throw new Error('Hare hide inventory did not persist after reopen');
                    const audit = await inspectSavedHunt(attempt, yielded);
                    previousAudit = audit;
                    hunt.attempts.push({ attempt, outcome: yielded ? 'YIELD' : 'NO YIELD', ...audit });
                    if (yielded) return;
                }
                hunt.outcome = 'NO YIELD WITHIN BUDGET';
                throw new Error('No usable hare hide within six honest population hunts; not a guaranteed drop or a diagnosed combat defect');
            });
            await stage('basic hunt save and reopen', async () => {
                await view('Journal');
                if (await cards().getByRole('button', { name: skinAction }).count()) throw new Error('Reopened body still offers duplicate recovery');
                await saveAndReopen();
                if (!await inventoryHasHide()) throw new Error('Recovered raw hide missing after second reopen');
                const audit = await inspectSavedHunt(hunt.attempts.length, true);
                if (JSON.stringify(audit) !== JSON.stringify(previousAudit)) throw new Error('Second reopen changed recovery evidence');
                hunt.outcome = 'PASS';
                hunt.retained = audit;
            });
            return;
        }
        if (thornwall) {
            const supplier = () => cards().filter({ hasText: /Find Nessa Woodmere|Nessa Woodmere is a known local supplier/ });
            const gloves = () => cards().filter({ hasText: 'Grip for the Resin Crews' });
            async function assertAcceptedGloves() {
                const card = gloves();
                if (await card.count() !== 1 || await card.getByRole('button', { name: /^Accept · Grip for the Resin Crews$/ }).count() || !(await card.innerText()).match(/commitment · (active|ready|available|blocked)/i)) throw new Error('Gloves commission not retained as accepted and unfinished');
                const details = card.locator('details.opportunity-details');
                if (await details.count() === 1 && await details.getAttribute('open') === null) await details.locator('summary').click();
                if (!(await card.innerText()).includes('Commitment accepted')) throw new Error('Gloves acceptance requirement missing');
            }
            await stage('post-save field encounter', async () => {
                await equip('Leather Vest');
                await equip('Bronze Sword');
                await travelTo(destination, () => byCategory('training'));
                await action(byCategory('training'), /^Seek a manageable field encounter$/i);
                await assertScene('combat');
                const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
                if (await attack().count() !== 1) throw new Error('Encounter did not expose Attack');
                for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                    await click(attack());
                    const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                    if (await wait.count() === 1) await click(wait);
                }
                if (await attack().count()) throw new Error('Encounter still active after combat action budget');
                if (!/Battle ended: victory/i.test(await page.locator('.activity-feed-lines').innerText())) throw new Error('Thornwall encounter did not end in visible victory');
                const injured = await hp();
                if (injured.current >= injured.max) throw new Error('Victory did not leave a testable injury');
            });
            await stage('post-victory equipment and harvesting', async () => {
                await equip('Field Knife');
                await view('Journal');
                const body = cards().filter({ hasText: 'Recover useful material from Brush Hare' });
                await action(body, /^Skin · Brush Hare$/i);
                await click(context().getByRole('button', { name: /^Finish ·/ }));
                if (!/Recovery work completed/i.test(await page.locator('.activity-feed-lines').innerText())) throw new Error('Skinning completion not visible');
            });
            await stage('field health recovery', async () => {
                const before = await hp();
                await action(cards().filter({ hasText: 'Catch your breath' }), /^Catch your breath$/i);
                await assertScene('activity');
                await click(context().getByRole('button', { name: /^Finish ·/ }));
                const after = await hp();
                if (!(after.current > before.current && after.current <= after.max)) throw new Error('Field recovery did not restore HP');
            });
            await stage('gather resin and return', async () => {
                await action(byCategory('livelihood'), /^Forage at Amber Resin Grove$/i);
                await click(context().getByRole('button', { name: /^Finish ·/ }));
                await view('Character');
                if (!/Amber Resin/i.test(await page.locator('.primary-view').innerText())) throw new Error('Resin not visible in inventory');
                await travelTo(home, supplier);
            });
            await stage('supplier commitment', async () => {
                for (let i = 0; i < 8; i++) {
                    await view('Journal');
                    if (await gloves().getByRole('button', { name: /^Accept · Grip for the Resin Crews$/ }).count() === 1) break;
                    const button = supplier().locator('[data-opportunity-action]');
                    if (await button.count() !== 1) throw new Error('No unique supplier discovery action');
                    await click(button);
                }
                // The final permitted supplier interaction may open Craft.
                // Return to Journal before checking the resulting commission,
                // including when discovery consumed the entire action budget.
                await view('Journal');
                await action(gloves(), /^Accept · Grip for the Resin Crews$/);
                await assertAcceptedGloves();
            });
            await stage('post-combat save and reopen', async () => {
                await view('Craft');
                const wallet = await page.locator('.primary-view').innerText();
                if (!/20 Coin on hand/i.test(wallet)) throw new Error('Expected credited delivery without wildlife cash: 20 Coin');
                const previousLocation = await place();
                const previousTime = await page.locator('.time-status').innerText();
                const previousHp = await hp();
                await saveAndReopen();
                if (await place() !== previousLocation || await page.locator('.time-status').innerText() !== previousTime) throw new Error('Location or time did not persist after combat');
                if (JSON.stringify(await hp()) !== JSON.stringify(previousHp)) throw new Error('HP did not persist after combat and recovery');
                await view('Craft');
                if (!/20 Coin on hand/i.test(await page.locator('.primary-view').innerText())) throw new Error('Wallet did not persist after combat');
                await view('Character');
                const character = await page.locator('.primary-view').innerText();
                if (!/Amber Resin/i.test(character) || !/Field Knife/i.test(character)) throw new Error('Post-combat materials or equipment missing after reopen');
                await view('Journal');
                if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Sweetroot commitment continuity did not persist after combat');
                await assertAcceptedGloves();
            });
            let tradeWallet = null;
            const tradeSection = () => page.locator('.primary-view section[aria-labelledby="craft-trade-heading"]');
            async function wallet() {
                const match = (await page.locator('.primary-view').innerText()).match(/(\d+) Coin on hand/i);
                if (!match) throw new Error('Visible settlement wallet unavailable');
                return Number(match[1]);
            }
            await stage('merchant purchase and sale', async () => {
                await assertScene('venue');
                await click(context().getByRole('button', { name: 'Browse wares with Nessa Woodmere', exact: true }));
                if (!(await nav('Craft').getAttribute('class')).split(/\s+/).includes('selected')) throw new Error('Shop did not open Craft/Trade');
                if (!(await tradeSection().innerText()).includes('Elderwood Field Supplies')) throw new Error('Nessa storefront unavailable');
                const before = await wallet();
                if (before !== 20) throw new Error('Expected 20 Coin before shopping');
                const water = tradeSection().locator('.nearby-card').filter({ has: page.getByRole('button', { name: 'Buy · Flask of Water', exact: true }) });
                if (!(await water.innerText()).includes('8 Coin')) throw new Error('Water price unavailable');
                await click(water.getByRole('button', { name: 'Buy · Flask of Water', exact: true }));
                if (await wallet() !== before - 8) throw new Error('Purchase did not debit wallet');
                const resin = tradeSection().locator('.nearby-card').filter({ has: page.getByRole('button', { name: 'Sell 1 · Amber Resin', exact: true }) });
                const price = (await resin.innerText()).match(/(\d+) Coin each/i);
                if (!price || Number(price[1]) <= 0) throw new Error('Visible resin sale price unavailable');
                await click(resin.getByRole('button', { name: 'Sell 1 · Amber Resin', exact: true }));
                tradeWallet = before - 8 + Number(price[1]);
                if (await wallet() !== tradeWallet) throw new Error('Sale did not credit displayed price');
                await view('Character');
                const character = await page.locator('.primary-view').innerText();
                if (!character.toLowerCase().includes('gear & training · ' + tradeWallet + ' coin') || !character.includes('Flask of Water') || character.includes('Amber Resin')) throw new Error('Character wallet or inventory inconsistent after trade');
            });
            await stage('trade save and reopen', async () => {
                await saveAndReopen();
                await view('Character');
                const character = await page.locator('.primary-view').innerText();
                if (!character.toLowerCase().includes('gear & training · ' + tradeWallet + ' coin') || !character.includes('Flask of Water') || character.includes('Amber Resin')) throw new Error('Trade state did not persist');
                await view('Craft');
                if (await wallet() !== tradeWallet) throw new Error('Settlement wallet inconsistent after trade reload');
                await view('Journal');
                if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Sweetroot commitment continuity did not persist after trading');
                await assertAcceptedGloves();
            });

            await stage('glove field materials', async () => {
                await view('Journal');
                const leave = context().getByRole('button', { name: 'Leave', exact: true });
                if (await leave.count() === 1) await click(leave);
                await travelTo(destination, gloves);
                for (const source of ['Amber Resin Grove', 'Duskcap Ring']) {
                    if (source === 'Duskcap Ring') {
                        for (let i = 0; i < 24; i++) {
                            const wait = gloves().getByRole('button', { name: /^Wait · / });
                            if (await wait.count() !== 1) break;
                            if (!(await gloves().innerText()).includes('18:00–24:00')) throw new Error('Duskcap schedule not visible');
                            const before = await page.locator('.time-status').innerText();
                            await click(wait);
                            if (await page.locator('.time-status').innerText() === before) throw new Error('Ordinary wait did not advance the world clock');
                        }
                    }
                    await action(gloves(), new RegExp('^Forage · ' + source + '$', 'i'));
                    await click(context().getByRole('button', { name: /^Finish ·/ }));
                }
                await view('Character');
                if (!/Amber Resin/i.test(await page.locator('.primary-view').innerText()) || !/Duskcap/i.test(await page.locator('.primary-view').innerText())) throw new Error('Glove field ingredients not visible');
            });
            await stage('glove Barkboar hunting', async () => {
                await view('Journal');
                if (trade) {
                    const tradeLead = () => cards().filter({ hasText: 'Purchase Barkboar hides' });
                    // Five surplus lots cover both hides without wildlife cash; reserve one for production.
                    for (let i = 0; i < 5; i++) {
                        await action(byCategory('livelihood'), /^Forage at Amber Resin Grove$/i);
                        await click(context().getByRole('button', { name: /^Finish ·/ }));
                    }
                    await travelTo(home, tradeLead);
                    for (let i = 0; i < 24; i++) {
                        if (await context().getByRole('button', { name: 'Browse wares with Nessa Woodmere', exact: true }).count() === 1) break;
                        const next = tradeLead().locator('[data-opportunity-action]');
                        if (await next.count() !== 1) throw new Error('Hide trade lacks a visible route to Nessa');
                        await click(next);
                    }
                    await click(context().getByRole('button', { name: 'Browse wares with Nessa Woodmere', exact: true }));
                    const beforeSales = await wallet();
                    for (let i = 0; i < 5; i++) {
                        // Distinct harvest timestamps preserve distinct provenance stacks; sell one displayed lot at a time.
                        const lots = tradeSection().getByRole('button', { name: 'Sell 1 · Amber Resin', exact: true });
                        if (await lots.count() < 2) throw new Error('No surplus resin lot to sell while retaining one for production');
                        await click(lots.first());
                    }
                    const beforePurchase = await wallet();
                    if (beforePurchase !== beforeSales + 25 || beforePurchase < 40) throw new Error('Earned resin sale proceeds insufficient for hides');
                    for (let i = 0; i < 2; i++) await click(tradeSection().getByRole('button', { name: 'Buy · Barkboar Hide', exact: true }));
                    if (await wallet() !== beforePurchase - 40) throw new Error('Hide purchases did not debit 40 Coin');
                    report.journey.hideTrade = { earned: 25, paid: 40, beforeSales, beforePurchase, afterPurchase: await wallet(), developerInterventions: 0 };
                    await view('Character');
                    if (!/Barkboar Hide/i.test(await page.locator('.primary-view').innerText()) || !/Amber Resin/i.test(await page.locator('.primary-view').innerText())) throw new Error('Purchased hides or reserved resin missing');
                    await saveAndReopen();
                    await view('Craft');
                    if (await wallet() !== beforePurchase - 40) throw new Error('Hide purchase wallet not retained');
                    return;
                }
                if (qa) {
                    const command = '/dev giveitem item-elderwood-barkboar-hide 2';
                    const input = page.locator('#omnibox-input');
                    await input.fill(command);
                    await input.press('Enter');
                    const output = await page.locator('.activity-feed-lines').innerText();
                    if (!/QA OK: Granted 2/.test(output)) throw new Error('QA hide grant not confirmed: ' + output);
                    report.journey.developerInterventions.push({ phase, command, output, evidence: 'ASSISTED' });
                    if (await gloves().getByRole('button', { name: /^(Travel|Return|Go to).*Thornwall/i }).count() !== 1) throw new Error('Granted hides did not unlock normal tannery route');
                    return;
                }
                for (let attempt = 0; attempt < 8; attempt++) {
                    if (await gloves().getByRole('button', { name: /^(Travel|Return|Go to).*Thornwall/i }).count() === 1) return;
                    await equip('Bronze Sword');
                    await view('Journal');
                    // Ordinary field recovery is deliberate and costs simulation time.
                    for (let rest = 0; rest < 5; rest++) {
                        const health = await hp();
                        if (health.current >= health.max) break;
                        const recover = byCategory('recovery').getByRole('button', { name: /^Catch your breath$/i });
                        if (await recover.count() !== 1) break;
                        await click(recover);
                        await click(context().getByRole('button', { name: /^Finish ·/ }));
                    }
                    await action(gloves(), /^Hunt · Elderwood Barkboar$/i);
                    const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
                    if (await attack().count() !== 1) throw new Error('Barkboar hunt did not expose Attack');
                    for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                        await click(attack());
                        const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                        if (await wait.count() === 1) await click(wait);
                    }
                    if (await attack().count() || (await hp()).current <= 0) throw new Error('Barkboar hunt not won in ordinary combat');
                    await equip('Field Knife');
                    await view('Journal');
                    await action(gloves(), /^Skin · Elderwood Barkboar$/i);
                    await click(context().getByRole('button', { name: /^Finish ·/ }));
                }
                if (await gloves().getByRole('button', { name: /^(Travel|Return|Go to).*Thornwall/i }).count() !== 1) throw new Error('Two Barkboar hides not acquired within eight honest hunt attempts');
            });
            await stage('glove tannery production', async () => {
                await travelTo(home, gloves);
                await view('Journal');
                const delivery = () => gloves().getByRole('button', { name: /^Deliver · Grip for the Resin Crews$/ });
                // Separate ordinary navigation attempts from the six start/finish
                // work actions, which must not be consumed by random retrace misses.
                let navigationActions = 0;
                let workActions = 0;
                function spendNavigationAction() {
                    if (navigationActions >= 30) throw new Error('Glove workshop navigation budget exhausted');
                    navigationActions++;
                }
                function spendWorkAction() {
                    if (workActions >= 6) throw new Error('Glove production work budget exhausted before delivery');
                    workActions++;
                }
                while (await delivery().count() !== 1) {
                    const finish = context().getByRole('button', { name: /^Finish ·/ });
                    const enter = context().getByRole('button', { name: /^Step inside .*\(Edrin Bale\)$/i });
                    if (await finish.count() === 1) {
                        spendWorkAction();
                        await click(finish);
                    } else if (await enter.count() === 1) {
                        spendNavigationAction();
                        await click(enter);
                    } else {
                        const next = gloves().locator('[data-opportunity-action]');
                        if (await next.count() !== 1) throw new Error('No unique glove workshop action');
                        const label = await next.innerText();
                        if (/^Start · /.test(label)) spendWorkAction();
                        else spendNavigationAction();
                        await click(next);
                    }
                }
                report.journey.gloveWorkshopActions = { navigationActions, workActions };
                await view('Character');
                if (!/Forester Grip Gloves/i.test(await page.locator('.primary-view').innerText())) throw new Error('Crafted gloves not visible');
            });
            await stage('glove delivery and reopen', async () => {
                await view('Journal');
                const leave = context().getByRole('button', { name: 'Leave', exact: true });
                if (await leave.count() === 1) await click(leave);
                await view('Craft');
                const before = await wallet();
                await view('Journal');
                await action(gloves(), /^Deliver · Grip for the Resin Crews$/);
                if (!(await gloves().innerText()).match(/credited|remembered/i)) throw new Error('Gloves delivery not credited');
                await view('Craft');
                if (await wallet() !== before + 68) throw new Error('Glove commission reward incorrect');
                await saveAndReopen();
                await view('Journal');
                if (!(await gloves().innerText()).match(/credited|remembered/i)) throw new Error('Glove credit missing after reopen');
                await view('Craft');
                if (await wallet() !== before + 68) throw new Error('Glove reward missing after reopen');
            });
            if (qa) await stage(T2B_QA_STEP, async () => {
                // Assisted raw materials only; separate actual tanning jobs create distinct provenance lots.
                for (const [id,quantity] of [['item-elderwood-barkboar-hide',5],['item-elderwood-duskcap',3],['item-elderwood-amber-resin',2]]) {
                    const command = '/dev giveitem ' + id + ' ' + quantity;
                    const input = page.locator('#omnibox-input');
                    await input.fill(command); await input.press('Enter');
                    const output = await page.locator('.activity-feed-lines').innerText();
                    if (!output.includes('QA OK: Granted ' + quantity)) throw new Error('Garment QA raw grant failed: ' + id);
                    report.journey.developerInterventions.push({phase,command,output,evidence:'ASSISTED'});
                }
                await view('Craft');
                const workshop = page.locator('[data-view-section="workshop"]');
                if (await workshop.count() === 1) await click(workshop);
                const card = name => page.locator('.craft-view .opportunity-card').filter({has: page.locator('strong').filter({hasText: new RegExp('^'+name+'$')})});
                for (let i=0;i<8;i++) {
                    const entry=card('Stitch Leather Vest');
                    if (await entry.count()!==1) throw new Error('Classified vest absent from known workshop');
                    const next=entry.locator('[data-service-action]');
                    if (await next.count()!==1) break;
                    const label=await next.innerText();
                    if (!/^(Go to|Enter|Step inside|Make your way to|Approach|Leave|Retrace your steps)/.test(label)) break;
                    await click(next);
                }
                for (const name of ['Tan Barkboar Hide with Duskcap','Tan Barkboar Hide with Duskcap','Tan Barkboar Hide with Duskcap','Cure Barkboar Hide Binding','Cure Barkboar Hide Binding','Stitch Leather Vest','Stitch Leather Trousers']) {
                    const entry=card(name);
                    if (!/Leatherworking.*Grade 2/i.test(await entry.innerText())) throw new Error('Missing garment facility classification '+name);
                    if (name==='Stitch Leather Vest' && !/2 Dusk-Tanned Barkboar Hide \(3 carried\)/i.test(await entry.innerText())) throw new Error('Combined three separately produced hide lots not displayed');
                    await action(entry,new RegExp('^Start · '+name+'$'));
                    await click(context().getByRole('button',{name:/^Finish ·/}));
                }
                await view('Character');
                if (!/Leather Vest/i.test(await page.locator('.primary-view').innerText()) || !/Leather Trousers/i.test(await page.locator('.primary-view').innerText())) throw new Error('Crafted garment outputs not visible');
                await saveAndReopen();
                await view('Character');
                if (!/Leather Trousers/i.test(await page.locator('.primary-view').innerText())) throw new Error('Crafted trousers absent after reload');
                report.journey.t2bGarments = {outcome:'PASS',scope:'QA raw material grants; ordinary production and save/reopen',separateTanningJobs:3};
            });
            if (qa) {
                const card=name=>page.locator('.craft-view .opportunity-card').filter({has:page.locator('strong').filter({hasText:name})});
                async function workshopView(){await view('Craft');const tab=page.locator('[data-view-section="workshop"]');if(await tab.count()===1) await click(tab);}
                async function doWork(name){
                    const entry=card(name);
                    if(await entry.count()!==1 || !/Grade 2/.test(await entry.innerText())) throw new Error('Classified recipe missing: '+name);
                    await action(entry,new RegExp('^Start · '+name+'$'));
                    await click(context().getByRole('button',{name:/^Finish ·/}));
                }
                async function discoveryAction(attempt){
                    // Prefer systematic observation before repeat exploration; exact labels avoid ambiguity.
                    const labels=attempt<18?['Observe','Keep Wandering','Wander']:['Keep Wandering','Wander','Observe'];
                    for(const label of labels){
                        const next=context().getByRole('button',{name:label,exact:true});
                        if(await next.count()===1 && await next.isEnabled()) return next;
                    }
                    return context().getByRole('button',{name:'Observe',exact:true});
                }
                async function approachRecipe(name){
                    for(let i=0;i<30;i++){
                        const entry=card(name);
                        if(await entry.count()===1){
                            const next=entry.locator('[data-service-action]');
                            if(await next.count()===1){
                                const label=await next.innerText();
                                if(/^Start ·/.test(label)) return;
                                if(/^(Go to|Enter|Step inside|Make your way to|Approach|Go closer to|Leave|Look for|Explore|Retrace your steps)/.test(label)){await click(next);continue;}
                            }
                        }
                        const look=await discoveryAction(i);
                        if(await look.count()===1){await click(look);continue;}
                        throw new Error('Cannot locate workshop for '+name);
                    }
                    throw new Error('Workshop search budget exhausted for '+name);
                }
                async function district(destination){
                    const leave=context().getByRole('button',{name:'Leave',exact:true});if(await leave.count()===1) await click(leave);
                    await view('World');
                    for(let i=0;i<32;i++){
                        if(await place()===destination)return;
                        const go=page.locator('.world-view').getByRole('button',{name:new RegExp('^(Follow the way into |Retrace your steps toward )'+destination+'$')});
                        if(await go.count()===1){await click(go);continue;}
                        const look=await discoveryAction(i);
                        if(await look.count()===1){await click(look);continue;}
                        throw new Error('No ordinary district discovery action for '+destination);
                    }
                    throw new Error('District search budget exhausted for '+destination);
                }
                await stage(T2C_QA_STEP, async () => {
                // Only raw ingredients are assisted. No travel, finished materials, gear or proficiency grants.
                for(const [id,quantity] of [['item-elderwood-hardwood',3],['item-elderwood-amber-resin',6],['item-elderwood-barkboar-hide',3],['item-elderwood-duskcap',2]]) {
                    const command='/dev giveitem '+id+' '+quantity;
                    const input=page.locator('#omnibox-input');
                    await input.fill(command);await input.press('Enter');
                    const output=await page.locator('.activity-feed-lines').innerText();
                    if(!output.includes('QA OK: Granted '+quantity)) throw new Error('Composite raw grant failed '+id);
                    report.journey.developerInterventions.push({phase,command,output,evidence:'ASSISTED'});
                }
                await workshopView();await approachRecipe('Cure Barkboar Hide Binding');
                for(const name of ['Cure Barkboar Hide Binding','Tan Barkboar Hide with Duskcap','Tan Barkboar Hide with Duskcap']) await doWork(name);
                // Same-day greeting and reentry must not be used to master the route.
                // On return, the discovered facility remains visible and can be retraced.
                await click(context().getByRole('button',{name:'Speak with Edrin Bale',exact:true}));
                await district('Thornwall Crownward');await workshopView();await approachRecipe('Seal Elderwood Hardwood Board');
                for(const name of ['Seal Elderwood Hardwood Board','Seal Elderwood Hardwood Board','Seal Elderwood Hardwood Board','Cook Amber Resin Pitch','Assemble Elderwood Trail Repair Bundle',"Shape Hunter's Timber Bracer"]) await doWork(name);
                await district(home);await workshopView();
                if(await card('Craft Waywarden Weather Mantle').count()!==1) throw new Error('Previously discovered Southgate Tannery not retained on return');
                await approachRecipe('Craft Waywarden Weather Mantle');await doWork('Craft Waywarden Weather Mantle');
                await view('Character');
                if(!/Waywarden Weather Mantle/.test(await page.locator('.primary-view').innerText()) || !/Hunter's Timber Bracer/.test(await page.locator('.primary-view').innerText()))throw new Error('Composite gear missing');
                await saveAndReopen();await view('Character');
                if(!/Waywarden Weather Mantle/.test(await page.locator('.primary-view').innerText()))throw new Error('Mantle missing after reopen');
                report.journey.t2cComposite={outcome:'PASS',scope:'QA raw grants, real district crossings, uncertain return and ten timed production jobs'};
                });
            }
        }
    } finally {
        report.journey.actionCount = report.journey.actions.length;
    }
}
) });
                    if (await next.count() === 1) { await click(next); continue; }
                    await leave();
                    await discover(i);
                }
                throw new Error('District crossing search exhausted: ' + name);
            }
            async function outbound() {
                if (await place() !== reedport) await cross(reedport);
                await view('Journal');
                const lead = byCategory('livelihood').filter({ hasText: 'Tall Reedbed' });
                await action(lead, /^Travel to West Starfen$/);
                await click(context().getByRole('button', { name: 'Finish Journey', exact: true }));
                if (await place() !== destination) throw new Error('Wrong field arrival');
                proof.route.push(destination);
                await assertScene('wilderness');
            }
            async function returnHome() {
                if (await place() !== destination) throw new Error('Expected departure from West Starfen');
                // The causeway is the same already-traversed route, in reverse.
                await playerCommand('/travel Mistmere Reedport');
                await click(context().getByRole('button', { name: 'Finish Journey', exact: true }));
                if (await place() !== reedport) throw new Error('Wrong return arrival');
                proof.route.push(reedport);
                await cross(home);
            }
            async function reachVenue(pattern) {
                await leave();
                await view('World');
                for (let i = 0; i < 48; i++) {
                    const target = worldCard(pattern);
                    if (await target.count() === 1 && /Here now/.test(await target.innerText())) return;
                    const exit = context().getByRole('button', { name: 'Leave', exact: true });
                    if (await exit.count() === 1) { await click(exit); continue; }
                    const next = target.locator('[data-information-action]');
                    if (await next.count() === 1) { await click(next); continue; }
                    await discover(i);
                }
                throw new Error('Venue discovery budget exhausted: ' + pattern);
            }
            async function quantity(name) {
                await view('Character');
                const inventory = page.locator('.primary-view .opportunity-group').filter({ has: page.getByRole('heading', { name: 'Inventory', exact: true }) });
                // Use the inner inventory section, not its containing Carried section.
                const lots = inventory.filter({ hasNot: page.getByRole('heading', { name: 'Carried', exact: true }) })
                    .locator('.nearby-card').filter({ has: page.locator('strong').filter({ hasText: new RegExp('^' + name + '
        if (thornwall) {
            await stage('gather sweetroot', async () => {
                await view('Journal');
                await action(contract(), /^Forage · Sweetroot Patch$/);
                await assertScene('activity');
                if (!(await contract().innerText()).match(/commitment · active/i)) throw new Error('Active Sweetroot gathering not reflected in commitment');
                await click(context().getByRole('button', { name: /^Finish ·.*Sweetroot Patch/i }));
                const details = contract().locator('details.opportunity-details');
                if (await details.count() === 1 && await details.getAttribute('open') === null) await details.locator('summary').click();
                if (!(await contract().innerText()).includes('✓ Carry 2 Elderwood Sweetroot')) throw new Error('Sweetroot delivery requirement not met');
                await view('Character');
                if (!(await page.locator('.primary-view').innerText()).match(/Elderwood Sweetroot/i)) throw new Error('Sweetroot not visible in inventory');
            });
            await stage('return journey', () => travelTo(home));
        } else {
        await stage('field encounter and recovery', async () => {
            await view('Journal');
            await action(byCategory('training'), /Seek a manageable field encounter/i);
            await assertScene('combat');
            const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
            if (await attack().count() !== 1) throw new Error('Encounter did not expose Attack');
            for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                await click(attack());
                const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                if (await wait.count() === 1) await click(wait);
            }
            if (await attack().count()) throw new Error('Encounter still active after combat action budget');
            const recover = byCategory('recovery').getByRole('button', { name: /^(Recover from defeat|Rest in safety|Catch your breath)$/i });
            if (await recover.count() === 1) {
                await click(recover);
                await click(context().getByRole('button', { name: /^Finish ·/ }));
            }
            if (await place() !== 'South Redstone Reach') throw new Error('Combat recovery returned character to another locality; field return not attempted in this scenario');
        });
        await stage('gather copper', async () => {
            await view('Journal');
            await action(byCategory('livelihood'), /^Mine .*copper ore/i);
            await assertScene('activity');
            await click(context().getByRole('button', { name: /^Finish ·/ }));
            await view('Character');
            if (!(await page.locator('.primary-view').innerText()).match(/Redstone Copper Ore/i)) throw new Error('Copper ore not visible in carried items after work');
        });
        await stage('return journey', () => travelTo('Brasshaven Market Ring'));
        await stage('forge production', async () => {
            await view('Journal');
            for (let i = 0; i < 8; i++) {
                const work = byCategory('livelihood');
                if ((await work.innerText()).match(/livelihood · complete/i)) break;
                if (await context().getByRole('button', { name: 'Leave', exact: true }).count() === 1) await assertScene('venue');
                const next = work.locator('[data-opportunity-action]');
                if (await context().getByRole('button', { name: /^Finish ·/ }).count() === 1) await click(context().getByRole('button', { name: /^Finish ·/ }));
                else if (await next.count() === 1) await click(next);
                else throw new Error('Forge opportunity lacks one actionable next step');
                if (i === 7) throw new Error('Forge work did not complete within action budget');
            }
            await view('Character');
            if (!(await page.locator('.primary-view').innerText()).match(/Redstone Copper Ingot/i)) throw new Error('Copper ingot not visible after smelting');
            await view('Craft');
            const productionTab = page.locator('[data-view-section="workshop"]');
            if (await productionTab.count() === 1) await click(productionTab);
            const setting = page.locator('.craft-view .opportunity-card').filter({ hasText: 'Shape Silver Settings' });
            // Inspect actual known studio requirements without seeding materials or bypassing ordinary work.
            if (await setting.count() !== 1 || !/Jewelcraft.*Grade 3.*Precision setting/i.test(await setting.innerText())) throw new Error('T1 studio recipe requirements not visible');
            report.journey.t1StudioPresentation = 'PASS';
        });
        }
        if (wireTrade) {
            const name = 'Draw Copper Wire';
            const card = () => page.locator('.craft-view .opportunity-card').filter({has:page.locator('strong').filter({hasText:name})});
            const tradeSection = () => page.locator('.primary-view section[aria-labelledby="craft-trade-heading"]');
            let afterSale;
            let merchant;
            async function workshopView() {
                await view('Craft');
                const tab=page.locator('[data-view-section="workshop"]');
                if(await tab.count()===1 && await tab.getAttribute('aria-pressed')!=='true') await click(tab);
            }
            async function tradeView() {
                await view('Craft');
                const tab=page.locator('[data-view-section="trade"]');
                if(await tab.count()===1 && await tab.getAttribute('aria-pressed')!=='true') await click(tab);
            }
            async function wallet() {
                const match=(await page.locator('.primary-view').innerText()).match(/(\d+) Coin on hand/i);
                if(!match) throw new Error('Visible settlement wallet unavailable');
                return Number(match[1]);
            }
            async function wireQuantity(quantity) {
                await view('Character');
                const text=await page.locator('.primary-view').innerText();
                if(!new RegExp('Drawn Copper Wire\\s+'+quantity+' · material').test(text)) throw new Error('Expected carried Drawn Copper Wire: '+quantity);
                if(/Redstone Copper Ingot/.test(text)) throw new Error('Consumed copper ingot still carried');
            }
            await stage('draw copper wire',async()=>{
                await assertScene('venue');await workshopView();
                if(await card().count()!==1 || !/Smithing.*Copper.*Grade 3.*Wire drawing.*Market Ring Fine-Metal Studio/i.test(await card().innerText())) throw new Error('Classified wire drawing card unavailable at Selka');
                if(!(await card().innerText()).includes('1 Redstone Copper Ingot (1 carried)')) throw new Error('Natural smelt did not supply wire ingot');
                await action(card(),/^Start · Draw Copper Wire$/);
                if(!(await card().getAttribute('class')).split(/\s+/).includes('status-active')) throw new Error('Wire work not active');
                await click(context().getByRole('button',{name:/^Finish ·/}));
                if((await card().getAttribute('class')).split(/\s+/).includes('status-active')) throw new Error('Wire work still active');
                await wireQuantity(2);
            });
            await stage('wire market sale',async()=>{
                const leave=context().getByRole('button',{name:'Leave',exact:true});
                if(await leave.count()===1) await click(leave);
                await tradeView();
                const shopName=/Market Ring (Toolworks|General Goods|Armorer)/;
                for(let i=0;i<24;i++){
                    const section=tradeSection();
                    if(await section.count()===1 && shopName.test(await section.innerText()) && await section.getByRole('button',{name:'Sell 1 · Drawn Copper Wire',exact:true}).count()===1) break;
                    const shop=context().getByRole('button',{name:/^Browse wares with (Tessa Rook|Mae Oris|Dessa Rivet)$/});
                    if(await shop.count()===1){await click(shop);continue;}
                    const visit=page.locator('.primary-view').getByRole('button',{name:/^(Approach|Retrace your steps toward) (Tessa Rook|Mae Oris|Dessa Rivet)$/});
                    if(await visit.count()){await click(visit.first());continue;}
                    const approach=context().getByRole('button',{name:/^(Approach|Speak with|Go to|Enter) (Tessa Rook|Mae Oris|Dessa Rivet)$/});
                    if(await approach.count()){await click(approach.first());continue;}
                    let advanced=false;
                    for(const label of ['Leave','Observe','Keep Wandering','Wander']){
                        const next=context().getByRole('button',{name:label,exact:true});
                        if(await next.count()===1 && await next.isEnabled()){await click(next);advanced=true;break;}
                    }
                    if(!advanced) throw new Error('No ordinary merchant discovery action');
                }
                const text=await tradeSection().innerText();
                merchant=text.match(shopName)?.[0];
                if(!merchant) throw new Error('Market Ring merchant discovery budget exhausted');
                const sale=tradeSection().locator('.nearby-card').filter({has:page.getByRole('button',{name:'Sell 1 · Drawn Copper Wire',exact:true})});
                if(await sale.count()!==1 || !/16 Coin each/.test(await sale.innerText())) throw new Error('Expected 16 Coin wire sale offer');
                const before=await wallet();
                if(before!==0) throw new Error('Wildlife encounter must not create Coin before wire sale');
                await click(sale.getByRole('button',{name:'Sell 1 · Drawn Copper Wire',exact:true}));
                afterSale=await wallet();if(afterSale!==before+16) throw new Error('Wire sale did not credit 16 Coin');
                report.journey.wireSale={merchant,before,afterSale,unitPrice:16,quantitySold:1};
                await wireQuantity(1);
            });
            await stage('wire trade save and reopen',async()=>{
                await saveAndReopen();await wireQuantity(1);
                if(!(await page.locator('.primary-view').innerText()).toLowerCase().includes('gear & training · '+afterSale+' coin')) throw new Error('Wire sale wallet not retained');
                await view('Journal');
                if((await contract().innerText()).match(/credited|remembered/i)) throw new Error('Wire route unexpectedly delivered the copper commission');
                if(report.journey.developerInterventions.length) throw new Error('Unassisted wire journey used developer interventions');
                report.journey.t2eWireTrade={outcome:'PASS',scope:'Natural copper mining, smelt, draw, one market sale and save/reopen',merchant,remainingWire:1,afterSale,developerInterventions:0,provenance:'Verified separately by E2'};
            });
            return;
        }
        await stage('deliver commitment', async () => {
            await view('Journal');
            await action(contract(), new RegExp('^Deliver · ' + contractName + '$'));
            if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Delivery did not show credited or remembered consequence');
        });
        await stage('save progress and reopen', async () => {
            await saveAndReopen();
            await view('Journal');
            if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Credited commitment not retained after reopening');
            await click(page.locator('[data-journal-section="chronicle"]'));
            if (!(await page.locator('.chronicle-list').innerText()).includes(contractName)) throw new Error('Completed commission missing from reopened Chronicle');
            await click(page.locator('[data-journal-section="all"]'));
        });
        if (basicHunt) {
            const hunt = report.journey.basicHunt = {
                outcome: 'NOT COMPLETE', species: 'Brush Hare', maxAttempts: 6,
                attempts: [], developerInterventions: 0,
                provenanceEvidence: 'Read-only inspection of ordinary disposable character save after UI Save/reopen; never used to drive progression.',
            };
            let previousAudit = null;
            const skinAction = /^Skin · Brush Hare$/i;
            const populationId = 'population-west-elderwood-brush-hare';
            const expectedSource = 'enemy-brush-hare';
            const hideId = 'wild-rabbit-hide';
            const feed = () => page.locator('.activity-feed-lines').innerText();
            async function playerCommand(command) {
                const input = page.locator('#omnibox-input');
                if (!await input.isVisible() || !await input.isEnabled()) throw new Error('Ordinary command input unavailable');
                report.journey.actions.push({ phase, label: command, before: await place() });
                await input.fill(command);
                await input.press('Enter');
                await observe('after ' + command);
            }
            async function inventoryHasHide() {
                await view('Character');
                // Keep the All section selected so later equip actions retain their normal controls.
                const text = await page.locator('.primary-view').innerText();
                const count = [...text.matchAll(/Wild Rabbit Hide\s+(\d+) · material/gi)]
                    .reduce((sum, match) => sum + Number(match[1]), 0);
                if (count > 1) throw new Error('More than one recovered hide visible');
                return count === 1;
            }
            async function restToFull() {
                await view('Journal');
                // Field rest restores 40% of missing HP, rounded up, so five
                // rests need not fully recover a badly wounded character.
                for (let rest = 0; rest < 10 && (await hp()).current < (await hp()).max; rest++) {
                    const before = await hp();
                    const recover = byCategory('recovery').getByRole('button', { name: /^Catch your breath$/i });
                    if (await recover.count() !== 1) throw new Error('Ordinary recovery unavailable for another hunt');
                    await click(recover);
                    await click(context().getByRole('button', { name: /^Finish ·/ }));
                    if ((await hp()).current <= before.current) throw new Error('Ordinary recovery failed to restore HP');
                }
                const health = await hp();
                if (health.current < health.max) throw new Error('Hunt rest budget exhausted');
            }
            // Only the already-saved disposable record is read, after normal UI save/reopen.
            // Do not write storage, consume RNG, change state, call a game API or use this
            // evidence to select player actions. Return only audit fields, not account data.
            async function inspectSavedHunt(expectedAttempts, yielded) {
                const raw = await page.evaluate(() => localStorage.getItem('hearthHorizonAccounts'));
                function decode(value) {
                    if (typeof value !== 'string' || !value.startsWith('base64-json-v1:')) throw new Error('Unexpected disposable save encoding');
                    return JSON.parse(Buffer.from(value.slice('base64-json-v1:'.length), 'base64').toString('utf8'));
                }
                const account = decode(raw);
                if (account.accounts.length !== 1 || account.accounts[0].characters.length !== 1) throw new Error('Hunt audit requires one disposable character');
                const state = decode(account.accounts[0].characters[0].encodedState);
                const bodies = state.resourceOpportunities.records.filter(entry => entry.sourceEnemyId === expectedSource);
                const ids = bodies.map(entry => entry.id);
                if (bodies.length !== expectedAttempts || new Set(ids).size !== ids.length ||
                    bodies.some(entry => entry.placeId !== 'west-elderwood' || entry.status !== 'exhausted' ||
                        !entry.actions.some(action => action.id === 'skin' && action.status === 'completed'))) {
                    throw new Error('Saved body recovery count, origin or exhausted ownership inconsistent');
                }
                const battle = state.activeBattle;
                if (battle?.phase !== 'victory' || battle.source !== 'population' ||
                    battle.sourcePopulationId !== populationId || battle.sourcePopulationConsumed !== true ||
                    battle.rewards?.resolved !== true || battle.rewards.coin !== 0 ||
                    battle.rewards.populationConsumption?.populationId !== populationId ||
                    battle.rewards.resourceOpportunities?.length !== 1 ||
                    battle.rewards.resourceOpportunities[0].id !== ids.at(-1)) {
                    throw new Error('Saved population victory or exactly-once body creation evidence inconsistent');
                }
                const hides = state.player.inventoryState.containers.inventory.items.filter(item => item.id === hideId);
                const quantity = hides.reduce((sum, item) => sum + item.quantity, 0);
                if (quantity !== Number(yielded) || state.player.wallet.coin !== 20) throw new Error('Saved hide quantity or wildlife cash inconsistent');
                if (yielded && !hides.some(item => item.provenance?.some(source =>
                    source.type === 'body' && source.sourceId === expectedSource &&
                    source.placeId === 'west-elderwood' && source.action === 'skin' &&
                    source.data?.opportunityId === ids.at(-1)))) {
                    throw new Error('Recovered hide lacks matching saved body provenance');
                }
                return { bodyIds: ids, hideQuantity: quantity, walletCoin: state.player.wallet.coin,
                    populationId, populationRemaining: battle.rewards.populationConsumption.remaining,
                    provenance: hides.flatMap(item => item.provenance ?? []) };
            }
            await stage('basic hunt preparation', async () => {
                await equip('Leather Vest');
                await equip('Bronze Sword');
                if (await inventoryHasHide()) throw new Error('Fresh hunt already has a hide');
                await travelTo(destination, () => byCategory('training'));
                await restToFull();
            });
            await stage('basic hare hunt and material recovery', async () => {
                for (let attempt = 1; attempt <= hunt.maxAttempts; attempt++) {
                    if (attempt > 1) {
                        await restToFull();
                        await equip('Bronze Sword');
                    }
                    await view('Journal');
                    // Public gameplay slash commands are ordinary player input, not dev or console injection.
                    await playerCommand('/wildlife');
                    if (!/Brush Hare[^\n]*available/i.test(await feed())) throw new Error('No available local hare population visible');
                    await playerCommand('/hunt Brush Hare');
                    await assertScene('combat');
                    const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
                    if (await attack().count() !== 1) throw new Error('Hare hunt did not expose Attack');
                    for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                        await click(attack());
                        const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                        if (await wait.count() === 1) await click(wait);
                    }
                    if (await attack().count() || (await hp()).current <= 0 || !/Battle ended: victory/i.test(await feed())) {
                        throw new Error('Basic hare hunt did not end in ordinary victory');
                    }
                    if (await inventoryHasHide()) throw new Error('Victory granted hide before physical recovery');
                    await equip('Field Knife');
                    await view('Journal');
                    const body = cards().filter({ has: page.getByRole('button', { name: skinAction }) });
                    await action(body, skinAction);
                    await click(context().getByRole('button', { name: /^Finish ·/ }));
                    const completion = await feed();
                    const yielded = await inventoryHasHide();
                    if (!/Recovery work completed/i.test(completion)) throw new Error('Hare recovery completion not visible');
                    if (!yielded && !/no usable material was recovered/i.test(completion)) throw new Error('No hide and no visible no-yield explanation');
                    await view('Journal');
                    if (await cards().getByRole('button', { name: skinAction }).count()) throw new Error('Exhausted hare offers a repeat skin action');
                    await saveAndReopen();
                    if (await inventoryHasHide() !== yielded) throw new Error('Hare hide inventory did not persist after reopen');
                    const audit = await inspectSavedHunt(attempt, yielded);
                    previousAudit = audit;
                    hunt.attempts.push({ attempt, outcome: yielded ? 'YIELD' : 'NO YIELD', ...audit });
                    if (yielded) return;
                }
                hunt.outcome = 'NO YIELD WITHIN BUDGET';
                throw new Error('No usable hare hide within six honest population hunts; not a guaranteed drop or a diagnosed combat defect');
            });
            await stage('basic hunt save and reopen', async () => {
                await view('Journal');
                if (await cards().getByRole('button', { name: skinAction }).count()) throw new Error('Reopened body still offers duplicate recovery');
                await saveAndReopen();
                if (!await inventoryHasHide()) throw new Error('Recovered raw hide missing after second reopen');
                const audit = await inspectSavedHunt(hunt.attempts.length, true);
                if (JSON.stringify(audit) !== JSON.stringify(previousAudit)) throw new Error('Second reopen changed recovery evidence');
                hunt.outcome = 'PASS';
                hunt.retained = audit;
            });
            return;
        }
        if (thornwall) {
            const supplier = () => cards().filter({ hasText: /Find Nessa Woodmere|Nessa Woodmere is a known local supplier/ });
            const gloves = () => cards().filter({ hasText: 'Grip for the Resin Crews' });
            async function assertAcceptedGloves() {
                const card = gloves();
                if (await card.count() !== 1 || await card.getByRole('button', { name: /^Accept · Grip for the Resin Crews$/ }).count() || !(await card.innerText()).match(/commitment · (active|ready|available|blocked)/i)) throw new Error('Gloves commission not retained as accepted and unfinished');
                const details = card.locator('details.opportunity-details');
                if (await details.count() === 1 && await details.getAttribute('open') === null) await details.locator('summary').click();
                if (!(await card.innerText()).includes('Commitment accepted')) throw new Error('Gloves acceptance requirement missing');
            }
            await stage('post-save field encounter', async () => {
                await equip('Leather Vest');
                await equip('Bronze Sword');
                await travelTo(destination, () => byCategory('training'));
                await action(byCategory('training'), /^Seek a manageable field encounter$/i);
                await assertScene('combat');
                const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
                if (await attack().count() !== 1) throw new Error('Encounter did not expose Attack');
                for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                    await click(attack());
                    const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                    if (await wait.count() === 1) await click(wait);
                }
                if (await attack().count()) throw new Error('Encounter still active after combat action budget');
                if (!/Battle ended: victory/i.test(await page.locator('.activity-feed-lines').innerText())) throw new Error('Thornwall encounter did not end in visible victory');
                const injured = await hp();
                if (injured.current >= injured.max) throw new Error('Victory did not leave a testable injury');
            });
            await stage('post-victory equipment and harvesting', async () => {
                await equip('Field Knife');
                await view('Journal');
                const body = cards().filter({ hasText: 'Recover useful material from Brush Hare' });
                await action(body, /^Skin · Brush Hare$/i);
                await click(context().getByRole('button', { name: /^Finish ·/ }));
                if (!/Recovery work completed/i.test(await page.locator('.activity-feed-lines').innerText())) throw new Error('Skinning completion not visible');
            });
            await stage('field health recovery', async () => {
                const before = await hp();
                await action(cards().filter({ hasText: 'Catch your breath' }), /^Catch your breath$/i);
                await assertScene('activity');
                await click(context().getByRole('button', { name: /^Finish ·/ }));
                const after = await hp();
                if (!(after.current > before.current && after.current <= after.max)) throw new Error('Field recovery did not restore HP');
            });
            await stage('gather resin and return', async () => {
                await action(byCategory('livelihood'), /^Forage at Amber Resin Grove$/i);
                await click(context().getByRole('button', { name: /^Finish ·/ }));
                await view('Character');
                if (!/Amber Resin/i.test(await page.locator('.primary-view').innerText())) throw new Error('Resin not visible in inventory');
                await travelTo(home, supplier);
            });
            await stage('supplier commitment', async () => {
                for (let i = 0; i < 8; i++) {
                    await view('Journal');
                    if (await gloves().getByRole('button', { name: /^Accept · Grip for the Resin Crews$/ }).count() === 1) break;
                    const button = supplier().locator('[data-opportunity-action]');
                    if (await button.count() !== 1) throw new Error('No unique supplier discovery action');
                    await click(button);
                }
                // The final permitted supplier interaction may open Craft.
                // Return to Journal before checking the resulting commission,
                // including when discovery consumed the entire action budget.
                await view('Journal');
                await action(gloves(), /^Accept · Grip for the Resin Crews$/);
                await assertAcceptedGloves();
            });
            await stage('post-combat save and reopen', async () => {
                await view('Craft');
                const wallet = await page.locator('.primary-view').innerText();
                if (!/20 Coin on hand/i.test(wallet)) throw new Error('Expected credited delivery without wildlife cash: 20 Coin');
                const previousLocation = await place();
                const previousTime = await page.locator('.time-status').innerText();
                const previousHp = await hp();
                await saveAndReopen();
                if (await place() !== previousLocation || await page.locator('.time-status').innerText() !== previousTime) throw new Error('Location or time did not persist after combat');
                if (JSON.stringify(await hp()) !== JSON.stringify(previousHp)) throw new Error('HP did not persist after combat and recovery');
                await view('Craft');
                if (!/20 Coin on hand/i.test(await page.locator('.primary-view').innerText())) throw new Error('Wallet did not persist after combat');
                await view('Character');
                const character = await page.locator('.primary-view').innerText();
                if (!/Amber Resin/i.test(character) || !/Field Knife/i.test(character)) throw new Error('Post-combat materials or equipment missing after reopen');
                await view('Journal');
                if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Sweetroot commitment continuity did not persist after combat');
                await assertAcceptedGloves();
            });
            let tradeWallet = null;
            const tradeSection = () => page.locator('.primary-view section[aria-labelledby="craft-trade-heading"]');
            async function wallet() {
                const match = (await page.locator('.primary-view').innerText()).match(/(\d+) Coin on hand/i);
                if (!match) throw new Error('Visible settlement wallet unavailable');
                return Number(match[1]);
            }
            await stage('merchant purchase and sale', async () => {
                await assertScene('venue');
                await click(context().getByRole('button', { name: 'Browse wares with Nessa Woodmere', exact: true }));
                if (!(await nav('Craft').getAttribute('class')).split(/\s+/).includes('selected')) throw new Error('Shop did not open Craft/Trade');
                if (!(await tradeSection().innerText()).includes('Elderwood Field Supplies')) throw new Error('Nessa storefront unavailable');
                const before = await wallet();
                if (before !== 20) throw new Error('Expected 20 Coin before shopping');
                const water = tradeSection().locator('.nearby-card').filter({ has: page.getByRole('button', { name: 'Buy · Flask of Water', exact: true }) });
                if (!(await water.innerText()).includes('8 Coin')) throw new Error('Water price unavailable');
                await click(water.getByRole('button', { name: 'Buy · Flask of Water', exact: true }));
                if (await wallet() !== before - 8) throw new Error('Purchase did not debit wallet');
                const resin = tradeSection().locator('.nearby-card').filter({ has: page.getByRole('button', { name: 'Sell 1 · Amber Resin', exact: true }) });
                const price = (await resin.innerText()).match(/(\d+) Coin each/i);
                if (!price || Number(price[1]) <= 0) throw new Error('Visible resin sale price unavailable');
                await click(resin.getByRole('button', { name: 'Sell 1 · Amber Resin', exact: true }));
                tradeWallet = before - 8 + Number(price[1]);
                if (await wallet() !== tradeWallet) throw new Error('Sale did not credit displayed price');
                await view('Character');
                const character = await page.locator('.primary-view').innerText();
                if (!character.toLowerCase().includes('gear & training · ' + tradeWallet + ' coin') || !character.includes('Flask of Water') || character.includes('Amber Resin')) throw new Error('Character wallet or inventory inconsistent after trade');
            });
            await stage('trade save and reopen', async () => {
                await saveAndReopen();
                await view('Character');
                const character = await page.locator('.primary-view').innerText();
                if (!character.toLowerCase().includes('gear & training · ' + tradeWallet + ' coin') || !character.includes('Flask of Water') || character.includes('Amber Resin')) throw new Error('Trade state did not persist');
                await view('Craft');
                if (await wallet() !== tradeWallet) throw new Error('Settlement wallet inconsistent after trade reload');
                await view('Journal');
                if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Sweetroot commitment continuity did not persist after trading');
                await assertAcceptedGloves();
            });

            await stage('glove field materials', async () => {
                await view('Journal');
                const leave = context().getByRole('button', { name: 'Leave', exact: true });
                if (await leave.count() === 1) await click(leave);
                await travelTo(destination, gloves);
                for (const source of ['Amber Resin Grove', 'Duskcap Ring']) {
                    if (source === 'Duskcap Ring') {
                        for (let i = 0; i < 24; i++) {
                            const wait = gloves().getByRole('button', { name: /^Wait · / });
                            if (await wait.count() !== 1) break;
                            if (!(await gloves().innerText()).includes('18:00–24:00')) throw new Error('Duskcap schedule not visible');
                            const before = await page.locator('.time-status').innerText();
                            await click(wait);
                            if (await page.locator('.time-status').innerText() === before) throw new Error('Ordinary wait did not advance the world clock');
                        }
                    }
                    await action(gloves(), new RegExp('^Forage · ' + source + '$', 'i'));
                    await click(context().getByRole('button', { name: /^Finish ·/ }));
                }
                await view('Character');
                if (!/Amber Resin/i.test(await page.locator('.primary-view').innerText()) || !/Duskcap/i.test(await page.locator('.primary-view').innerText())) throw new Error('Glove field ingredients not visible');
            });
            await stage('glove Barkboar hunting', async () => {
                await view('Journal');
                if (trade) {
                    const tradeLead = () => cards().filter({ hasText: 'Purchase Barkboar hides' });
                    // Five surplus lots cover both hides without wildlife cash; reserve one for production.
                    for (let i = 0; i < 5; i++) {
                        await action(byCategory('livelihood'), /^Forage at Amber Resin Grove$/i);
                        await click(context().getByRole('button', { name: /^Finish ·/ }));
                    }
                    await travelTo(home, tradeLead);
                    for (let i = 0; i < 24; i++) {
                        if (await context().getByRole('button', { name: 'Browse wares with Nessa Woodmere', exact: true }).count() === 1) break;
                        const next = tradeLead().locator('[data-opportunity-action]');
                        if (await next.count() !== 1) throw new Error('Hide trade lacks a visible route to Nessa');
                        await click(next);
                    }
                    await click(context().getByRole('button', { name: 'Browse wares with Nessa Woodmere', exact: true }));
                    const beforeSales = await wallet();
                    for (let i = 0; i < 5; i++) {
                        // Distinct harvest timestamps preserve distinct provenance stacks; sell one displayed lot at a time.
                        const lots = tradeSection().getByRole('button', { name: 'Sell 1 · Amber Resin', exact: true });
                        if (await lots.count() < 2) throw new Error('No surplus resin lot to sell while retaining one for production');
                        await click(lots.first());
                    }
                    const beforePurchase = await wallet();
                    if (beforePurchase !== beforeSales + 25 || beforePurchase < 40) throw new Error('Earned resin sale proceeds insufficient for hides');
                    for (let i = 0; i < 2; i++) await click(tradeSection().getByRole('button', { name: 'Buy · Barkboar Hide', exact: true }));
                    if (await wallet() !== beforePurchase - 40) throw new Error('Hide purchases did not debit 40 Coin');
                    report.journey.hideTrade = { earned: 25, paid: 40, beforeSales, beforePurchase, afterPurchase: await wallet(), developerInterventions: 0 };
                    await view('Character');
                    if (!/Barkboar Hide/i.test(await page.locator('.primary-view').innerText()) || !/Amber Resin/i.test(await page.locator('.primary-view').innerText())) throw new Error('Purchased hides or reserved resin missing');
                    await saveAndReopen();
                    await view('Craft');
                    if (await wallet() !== beforePurchase - 40) throw new Error('Hide purchase wallet not retained');
                    return;
                }
                if (qa) {
                    const command = '/dev giveitem item-elderwood-barkboar-hide 2';
                    const input = page.locator('#omnibox-input');
                    await input.fill(command);
                    await input.press('Enter');
                    const output = await page.locator('.activity-feed-lines').innerText();
                    if (!/QA OK: Granted 2/.test(output)) throw new Error('QA hide grant not confirmed: ' + output);
                    report.journey.developerInterventions.push({ phase, command, output, evidence: 'ASSISTED' });
                    if (await gloves().getByRole('button', { name: /^(Travel|Return|Go to).*Thornwall/i }).count() !== 1) throw new Error('Granted hides did not unlock normal tannery route');
                    return;
                }
                for (let attempt = 0; attempt < 8; attempt++) {
                    if (await gloves().getByRole('button', { name: /^(Travel|Return|Go to).*Thornwall/i }).count() === 1) return;
                    await equip('Bronze Sword');
                    await view('Journal');
                    // Ordinary field recovery is deliberate and costs simulation time.
                    for (let rest = 0; rest < 5; rest++) {
                        const health = await hp();
                        if (health.current >= health.max) break;
                        const recover = byCategory('recovery').getByRole('button', { name: /^Catch your breath$/i });
                        if (await recover.count() !== 1) break;
                        await click(recover);
                        await click(context().getByRole('button', { name: /^Finish ·/ }));
                    }
                    await action(gloves(), /^Hunt · Elderwood Barkboar$/i);
                    const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
                    if (await attack().count() !== 1) throw new Error('Barkboar hunt did not expose Attack');
                    for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                        await click(attack());
                        const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                        if (await wait.count() === 1) await click(wait);
                    }
                    if (await attack().count() || (await hp()).current <= 0) throw new Error('Barkboar hunt not won in ordinary combat');
                    await equip('Field Knife');
                    await view('Journal');
                    await action(gloves(), /^Skin · Elderwood Barkboar$/i);
                    await click(context().getByRole('button', { name: /^Finish ·/ }));
                }
                if (await gloves().getByRole('button', { name: /^(Travel|Return|Go to).*Thornwall/i }).count() !== 1) throw new Error('Two Barkboar hides not acquired within eight honest hunt attempts');
            });
            await stage('glove tannery production', async () => {
                await travelTo(home, gloves);
                await view('Journal');
                const delivery = () => gloves().getByRole('button', { name: /^Deliver · Grip for the Resin Crews$/ });
                // Separate ordinary navigation attempts from the six start/finish
                // work actions, which must not be consumed by random retrace misses.
                let navigationActions = 0;
                let workActions = 0;
                function spendNavigationAction() {
                    if (navigationActions >= 30) throw new Error('Glove workshop navigation budget exhausted');
                    navigationActions++;
                }
                function spendWorkAction() {
                    if (workActions >= 6) throw new Error('Glove production work budget exhausted before delivery');
                    workActions++;
                }
                while (await delivery().count() !== 1) {
                    const finish = context().getByRole('button', { name: /^Finish ·/ });
                    const enter = context().getByRole('button', { name: /^Step inside .*\(Edrin Bale\)$/i });
                    if (await finish.count() === 1) {
                        spendWorkAction();
                        await click(finish);
                    } else if (await enter.count() === 1) {
                        spendNavigationAction();
                        await click(enter);
                    } else {
                        const next = gloves().locator('[data-opportunity-action]');
                        if (await next.count() !== 1) throw new Error('No unique glove workshop action');
                        const label = await next.innerText();
                        if (/^Start · /.test(label)) spendWorkAction();
                        else spendNavigationAction();
                        await click(next);
                    }
                }
                report.journey.gloveWorkshopActions = { navigationActions, workActions };
                await view('Character');
                if (!/Forester Grip Gloves/i.test(await page.locator('.primary-view').innerText())) throw new Error('Crafted gloves not visible');
            });
            await stage('glove delivery and reopen', async () => {
                await view('Journal');
                const leave = context().getByRole('button', { name: 'Leave', exact: true });
                if (await leave.count() === 1) await click(leave);
                await view('Craft');
                const before = await wallet();
                await view('Journal');
                await action(gloves(), /^Deliver · Grip for the Resin Crews$/);
                if (!(await gloves().innerText()).match(/credited|remembered/i)) throw new Error('Gloves delivery not credited');
                await view('Craft');
                if (await wallet() !== before + 68) throw new Error('Glove commission reward incorrect');
                await saveAndReopen();
                await view('Journal');
                if (!(await gloves().innerText()).match(/credited|remembered/i)) throw new Error('Glove credit missing after reopen');
                await view('Craft');
                if (await wallet() !== before + 68) throw new Error('Glove reward missing after reopen');
            });
            if (qa) await stage(T2B_QA_STEP, async () => {
                // Assisted raw materials only; separate actual tanning jobs create distinct provenance lots.
                for (const [id,quantity] of [['item-elderwood-barkboar-hide',5],['item-elderwood-duskcap',3],['item-elderwood-amber-resin',2]]) {
                    const command = '/dev giveitem ' + id + ' ' + quantity;
                    const input = page.locator('#omnibox-input');
                    await input.fill(command); await input.press('Enter');
                    const output = await page.locator('.activity-feed-lines').innerText();
                    if (!output.includes('QA OK: Granted ' + quantity)) throw new Error('Garment QA raw grant failed: ' + id);
                    report.journey.developerInterventions.push({phase,command,output,evidence:'ASSISTED'});
                }
                await view('Craft');
                const workshop = page.locator('[data-view-section="workshop"]');
                if (await workshop.count() === 1) await click(workshop);
                const card = name => page.locator('.craft-view .opportunity-card').filter({has: page.locator('strong').filter({hasText: new RegExp('^'+name+'$')})});
                for (let i=0;i<8;i++) {
                    const entry=card('Stitch Leather Vest');
                    if (await entry.count()!==1) throw new Error('Classified vest absent from known workshop');
                    const next=entry.locator('[data-service-action]');
                    if (await next.count()!==1) break;
                    const label=await next.innerText();
                    if (!/^(Go to|Enter|Step inside|Make your way to|Approach|Leave|Retrace your steps)/.test(label)) break;
                    await click(next);
                }
                for (const name of ['Tan Barkboar Hide with Duskcap','Tan Barkboar Hide with Duskcap','Tan Barkboar Hide with Duskcap','Cure Barkboar Hide Binding','Cure Barkboar Hide Binding','Stitch Leather Vest','Stitch Leather Trousers']) {
                    const entry=card(name);
                    if (!/Leatherworking.*Grade 2/i.test(await entry.innerText())) throw new Error('Missing garment facility classification '+name);
                    if (name==='Stitch Leather Vest' && !/2 Dusk-Tanned Barkboar Hide \(3 carried\)/i.test(await entry.innerText())) throw new Error('Combined three separately produced hide lots not displayed');
                    await action(entry,new RegExp('^Start · '+name+'$'));
                    await click(context().getByRole('button',{name:/^Finish ·/}));
                }
                await view('Character');
                if (!/Leather Vest/i.test(await page.locator('.primary-view').innerText()) || !/Leather Trousers/i.test(await page.locator('.primary-view').innerText())) throw new Error('Crafted garment outputs not visible');
                await saveAndReopen();
                await view('Character');
                if (!/Leather Trousers/i.test(await page.locator('.primary-view').innerText())) throw new Error('Crafted trousers absent after reload');
                report.journey.t2bGarments = {outcome:'PASS',scope:'QA raw material grants; ordinary production and save/reopen',separateTanningJobs:3};
            });
            if (qa) {
                const card=name=>page.locator('.craft-view .opportunity-card').filter({has:page.locator('strong').filter({hasText:name})});
                async function workshopView(){await view('Craft');const tab=page.locator('[data-view-section="workshop"]');if(await tab.count()===1) await click(tab);}
                async function doWork(name){
                    const entry=card(name);
                    if(await entry.count()!==1 || !/Grade 2/.test(await entry.innerText())) throw new Error('Classified recipe missing: '+name);
                    await action(entry,new RegExp('^Start · '+name+'$'));
                    await click(context().getByRole('button',{name:/^Finish ·/}));
                }
                async function discoveryAction(attempt){
                    // Prefer systematic observation before repeat exploration; exact labels avoid ambiguity.
                    const labels=attempt<18?['Observe','Keep Wandering','Wander']:['Keep Wandering','Wander','Observe'];
                    for(const label of labels){
                        const next=context().getByRole('button',{name:label,exact:true});
                        if(await next.count()===1 && await next.isEnabled()) return next;
                    }
                    return context().getByRole('button',{name:'Observe',exact:true});
                }
                async function approachRecipe(name){
                    for(let i=0;i<30;i++){
                        const entry=card(name);
                        if(await entry.count()===1){
                            const next=entry.locator('[data-service-action]');
                            if(await next.count()===1){
                                const label=await next.innerText();
                                if(/^Start ·/.test(label)) return;
                                if(/^(Go to|Enter|Step inside|Make your way to|Approach|Go closer to|Leave|Look for|Explore|Retrace your steps)/.test(label)){await click(next);continue;}
                            }
                        }
                        const look=await discoveryAction(i);
                        if(await look.count()===1){await click(look);continue;}
                        throw new Error('Cannot locate workshop for '+name);
                    }
                    throw new Error('Workshop search budget exhausted for '+name);
                }
                async function district(destination){
                    const leave=context().getByRole('button',{name:'Leave',exact:true});if(await leave.count()===1) await click(leave);
                    await view('World');
                    for(let i=0;i<32;i++){
                        if(await place()===destination)return;
                        const go=page.locator('.world-view').getByRole('button',{name:new RegExp('^(Follow the way into |Retrace your steps toward )'+destination+'$')});
                        if(await go.count()===1){await click(go);continue;}
                        const look=await discoveryAction(i);
                        if(await look.count()===1){await click(look);continue;}
                        throw new Error('No ordinary district discovery action for '+destination);
                    }
                    throw new Error('District search budget exhausted for '+destination);
                }
                await stage(T2C_QA_STEP, async () => {
                // Only raw ingredients are assisted. No travel, finished materials, gear or proficiency grants.
                for(const [id,quantity] of [['item-elderwood-hardwood',3],['item-elderwood-amber-resin',6],['item-elderwood-barkboar-hide',3],['item-elderwood-duskcap',2]]) {
                    const command='/dev giveitem '+id+' '+quantity;
                    const input=page.locator('#omnibox-input');
                    await input.fill(command);await input.press('Enter');
                    const output=await page.locator('.activity-feed-lines').innerText();
                    if(!output.includes('QA OK: Granted '+quantity)) throw new Error('Composite raw grant failed '+id);
                    report.journey.developerInterventions.push({phase,command,output,evidence:'ASSISTED'});
                }
                await workshopView();await approachRecipe('Cure Barkboar Hide Binding');
                for(const name of ['Cure Barkboar Hide Binding','Tan Barkboar Hide with Duskcap','Tan Barkboar Hide with Duskcap']) await doWork(name);
                // Same-day greeting and reentry must not be used to master the route.
                // On return, the discovered facility remains visible and can be retraced.
                await click(context().getByRole('button',{name:'Speak with Edrin Bale',exact:true}));
                await district('Thornwall Crownward');await workshopView();await approachRecipe('Seal Elderwood Hardwood Board');
                for(const name of ['Seal Elderwood Hardwood Board','Seal Elderwood Hardwood Board','Seal Elderwood Hardwood Board','Cook Amber Resin Pitch','Assemble Elderwood Trail Repair Bundle',"Shape Hunter's Timber Bracer"]) await doWork(name);
                await district(home);await workshopView();
                if(await card('Craft Waywarden Weather Mantle').count()!==1) throw new Error('Previously discovered Southgate Tannery not retained on return');
                await approachRecipe('Craft Waywarden Weather Mantle');await doWork('Craft Waywarden Weather Mantle');
                await view('Character');
                if(!/Waywarden Weather Mantle/.test(await page.locator('.primary-view').innerText()) || !/Hunter's Timber Bracer/.test(await page.locator('.primary-view').innerText()))throw new Error('Composite gear missing');
                await saveAndReopen();await view('Character');
                if(!/Waywarden Weather Mantle/.test(await page.locator('.primary-view').innerText()))throw new Error('Mantle missing after reopen');
                report.journey.t2cComposite={outcome:'PASS',scope:'QA raw grants, real district crossings, uncertain return and ten timed production jobs'};
                });
            }
        }
    } finally {
        report.journey.actionCount = report.journey.actions.length;
    }
}
) }) });
                let count = 0;
                for (const small of await lots.locator('small').allTextContents()) {
                    const match = small.match(/^(\d+)\s*·/);
                    if (!match) throw new Error('Visible inventory quantity unavailable: ' + name);
                    count += Number(match[1]);
                }
                return count;
            }
            async function characterWallet() {
                await view('Character');
                const m = (await page.locator('.primary-view').innerText()).match(/Gear & training · (\d+) Coin/i);
                if (!m) throw new Error('Visible character wallet unavailable');
                return Number(m[1]);
            }
            async function wallet() {
                const m = (await page.locator('.craft-view').innerText()).match(/(\d+) Coin on hand/i);
                if (!m) throw new Error('Visible trade wallet unavailable');
                return Number(m[1]);
            }
            async function craftSection(section) {
                await view('Craft');
                const tab = page.locator('[data-view-section="' + section + '"]');
                if (await tab.count() === 1 && await tab.getAttribute('aria-pressed') !== 'true') await click(tab);
            }
            async function finishWork() {
                await click(context().getByRole('button', { name: /^Finish ·/ }));
            }
            async function gatherKelp() {
                await view('Journal');
                const kelp = field('Bluekelp Pool');
                for (let wait = 0; wait < 12; wait++) {
                    const next = kelp.getByRole('button', { name: 'Gather · Bluekelp Pool', exact: true });
                    if (await next.count() === 1 && await next.isEnabled()) {
                        await click(next);
                        await finishWork();
                        proof.gatheringJobs++;
                        return;
                    }
                    if (await kelp.count() !== 1 || !/does not have enough recoverable units/i.test(await kelp.innerText())) throw new Error('Unexpected Bluekelp blocker: ' + (await kelp.count() ? await kelp.innerText() : 'missing card'));
                    await waitHour();
                }
                throw new Error('Bluekelp regeneration wait budget exhausted');
            }
            await stage('outbound journey', async () => {
                if (await characterWallet() !== 0) throw new Error('Fresh character has unexpected purchase money');
                await outbound();
            });
            await stage('gather marrowleaf and sale materials', async () => {
                await view('Journal');
                const fish = field('Silverfin Shallows');
                if (await fish.count() !== 1 || !/tool capability: fishing/i.test(await fish.innerText()) ||
                    await fish.getByRole('button', { name: /^Fish ·/ }).count()) throw new Error('Fishing should require equipment before purchase');
                await action(contract(), /^Forage · Marrowleaf Bed$/);
                await finishWork();
                if (await quantity('Marrowleaf') !== 2) throw new Error('Missing commissioned Marrowleaf');
                // 21 sale units at 4 Coin + 24 Coin reward; one additional unit retained for broth.
                // Use actual time and quotas, never grants or stock manipulation.
                for (let i = 0; i < 22; i++) await gatherKelp();
                if (await quantity('Bluekelp') !== 22) throw new Error('Expected 22 naturally gathered Bluekelp');
                proof.gatheredBluekelp = 22;
            });
            await stage('return journey', returnHome);
            await stage('deliver commitment', async () => {
                await view('Journal');
                await action(contract(), new RegExp('^Deliver · ' + contractName + '
        if (thornwall) {
            await stage('gather sweetroot', async () => {
                await view('Journal');
                await action(contract(), /^Forage · Sweetroot Patch$/);
                await assertScene('activity');
                if (!(await contract().innerText()).match(/commitment · active/i)) throw new Error('Active Sweetroot gathering not reflected in commitment');
                await click(context().getByRole('button', { name: /^Finish ·.*Sweetroot Patch/i }));
                const details = contract().locator('details.opportunity-details');
                if (await details.count() === 1 && await details.getAttribute('open') === null) await details.locator('summary').click();
                if (!(await contract().innerText()).includes('✓ Carry 2 Elderwood Sweetroot')) throw new Error('Sweetroot delivery requirement not met');
                await view('Character');
                if (!(await page.locator('.primary-view').innerText()).match(/Elderwood Sweetroot/i)) throw new Error('Sweetroot not visible in inventory');
            });
            await stage('return journey', () => travelTo(home));
        } else {
        await stage('field encounter and recovery', async () => {
            await view('Journal');
            await action(byCategory('training'), /Seek a manageable field encounter/i);
            await assertScene('combat');
            const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
            if (await attack().count() !== 1) throw new Error('Encounter did not expose Attack');
            for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                await click(attack());
                const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                if (await wait.count() === 1) await click(wait);
            }
            if (await attack().count()) throw new Error('Encounter still active after combat action budget');
            const recover = byCategory('recovery').getByRole('button', { name: /^(Recover from defeat|Rest in safety|Catch your breath)$/i });
            if (await recover.count() === 1) {
                await click(recover);
                await click(context().getByRole('button', { name: /^Finish ·/ }));
            }
            if (await place() !== 'South Redstone Reach') throw new Error('Combat recovery returned character to another locality; field return not attempted in this scenario');
        });
        await stage('gather copper', async () => {
            await view('Journal');
            await action(byCategory('livelihood'), /^Mine .*copper ore/i);
            await assertScene('activity');
            await click(context().getByRole('button', { name: /^Finish ·/ }));
            await view('Character');
            if (!(await page.locator('.primary-view').innerText()).match(/Redstone Copper Ore/i)) throw new Error('Copper ore not visible in carried items after work');
        });
        await stage('return journey', () => travelTo('Brasshaven Market Ring'));
        await stage('forge production', async () => {
            await view('Journal');
            for (let i = 0; i < 8; i++) {
                const work = byCategory('livelihood');
                if ((await work.innerText()).match(/livelihood · complete/i)) break;
                if (await context().getByRole('button', { name: 'Leave', exact: true }).count() === 1) await assertScene('venue');
                const next = work.locator('[data-opportunity-action]');
                if (await context().getByRole('button', { name: /^Finish ·/ }).count() === 1) await click(context().getByRole('button', { name: /^Finish ·/ }));
                else if (await next.count() === 1) await click(next);
                else throw new Error('Forge opportunity lacks one actionable next step');
                if (i === 7) throw new Error('Forge work did not complete within action budget');
            }
            await view('Character');
            if (!(await page.locator('.primary-view').innerText()).match(/Redstone Copper Ingot/i)) throw new Error('Copper ingot not visible after smelting');
            await view('Craft');
            const productionTab = page.locator('[data-view-section="workshop"]');
            if (await productionTab.count() === 1) await click(productionTab);
            const setting = page.locator('.craft-view .opportunity-card').filter({ hasText: 'Shape Silver Settings' });
            // Inspect actual known studio requirements without seeding materials or bypassing ordinary work.
            if (await setting.count() !== 1 || !/Jewelcraft.*Grade 3.*Precision setting/i.test(await setting.innerText())) throw new Error('T1 studio recipe requirements not visible');
            report.journey.t1StudioPresentation = 'PASS';
        });
        }
        if (wireTrade) {
            const name = 'Draw Copper Wire';
            const card = () => page.locator('.craft-view .opportunity-card').filter({has:page.locator('strong').filter({hasText:name})});
            const tradeSection = () => page.locator('.primary-view section[aria-labelledby="craft-trade-heading"]');
            let afterSale;
            let merchant;
            async function workshopView() {
                await view('Craft');
                const tab=page.locator('[data-view-section="workshop"]');
                if(await tab.count()===1 && await tab.getAttribute('aria-pressed')!=='true') await click(tab);
            }
            async function tradeView() {
                await view('Craft');
                const tab=page.locator('[data-view-section="trade"]');
                if(await tab.count()===1 && await tab.getAttribute('aria-pressed')!=='true') await click(tab);
            }
            async function wallet() {
                const match=(await page.locator('.primary-view').innerText()).match(/(\d+) Coin on hand/i);
                if(!match) throw new Error('Visible settlement wallet unavailable');
                return Number(match[1]);
            }
            async function wireQuantity(quantity) {
                await view('Character');
                const text=await page.locator('.primary-view').innerText();
                if(!new RegExp('Drawn Copper Wire\\s+'+quantity+' · material').test(text)) throw new Error('Expected carried Drawn Copper Wire: '+quantity);
                if(/Redstone Copper Ingot/.test(text)) throw new Error('Consumed copper ingot still carried');
            }
            await stage('draw copper wire',async()=>{
                await assertScene('venue');await workshopView();
                if(await card().count()!==1 || !/Smithing.*Copper.*Grade 3.*Wire drawing.*Market Ring Fine-Metal Studio/i.test(await card().innerText())) throw new Error('Classified wire drawing card unavailable at Selka');
                if(!(await card().innerText()).includes('1 Redstone Copper Ingot (1 carried)')) throw new Error('Natural smelt did not supply wire ingot');
                await action(card(),/^Start · Draw Copper Wire$/);
                if(!(await card().getAttribute('class')).split(/\s+/).includes('status-active')) throw new Error('Wire work not active');
                await click(context().getByRole('button',{name:/^Finish ·/}));
                if((await card().getAttribute('class')).split(/\s+/).includes('status-active')) throw new Error('Wire work still active');
                await wireQuantity(2);
            });
            await stage('wire market sale',async()=>{
                const leave=context().getByRole('button',{name:'Leave',exact:true});
                if(await leave.count()===1) await click(leave);
                await tradeView();
                const shopName=/Market Ring (Toolworks|General Goods|Armorer)/;
                for(let i=0;i<24;i++){
                    const section=tradeSection();
                    if(await section.count()===1 && shopName.test(await section.innerText()) && await section.getByRole('button',{name:'Sell 1 · Drawn Copper Wire',exact:true}).count()===1) break;
                    const shop=context().getByRole('button',{name:/^Browse wares with (Tessa Rook|Mae Oris|Dessa Rivet)$/});
                    if(await shop.count()===1){await click(shop);continue;}
                    const visit=page.locator('.primary-view').getByRole('button',{name:/^(Approach|Retrace your steps toward) (Tessa Rook|Mae Oris|Dessa Rivet)$/});
                    if(await visit.count()){await click(visit.first());continue;}
                    const approach=context().getByRole('button',{name:/^(Approach|Speak with|Go to|Enter) (Tessa Rook|Mae Oris|Dessa Rivet)$/});
                    if(await approach.count()){await click(approach.first());continue;}
                    let advanced=false;
                    for(const label of ['Leave','Observe','Keep Wandering','Wander']){
                        const next=context().getByRole('button',{name:label,exact:true});
                        if(await next.count()===1 && await next.isEnabled()){await click(next);advanced=true;break;}
                    }
                    if(!advanced) throw new Error('No ordinary merchant discovery action');
                }
                const text=await tradeSection().innerText();
                merchant=text.match(shopName)?.[0];
                if(!merchant) throw new Error('Market Ring merchant discovery budget exhausted');
                const sale=tradeSection().locator('.nearby-card').filter({has:page.getByRole('button',{name:'Sell 1 · Drawn Copper Wire',exact:true})});
                if(await sale.count()!==1 || !/16 Coin each/.test(await sale.innerText())) throw new Error('Expected 16 Coin wire sale offer');
                const before=await wallet();
                if(before!==0) throw new Error('Wildlife encounter must not create Coin before wire sale');
                await click(sale.getByRole('button',{name:'Sell 1 · Drawn Copper Wire',exact:true}));
                afterSale=await wallet();if(afterSale!==before+16) throw new Error('Wire sale did not credit 16 Coin');
                report.journey.wireSale={merchant,before,afterSale,unitPrice:16,quantitySold:1};
                await wireQuantity(1);
            });
            await stage('wire trade save and reopen',async()=>{
                await saveAndReopen();await wireQuantity(1);
                if(!(await page.locator('.primary-view').innerText()).toLowerCase().includes('gear & training · '+afterSale+' coin')) throw new Error('Wire sale wallet not retained');
                await view('Journal');
                if((await contract().innerText()).match(/credited|remembered/i)) throw new Error('Wire route unexpectedly delivered the copper commission');
                if(report.journey.developerInterventions.length) throw new Error('Unassisted wire journey used developer interventions');
                report.journey.t2eWireTrade={outcome:'PASS',scope:'Natural copper mining, smelt, draw, one market sale and save/reopen',merchant,remainingWire:1,afterSale,developerInterventions:0,provenance:'Verified separately by E2'};
            });
            return;
        }
        await stage('deliver commitment', async () => {
            await view('Journal');
            await action(contract(), new RegExp('^Deliver · ' + contractName + '$'));
            if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Delivery did not show credited or remembered consequence');
        });
        await stage('save progress and reopen', async () => {
            await saveAndReopen();
            await view('Journal');
            if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Credited commitment not retained after reopening');
            await click(page.locator('[data-journal-section="chronicle"]'));
            if (!(await page.locator('.chronicle-list').innerText()).includes(contractName)) throw new Error('Completed commission missing from reopened Chronicle');
            await click(page.locator('[data-journal-section="all"]'));
        });
        if (basicHunt) {
            const hunt = report.journey.basicHunt = {
                outcome: 'NOT COMPLETE', species: 'Brush Hare', maxAttempts: 6,
                attempts: [], developerInterventions: 0,
                provenanceEvidence: 'Read-only inspection of ordinary disposable character save after UI Save/reopen; never used to drive progression.',
            };
            let previousAudit = null;
            const skinAction = /^Skin · Brush Hare$/i;
            const populationId = 'population-west-elderwood-brush-hare';
            const expectedSource = 'enemy-brush-hare';
            const hideId = 'wild-rabbit-hide';
            const feed = () => page.locator('.activity-feed-lines').innerText();
            async function playerCommand(command) {
                const input = page.locator('#omnibox-input');
                if (!await input.isVisible() || !await input.isEnabled()) throw new Error('Ordinary command input unavailable');
                report.journey.actions.push({ phase, label: command, before: await place() });
                await input.fill(command);
                await input.press('Enter');
                await observe('after ' + command);
            }
            async function inventoryHasHide() {
                await view('Character');
                // Keep the All section selected so later equip actions retain their normal controls.
                const text = await page.locator('.primary-view').innerText();
                const count = [...text.matchAll(/Wild Rabbit Hide\s+(\d+) · material/gi)]
                    .reduce((sum, match) => sum + Number(match[1]), 0);
                if (count > 1) throw new Error('More than one recovered hide visible');
                return count === 1;
            }
            async function restToFull() {
                await view('Journal');
                // Field rest restores 40% of missing HP, rounded up, so five
                // rests need not fully recover a badly wounded character.
                for (let rest = 0; rest < 10 && (await hp()).current < (await hp()).max; rest++) {
                    const before = await hp();
                    const recover = byCategory('recovery').getByRole('button', { name: /^Catch your breath$/i });
                    if (await recover.count() !== 1) throw new Error('Ordinary recovery unavailable for another hunt');
                    await click(recover);
                    await click(context().getByRole('button', { name: /^Finish ·/ }));
                    if ((await hp()).current <= before.current) throw new Error('Ordinary recovery failed to restore HP');
                }
                const health = await hp();
                if (health.current < health.max) throw new Error('Hunt rest budget exhausted');
            }
            // Only the already-saved disposable record is read, after normal UI save/reopen.
            // Do not write storage, consume RNG, change state, call a game API or use this
            // evidence to select player actions. Return only audit fields, not account data.
            async function inspectSavedHunt(expectedAttempts, yielded) {
                const raw = await page.evaluate(() => localStorage.getItem('hearthHorizonAccounts'));
                function decode(value) {
                    if (typeof value !== 'string' || !value.startsWith('base64-json-v1:')) throw new Error('Unexpected disposable save encoding');
                    return JSON.parse(Buffer.from(value.slice('base64-json-v1:'.length), 'base64').toString('utf8'));
                }
                const account = decode(raw);
                if (account.accounts.length !== 1 || account.accounts[0].characters.length !== 1) throw new Error('Hunt audit requires one disposable character');
                const state = decode(account.accounts[0].characters[0].encodedState);
                const bodies = state.resourceOpportunities.records.filter(entry => entry.sourceEnemyId === expectedSource);
                const ids = bodies.map(entry => entry.id);
                if (bodies.length !== expectedAttempts || new Set(ids).size !== ids.length ||
                    bodies.some(entry => entry.placeId !== 'west-elderwood' || entry.status !== 'exhausted' ||
                        !entry.actions.some(action => action.id === 'skin' && action.status === 'completed'))) {
                    throw new Error('Saved body recovery count, origin or exhausted ownership inconsistent');
                }
                const battle = state.activeBattle;
                if (battle?.phase !== 'victory' || battle.source !== 'population' ||
                    battle.sourcePopulationId !== populationId || battle.sourcePopulationConsumed !== true ||
                    battle.rewards?.resolved !== true || battle.rewards.coin !== 0 ||
                    battle.rewards.populationConsumption?.populationId !== populationId ||
                    battle.rewards.resourceOpportunities?.length !== 1 ||
                    battle.rewards.resourceOpportunities[0].id !== ids.at(-1)) {
                    throw new Error('Saved population victory or exactly-once body creation evidence inconsistent');
                }
                const hides = state.player.inventoryState.containers.inventory.items.filter(item => item.id === hideId);
                const quantity = hides.reduce((sum, item) => sum + item.quantity, 0);
                if (quantity !== Number(yielded) || state.player.wallet.coin !== 20) throw new Error('Saved hide quantity or wildlife cash inconsistent');
                if (yielded && !hides.some(item => item.provenance?.some(source =>
                    source.type === 'body' && source.sourceId === expectedSource &&
                    source.placeId === 'west-elderwood' && source.action === 'skin' &&
                    source.data?.opportunityId === ids.at(-1)))) {
                    throw new Error('Recovered hide lacks matching saved body provenance');
                }
                return { bodyIds: ids, hideQuantity: quantity, walletCoin: state.player.wallet.coin,
                    populationId, populationRemaining: battle.rewards.populationConsumption.remaining,
                    provenance: hides.flatMap(item => item.provenance ?? []) };
            }
            await stage('basic hunt preparation', async () => {
                await equip('Leather Vest');
                await equip('Bronze Sword');
                if (await inventoryHasHide()) throw new Error('Fresh hunt already has a hide');
                await travelTo(destination, () => byCategory('training'));
                await restToFull();
            });
            await stage('basic hare hunt and material recovery', async () => {
                for (let attempt = 1; attempt <= hunt.maxAttempts; attempt++) {
                    if (attempt > 1) {
                        await restToFull();
                        await equip('Bronze Sword');
                    }
                    await view('Journal');
                    // Public gameplay slash commands are ordinary player input, not dev or console injection.
                    await playerCommand('/wildlife');
                    if (!/Brush Hare[^\n]*available/i.test(await feed())) throw new Error('No available local hare population visible');
                    await playerCommand('/hunt Brush Hare');
                    await assertScene('combat');
                    const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
                    if (await attack().count() !== 1) throw new Error('Hare hunt did not expose Attack');
                    for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                        await click(attack());
                        const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                        if (await wait.count() === 1) await click(wait);
                    }
                    if (await attack().count() || (await hp()).current <= 0 || !/Battle ended: victory/i.test(await feed())) {
                        throw new Error('Basic hare hunt did not end in ordinary victory');
                    }
                    if (await inventoryHasHide()) throw new Error('Victory granted hide before physical recovery');
                    await equip('Field Knife');
                    await view('Journal');
                    const body = cards().filter({ has: page.getByRole('button', { name: skinAction }) });
                    await action(body, skinAction);
                    await click(context().getByRole('button', { name: /^Finish ·/ }));
                    const completion = await feed();
                    const yielded = await inventoryHasHide();
                    if (!/Recovery work completed/i.test(completion)) throw new Error('Hare recovery completion not visible');
                    if (!yielded && !/no usable material was recovered/i.test(completion)) throw new Error('No hide and no visible no-yield explanation');
                    await view('Journal');
                    if (await cards().getByRole('button', { name: skinAction }).count()) throw new Error('Exhausted hare offers a repeat skin action');
                    await saveAndReopen();
                    if (await inventoryHasHide() !== yielded) throw new Error('Hare hide inventory did not persist after reopen');
                    const audit = await inspectSavedHunt(attempt, yielded);
                    previousAudit = audit;
                    hunt.attempts.push({ attempt, outcome: yielded ? 'YIELD' : 'NO YIELD', ...audit });
                    if (yielded) return;
                }
                hunt.outcome = 'NO YIELD WITHIN BUDGET';
                throw new Error('No usable hare hide within six honest population hunts; not a guaranteed drop or a diagnosed combat defect');
            });
            await stage('basic hunt save and reopen', async () => {
                await view('Journal');
                if (await cards().getByRole('button', { name: skinAction }).count()) throw new Error('Reopened body still offers duplicate recovery');
                await saveAndReopen();
                if (!await inventoryHasHide()) throw new Error('Recovered raw hide missing after second reopen');
                const audit = await inspectSavedHunt(hunt.attempts.length, true);
                if (JSON.stringify(audit) !== JSON.stringify(previousAudit)) throw new Error('Second reopen changed recovery evidence');
                hunt.outcome = 'PASS';
                hunt.retained = audit;
            });
            return;
        }
        if (thornwall) {
            const supplier = () => cards().filter({ hasText: /Find Nessa Woodmere|Nessa Woodmere is a known local supplier/ });
            const gloves = () => cards().filter({ hasText: 'Grip for the Resin Crews' });
            async function assertAcceptedGloves() {
                const card = gloves();
                if (await card.count() !== 1 || await card.getByRole('button', { name: /^Accept · Grip for the Resin Crews$/ }).count() || !(await card.innerText()).match(/commitment · (active|ready|available|blocked)/i)) throw new Error('Gloves commission not retained as accepted and unfinished');
                const details = card.locator('details.opportunity-details');
                if (await details.count() === 1 && await details.getAttribute('open') === null) await details.locator('summary').click();
                if (!(await card.innerText()).includes('Commitment accepted')) throw new Error('Gloves acceptance requirement missing');
            }
            await stage('post-save field encounter', async () => {
                await equip('Leather Vest');
                await equip('Bronze Sword');
                await travelTo(destination, () => byCategory('training'));
                await action(byCategory('training'), /^Seek a manageable field encounter$/i);
                await assertScene('combat');
                const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
                if (await attack().count() !== 1) throw new Error('Encounter did not expose Attack');
                for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                    await click(attack());
                    const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                    if (await wait.count() === 1) await click(wait);
                }
                if (await attack().count()) throw new Error('Encounter still active after combat action budget');
                if (!/Battle ended: victory/i.test(await page.locator('.activity-feed-lines').innerText())) throw new Error('Thornwall encounter did not end in visible victory');
                const injured = await hp();
                if (injured.current >= injured.max) throw new Error('Victory did not leave a testable injury');
            });
            await stage('post-victory equipment and harvesting', async () => {
                await equip('Field Knife');
                await view('Journal');
                const body = cards().filter({ hasText: 'Recover useful material from Brush Hare' });
                await action(body, /^Skin · Brush Hare$/i);
                await click(context().getByRole('button', { name: /^Finish ·/ }));
                if (!/Recovery work completed/i.test(await page.locator('.activity-feed-lines').innerText())) throw new Error('Skinning completion not visible');
            });
            await stage('field health recovery', async () => {
                const before = await hp();
                await action(cards().filter({ hasText: 'Catch your breath' }), /^Catch your breath$/i);
                await assertScene('activity');
                await click(context().getByRole('button', { name: /^Finish ·/ }));
                const after = await hp();
                if (!(after.current > before.current && after.current <= after.max)) throw new Error('Field recovery did not restore HP');
            });
            await stage('gather resin and return', async () => {
                await action(byCategory('livelihood'), /^Forage at Amber Resin Grove$/i);
                await click(context().getByRole('button', { name: /^Finish ·/ }));
                await view('Character');
                if (!/Amber Resin/i.test(await page.locator('.primary-view').innerText())) throw new Error('Resin not visible in inventory');
                await travelTo(home, supplier);
            });
            await stage('supplier commitment', async () => {
                for (let i = 0; i < 8; i++) {
                    await view('Journal');
                    if (await gloves().getByRole('button', { name: /^Accept · Grip for the Resin Crews$/ }).count() === 1) break;
                    const button = supplier().locator('[data-opportunity-action]');
                    if (await button.count() !== 1) throw new Error('No unique supplier discovery action');
                    await click(button);
                }
                // The final permitted supplier interaction may open Craft.
                // Return to Journal before checking the resulting commission,
                // including when discovery consumed the entire action budget.
                await view('Journal');
                await action(gloves(), /^Accept · Grip for the Resin Crews$/);
                await assertAcceptedGloves();
            });
            await stage('post-combat save and reopen', async () => {
                await view('Craft');
                const wallet = await page.locator('.primary-view').innerText();
                if (!/20 Coin on hand/i.test(wallet)) throw new Error('Expected credited delivery without wildlife cash: 20 Coin');
                const previousLocation = await place();
                const previousTime = await page.locator('.time-status').innerText();
                const previousHp = await hp();
                await saveAndReopen();
                if (await place() !== previousLocation || await page.locator('.time-status').innerText() !== previousTime) throw new Error('Location or time did not persist after combat');
                if (JSON.stringify(await hp()) !== JSON.stringify(previousHp)) throw new Error('HP did not persist after combat and recovery');
                await view('Craft');
                if (!/20 Coin on hand/i.test(await page.locator('.primary-view').innerText())) throw new Error('Wallet did not persist after combat');
                await view('Character');
                const character = await page.locator('.primary-view').innerText();
                if (!/Amber Resin/i.test(character) || !/Field Knife/i.test(character)) throw new Error('Post-combat materials or equipment missing after reopen');
                await view('Journal');
                if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Sweetroot commitment continuity did not persist after combat');
                await assertAcceptedGloves();
            });
            let tradeWallet = null;
            const tradeSection = () => page.locator('.primary-view section[aria-labelledby="craft-trade-heading"]');
            async function wallet() {
                const match = (await page.locator('.primary-view').innerText()).match(/(\d+) Coin on hand/i);
                if (!match) throw new Error('Visible settlement wallet unavailable');
                return Number(match[1]);
            }
            await stage('merchant purchase and sale', async () => {
                await assertScene('venue');
                await click(context().getByRole('button', { name: 'Browse wares with Nessa Woodmere', exact: true }));
                if (!(await nav('Craft').getAttribute('class')).split(/\s+/).includes('selected')) throw new Error('Shop did not open Craft/Trade');
                if (!(await tradeSection().innerText()).includes('Elderwood Field Supplies')) throw new Error('Nessa storefront unavailable');
                const before = await wallet();
                if (before !== 20) throw new Error('Expected 20 Coin before shopping');
                const water = tradeSection().locator('.nearby-card').filter({ has: page.getByRole('button', { name: 'Buy · Flask of Water', exact: true }) });
                if (!(await water.innerText()).includes('8 Coin')) throw new Error('Water price unavailable');
                await click(water.getByRole('button', { name: 'Buy · Flask of Water', exact: true }));
                if (await wallet() !== before - 8) throw new Error('Purchase did not debit wallet');
                const resin = tradeSection().locator('.nearby-card').filter({ has: page.getByRole('button', { name: 'Sell 1 · Amber Resin', exact: true }) });
                const price = (await resin.innerText()).match(/(\d+) Coin each/i);
                if (!price || Number(price[1]) <= 0) throw new Error('Visible resin sale price unavailable');
                await click(resin.getByRole('button', { name: 'Sell 1 · Amber Resin', exact: true }));
                tradeWallet = before - 8 + Number(price[1]);
                if (await wallet() !== tradeWallet) throw new Error('Sale did not credit displayed price');
                await view('Character');
                const character = await page.locator('.primary-view').innerText();
                if (!character.toLowerCase().includes('gear & training · ' + tradeWallet + ' coin') || !character.includes('Flask of Water') || character.includes('Amber Resin')) throw new Error('Character wallet or inventory inconsistent after trade');
            });
            await stage('trade save and reopen', async () => {
                await saveAndReopen();
                await view('Character');
                const character = await page.locator('.primary-view').innerText();
                if (!character.toLowerCase().includes('gear & training · ' + tradeWallet + ' coin') || !character.includes('Flask of Water') || character.includes('Amber Resin')) throw new Error('Trade state did not persist');
                await view('Craft');
                if (await wallet() !== tradeWallet) throw new Error('Settlement wallet inconsistent after trade reload');
                await view('Journal');
                if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Sweetroot commitment continuity did not persist after trading');
                await assertAcceptedGloves();
            });

            await stage('glove field materials', async () => {
                await view('Journal');
                const leave = context().getByRole('button', { name: 'Leave', exact: true });
                if (await leave.count() === 1) await click(leave);
                await travelTo(destination, gloves);
                for (const source of ['Amber Resin Grove', 'Duskcap Ring']) {
                    if (source === 'Duskcap Ring') {
                        for (let i = 0; i < 24; i++) {
                            const wait = gloves().getByRole('button', { name: /^Wait · / });
                            if (await wait.count() !== 1) break;
                            if (!(await gloves().innerText()).includes('18:00–24:00')) throw new Error('Duskcap schedule not visible');
                            const before = await page.locator('.time-status').innerText();
                            await click(wait);
                            if (await page.locator('.time-status').innerText() === before) throw new Error('Ordinary wait did not advance the world clock');
                        }
                    }
                    await action(gloves(), new RegExp('^Forage · ' + source + '$', 'i'));
                    await click(context().getByRole('button', { name: /^Finish ·/ }));
                }
                await view('Character');
                if (!/Amber Resin/i.test(await page.locator('.primary-view').innerText()) || !/Duskcap/i.test(await page.locator('.primary-view').innerText())) throw new Error('Glove field ingredients not visible');
            });
            await stage('glove Barkboar hunting', async () => {
                await view('Journal');
                if (trade) {
                    const tradeLead = () => cards().filter({ hasText: 'Purchase Barkboar hides' });
                    // Five surplus lots cover both hides without wildlife cash; reserve one for production.
                    for (let i = 0; i < 5; i++) {
                        await action(byCategory('livelihood'), /^Forage at Amber Resin Grove$/i);
                        await click(context().getByRole('button', { name: /^Finish ·/ }));
                    }
                    await travelTo(home, tradeLead);
                    for (let i = 0; i < 24; i++) {
                        if (await context().getByRole('button', { name: 'Browse wares with Nessa Woodmere', exact: true }).count() === 1) break;
                        const next = tradeLead().locator('[data-opportunity-action]');
                        if (await next.count() !== 1) throw new Error('Hide trade lacks a visible route to Nessa');
                        await click(next);
                    }
                    await click(context().getByRole('button', { name: 'Browse wares with Nessa Woodmere', exact: true }));
                    const beforeSales = await wallet();
                    for (let i = 0; i < 5; i++) {
                        // Distinct harvest timestamps preserve distinct provenance stacks; sell one displayed lot at a time.
                        const lots = tradeSection().getByRole('button', { name: 'Sell 1 · Amber Resin', exact: true });
                        if (await lots.count() < 2) throw new Error('No surplus resin lot to sell while retaining one for production');
                        await click(lots.first());
                    }
                    const beforePurchase = await wallet();
                    if (beforePurchase !== beforeSales + 25 || beforePurchase < 40) throw new Error('Earned resin sale proceeds insufficient for hides');
                    for (let i = 0; i < 2; i++) await click(tradeSection().getByRole('button', { name: 'Buy · Barkboar Hide', exact: true }));
                    if (await wallet() !== beforePurchase - 40) throw new Error('Hide purchases did not debit 40 Coin');
                    report.journey.hideTrade = { earned: 25, paid: 40, beforeSales, beforePurchase, afterPurchase: await wallet(), developerInterventions: 0 };
                    await view('Character');
                    if (!/Barkboar Hide/i.test(await page.locator('.primary-view').innerText()) || !/Amber Resin/i.test(await page.locator('.primary-view').innerText())) throw new Error('Purchased hides or reserved resin missing');
                    await saveAndReopen();
                    await view('Craft');
                    if (await wallet() !== beforePurchase - 40) throw new Error('Hide purchase wallet not retained');
                    return;
                }
                if (qa) {
                    const command = '/dev giveitem item-elderwood-barkboar-hide 2';
                    const input = page.locator('#omnibox-input');
                    await input.fill(command);
                    await input.press('Enter');
                    const output = await page.locator('.activity-feed-lines').innerText();
                    if (!/QA OK: Granted 2/.test(output)) throw new Error('QA hide grant not confirmed: ' + output);
                    report.journey.developerInterventions.push({ phase, command, output, evidence: 'ASSISTED' });
                    if (await gloves().getByRole('button', { name: /^(Travel|Return|Go to).*Thornwall/i }).count() !== 1) throw new Error('Granted hides did not unlock normal tannery route');
                    return;
                }
                for (let attempt = 0; attempt < 8; attempt++) {
                    if (await gloves().getByRole('button', { name: /^(Travel|Return|Go to).*Thornwall/i }).count() === 1) return;
                    await equip('Bronze Sword');
                    await view('Journal');
                    // Ordinary field recovery is deliberate and costs simulation time.
                    for (let rest = 0; rest < 5; rest++) {
                        const health = await hp();
                        if (health.current >= health.max) break;
                        const recover = byCategory('recovery').getByRole('button', { name: /^Catch your breath$/i });
                        if (await recover.count() !== 1) break;
                        await click(recover);
                        await click(context().getByRole('button', { name: /^Finish ·/ }));
                    }
                    await action(gloves(), /^Hunt · Elderwood Barkboar$/i);
                    const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
                    if (await attack().count() !== 1) throw new Error('Barkboar hunt did not expose Attack');
                    for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                        await click(attack());
                        const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                        if (await wait.count() === 1) await click(wait);
                    }
                    if (await attack().count() || (await hp()).current <= 0) throw new Error('Barkboar hunt not won in ordinary combat');
                    await equip('Field Knife');
                    await view('Journal');
                    await action(gloves(), /^Skin · Elderwood Barkboar$/i);
                    await click(context().getByRole('button', { name: /^Finish ·/ }));
                }
                if (await gloves().getByRole('button', { name: /^(Travel|Return|Go to).*Thornwall/i }).count() !== 1) throw new Error('Two Barkboar hides not acquired within eight honest hunt attempts');
            });
            await stage('glove tannery production', async () => {
                await travelTo(home, gloves);
                await view('Journal');
                const delivery = () => gloves().getByRole('button', { name: /^Deliver · Grip for the Resin Crews$/ });
                // Separate ordinary navigation attempts from the six start/finish
                // work actions, which must not be consumed by random retrace misses.
                let navigationActions = 0;
                let workActions = 0;
                function spendNavigationAction() {
                    if (navigationActions >= 30) throw new Error('Glove workshop navigation budget exhausted');
                    navigationActions++;
                }
                function spendWorkAction() {
                    if (workActions >= 6) throw new Error('Glove production work budget exhausted before delivery');
                    workActions++;
                }
                while (await delivery().count() !== 1) {
                    const finish = context().getByRole('button', { name: /^Finish ·/ });
                    const enter = context().getByRole('button', { name: /^Step inside .*\(Edrin Bale\)$/i });
                    if (await finish.count() === 1) {
                        spendWorkAction();
                        await click(finish);
                    } else if (await enter.count() === 1) {
                        spendNavigationAction();
                        await click(enter);
                    } else {
                        const next = gloves().locator('[data-opportunity-action]');
                        if (await next.count() !== 1) throw new Error('No unique glove workshop action');
                        const label = await next.innerText();
                        if (/^Start · /.test(label)) spendWorkAction();
                        else spendNavigationAction();
                        await click(next);
                    }
                }
                report.journey.gloveWorkshopActions = { navigationActions, workActions };
                await view('Character');
                if (!/Forester Grip Gloves/i.test(await page.locator('.primary-view').innerText())) throw new Error('Crafted gloves not visible');
            });
            await stage('glove delivery and reopen', async () => {
                await view('Journal');
                const leave = context().getByRole('button', { name: 'Leave', exact: true });
                if (await leave.count() === 1) await click(leave);
                await view('Craft');
                const before = await wallet();
                await view('Journal');
                await action(gloves(), /^Deliver · Grip for the Resin Crews$/);
                if (!(await gloves().innerText()).match(/credited|remembered/i)) throw new Error('Gloves delivery not credited');
                await view('Craft');
                if (await wallet() !== before + 68) throw new Error('Glove commission reward incorrect');
                await saveAndReopen();
                await view('Journal');
                if (!(await gloves().innerText()).match(/credited|remembered/i)) throw new Error('Glove credit missing after reopen');
                await view('Craft');
                if (await wallet() !== before + 68) throw new Error('Glove reward missing after reopen');
            });
            if (qa) await stage(T2B_QA_STEP, async () => {
                // Assisted raw materials only; separate actual tanning jobs create distinct provenance lots.
                for (const [id,quantity] of [['item-elderwood-barkboar-hide',5],['item-elderwood-duskcap',3],['item-elderwood-amber-resin',2]]) {
                    const command = '/dev giveitem ' + id + ' ' + quantity;
                    const input = page.locator('#omnibox-input');
                    await input.fill(command); await input.press('Enter');
                    const output = await page.locator('.activity-feed-lines').innerText();
                    if (!output.includes('QA OK: Granted ' + quantity)) throw new Error('Garment QA raw grant failed: ' + id);
                    report.journey.developerInterventions.push({phase,command,output,evidence:'ASSISTED'});
                }
                await view('Craft');
                const workshop = page.locator('[data-view-section="workshop"]');
                if (await workshop.count() === 1) await click(workshop);
                const card = name => page.locator('.craft-view .opportunity-card').filter({has: page.locator('strong').filter({hasText: new RegExp('^'+name+'$')})});
                for (let i=0;i<8;i++) {
                    const entry=card('Stitch Leather Vest');
                    if (await entry.count()!==1) throw new Error('Classified vest absent from known workshop');
                    const next=entry.locator('[data-service-action]');
                    if (await next.count()!==1) break;
                    const label=await next.innerText();
                    if (!/^(Go to|Enter|Step inside|Make your way to|Approach|Leave|Retrace your steps)/.test(label)) break;
                    await click(next);
                }
                for (const name of ['Tan Barkboar Hide with Duskcap','Tan Barkboar Hide with Duskcap','Tan Barkboar Hide with Duskcap','Cure Barkboar Hide Binding','Cure Barkboar Hide Binding','Stitch Leather Vest','Stitch Leather Trousers']) {
                    const entry=card(name);
                    if (!/Leatherworking.*Grade 2/i.test(await entry.innerText())) throw new Error('Missing garment facility classification '+name);
                    if (name==='Stitch Leather Vest' && !/2 Dusk-Tanned Barkboar Hide \(3 carried\)/i.test(await entry.innerText())) throw new Error('Combined three separately produced hide lots not displayed');
                    await action(entry,new RegExp('^Start · '+name+'$'));
                    await click(context().getByRole('button',{name:/^Finish ·/}));
                }
                await view('Character');
                if (!/Leather Vest/i.test(await page.locator('.primary-view').innerText()) || !/Leather Trousers/i.test(await page.locator('.primary-view').innerText())) throw new Error('Crafted garment outputs not visible');
                await saveAndReopen();
                await view('Character');
                if (!/Leather Trousers/i.test(await page.locator('.primary-view').innerText())) throw new Error('Crafted trousers absent after reload');
                report.journey.t2bGarments = {outcome:'PASS',scope:'QA raw material grants; ordinary production and save/reopen',separateTanningJobs:3};
            });
            if (qa) {
                const card=name=>page.locator('.craft-view .opportunity-card').filter({has:page.locator('strong').filter({hasText:name})});
                async function workshopView(){await view('Craft');const tab=page.locator('[data-view-section="workshop"]');if(await tab.count()===1) await click(tab);}
                async function doWork(name){
                    const entry=card(name);
                    if(await entry.count()!==1 || !/Grade 2/.test(await entry.innerText())) throw new Error('Classified recipe missing: '+name);
                    await action(entry,new RegExp('^Start · '+name+'$'));
                    await click(context().getByRole('button',{name:/^Finish ·/}));
                }
                async function discoveryAction(attempt){
                    // Prefer systematic observation before repeat exploration; exact labels avoid ambiguity.
                    const labels=attempt<18?['Observe','Keep Wandering','Wander']:['Keep Wandering','Wander','Observe'];
                    for(const label of labels){
                        const next=context().getByRole('button',{name:label,exact:true});
                        if(await next.count()===1 && await next.isEnabled()) return next;
                    }
                    return context().getByRole('button',{name:'Observe',exact:true});
                }
                async function approachRecipe(name){
                    for(let i=0;i<30;i++){
                        const entry=card(name);
                        if(await entry.count()===1){
                            const next=entry.locator('[data-service-action]');
                            if(await next.count()===1){
                                const label=await next.innerText();
                                if(/^Start ·/.test(label)) return;
                                if(/^(Go to|Enter|Step inside|Make your way to|Approach|Go closer to|Leave|Look for|Explore|Retrace your steps)/.test(label)){await click(next);continue;}
                            }
                        }
                        const look=await discoveryAction(i);
                        if(await look.count()===1){await click(look);continue;}
                        throw new Error('Cannot locate workshop for '+name);
                    }
                    throw new Error('Workshop search budget exhausted for '+name);
                }
                async function district(destination){
                    const leave=context().getByRole('button',{name:'Leave',exact:true});if(await leave.count()===1) await click(leave);
                    await view('World');
                    for(let i=0;i<32;i++){
                        if(await place()===destination)return;
                        const go=page.locator('.world-view').getByRole('button',{name:new RegExp('^(Follow the way into |Retrace your steps toward )'+destination+'$')});
                        if(await go.count()===1){await click(go);continue;}
                        const look=await discoveryAction(i);
                        if(await look.count()===1){await click(look);continue;}
                        throw new Error('No ordinary district discovery action for '+destination);
                    }
                    throw new Error('District search budget exhausted for '+destination);
                }
                await stage(T2C_QA_STEP, async () => {
                // Only raw ingredients are assisted. No travel, finished materials, gear or proficiency grants.
                for(const [id,quantity] of [['item-elderwood-hardwood',3],['item-elderwood-amber-resin',6],['item-elderwood-barkboar-hide',3],['item-elderwood-duskcap',2]]) {
                    const command='/dev giveitem '+id+' '+quantity;
                    const input=page.locator('#omnibox-input');
                    await input.fill(command);await input.press('Enter');
                    const output=await page.locator('.activity-feed-lines').innerText();
                    if(!output.includes('QA OK: Granted '+quantity)) throw new Error('Composite raw grant failed '+id);
                    report.journey.developerInterventions.push({phase,command,output,evidence:'ASSISTED'});
                }
                await workshopView();await approachRecipe('Cure Barkboar Hide Binding');
                for(const name of ['Cure Barkboar Hide Binding','Tan Barkboar Hide with Duskcap','Tan Barkboar Hide with Duskcap']) await doWork(name);
                // Same-day greeting and reentry must not be used to master the route.
                // On return, the discovered facility remains visible and can be retraced.
                await click(context().getByRole('button',{name:'Speak with Edrin Bale',exact:true}));
                await district('Thornwall Crownward');await workshopView();await approachRecipe('Seal Elderwood Hardwood Board');
                for(const name of ['Seal Elderwood Hardwood Board','Seal Elderwood Hardwood Board','Seal Elderwood Hardwood Board','Cook Amber Resin Pitch','Assemble Elderwood Trail Repair Bundle',"Shape Hunter's Timber Bracer"]) await doWork(name);
                await district(home);await workshopView();
                if(await card('Craft Waywarden Weather Mantle').count()!==1) throw new Error('Previously discovered Southgate Tannery not retained on return');
                await approachRecipe('Craft Waywarden Weather Mantle');await doWork('Craft Waywarden Weather Mantle');
                await view('Character');
                if(!/Waywarden Weather Mantle/.test(await page.locator('.primary-view').innerText()) || !/Hunter's Timber Bracer/.test(await page.locator('.primary-view').innerText()))throw new Error('Composite gear missing');
                await saveAndReopen();await view('Character');
                if(!/Waywarden Weather Mantle/.test(await page.locator('.primary-view').innerText()))throw new Error('Mantle missing after reopen');
                report.journey.t2cComposite={outcome:'PASS',scope:'QA raw grants, real district crossings, uncertain return and ten timed production jobs'};
                });
            }
        }
    } finally {
        report.journey.actionCount = report.journey.actions.length;
    }
}
));
                if (!/credited|remembered/i.test(await contract().innerText())) throw new Error('Marrowleaf delivery not credited');
                if (await characterWallet() !== 24 || await quantity('Marrowleaf') !== 0) throw new Error('Commission reward or consumed ingredients inconsistent');
                proof.commissionCoin = 24;
            });
            await stage('earn and purchase fishing rod', async () => {
                await reachVenue(/Regional vendor for Starfen goods|Pelu Senn/i);
                for (let i = 0; i < 24; i++) {
                    const browse = context().getByRole('button', { name: /^Browse wares with / });
                    if (await browse.count() === 1 && await browse.isEnabled()) { await click(browse); break; }
                    await waitHour();
                    if (i === 23) throw new Error('Merchant schedule never opened within one fictional day');
                }
                await craftSection('trade');
                if (!/Canal Ward Regional Goods/.test(await tradeSection().innerText())) throw new Error('Wrong merchant storefront');
                const rodCard = tradeSection().locator('.nearby-card').filter({ has: page.locator('strong').filter({ hasText: /^Marsh Fishing Rod$/ }) });
                if (await rodCard.count() !== 1 || !/105 Coin/.test(await rodCard.innerText()) ||
                    await rodCard.getByRole('button', { name: 'Buy · Marsh Fishing Rod', exact: true }).count()) throw new Error('Rod should cost 105 Coin and initially be unaffordable');
                for (let i = 0; i < 21; i++) {
                    const sale = tradeSection().getByRole('button', { name: 'Sell 1 · Bluekelp', exact: true });
                    if (!await sale.count()) throw new Error('No visible Bluekelp sale at unit ' + i);
                    const price = (await sale.first().locator('..').innerText()).match(/(\d+) Coin each/i);
                    if (!price || Number(price[1]) !== 4) throw new Error('Expected existing 4 Coin Bluekelp price');
                    const before = await wallet();
                    await click(sale.first());
                    if (await wallet() !== before + 4) throw new Error('Sale did not credit displayed price');
                    proof.sales.push({ before, after: before + 4, unitPrice: 4 });
                }
                if (await wallet() !== 108) throw new Error('Expected 108 earned Coin');
                await click(rodCard.getByRole('button', { name: 'Buy · Marsh Fishing Rod', exact: true }));
                if (await wallet() !== 3) throw new Error('Rod purchase did not debit 105 Coin');
                proof.purchaseCoin = 105;
                if (await quantity(rodName) !== 1 || await quantity('Bluekelp') !== 1) throw new Error('Purchased rod or reserved ingredient missing');
                // Keep the sickle equipped for the existing ordinary outward livelihood lead.
                await leave();
            });
            await stage('return to fishing grounds', async () => {
                await outbound();
                await view('Journal');
                if (await field('Silverfin Shallows').getByRole('button', { name: /^Fish ·/ }).count()) throw new Error('Carrying rod alone opened fishing');
                await equip(rodName);
                if (await quantity(rodName) !== 0) throw new Error('Equipped rod still appears as carried stock');
            });
            await stage('fish and reopen active work', async () => {
                await view('Journal');
                const fish = field('Silverfin Shallows');
                for (let i = 0; i < 24; i++) {
                    const next = fish.getByRole('button', { name: 'Fish · Silverfin Shallows', exact: true });
                    if (await next.count() === 1 && await next.isEnabled()) { await click(next); break; }
                    if (await fish.count() !== 1 || !/not currently active|not have enough recoverable units/i.test(await fish.innerText())) throw new Error('Unexpected fishing blocker: ' + (await fish.count() ? await fish.innerText() : 'missing card'));
                    await waitHour();
                    if (i === 23) throw new Error('Fishing conditions never opened within one fictional day');
                }
                if (!/livelihood · active/i.test(await fish.innerText())) throw new Error('Fishing work not active');
                if (await quantity('Starfen Silverfin') !== 0) throw new Error('Fish granted before work completion');
                await saveAndReopen();
                await view('Journal');
                if (!/livelihood · active/i.test(await fish.innerText())) throw new Error('Fishing activity not retained on reopen');
                if (await quantity('Starfen Silverfin') !== 0) throw new Error('Reopen granted premature fish');
                await finishWork();
                if (await quantity('Starfen Silverfin') !== 1) throw new Error('Expected exactly one natural catch');
                proof.activeFishingReopened = true;
                proof.caughtSilverfin = 1;
            });
            await stage('return to culinary guild', async () => {
                await returnHome();
                await reachVenue(/Culinary guild merchant|Tavi Meren/i);
                await assertScene('venue');
            });
            await stage('cook broth', async () => {
                await craftSection('workshop');
                const recipe = page.locator('.craft-view .opportunity-card').filter({ has: page.locator('strong').filter({ hasText: /^Cook Bluekelp Silverfin Broth$/ }) });
                if (await recipe.count() !== 1 || !/1 Bluekelp \(1 carried\)/.test(await recipe.innerText()) ||
                    !/1 Starfen Silverfin \(1 carried\)/.test(await recipe.innerText())) throw new Error('Actual ingredient counts not visible at kitchen');
                await action(recipe, new RegExp('^Start · ' + recipeName + '
        if (thornwall) {
            await stage('gather sweetroot', async () => {
                await view('Journal');
                await action(contract(), /^Forage · Sweetroot Patch$/);
                await assertScene('activity');
                if (!(await contract().innerText()).match(/commitment · active/i)) throw new Error('Active Sweetroot gathering not reflected in commitment');
                await click(context().getByRole('button', { name: /^Finish ·.*Sweetroot Patch/i }));
                const details = contract().locator('details.opportunity-details');
                if (await details.count() === 1 && await details.getAttribute('open') === null) await details.locator('summary').click();
                if (!(await contract().innerText()).includes('✓ Carry 2 Elderwood Sweetroot')) throw new Error('Sweetroot delivery requirement not met');
                await view('Character');
                if (!(await page.locator('.primary-view').innerText()).match(/Elderwood Sweetroot/i)) throw new Error('Sweetroot not visible in inventory');
            });
            await stage('return journey', () => travelTo(home));
        } else {
        await stage('field encounter and recovery', async () => {
            await view('Journal');
            await action(byCategory('training'), /Seek a manageable field encounter/i);
            await assertScene('combat');
            const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
            if (await attack().count() !== 1) throw new Error('Encounter did not expose Attack');
            for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                await click(attack());
                const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                if (await wait.count() === 1) await click(wait);
            }
            if (await attack().count()) throw new Error('Encounter still active after combat action budget');
            const recover = byCategory('recovery').getByRole('button', { name: /^(Recover from defeat|Rest in safety|Catch your breath)$/i });
            if (await recover.count() === 1) {
                await click(recover);
                await click(context().getByRole('button', { name: /^Finish ·/ }));
            }
            if (await place() !== 'South Redstone Reach') throw new Error('Combat recovery returned character to another locality; field return not attempted in this scenario');
        });
        await stage('gather copper', async () => {
            await view('Journal');
            await action(byCategory('livelihood'), /^Mine .*copper ore/i);
            await assertScene('activity');
            await click(context().getByRole('button', { name: /^Finish ·/ }));
            await view('Character');
            if (!(await page.locator('.primary-view').innerText()).match(/Redstone Copper Ore/i)) throw new Error('Copper ore not visible in carried items after work');
        });
        await stage('return journey', () => travelTo('Brasshaven Market Ring'));
        await stage('forge production', async () => {
            await view('Journal');
            for (let i = 0; i < 8; i++) {
                const work = byCategory('livelihood');
                if ((await work.innerText()).match(/livelihood · complete/i)) break;
                if (await context().getByRole('button', { name: 'Leave', exact: true }).count() === 1) await assertScene('venue');
                const next = work.locator('[data-opportunity-action]');
                if (await context().getByRole('button', { name: /^Finish ·/ }).count() === 1) await click(context().getByRole('button', { name: /^Finish ·/ }));
                else if (await next.count() === 1) await click(next);
                else throw new Error('Forge opportunity lacks one actionable next step');
                if (i === 7) throw new Error('Forge work did not complete within action budget');
            }
            await view('Character');
            if (!(await page.locator('.primary-view').innerText()).match(/Redstone Copper Ingot/i)) throw new Error('Copper ingot not visible after smelting');
            await view('Craft');
            const productionTab = page.locator('[data-view-section="workshop"]');
            if (await productionTab.count() === 1) await click(productionTab);
            const setting = page.locator('.craft-view .opportunity-card').filter({ hasText: 'Shape Silver Settings' });
            // Inspect actual known studio requirements without seeding materials or bypassing ordinary work.
            if (await setting.count() !== 1 || !/Jewelcraft.*Grade 3.*Precision setting/i.test(await setting.innerText())) throw new Error('T1 studio recipe requirements not visible');
            report.journey.t1StudioPresentation = 'PASS';
        });
        }
        if (wireTrade) {
            const name = 'Draw Copper Wire';
            const card = () => page.locator('.craft-view .opportunity-card').filter({has:page.locator('strong').filter({hasText:name})});
            const tradeSection = () => page.locator('.primary-view section[aria-labelledby="craft-trade-heading"]');
            let afterSale;
            let merchant;
            async function workshopView() {
                await view('Craft');
                const tab=page.locator('[data-view-section="workshop"]');
                if(await tab.count()===1 && await tab.getAttribute('aria-pressed')!=='true') await click(tab);
            }
            async function tradeView() {
                await view('Craft');
                const tab=page.locator('[data-view-section="trade"]');
                if(await tab.count()===1 && await tab.getAttribute('aria-pressed')!=='true') await click(tab);
            }
            async function wallet() {
                const match=(await page.locator('.primary-view').innerText()).match(/(\d+) Coin on hand/i);
                if(!match) throw new Error('Visible settlement wallet unavailable');
                return Number(match[1]);
            }
            async function wireQuantity(quantity) {
                await view('Character');
                const text=await page.locator('.primary-view').innerText();
                if(!new RegExp('Drawn Copper Wire\\s+'+quantity+' · material').test(text)) throw new Error('Expected carried Drawn Copper Wire: '+quantity);
                if(/Redstone Copper Ingot/.test(text)) throw new Error('Consumed copper ingot still carried');
            }
            await stage('draw copper wire',async()=>{
                await assertScene('venue');await workshopView();
                if(await card().count()!==1 || !/Smithing.*Copper.*Grade 3.*Wire drawing.*Market Ring Fine-Metal Studio/i.test(await card().innerText())) throw new Error('Classified wire drawing card unavailable at Selka');
                if(!(await card().innerText()).includes('1 Redstone Copper Ingot (1 carried)')) throw new Error('Natural smelt did not supply wire ingot');
                await action(card(),/^Start · Draw Copper Wire$/);
                if(!(await card().getAttribute('class')).split(/\s+/).includes('status-active')) throw new Error('Wire work not active');
                await click(context().getByRole('button',{name:/^Finish ·/}));
                if((await card().getAttribute('class')).split(/\s+/).includes('status-active')) throw new Error('Wire work still active');
                await wireQuantity(2);
            });
            await stage('wire market sale',async()=>{
                const leave=context().getByRole('button',{name:'Leave',exact:true});
                if(await leave.count()===1) await click(leave);
                await tradeView();
                const shopName=/Market Ring (Toolworks|General Goods|Armorer)/;
                for(let i=0;i<24;i++){
                    const section=tradeSection();
                    if(await section.count()===1 && shopName.test(await section.innerText()) && await section.getByRole('button',{name:'Sell 1 · Drawn Copper Wire',exact:true}).count()===1) break;
                    const shop=context().getByRole('button',{name:/^Browse wares with (Tessa Rook|Mae Oris|Dessa Rivet)$/});
                    if(await shop.count()===1){await click(shop);continue;}
                    const visit=page.locator('.primary-view').getByRole('button',{name:/^(Approach|Retrace your steps toward) (Tessa Rook|Mae Oris|Dessa Rivet)$/});
                    if(await visit.count()){await click(visit.first());continue;}
                    const approach=context().getByRole('button',{name:/^(Approach|Speak with|Go to|Enter) (Tessa Rook|Mae Oris|Dessa Rivet)$/});
                    if(await approach.count()){await click(approach.first());continue;}
                    let advanced=false;
                    for(const label of ['Leave','Observe','Keep Wandering','Wander']){
                        const next=context().getByRole('button',{name:label,exact:true});
                        if(await next.count()===1 && await next.isEnabled()){await click(next);advanced=true;break;}
                    }
                    if(!advanced) throw new Error('No ordinary merchant discovery action');
                }
                const text=await tradeSection().innerText();
                merchant=text.match(shopName)?.[0];
                if(!merchant) throw new Error('Market Ring merchant discovery budget exhausted');
                const sale=tradeSection().locator('.nearby-card').filter({has:page.getByRole('button',{name:'Sell 1 · Drawn Copper Wire',exact:true})});
                if(await sale.count()!==1 || !/16 Coin each/.test(await sale.innerText())) throw new Error('Expected 16 Coin wire sale offer');
                const before=await wallet();
                if(before!==0) throw new Error('Wildlife encounter must not create Coin before wire sale');
                await click(sale.getByRole('button',{name:'Sell 1 · Drawn Copper Wire',exact:true}));
                afterSale=await wallet();if(afterSale!==before+16) throw new Error('Wire sale did not credit 16 Coin');
                report.journey.wireSale={merchant,before,afterSale,unitPrice:16,quantitySold:1};
                await wireQuantity(1);
            });
            await stage('wire trade save and reopen',async()=>{
                await saveAndReopen();await wireQuantity(1);
                if(!(await page.locator('.primary-view').innerText()).toLowerCase().includes('gear & training · '+afterSale+' coin')) throw new Error('Wire sale wallet not retained');
                await view('Journal');
                if((await contract().innerText()).match(/credited|remembered/i)) throw new Error('Wire route unexpectedly delivered the copper commission');
                if(report.journey.developerInterventions.length) throw new Error('Unassisted wire journey used developer interventions');
                report.journey.t2eWireTrade={outcome:'PASS',scope:'Natural copper mining, smelt, draw, one market sale and save/reopen',merchant,remainingWire:1,afterSale,developerInterventions:0,provenance:'Verified separately by E2'};
            });
            return;
        }
        await stage('deliver commitment', async () => {
            await view('Journal');
            await action(contract(), new RegExp('^Deliver · ' + contractName + '$'));
            if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Delivery did not show credited or remembered consequence');
        });
        await stage('save progress and reopen', async () => {
            await saveAndReopen();
            await view('Journal');
            if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Credited commitment not retained after reopening');
            await click(page.locator('[data-journal-section="chronicle"]'));
            if (!(await page.locator('.chronicle-list').innerText()).includes(contractName)) throw new Error('Completed commission missing from reopened Chronicle');
            await click(page.locator('[data-journal-section="all"]'));
        });
        if (basicHunt) {
            const hunt = report.journey.basicHunt = {
                outcome: 'NOT COMPLETE', species: 'Brush Hare', maxAttempts: 6,
                attempts: [], developerInterventions: 0,
                provenanceEvidence: 'Read-only inspection of ordinary disposable character save after UI Save/reopen; never used to drive progression.',
            };
            let previousAudit = null;
            const skinAction = /^Skin · Brush Hare$/i;
            const populationId = 'population-west-elderwood-brush-hare';
            const expectedSource = 'enemy-brush-hare';
            const hideId = 'wild-rabbit-hide';
            const feed = () => page.locator('.activity-feed-lines').innerText();
            async function playerCommand(command) {
                const input = page.locator('#omnibox-input');
                if (!await input.isVisible() || !await input.isEnabled()) throw new Error('Ordinary command input unavailable');
                report.journey.actions.push({ phase, label: command, before: await place() });
                await input.fill(command);
                await input.press('Enter');
                await observe('after ' + command);
            }
            async function inventoryHasHide() {
                await view('Character');
                // Keep the All section selected so later equip actions retain their normal controls.
                const text = await page.locator('.primary-view').innerText();
                const count = [...text.matchAll(/Wild Rabbit Hide\s+(\d+) · material/gi)]
                    .reduce((sum, match) => sum + Number(match[1]), 0);
                if (count > 1) throw new Error('More than one recovered hide visible');
                return count === 1;
            }
            async function restToFull() {
                await view('Journal');
                // Field rest restores 40% of missing HP, rounded up, so five
                // rests need not fully recover a badly wounded character.
                for (let rest = 0; rest < 10 && (await hp()).current < (await hp()).max; rest++) {
                    const before = await hp();
                    const recover = byCategory('recovery').getByRole('button', { name: /^Catch your breath$/i });
                    if (await recover.count() !== 1) throw new Error('Ordinary recovery unavailable for another hunt');
                    await click(recover);
                    await click(context().getByRole('button', { name: /^Finish ·/ }));
                    if ((await hp()).current <= before.current) throw new Error('Ordinary recovery failed to restore HP');
                }
                const health = await hp();
                if (health.current < health.max) throw new Error('Hunt rest budget exhausted');
            }
            // Only the already-saved disposable record is read, after normal UI save/reopen.
            // Do not write storage, consume RNG, change state, call a game API or use this
            // evidence to select player actions. Return only audit fields, not account data.
            async function inspectSavedHunt(expectedAttempts, yielded) {
                const raw = await page.evaluate(() => localStorage.getItem('hearthHorizonAccounts'));
                function decode(value) {
                    if (typeof value !== 'string' || !value.startsWith('base64-json-v1:')) throw new Error('Unexpected disposable save encoding');
                    return JSON.parse(Buffer.from(value.slice('base64-json-v1:'.length), 'base64').toString('utf8'));
                }
                const account = decode(raw);
                if (account.accounts.length !== 1 || account.accounts[0].characters.length !== 1) throw new Error('Hunt audit requires one disposable character');
                const state = decode(account.accounts[0].characters[0].encodedState);
                const bodies = state.resourceOpportunities.records.filter(entry => entry.sourceEnemyId === expectedSource);
                const ids = bodies.map(entry => entry.id);
                if (bodies.length !== expectedAttempts || new Set(ids).size !== ids.length ||
                    bodies.some(entry => entry.placeId !== 'west-elderwood' || entry.status !== 'exhausted' ||
                        !entry.actions.some(action => action.id === 'skin' && action.status === 'completed'))) {
                    throw new Error('Saved body recovery count, origin or exhausted ownership inconsistent');
                }
                const battle = state.activeBattle;
                if (battle?.phase !== 'victory' || battle.source !== 'population' ||
                    battle.sourcePopulationId !== populationId || battle.sourcePopulationConsumed !== true ||
                    battle.rewards?.resolved !== true || battle.rewards.coin !== 0 ||
                    battle.rewards.populationConsumption?.populationId !== populationId ||
                    battle.rewards.resourceOpportunities?.length !== 1 ||
                    battle.rewards.resourceOpportunities[0].id !== ids.at(-1)) {
                    throw new Error('Saved population victory or exactly-once body creation evidence inconsistent');
                }
                const hides = state.player.inventoryState.containers.inventory.items.filter(item => item.id === hideId);
                const quantity = hides.reduce((sum, item) => sum + item.quantity, 0);
                if (quantity !== Number(yielded) || state.player.wallet.coin !== 20) throw new Error('Saved hide quantity or wildlife cash inconsistent');
                if (yielded && !hides.some(item => item.provenance?.some(source =>
                    source.type === 'body' && source.sourceId === expectedSource &&
                    source.placeId === 'west-elderwood' && source.action === 'skin' &&
                    source.data?.opportunityId === ids.at(-1)))) {
                    throw new Error('Recovered hide lacks matching saved body provenance');
                }
                return { bodyIds: ids, hideQuantity: quantity, walletCoin: state.player.wallet.coin,
                    populationId, populationRemaining: battle.rewards.populationConsumption.remaining,
                    provenance: hides.flatMap(item => item.provenance ?? []) };
            }
            await stage('basic hunt preparation', async () => {
                await equip('Leather Vest');
                await equip('Bronze Sword');
                if (await inventoryHasHide()) throw new Error('Fresh hunt already has a hide');
                await travelTo(destination, () => byCategory('training'));
                await restToFull();
            });
            await stage('basic hare hunt and material recovery', async () => {
                for (let attempt = 1; attempt <= hunt.maxAttempts; attempt++) {
                    if (attempt > 1) {
                        await restToFull();
                        await equip('Bronze Sword');
                    }
                    await view('Journal');
                    // Public gameplay slash commands are ordinary player input, not dev or console injection.
                    await playerCommand('/wildlife');
                    if (!/Brush Hare[^\n]*available/i.test(await feed())) throw new Error('No available local hare population visible');
                    await playerCommand('/hunt Brush Hare');
                    await assertScene('combat');
                    const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
                    if (await attack().count() !== 1) throw new Error('Hare hunt did not expose Attack');
                    for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                        await click(attack());
                        const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                        if (await wait.count() === 1) await click(wait);
                    }
                    if (await attack().count() || (await hp()).current <= 0 || !/Battle ended: victory/i.test(await feed())) {
                        throw new Error('Basic hare hunt did not end in ordinary victory');
                    }
                    if (await inventoryHasHide()) throw new Error('Victory granted hide before physical recovery');
                    await equip('Field Knife');
                    await view('Journal');
                    const body = cards().filter({ has: page.getByRole('button', { name: skinAction }) });
                    await action(body, skinAction);
                    await click(context().getByRole('button', { name: /^Finish ·/ }));
                    const completion = await feed();
                    const yielded = await inventoryHasHide();
                    if (!/Recovery work completed/i.test(completion)) throw new Error('Hare recovery completion not visible');
                    if (!yielded && !/no usable material was recovered/i.test(completion)) throw new Error('No hide and no visible no-yield explanation');
                    await view('Journal');
                    if (await cards().getByRole('button', { name: skinAction }).count()) throw new Error('Exhausted hare offers a repeat skin action');
                    await saveAndReopen();
                    if (await inventoryHasHide() !== yielded) throw new Error('Hare hide inventory did not persist after reopen');
                    const audit = await inspectSavedHunt(attempt, yielded);
                    previousAudit = audit;
                    hunt.attempts.push({ attempt, outcome: yielded ? 'YIELD' : 'NO YIELD', ...audit });
                    if (yielded) return;
                }
                hunt.outcome = 'NO YIELD WITHIN BUDGET';
                throw new Error('No usable hare hide within six honest population hunts; not a guaranteed drop or a diagnosed combat defect');
            });
            await stage('basic hunt save and reopen', async () => {
                await view('Journal');
                if (await cards().getByRole('button', { name: skinAction }).count()) throw new Error('Reopened body still offers duplicate recovery');
                await saveAndReopen();
                if (!await inventoryHasHide()) throw new Error('Recovered raw hide missing after second reopen');
                const audit = await inspectSavedHunt(hunt.attempts.length, true);
                if (JSON.stringify(audit) !== JSON.stringify(previousAudit)) throw new Error('Second reopen changed recovery evidence');
                hunt.outcome = 'PASS';
                hunt.retained = audit;
            });
            return;
        }
        if (thornwall) {
            const supplier = () => cards().filter({ hasText: /Find Nessa Woodmere|Nessa Woodmere is a known local supplier/ });
            const gloves = () => cards().filter({ hasText: 'Grip for the Resin Crews' });
            async function assertAcceptedGloves() {
                const card = gloves();
                if (await card.count() !== 1 || await card.getByRole('button', { name: /^Accept · Grip for the Resin Crews$/ }).count() || !(await card.innerText()).match(/commitment · (active|ready|available|blocked)/i)) throw new Error('Gloves commission not retained as accepted and unfinished');
                const details = card.locator('details.opportunity-details');
                if (await details.count() === 1 && await details.getAttribute('open') === null) await details.locator('summary').click();
                if (!(await card.innerText()).includes('Commitment accepted')) throw new Error('Gloves acceptance requirement missing');
            }
            await stage('post-save field encounter', async () => {
                await equip('Leather Vest');
                await equip('Bronze Sword');
                await travelTo(destination, () => byCategory('training'));
                await action(byCategory('training'), /^Seek a manageable field encounter$/i);
                await assertScene('combat');
                const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
                if (await attack().count() !== 1) throw new Error('Encounter did not expose Attack');
                for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                    await click(attack());
                    const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                    if (await wait.count() === 1) await click(wait);
                }
                if (await attack().count()) throw new Error('Encounter still active after combat action budget');
                if (!/Battle ended: victory/i.test(await page.locator('.activity-feed-lines').innerText())) throw new Error('Thornwall encounter did not end in visible victory');
                const injured = await hp();
                if (injured.current >= injured.max) throw new Error('Victory did not leave a testable injury');
            });
            await stage('post-victory equipment and harvesting', async () => {
                await equip('Field Knife');
                await view('Journal');
                const body = cards().filter({ hasText: 'Recover useful material from Brush Hare' });
                await action(body, /^Skin · Brush Hare$/i);
                await click(context().getByRole('button', { name: /^Finish ·/ }));
                if (!/Recovery work completed/i.test(await page.locator('.activity-feed-lines').innerText())) throw new Error('Skinning completion not visible');
            });
            await stage('field health recovery', async () => {
                const before = await hp();
                await action(cards().filter({ hasText: 'Catch your breath' }), /^Catch your breath$/i);
                await assertScene('activity');
                await click(context().getByRole('button', { name: /^Finish ·/ }));
                const after = await hp();
                if (!(after.current > before.current && after.current <= after.max)) throw new Error('Field recovery did not restore HP');
            });
            await stage('gather resin and return', async () => {
                await action(byCategory('livelihood'), /^Forage at Amber Resin Grove$/i);
                await click(context().getByRole('button', { name: /^Finish ·/ }));
                await view('Character');
                if (!/Amber Resin/i.test(await page.locator('.primary-view').innerText())) throw new Error('Resin not visible in inventory');
                await travelTo(home, supplier);
            });
            await stage('supplier commitment', async () => {
                for (let i = 0; i < 8; i++) {
                    await view('Journal');
                    if (await gloves().getByRole('button', { name: /^Accept · Grip for the Resin Crews$/ }).count() === 1) break;
                    const button = supplier().locator('[data-opportunity-action]');
                    if (await button.count() !== 1) throw new Error('No unique supplier discovery action');
                    await click(button);
                }
                // The final permitted supplier interaction may open Craft.
                // Return to Journal before checking the resulting commission,
                // including when discovery consumed the entire action budget.
                await view('Journal');
                await action(gloves(), /^Accept · Grip for the Resin Crews$/);
                await assertAcceptedGloves();
            });
            await stage('post-combat save and reopen', async () => {
                await view('Craft');
                const wallet = await page.locator('.primary-view').innerText();
                if (!/20 Coin on hand/i.test(wallet)) throw new Error('Expected credited delivery without wildlife cash: 20 Coin');
                const previousLocation = await place();
                const previousTime = await page.locator('.time-status').innerText();
                const previousHp = await hp();
                await saveAndReopen();
                if (await place() !== previousLocation || await page.locator('.time-status').innerText() !== previousTime) throw new Error('Location or time did not persist after combat');
                if (JSON.stringify(await hp()) !== JSON.stringify(previousHp)) throw new Error('HP did not persist after combat and recovery');
                await view('Craft');
                if (!/20 Coin on hand/i.test(await page.locator('.primary-view').innerText())) throw new Error('Wallet did not persist after combat');
                await view('Character');
                const character = await page.locator('.primary-view').innerText();
                if (!/Amber Resin/i.test(character) || !/Field Knife/i.test(character)) throw new Error('Post-combat materials or equipment missing after reopen');
                await view('Journal');
                if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Sweetroot commitment continuity did not persist after combat');
                await assertAcceptedGloves();
            });
            let tradeWallet = null;
            const tradeSection = () => page.locator('.primary-view section[aria-labelledby="craft-trade-heading"]');
            async function wallet() {
                const match = (await page.locator('.primary-view').innerText()).match(/(\d+) Coin on hand/i);
                if (!match) throw new Error('Visible settlement wallet unavailable');
                return Number(match[1]);
            }
            await stage('merchant purchase and sale', async () => {
                await assertScene('venue');
                await click(context().getByRole('button', { name: 'Browse wares with Nessa Woodmere', exact: true }));
                if (!(await nav('Craft').getAttribute('class')).split(/\s+/).includes('selected')) throw new Error('Shop did not open Craft/Trade');
                if (!(await tradeSection().innerText()).includes('Elderwood Field Supplies')) throw new Error('Nessa storefront unavailable');
                const before = await wallet();
                if (before !== 20) throw new Error('Expected 20 Coin before shopping');
                const water = tradeSection().locator('.nearby-card').filter({ has: page.getByRole('button', { name: 'Buy · Flask of Water', exact: true }) });
                if (!(await water.innerText()).includes('8 Coin')) throw new Error('Water price unavailable');
                await click(water.getByRole('button', { name: 'Buy · Flask of Water', exact: true }));
                if (await wallet() !== before - 8) throw new Error('Purchase did not debit wallet');
                const resin = tradeSection().locator('.nearby-card').filter({ has: page.getByRole('button', { name: 'Sell 1 · Amber Resin', exact: true }) });
                const price = (await resin.innerText()).match(/(\d+) Coin each/i);
                if (!price || Number(price[1]) <= 0) throw new Error('Visible resin sale price unavailable');
                await click(resin.getByRole('button', { name: 'Sell 1 · Amber Resin', exact: true }));
                tradeWallet = before - 8 + Number(price[1]);
                if (await wallet() !== tradeWallet) throw new Error('Sale did not credit displayed price');
                await view('Character');
                const character = await page.locator('.primary-view').innerText();
                if (!character.toLowerCase().includes('gear & training · ' + tradeWallet + ' coin') || !character.includes('Flask of Water') || character.includes('Amber Resin')) throw new Error('Character wallet or inventory inconsistent after trade');
            });
            await stage('trade save and reopen', async () => {
                await saveAndReopen();
                await view('Character');
                const character = await page.locator('.primary-view').innerText();
                if (!character.toLowerCase().includes('gear & training · ' + tradeWallet + ' coin') || !character.includes('Flask of Water') || character.includes('Amber Resin')) throw new Error('Trade state did not persist');
                await view('Craft');
                if (await wallet() !== tradeWallet) throw new Error('Settlement wallet inconsistent after trade reload');
                await view('Journal');
                if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Sweetroot commitment continuity did not persist after trading');
                await assertAcceptedGloves();
            });

            await stage('glove field materials', async () => {
                await view('Journal');
                const leave = context().getByRole('button', { name: 'Leave', exact: true });
                if (await leave.count() === 1) await click(leave);
                await travelTo(destination, gloves);
                for (const source of ['Amber Resin Grove', 'Duskcap Ring']) {
                    if (source === 'Duskcap Ring') {
                        for (let i = 0; i < 24; i++) {
                            const wait = gloves().getByRole('button', { name: /^Wait · / });
                            if (await wait.count() !== 1) break;
                            if (!(await gloves().innerText()).includes('18:00–24:00')) throw new Error('Duskcap schedule not visible');
                            const before = await page.locator('.time-status').innerText();
                            await click(wait);
                            if (await page.locator('.time-status').innerText() === before) throw new Error('Ordinary wait did not advance the world clock');
                        }
                    }
                    await action(gloves(), new RegExp('^Forage · ' + source + '$', 'i'));
                    await click(context().getByRole('button', { name: /^Finish ·/ }));
                }
                await view('Character');
                if (!/Amber Resin/i.test(await page.locator('.primary-view').innerText()) || !/Duskcap/i.test(await page.locator('.primary-view').innerText())) throw new Error('Glove field ingredients not visible');
            });
            await stage('glove Barkboar hunting', async () => {
                await view('Journal');
                if (trade) {
                    const tradeLead = () => cards().filter({ hasText: 'Purchase Barkboar hides' });
                    // Five surplus lots cover both hides without wildlife cash; reserve one for production.
                    for (let i = 0; i < 5; i++) {
                        await action(byCategory('livelihood'), /^Forage at Amber Resin Grove$/i);
                        await click(context().getByRole('button', { name: /^Finish ·/ }));
                    }
                    await travelTo(home, tradeLead);
                    for (let i = 0; i < 24; i++) {
                        if (await context().getByRole('button', { name: 'Browse wares with Nessa Woodmere', exact: true }).count() === 1) break;
                        const next = tradeLead().locator('[data-opportunity-action]');
                        if (await next.count() !== 1) throw new Error('Hide trade lacks a visible route to Nessa');
                        await click(next);
                    }
                    await click(context().getByRole('button', { name: 'Browse wares with Nessa Woodmere', exact: true }));
                    const beforeSales = await wallet();
                    for (let i = 0; i < 5; i++) {
                        // Distinct harvest timestamps preserve distinct provenance stacks; sell one displayed lot at a time.
                        const lots = tradeSection().getByRole('button', { name: 'Sell 1 · Amber Resin', exact: true });
                        if (await lots.count() < 2) throw new Error('No surplus resin lot to sell while retaining one for production');
                        await click(lots.first());
                    }
                    const beforePurchase = await wallet();
                    if (beforePurchase !== beforeSales + 25 || beforePurchase < 40) throw new Error('Earned resin sale proceeds insufficient for hides');
                    for (let i = 0; i < 2; i++) await click(tradeSection().getByRole('button', { name: 'Buy · Barkboar Hide', exact: true }));
                    if (await wallet() !== beforePurchase - 40) throw new Error('Hide purchases did not debit 40 Coin');
                    report.journey.hideTrade = { earned: 25, paid: 40, beforeSales, beforePurchase, afterPurchase: await wallet(), developerInterventions: 0 };
                    await view('Character');
                    if (!/Barkboar Hide/i.test(await page.locator('.primary-view').innerText()) || !/Amber Resin/i.test(await page.locator('.primary-view').innerText())) throw new Error('Purchased hides or reserved resin missing');
                    await saveAndReopen();
                    await view('Craft');
                    if (await wallet() !== beforePurchase - 40) throw new Error('Hide purchase wallet not retained');
                    return;
                }
                if (qa) {
                    const command = '/dev giveitem item-elderwood-barkboar-hide 2';
                    const input = page.locator('#omnibox-input');
                    await input.fill(command);
                    await input.press('Enter');
                    const output = await page.locator('.activity-feed-lines').innerText();
                    if (!/QA OK: Granted 2/.test(output)) throw new Error('QA hide grant not confirmed: ' + output);
                    report.journey.developerInterventions.push({ phase, command, output, evidence: 'ASSISTED' });
                    if (await gloves().getByRole('button', { name: /^(Travel|Return|Go to).*Thornwall/i }).count() !== 1) throw new Error('Granted hides did not unlock normal tannery route');
                    return;
                }
                for (let attempt = 0; attempt < 8; attempt++) {
                    if (await gloves().getByRole('button', { name: /^(Travel|Return|Go to).*Thornwall/i }).count() === 1) return;
                    await equip('Bronze Sword');
                    await view('Journal');
                    // Ordinary field recovery is deliberate and costs simulation time.
                    for (let rest = 0; rest < 5; rest++) {
                        const health = await hp();
                        if (health.current >= health.max) break;
                        const recover = byCategory('recovery').getByRole('button', { name: /^Catch your breath$/i });
                        if (await recover.count() !== 1) break;
                        await click(recover);
                        await click(context().getByRole('button', { name: /^Finish ·/ }));
                    }
                    await action(gloves(), /^Hunt · Elderwood Barkboar$/i);
                    const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
                    if (await attack().count() !== 1) throw new Error('Barkboar hunt did not expose Attack');
                    for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                        await click(attack());
                        const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                        if (await wait.count() === 1) await click(wait);
                    }
                    if (await attack().count() || (await hp()).current <= 0) throw new Error('Barkboar hunt not won in ordinary combat');
                    await equip('Field Knife');
                    await view('Journal');
                    await action(gloves(), /^Skin · Elderwood Barkboar$/i);
                    await click(context().getByRole('button', { name: /^Finish ·/ }));
                }
                if (await gloves().getByRole('button', { name: /^(Travel|Return|Go to).*Thornwall/i }).count() !== 1) throw new Error('Two Barkboar hides not acquired within eight honest hunt attempts');
            });
            await stage('glove tannery production', async () => {
                await travelTo(home, gloves);
                await view('Journal');
                const delivery = () => gloves().getByRole('button', { name: /^Deliver · Grip for the Resin Crews$/ });
                // Separate ordinary navigation attempts from the six start/finish
                // work actions, which must not be consumed by random retrace misses.
                let navigationActions = 0;
                let workActions = 0;
                function spendNavigationAction() {
                    if (navigationActions >= 30) throw new Error('Glove workshop navigation budget exhausted');
                    navigationActions++;
                }
                function spendWorkAction() {
                    if (workActions >= 6) throw new Error('Glove production work budget exhausted before delivery');
                    workActions++;
                }
                while (await delivery().count() !== 1) {
                    const finish = context().getByRole('button', { name: /^Finish ·/ });
                    const enter = context().getByRole('button', { name: /^Step inside .*\(Edrin Bale\)$/i });
                    if (await finish.count() === 1) {
                        spendWorkAction();
                        await click(finish);
                    } else if (await enter.count() === 1) {
                        spendNavigationAction();
                        await click(enter);
                    } else {
                        const next = gloves().locator('[data-opportunity-action]');
                        if (await next.count() !== 1) throw new Error('No unique glove workshop action');
                        const label = await next.innerText();
                        if (/^Start · /.test(label)) spendWorkAction();
                        else spendNavigationAction();
                        await click(next);
                    }
                }
                report.journey.gloveWorkshopActions = { navigationActions, workActions };
                await view('Character');
                if (!/Forester Grip Gloves/i.test(await page.locator('.primary-view').innerText())) throw new Error('Crafted gloves not visible');
            });
            await stage('glove delivery and reopen', async () => {
                await view('Journal');
                const leave = context().getByRole('button', { name: 'Leave', exact: true });
                if (await leave.count() === 1) await click(leave);
                await view('Craft');
                const before = await wallet();
                await view('Journal');
                await action(gloves(), /^Deliver · Grip for the Resin Crews$/);
                if (!(await gloves().innerText()).match(/credited|remembered/i)) throw new Error('Gloves delivery not credited');
                await view('Craft');
                if (await wallet() !== before + 68) throw new Error('Glove commission reward incorrect');
                await saveAndReopen();
                await view('Journal');
                if (!(await gloves().innerText()).match(/credited|remembered/i)) throw new Error('Glove credit missing after reopen');
                await view('Craft');
                if (await wallet() !== before + 68) throw new Error('Glove reward missing after reopen');
            });
            if (qa) await stage(T2B_QA_STEP, async () => {
                // Assisted raw materials only; separate actual tanning jobs create distinct provenance lots.
                for (const [id,quantity] of [['item-elderwood-barkboar-hide',5],['item-elderwood-duskcap',3],['item-elderwood-amber-resin',2]]) {
                    const command = '/dev giveitem ' + id + ' ' + quantity;
                    const input = page.locator('#omnibox-input');
                    await input.fill(command); await input.press('Enter');
                    const output = await page.locator('.activity-feed-lines').innerText();
                    if (!output.includes('QA OK: Granted ' + quantity)) throw new Error('Garment QA raw grant failed: ' + id);
                    report.journey.developerInterventions.push({phase,command,output,evidence:'ASSISTED'});
                }
                await view('Craft');
                const workshop = page.locator('[data-view-section="workshop"]');
                if (await workshop.count() === 1) await click(workshop);
                const card = name => page.locator('.craft-view .opportunity-card').filter({has: page.locator('strong').filter({hasText: new RegExp('^'+name+'$')})});
                for (let i=0;i<8;i++) {
                    const entry=card('Stitch Leather Vest');
                    if (await entry.count()!==1) throw new Error('Classified vest absent from known workshop');
                    const next=entry.locator('[data-service-action]');
                    if (await next.count()!==1) break;
                    const label=await next.innerText();
                    if (!/^(Go to|Enter|Step inside|Make your way to|Approach|Leave|Retrace your steps)/.test(label)) break;
                    await click(next);
                }
                for (const name of ['Tan Barkboar Hide with Duskcap','Tan Barkboar Hide with Duskcap','Tan Barkboar Hide with Duskcap','Cure Barkboar Hide Binding','Cure Barkboar Hide Binding','Stitch Leather Vest','Stitch Leather Trousers']) {
                    const entry=card(name);
                    if (!/Leatherworking.*Grade 2/i.test(await entry.innerText())) throw new Error('Missing garment facility classification '+name);
                    if (name==='Stitch Leather Vest' && !/2 Dusk-Tanned Barkboar Hide \(3 carried\)/i.test(await entry.innerText())) throw new Error('Combined three separately produced hide lots not displayed');
                    await action(entry,new RegExp('^Start · '+name+'$'));
                    await click(context().getByRole('button',{name:/^Finish ·/}));
                }
                await view('Character');
                if (!/Leather Vest/i.test(await page.locator('.primary-view').innerText()) || !/Leather Trousers/i.test(await page.locator('.primary-view').innerText())) throw new Error('Crafted garment outputs not visible');
                await saveAndReopen();
                await view('Character');
                if (!/Leather Trousers/i.test(await page.locator('.primary-view').innerText())) throw new Error('Crafted trousers absent after reload');
                report.journey.t2bGarments = {outcome:'PASS',scope:'QA raw material grants; ordinary production and save/reopen',separateTanningJobs:3};
            });
            if (qa) {
                const card=name=>page.locator('.craft-view .opportunity-card').filter({has:page.locator('strong').filter({hasText:name})});
                async function workshopView(){await view('Craft');const tab=page.locator('[data-view-section="workshop"]');if(await tab.count()===1) await click(tab);}
                async function doWork(name){
                    const entry=card(name);
                    if(await entry.count()!==1 || !/Grade 2/.test(await entry.innerText())) throw new Error('Classified recipe missing: '+name);
                    await action(entry,new RegExp('^Start · '+name+'$'));
                    await click(context().getByRole('button',{name:/^Finish ·/}));
                }
                async function discoveryAction(attempt){
                    // Prefer systematic observation before repeat exploration; exact labels avoid ambiguity.
                    const labels=attempt<18?['Observe','Keep Wandering','Wander']:['Keep Wandering','Wander','Observe'];
                    for(const label of labels){
                        const next=context().getByRole('button',{name:label,exact:true});
                        if(await next.count()===1 && await next.isEnabled()) return next;
                    }
                    return context().getByRole('button',{name:'Observe',exact:true});
                }
                async function approachRecipe(name){
                    for(let i=0;i<30;i++){
                        const entry=card(name);
                        if(await entry.count()===1){
                            const next=entry.locator('[data-service-action]');
                            if(await next.count()===1){
                                const label=await next.innerText();
                                if(/^Start ·/.test(label)) return;
                                if(/^(Go to|Enter|Step inside|Make your way to|Approach|Go closer to|Leave|Look for|Explore|Retrace your steps)/.test(label)){await click(next);continue;}
                            }
                        }
                        const look=await discoveryAction(i);
                        if(await look.count()===1){await click(look);continue;}
                        throw new Error('Cannot locate workshop for '+name);
                    }
                    throw new Error('Workshop search budget exhausted for '+name);
                }
                async function district(destination){
                    const leave=context().getByRole('button',{name:'Leave',exact:true});if(await leave.count()===1) await click(leave);
                    await view('World');
                    for(let i=0;i<32;i++){
                        if(await place()===destination)return;
                        const go=page.locator('.world-view').getByRole('button',{name:new RegExp('^(Follow the way into |Retrace your steps toward )'+destination+'$')});
                        if(await go.count()===1){await click(go);continue;}
                        const look=await discoveryAction(i);
                        if(await look.count()===1){await click(look);continue;}
                        throw new Error('No ordinary district discovery action for '+destination);
                    }
                    throw new Error('District search budget exhausted for '+destination);
                }
                await stage(T2C_QA_STEP, async () => {
                // Only raw ingredients are assisted. No travel, finished materials, gear or proficiency grants.
                for(const [id,quantity] of [['item-elderwood-hardwood',3],['item-elderwood-amber-resin',6],['item-elderwood-barkboar-hide',3],['item-elderwood-duskcap',2]]) {
                    const command='/dev giveitem '+id+' '+quantity;
                    const input=page.locator('#omnibox-input');
                    await input.fill(command);await input.press('Enter');
                    const output=await page.locator('.activity-feed-lines').innerText();
                    if(!output.includes('QA OK: Granted '+quantity)) throw new Error('Composite raw grant failed '+id);
                    report.journey.developerInterventions.push({phase,command,output,evidence:'ASSISTED'});
                }
                await workshopView();await approachRecipe('Cure Barkboar Hide Binding');
                for(const name of ['Cure Barkboar Hide Binding','Tan Barkboar Hide with Duskcap','Tan Barkboar Hide with Duskcap']) await doWork(name);
                // Same-day greeting and reentry must not be used to master the route.
                // On return, the discovered facility remains visible and can be retraced.
                await click(context().getByRole('button',{name:'Speak with Edrin Bale',exact:true}));
                await district('Thornwall Crownward');await workshopView();await approachRecipe('Seal Elderwood Hardwood Board');
                for(const name of ['Seal Elderwood Hardwood Board','Seal Elderwood Hardwood Board','Seal Elderwood Hardwood Board','Cook Amber Resin Pitch','Assemble Elderwood Trail Repair Bundle',"Shape Hunter's Timber Bracer"]) await doWork(name);
                await district(home);await workshopView();
                if(await card('Craft Waywarden Weather Mantle').count()!==1) throw new Error('Previously discovered Southgate Tannery not retained on return');
                await approachRecipe('Craft Waywarden Weather Mantle');await doWork('Craft Waywarden Weather Mantle');
                await view('Character');
                if(!/Waywarden Weather Mantle/.test(await page.locator('.primary-view').innerText()) || !/Hunter's Timber Bracer/.test(await page.locator('.primary-view').innerText()))throw new Error('Composite gear missing');
                await saveAndReopen();await view('Character');
                if(!/Waywarden Weather Mantle/.test(await page.locator('.primary-view').innerText()))throw new Error('Mantle missing after reopen');
                report.journey.t2cComposite={outcome:'PASS',scope:'QA raw grants, real district crossings, uncertain return and ten timed production jobs'};
                });
            }
        }
    } finally {
        report.journey.actionCount = report.journey.actions.length;
    }
}
));
                await finishWork();
                if (await quantity(brothName) !== 2 || await quantity('Bluekelp') !== 0 || await quantity('Starfen Silverfin') !== 0) throw new Error('Broth output or ingredient consumption inconsistent');
                proof.brothQuantity = 2;
            });
            await stage('fishing save and reopen', async () => {
                await saveAndReopen();
                if (await place() !== home || await characterWallet() !== 3 || await quantity(brothName) !== 2 ||
                    await quantity('Bluekelp') !== 0 || await quantity('Starfen Silverfin') !== 0) throw new Error('Finished food, wallet or location did not persist');
                const equipped = page.locator('.primary-view .opportunity-group').filter({ has: page.getByRole('heading', { name: 'Equipped', exact: true }) });
                if (!(await equipped.innerText()).includes(rodName)) throw new Error('Purchased rod not equipped after reopen');
                await view('Journal');
                if (!/credited|remembered/i.test(await contract().innerText())) throw new Error('Commission completion missing after reopen');
                if (report.journey.developerInterventions.length) throw new Error('Unassisted journey used developer intervention');
                proof.outcome = 'PASS';
                proof.reopened = true;
                proof.finalCoin = 3;
            });
            return;
        }
        await stage('outbound journey', () => travelTo(destination));
        if (thornwall) {
            await stage('gather sweetroot', async () => {
                await view('Journal');
                await action(contract(), /^Forage · Sweetroot Patch$/);
                await assertScene('activity');
                if (!(await contract().innerText()).match(/commitment · active/i)) throw new Error('Active Sweetroot gathering not reflected in commitment');
                await click(context().getByRole('button', { name: /^Finish ·.*Sweetroot Patch/i }));
                const details = contract().locator('details.opportunity-details');
                if (await details.count() === 1 && await details.getAttribute('open') === null) await details.locator('summary').click();
                if (!(await contract().innerText()).includes('✓ Carry 2 Elderwood Sweetroot')) throw new Error('Sweetroot delivery requirement not met');
                await view('Character');
                if (!(await page.locator('.primary-view').innerText()).match(/Elderwood Sweetroot/i)) throw new Error('Sweetroot not visible in inventory');
            });
            await stage('return journey', () => travelTo(home));
        } else {
        await stage('field encounter and recovery', async () => {
            await view('Journal');
            await action(byCategory('training'), /Seek a manageable field encounter/i);
            await assertScene('combat');
            const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
            if (await attack().count() !== 1) throw new Error('Encounter did not expose Attack');
            for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                await click(attack());
                const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                if (await wait.count() === 1) await click(wait);
            }
            if (await attack().count()) throw new Error('Encounter still active after combat action budget');
            const recover = byCategory('recovery').getByRole('button', { name: /^(Recover from defeat|Rest in safety|Catch your breath)$/i });
            if (await recover.count() === 1) {
                await click(recover);
                await click(context().getByRole('button', { name: /^Finish ·/ }));
            }
            if (await place() !== 'South Redstone Reach') throw new Error('Combat recovery returned character to another locality; field return not attempted in this scenario');
        });
        await stage('gather copper', async () => {
            await view('Journal');
            await action(byCategory('livelihood'), /^Mine .*copper ore/i);
            await assertScene('activity');
            await click(context().getByRole('button', { name: /^Finish ·/ }));
            await view('Character');
            if (!(await page.locator('.primary-view').innerText()).match(/Redstone Copper Ore/i)) throw new Error('Copper ore not visible in carried items after work');
        });
        await stage('return journey', () => travelTo('Brasshaven Market Ring'));
        await stage('forge production', async () => {
            await view('Journal');
            for (let i = 0; i < 8; i++) {
                const work = byCategory('livelihood');
                if ((await work.innerText()).match(/livelihood · complete/i)) break;
                if (await context().getByRole('button', { name: 'Leave', exact: true }).count() === 1) await assertScene('venue');
                const next = work.locator('[data-opportunity-action]');
                if (await context().getByRole('button', { name: /^Finish ·/ }).count() === 1) await click(context().getByRole('button', { name: /^Finish ·/ }));
                else if (await next.count() === 1) await click(next);
                else throw new Error('Forge opportunity lacks one actionable next step');
                if (i === 7) throw new Error('Forge work did not complete within action budget');
            }
            await view('Character');
            if (!(await page.locator('.primary-view').innerText()).match(/Redstone Copper Ingot/i)) throw new Error('Copper ingot not visible after smelting');
            await view('Craft');
            const productionTab = page.locator('[data-view-section="workshop"]');
            if (await productionTab.count() === 1) await click(productionTab);
            const setting = page.locator('.craft-view .opportunity-card').filter({ hasText: 'Shape Silver Settings' });
            // Inspect actual known studio requirements without seeding materials or bypassing ordinary work.
            if (await setting.count() !== 1 || !/Jewelcraft.*Grade 3.*Precision setting/i.test(await setting.innerText())) throw new Error('T1 studio recipe requirements not visible');
            report.journey.t1StudioPresentation = 'PASS';
        });
        }
        if (wireTrade) {
            const name = 'Draw Copper Wire';
            const card = () => page.locator('.craft-view .opportunity-card').filter({has:page.locator('strong').filter({hasText:name})});
            const tradeSection = () => page.locator('.primary-view section[aria-labelledby="craft-trade-heading"]');
            let afterSale;
            let merchant;
            async function workshopView() {
                await view('Craft');
                const tab=page.locator('[data-view-section="workshop"]');
                if(await tab.count()===1 && await tab.getAttribute('aria-pressed')!=='true') await click(tab);
            }
            async function tradeView() {
                await view('Craft');
                const tab=page.locator('[data-view-section="trade"]');
                if(await tab.count()===1 && await tab.getAttribute('aria-pressed')!=='true') await click(tab);
            }
            async function wallet() {
                const match=(await page.locator('.primary-view').innerText()).match(/(\d+) Coin on hand/i);
                if(!match) throw new Error('Visible settlement wallet unavailable');
                return Number(match[1]);
            }
            async function wireQuantity(quantity) {
                await view('Character');
                const text=await page.locator('.primary-view').innerText();
                if(!new RegExp('Drawn Copper Wire\\s+'+quantity+' · material').test(text)) throw new Error('Expected carried Drawn Copper Wire: '+quantity);
                if(/Redstone Copper Ingot/.test(text)) throw new Error('Consumed copper ingot still carried');
            }
            await stage('draw copper wire',async()=>{
                await assertScene('venue');await workshopView();
                if(await card().count()!==1 || !/Smithing.*Copper.*Grade 3.*Wire drawing.*Market Ring Fine-Metal Studio/i.test(await card().innerText())) throw new Error('Classified wire drawing card unavailable at Selka');
                if(!(await card().innerText()).includes('1 Redstone Copper Ingot (1 carried)')) throw new Error('Natural smelt did not supply wire ingot');
                await action(card(),/^Start · Draw Copper Wire$/);
                if(!(await card().getAttribute('class')).split(/\s+/).includes('status-active')) throw new Error('Wire work not active');
                await click(context().getByRole('button',{name:/^Finish ·/}));
                if((await card().getAttribute('class')).split(/\s+/).includes('status-active')) throw new Error('Wire work still active');
                await wireQuantity(2);
            });
            await stage('wire market sale',async()=>{
                const leave=context().getByRole('button',{name:'Leave',exact:true});
                if(await leave.count()===1) await click(leave);
                await tradeView();
                const shopName=/Market Ring (Toolworks|General Goods|Armorer)/;
                for(let i=0;i<24;i++){
                    const section=tradeSection();
                    if(await section.count()===1 && shopName.test(await section.innerText()) && await section.getByRole('button',{name:'Sell 1 · Drawn Copper Wire',exact:true}).count()===1) break;
                    const shop=context().getByRole('button',{name:/^Browse wares with (Tessa Rook|Mae Oris|Dessa Rivet)$/});
                    if(await shop.count()===1){await click(shop);continue;}
                    const visit=page.locator('.primary-view').getByRole('button',{name:/^(Approach|Retrace your steps toward) (Tessa Rook|Mae Oris|Dessa Rivet)$/});
                    if(await visit.count()){await click(visit.first());continue;}
                    const approach=context().getByRole('button',{name:/^(Approach|Speak with|Go to|Enter) (Tessa Rook|Mae Oris|Dessa Rivet)$/});
                    if(await approach.count()){await click(approach.first());continue;}
                    let advanced=false;
                    for(const label of ['Leave','Observe','Keep Wandering','Wander']){
                        const next=context().getByRole('button',{name:label,exact:true});
                        if(await next.count()===1 && await next.isEnabled()){await click(next);advanced=true;break;}
                    }
                    if(!advanced) throw new Error('No ordinary merchant discovery action');
                }
                const text=await tradeSection().innerText();
                merchant=text.match(shopName)?.[0];
                if(!merchant) throw new Error('Market Ring merchant discovery budget exhausted');
                const sale=tradeSection().locator('.nearby-card').filter({has:page.getByRole('button',{name:'Sell 1 · Drawn Copper Wire',exact:true})});
                if(await sale.count()!==1 || !/16 Coin each/.test(await sale.innerText())) throw new Error('Expected 16 Coin wire sale offer');
                const before=await wallet();
                if(before!==0) throw new Error('Wildlife encounter must not create Coin before wire sale');
                await click(sale.getByRole('button',{name:'Sell 1 · Drawn Copper Wire',exact:true}));
                afterSale=await wallet();if(afterSale!==before+16) throw new Error('Wire sale did not credit 16 Coin');
                report.journey.wireSale={merchant,before,afterSale,unitPrice:16,quantitySold:1};
                await wireQuantity(1);
            });
            await stage('wire trade save and reopen',async()=>{
                await saveAndReopen();await wireQuantity(1);
                if(!(await page.locator('.primary-view').innerText()).toLowerCase().includes('gear & training · '+afterSale+' coin')) throw new Error('Wire sale wallet not retained');
                await view('Journal');
                if((await contract().innerText()).match(/credited|remembered/i)) throw new Error('Wire route unexpectedly delivered the copper commission');
                if(report.journey.developerInterventions.length) throw new Error('Unassisted wire journey used developer interventions');
                report.journey.t2eWireTrade={outcome:'PASS',scope:'Natural copper mining, smelt, draw, one market sale and save/reopen',merchant,remainingWire:1,afterSale,developerInterventions:0,provenance:'Verified separately by E2'};
            });
            return;
        }
        await stage('deliver commitment', async () => {
            await view('Journal');
            await action(contract(), new RegExp('^Deliver · ' + contractName + '$'));
            if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Delivery did not show credited or remembered consequence');
        });
        await stage('save progress and reopen', async () => {
            await saveAndReopen();
            await view('Journal');
            if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Credited commitment not retained after reopening');
            await click(page.locator('[data-journal-section="chronicle"]'));
            if (!(await page.locator('.chronicle-list').innerText()).includes(contractName)) throw new Error('Completed commission missing from reopened Chronicle');
            await click(page.locator('[data-journal-section="all"]'));
        });
        if (basicHunt) {
            const hunt = report.journey.basicHunt = {
                outcome: 'NOT COMPLETE', species: 'Brush Hare', maxAttempts: 6,
                attempts: [], developerInterventions: 0,
                provenanceEvidence: 'Read-only inspection of ordinary disposable character save after UI Save/reopen; never used to drive progression.',
            };
            let previousAudit = null;
            const skinAction = /^Skin · Brush Hare$/i;
            const populationId = 'population-west-elderwood-brush-hare';
            const expectedSource = 'enemy-brush-hare';
            const hideId = 'wild-rabbit-hide';
            const feed = () => page.locator('.activity-feed-lines').innerText();
            async function playerCommand(command) {
                const input = page.locator('#omnibox-input');
                if (!await input.isVisible() || !await input.isEnabled()) throw new Error('Ordinary command input unavailable');
                report.journey.actions.push({ phase, label: command, before: await place() });
                await input.fill(command);
                await input.press('Enter');
                await observe('after ' + command);
            }
            async function inventoryHasHide() {
                await view('Character');
                // Keep the All section selected so later equip actions retain their normal controls.
                const text = await page.locator('.primary-view').innerText();
                const count = [...text.matchAll(/Wild Rabbit Hide\s+(\d+) · material/gi)]
                    .reduce((sum, match) => sum + Number(match[1]), 0);
                if (count > 1) throw new Error('More than one recovered hide visible');
                return count === 1;
            }
            async function restToFull() {
                await view('Journal');
                // Field rest restores 40% of missing HP, rounded up, so five
                // rests need not fully recover a badly wounded character.
                for (let rest = 0; rest < 10 && (await hp()).current < (await hp()).max; rest++) {
                    const before = await hp();
                    const recover = byCategory('recovery').getByRole('button', { name: /^Catch your breath$/i });
                    if (await recover.count() !== 1) throw new Error('Ordinary recovery unavailable for another hunt');
                    await click(recover);
                    await click(context().getByRole('button', { name: /^Finish ·/ }));
                    if ((await hp()).current <= before.current) throw new Error('Ordinary recovery failed to restore HP');
                }
                const health = await hp();
                if (health.current < health.max) throw new Error('Hunt rest budget exhausted');
            }
            // Only the already-saved disposable record is read, after normal UI save/reopen.
            // Do not write storage, consume RNG, change state, call a game API or use this
            // evidence to select player actions. Return only audit fields, not account data.
            async function inspectSavedHunt(expectedAttempts, yielded) {
                const raw = await page.evaluate(() => localStorage.getItem('hearthHorizonAccounts'));
                function decode(value) {
                    if (typeof value !== 'string' || !value.startsWith('base64-json-v1:')) throw new Error('Unexpected disposable save encoding');
                    return JSON.parse(Buffer.from(value.slice('base64-json-v1:'.length), 'base64').toString('utf8'));
                }
                const account = decode(raw);
                if (account.accounts.length !== 1 || account.accounts[0].characters.length !== 1) throw new Error('Hunt audit requires one disposable character');
                const state = decode(account.accounts[0].characters[0].encodedState);
                const bodies = state.resourceOpportunities.records.filter(entry => entry.sourceEnemyId === expectedSource);
                const ids = bodies.map(entry => entry.id);
                if (bodies.length !== expectedAttempts || new Set(ids).size !== ids.length ||
                    bodies.some(entry => entry.placeId !== 'west-elderwood' || entry.status !== 'exhausted' ||
                        !entry.actions.some(action => action.id === 'skin' && action.status === 'completed'))) {
                    throw new Error('Saved body recovery count, origin or exhausted ownership inconsistent');
                }
                const battle = state.activeBattle;
                if (battle?.phase !== 'victory' || battle.source !== 'population' ||
                    battle.sourcePopulationId !== populationId || battle.sourcePopulationConsumed !== true ||
                    battle.rewards?.resolved !== true || battle.rewards.coin !== 0 ||
                    battle.rewards.populationConsumption?.populationId !== populationId ||
                    battle.rewards.resourceOpportunities?.length !== 1 ||
                    battle.rewards.resourceOpportunities[0].id !== ids.at(-1)) {
                    throw new Error('Saved population victory or exactly-once body creation evidence inconsistent');
                }
                const hides = state.player.inventoryState.containers.inventory.items.filter(item => item.id === hideId);
                const quantity = hides.reduce((sum, item) => sum + item.quantity, 0);
                if (quantity !== Number(yielded) || state.player.wallet.coin !== 20) throw new Error('Saved hide quantity or wildlife cash inconsistent');
                if (yielded && !hides.some(item => item.provenance?.some(source =>
                    source.type === 'body' && source.sourceId === expectedSource &&
                    source.placeId === 'west-elderwood' && source.action === 'skin' &&
                    source.data?.opportunityId === ids.at(-1)))) {
                    throw new Error('Recovered hide lacks matching saved body provenance');
                }
                return { bodyIds: ids, hideQuantity: quantity, walletCoin: state.player.wallet.coin,
                    populationId, populationRemaining: battle.rewards.populationConsumption.remaining,
                    provenance: hides.flatMap(item => item.provenance ?? []) };
            }
            await stage('basic hunt preparation', async () => {
                await equip('Leather Vest');
                await equip('Bronze Sword');
                if (await inventoryHasHide()) throw new Error('Fresh hunt already has a hide');
                await travelTo(destination, () => byCategory('training'));
                await restToFull();
            });
            await stage('basic hare hunt and material recovery', async () => {
                for (let attempt = 1; attempt <= hunt.maxAttempts; attempt++) {
                    if (attempt > 1) {
                        await restToFull();
                        await equip('Bronze Sword');
                    }
                    await view('Journal');
                    // Public gameplay slash commands are ordinary player input, not dev or console injection.
                    await playerCommand('/wildlife');
                    if (!/Brush Hare[^\n]*available/i.test(await feed())) throw new Error('No available local hare population visible');
                    await playerCommand('/hunt Brush Hare');
                    await assertScene('combat');
                    const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
                    if (await attack().count() !== 1) throw new Error('Hare hunt did not expose Attack');
                    for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                        await click(attack());
                        const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                        if (await wait.count() === 1) await click(wait);
                    }
                    if (await attack().count() || (await hp()).current <= 0 || !/Battle ended: victory/i.test(await feed())) {
                        throw new Error('Basic hare hunt did not end in ordinary victory');
                    }
                    if (await inventoryHasHide()) throw new Error('Victory granted hide before physical recovery');
                    await equip('Field Knife');
                    await view('Journal');
                    const body = cards().filter({ has: page.getByRole('button', { name: skinAction }) });
                    await action(body, skinAction);
                    await click(context().getByRole('button', { name: /^Finish ·/ }));
                    const completion = await feed();
                    const yielded = await inventoryHasHide();
                    if (!/Recovery work completed/i.test(completion)) throw new Error('Hare recovery completion not visible');
                    if (!yielded && !/no usable material was recovered/i.test(completion)) throw new Error('No hide and no visible no-yield explanation');
                    await view('Journal');
                    if (await cards().getByRole('button', { name: skinAction }).count()) throw new Error('Exhausted hare offers a repeat skin action');
                    await saveAndReopen();
                    if (await inventoryHasHide() !== yielded) throw new Error('Hare hide inventory did not persist after reopen');
                    const audit = await inspectSavedHunt(attempt, yielded);
                    previousAudit = audit;
                    hunt.attempts.push({ attempt, outcome: yielded ? 'YIELD' : 'NO YIELD', ...audit });
                    if (yielded) return;
                }
                hunt.outcome = 'NO YIELD WITHIN BUDGET';
                throw new Error('No usable hare hide within six honest population hunts; not a guaranteed drop or a diagnosed combat defect');
            });
            await stage('basic hunt save and reopen', async () => {
                await view('Journal');
                if (await cards().getByRole('button', { name: skinAction }).count()) throw new Error('Reopened body still offers duplicate recovery');
                await saveAndReopen();
                if (!await inventoryHasHide()) throw new Error('Recovered raw hide missing after second reopen');
                const audit = await inspectSavedHunt(hunt.attempts.length, true);
                if (JSON.stringify(audit) !== JSON.stringify(previousAudit)) throw new Error('Second reopen changed recovery evidence');
                hunt.outcome = 'PASS';
                hunt.retained = audit;
            });
            return;
        }
        if (thornwall) {
            const supplier = () => cards().filter({ hasText: /Find Nessa Woodmere|Nessa Woodmere is a known local supplier/ });
            const gloves = () => cards().filter({ hasText: 'Grip for the Resin Crews' });
            async function assertAcceptedGloves() {
                const card = gloves();
                if (await card.count() !== 1 || await card.getByRole('button', { name: /^Accept · Grip for the Resin Crews$/ }).count() || !(await card.innerText()).match(/commitment · (active|ready|available|blocked)/i)) throw new Error('Gloves commission not retained as accepted and unfinished');
                const details = card.locator('details.opportunity-details');
                if (await details.count() === 1 && await details.getAttribute('open') === null) await details.locator('summary').click();
                if (!(await card.innerText()).includes('Commitment accepted')) throw new Error('Gloves acceptance requirement missing');
            }
            await stage('post-save field encounter', async () => {
                await equip('Leather Vest');
                await equip('Bronze Sword');
                await travelTo(destination, () => byCategory('training'));
                await action(byCategory('training'), /^Seek a manageable field encounter$/i);
                await assertScene('combat');
                const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
                if (await attack().count() !== 1) throw new Error('Encounter did not expose Attack');
                for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                    await click(attack());
                    const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                    if (await wait.count() === 1) await click(wait);
                }
                if (await attack().count()) throw new Error('Encounter still active after combat action budget');
                if (!/Battle ended: victory/i.test(await page.locator('.activity-feed-lines').innerText())) throw new Error('Thornwall encounter did not end in visible victory');
                const injured = await hp();
                if (injured.current >= injured.max) throw new Error('Victory did not leave a testable injury');
            });
            await stage('post-victory equipment and harvesting', async () => {
                await equip('Field Knife');
                await view('Journal');
                const body = cards().filter({ hasText: 'Recover useful material from Brush Hare' });
                await action(body, /^Skin · Brush Hare$/i);
                await click(context().getByRole('button', { name: /^Finish ·/ }));
                if (!/Recovery work completed/i.test(await page.locator('.activity-feed-lines').innerText())) throw new Error('Skinning completion not visible');
            });
            await stage('field health recovery', async () => {
                const before = await hp();
                await action(cards().filter({ hasText: 'Catch your breath' }), /^Catch your breath$/i);
                await assertScene('activity');
                await click(context().getByRole('button', { name: /^Finish ·/ }));
                const after = await hp();
                if (!(after.current > before.current && after.current <= after.max)) throw new Error('Field recovery did not restore HP');
            });
            await stage('gather resin and return', async () => {
                await action(byCategory('livelihood'), /^Forage at Amber Resin Grove$/i);
                await click(context().getByRole('button', { name: /^Finish ·/ }));
                await view('Character');
                if (!/Amber Resin/i.test(await page.locator('.primary-view').innerText())) throw new Error('Resin not visible in inventory');
                await travelTo(home, supplier);
            });
            await stage('supplier commitment', async () => {
                for (let i = 0; i < 8; i++) {
                    await view('Journal');
                    if (await gloves().getByRole('button', { name: /^Accept · Grip for the Resin Crews$/ }).count() === 1) break;
                    const button = supplier().locator('[data-opportunity-action]');
                    if (await button.count() !== 1) throw new Error('No unique supplier discovery action');
                    await click(button);
                }
                // The final permitted supplier interaction may open Craft.
                // Return to Journal before checking the resulting commission,
                // including when discovery consumed the entire action budget.
                await view('Journal');
                await action(gloves(), /^Accept · Grip for the Resin Crews$/);
                await assertAcceptedGloves();
            });
            await stage('post-combat save and reopen', async () => {
                await view('Craft');
                const wallet = await page.locator('.primary-view').innerText();
                if (!/20 Coin on hand/i.test(wallet)) throw new Error('Expected credited delivery without wildlife cash: 20 Coin');
                const previousLocation = await place();
                const previousTime = await page.locator('.time-status').innerText();
                const previousHp = await hp();
                await saveAndReopen();
                if (await place() !== previousLocation || await page.locator('.time-status').innerText() !== previousTime) throw new Error('Location or time did not persist after combat');
                if (JSON.stringify(await hp()) !== JSON.stringify(previousHp)) throw new Error('HP did not persist after combat and recovery');
                await view('Craft');
                if (!/20 Coin on hand/i.test(await page.locator('.primary-view').innerText())) throw new Error('Wallet did not persist after combat');
                await view('Character');
                const character = await page.locator('.primary-view').innerText();
                if (!/Amber Resin/i.test(character) || !/Field Knife/i.test(character)) throw new Error('Post-combat materials or equipment missing after reopen');
                await view('Journal');
                if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Sweetroot commitment continuity did not persist after combat');
                await assertAcceptedGloves();
            });
            let tradeWallet = null;
            const tradeSection = () => page.locator('.primary-view section[aria-labelledby="craft-trade-heading"]');
            async function wallet() {
                const match = (await page.locator('.primary-view').innerText()).match(/(\d+) Coin on hand/i);
                if (!match) throw new Error('Visible settlement wallet unavailable');
                return Number(match[1]);
            }
            await stage('merchant purchase and sale', async () => {
                await assertScene('venue');
                await click(context().getByRole('button', { name: 'Browse wares with Nessa Woodmere', exact: true }));
                if (!(await nav('Craft').getAttribute('class')).split(/\s+/).includes('selected')) throw new Error('Shop did not open Craft/Trade');
                if (!(await tradeSection().innerText()).includes('Elderwood Field Supplies')) throw new Error('Nessa storefront unavailable');
                const before = await wallet();
                if (before !== 20) throw new Error('Expected 20 Coin before shopping');
                const water = tradeSection().locator('.nearby-card').filter({ has: page.getByRole('button', { name: 'Buy · Flask of Water', exact: true }) });
                if (!(await water.innerText()).includes('8 Coin')) throw new Error('Water price unavailable');
                await click(water.getByRole('button', { name: 'Buy · Flask of Water', exact: true }));
                if (await wallet() !== before - 8) throw new Error('Purchase did not debit wallet');
                const resin = tradeSection().locator('.nearby-card').filter({ has: page.getByRole('button', { name: 'Sell 1 · Amber Resin', exact: true }) });
                const price = (await resin.innerText()).match(/(\d+) Coin each/i);
                if (!price || Number(price[1]) <= 0) throw new Error('Visible resin sale price unavailable');
                await click(resin.getByRole('button', { name: 'Sell 1 · Amber Resin', exact: true }));
                tradeWallet = before - 8 + Number(price[1]);
                if (await wallet() !== tradeWallet) throw new Error('Sale did not credit displayed price');
                await view('Character');
                const character = await page.locator('.primary-view').innerText();
                if (!character.toLowerCase().includes('gear & training · ' + tradeWallet + ' coin') || !character.includes('Flask of Water') || character.includes('Amber Resin')) throw new Error('Character wallet or inventory inconsistent after trade');
            });
            await stage('trade save and reopen', async () => {
                await saveAndReopen();
                await view('Character');
                const character = await page.locator('.primary-view').innerText();
                if (!character.toLowerCase().includes('gear & training · ' + tradeWallet + ' coin') || !character.includes('Flask of Water') || character.includes('Amber Resin')) throw new Error('Trade state did not persist');
                await view('Craft');
                if (await wallet() !== tradeWallet) throw new Error('Settlement wallet inconsistent after trade reload');
                await view('Journal');
                if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Sweetroot commitment continuity did not persist after trading');
                await assertAcceptedGloves();
            });

            await stage('glove field materials', async () => {
                await view('Journal');
                const leave = context().getByRole('button', { name: 'Leave', exact: true });
                if (await leave.count() === 1) await click(leave);
                await travelTo(destination, gloves);
                for (const source of ['Amber Resin Grove', 'Duskcap Ring']) {
                    if (source === 'Duskcap Ring') {
                        for (let i = 0; i < 24; i++) {
                            const wait = gloves().getByRole('button', { name: /^Wait · / });
                            if (await wait.count() !== 1) break;
                            if (!(await gloves().innerText()).includes('18:00–24:00')) throw new Error('Duskcap schedule not visible');
                            const before = await page.locator('.time-status').innerText();
                            await click(wait);
                            if (await page.locator('.time-status').innerText() === before) throw new Error('Ordinary wait did not advance the world clock');
                        }
                    }
                    await action(gloves(), new RegExp('^Forage · ' + source + '$', 'i'));
                    await click(context().getByRole('button', { name: /^Finish ·/ }));
                }
                await view('Character');
                if (!/Amber Resin/i.test(await page.locator('.primary-view').innerText()) || !/Duskcap/i.test(await page.locator('.primary-view').innerText())) throw new Error('Glove field ingredients not visible');
            });
            await stage('glove Barkboar hunting', async () => {
                await view('Journal');
                if (trade) {
                    const tradeLead = () => cards().filter({ hasText: 'Purchase Barkboar hides' });
                    // Five surplus lots cover both hides without wildlife cash; reserve one for production.
                    for (let i = 0; i < 5; i++) {
                        await action(byCategory('livelihood'), /^Forage at Amber Resin Grove$/i);
                        await click(context().getByRole('button', { name: /^Finish ·/ }));
                    }
                    await travelTo(home, tradeLead);
                    for (let i = 0; i < 24; i++) {
                        if (await context().getByRole('button', { name: 'Browse wares with Nessa Woodmere', exact: true }).count() === 1) break;
                        const next = tradeLead().locator('[data-opportunity-action]');
                        if (await next.count() !== 1) throw new Error('Hide trade lacks a visible route to Nessa');
                        await click(next);
                    }
                    await click(context().getByRole('button', { name: 'Browse wares with Nessa Woodmere', exact: true }));
                    const beforeSales = await wallet();
                    for (let i = 0; i < 5; i++) {
                        // Distinct harvest timestamps preserve distinct provenance stacks; sell one displayed lot at a time.
                        const lots = tradeSection().getByRole('button', { name: 'Sell 1 · Amber Resin', exact: true });
                        if (await lots.count() < 2) throw new Error('No surplus resin lot to sell while retaining one for production');
                        await click(lots.first());
                    }
                    const beforePurchase = await wallet();
                    if (beforePurchase !== beforeSales + 25 || beforePurchase < 40) throw new Error('Earned resin sale proceeds insufficient for hides');
                    for (let i = 0; i < 2; i++) await click(tradeSection().getByRole('button', { name: 'Buy · Barkboar Hide', exact: true }));
                    if (await wallet() !== beforePurchase - 40) throw new Error('Hide purchases did not debit 40 Coin');
                    report.journey.hideTrade = { earned: 25, paid: 40, beforeSales, beforePurchase, afterPurchase: await wallet(), developerInterventions: 0 };
                    await view('Character');
                    if (!/Barkboar Hide/i.test(await page.locator('.primary-view').innerText()) || !/Amber Resin/i.test(await page.locator('.primary-view').innerText())) throw new Error('Purchased hides or reserved resin missing');
                    await saveAndReopen();
                    await view('Craft');
                    if (await wallet() !== beforePurchase - 40) throw new Error('Hide purchase wallet not retained');
                    return;
                }
                if (qa) {
                    const command = '/dev giveitem item-elderwood-barkboar-hide 2';
                    const input = page.locator('#omnibox-input');
                    await input.fill(command);
                    await input.press('Enter');
                    const output = await page.locator('.activity-feed-lines').innerText();
                    if (!/QA OK: Granted 2/.test(output)) throw new Error('QA hide grant not confirmed: ' + output);
                    report.journey.developerInterventions.push({ phase, command, output, evidence: 'ASSISTED' });
                    if (await gloves().getByRole('button', { name: /^(Travel|Return|Go to).*Thornwall/i }).count() !== 1) throw new Error('Granted hides did not unlock normal tannery route');
                    return;
                }
                for (let attempt = 0; attempt < 8; attempt++) {
                    if (await gloves().getByRole('button', { name: /^(Travel|Return|Go to).*Thornwall/i }).count() === 1) return;
                    await equip('Bronze Sword');
                    await view('Journal');
                    // Ordinary field recovery is deliberate and costs simulation time.
                    for (let rest = 0; rest < 5; rest++) {
                        const health = await hp();
                        if (health.current >= health.max) break;
                        const recover = byCategory('recovery').getByRole('button', { name: /^Catch your breath$/i });
                        if (await recover.count() !== 1) break;
                        await click(recover);
                        await click(context().getByRole('button', { name: /^Finish ·/ }));
                    }
                    await action(gloves(), /^Hunt · Elderwood Barkboar$/i);
                    const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
                    if (await attack().count() !== 1) throw new Error('Barkboar hunt did not expose Attack');
                    for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                        await click(attack());
                        const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                        if (await wait.count() === 1) await click(wait);
                    }
                    if (await attack().count() || (await hp()).current <= 0) throw new Error('Barkboar hunt not won in ordinary combat');
                    await equip('Field Knife');
                    await view('Journal');
                    await action(gloves(), /^Skin · Elderwood Barkboar$/i);
                    await click(context().getByRole('button', { name: /^Finish ·/ }));
                }
                if (await gloves().getByRole('button', { name: /^(Travel|Return|Go to).*Thornwall/i }).count() !== 1) throw new Error('Two Barkboar hides not acquired within eight honest hunt attempts');
            });
            await stage('glove tannery production', async () => {
                await travelTo(home, gloves);
                await view('Journal');
                const delivery = () => gloves().getByRole('button', { name: /^Deliver · Grip for the Resin Crews$/ });
                // Separate ordinary navigation attempts from the six start/finish
                // work actions, which must not be consumed by random retrace misses.
                let navigationActions = 0;
                let workActions = 0;
                function spendNavigationAction() {
                    if (navigationActions >= 30) throw new Error('Glove workshop navigation budget exhausted');
                    navigationActions++;
                }
                function spendWorkAction() {
                    if (workActions >= 6) throw new Error('Glove production work budget exhausted before delivery');
                    workActions++;
                }
                while (await delivery().count() !== 1) {
                    const finish = context().getByRole('button', { name: /^Finish ·/ });
                    const enter = context().getByRole('button', { name: /^Step inside .*\(Edrin Bale\)$/i });
                    if (await finish.count() === 1) {
                        spendWorkAction();
                        await click(finish);
                    } else if (await enter.count() === 1) {
                        spendNavigationAction();
                        await click(enter);
                    } else {
                        const next = gloves().locator('[data-opportunity-action]');
                        if (await next.count() !== 1) throw new Error('No unique glove workshop action');
                        const label = await next.innerText();
                        if (/^Start · /.test(label)) spendWorkAction();
                        else spendNavigationAction();
                        await click(next);
                    }
                }
                report.journey.gloveWorkshopActions = { navigationActions, workActions };
                await view('Character');
                if (!/Forester Grip Gloves/i.test(await page.locator('.primary-view').innerText())) throw new Error('Crafted gloves not visible');
            });
            await stage('glove delivery and reopen', async () => {
                await view('Journal');
                const leave = context().getByRole('button', { name: 'Leave', exact: true });
                if (await leave.count() === 1) await click(leave);
                await view('Craft');
                const before = await wallet();
                await view('Journal');
                await action(gloves(), /^Deliver · Grip for the Resin Crews$/);
                if (!(await gloves().innerText()).match(/credited|remembered/i)) throw new Error('Gloves delivery not credited');
                await view('Craft');
                if (await wallet() !== before + 68) throw new Error('Glove commission reward incorrect');
                await saveAndReopen();
                await view('Journal');
                if (!(await gloves().innerText()).match(/credited|remembered/i)) throw new Error('Glove credit missing after reopen');
                await view('Craft');
                if (await wallet() !== before + 68) throw new Error('Glove reward missing after reopen');
            });
            if (qa) await stage(T2B_QA_STEP, async () => {
                // Assisted raw materials only; separate actual tanning jobs create distinct provenance lots.
                for (const [id,quantity] of [['item-elderwood-barkboar-hide',5],['item-elderwood-duskcap',3],['item-elderwood-amber-resin',2]]) {
                    const command = '/dev giveitem ' + id + ' ' + quantity;
                    const input = page.locator('#omnibox-input');
                    await input.fill(command); await input.press('Enter');
                    const output = await page.locator('.activity-feed-lines').innerText();
                    if (!output.includes('QA OK: Granted ' + quantity)) throw new Error('Garment QA raw grant failed: ' + id);
                    report.journey.developerInterventions.push({phase,command,output,evidence:'ASSISTED'});
                }
                await view('Craft');
                const workshop = page.locator('[data-view-section="workshop"]');
                if (await workshop.count() === 1) await click(workshop);
                const card = name => page.locator('.craft-view .opportunity-card').filter({has: page.locator('strong').filter({hasText: new RegExp('^'+name+'$')})});
                for (let i=0;i<8;i++) {
                    const entry=card('Stitch Leather Vest');
                    if (await entry.count()!==1) throw new Error('Classified vest absent from known workshop');
                    const next=entry.locator('[data-service-action]');
                    if (await next.count()!==1) break;
                    const label=await next.innerText();
                    if (!/^(Go to|Enter|Step inside|Make your way to|Approach|Leave|Retrace your steps)/.test(label)) break;
                    await click(next);
                }
                for (const name of ['Tan Barkboar Hide with Duskcap','Tan Barkboar Hide with Duskcap','Tan Barkboar Hide with Duskcap','Cure Barkboar Hide Binding','Cure Barkboar Hide Binding','Stitch Leather Vest','Stitch Leather Trousers']) {
                    const entry=card(name);
                    if (!/Leatherworking.*Grade 2/i.test(await entry.innerText())) throw new Error('Missing garment facility classification '+name);
                    if (name==='Stitch Leather Vest' && !/2 Dusk-Tanned Barkboar Hide \(3 carried\)/i.test(await entry.innerText())) throw new Error('Combined three separately produced hide lots not displayed');
                    await action(entry,new RegExp('^Start · '+name+'$'));
                    await click(context().getByRole('button',{name:/^Finish ·/}));
                }
                await view('Character');
                if (!/Leather Vest/i.test(await page.locator('.primary-view').innerText()) || !/Leather Trousers/i.test(await page.locator('.primary-view').innerText())) throw new Error('Crafted garment outputs not visible');
                await saveAndReopen();
                await view('Character');
                if (!/Leather Trousers/i.test(await page.locator('.primary-view').innerText())) throw new Error('Crafted trousers absent after reload');
                report.journey.t2bGarments = {outcome:'PASS',scope:'QA raw material grants; ordinary production and save/reopen',separateTanningJobs:3};
            });
            if (qa) {
                const card=name=>page.locator('.craft-view .opportunity-card').filter({has:page.locator('strong').filter({hasText:name})});
                async function workshopView(){await view('Craft');const tab=page.locator('[data-view-section="workshop"]');if(await tab.count()===1) await click(tab);}
                async function doWork(name){
                    const entry=card(name);
                    if(await entry.count()!==1 || !/Grade 2/.test(await entry.innerText())) throw new Error('Classified recipe missing: '+name);
                    await action(entry,new RegExp('^Start · '+name+'$'));
                    await click(context().getByRole('button',{name:/^Finish ·/}));
                }
                async function discoveryAction(attempt){
                    // Prefer systematic observation before repeat exploration; exact labels avoid ambiguity.
                    const labels=attempt<18?['Observe','Keep Wandering','Wander']:['Keep Wandering','Wander','Observe'];
                    for(const label of labels){
                        const next=context().getByRole('button',{name:label,exact:true});
                        if(await next.count()===1 && await next.isEnabled()) return next;
                    }
                    return context().getByRole('button',{name:'Observe',exact:true});
                }
                async function approachRecipe(name){
                    for(let i=0;i<30;i++){
                        const entry=card(name);
                        if(await entry.count()===1){
                            const next=entry.locator('[data-service-action]');
                            if(await next.count()===1){
                                const label=await next.innerText();
                                if(/^Start ·/.test(label)) return;
                                if(/^(Go to|Enter|Step inside|Make your way to|Approach|Go closer to|Leave|Look for|Explore|Retrace your steps)/.test(label)){await click(next);continue;}
                            }
                        }
                        const look=await discoveryAction(i);
                        if(await look.count()===1){await click(look);continue;}
                        throw new Error('Cannot locate workshop for '+name);
                    }
                    throw new Error('Workshop search budget exhausted for '+name);
                }
                async function district(destination){
                    const leave=context().getByRole('button',{name:'Leave',exact:true});if(await leave.count()===1) await click(leave);
                    await view('World');
                    for(let i=0;i<32;i++){
                        if(await place()===destination)return;
                        const go=page.locator('.world-view').getByRole('button',{name:new RegExp('^(Follow the way into |Retrace your steps toward )'+destination+'$')});
                        if(await go.count()===1){await click(go);continue;}
                        const look=await discoveryAction(i);
                        if(await look.count()===1){await click(look);continue;}
                        throw new Error('No ordinary district discovery action for '+destination);
                    }
                    throw new Error('District search budget exhausted for '+destination);
                }
                await stage(T2C_QA_STEP, async () => {
                // Only raw ingredients are assisted. No travel, finished materials, gear or proficiency grants.
                for(const [id,quantity] of [['item-elderwood-hardwood',3],['item-elderwood-amber-resin',6],['item-elderwood-barkboar-hide',3],['item-elderwood-duskcap',2]]) {
                    const command='/dev giveitem '+id+' '+quantity;
                    const input=page.locator('#omnibox-input');
                    await input.fill(command);await input.press('Enter');
                    const output=await page.locator('.activity-feed-lines').innerText();
                    if(!output.includes('QA OK: Granted '+quantity)) throw new Error('Composite raw grant failed '+id);
                    report.journey.developerInterventions.push({phase,command,output,evidence:'ASSISTED'});
                }
                await workshopView();await approachRecipe('Cure Barkboar Hide Binding');
                for(const name of ['Cure Barkboar Hide Binding','Tan Barkboar Hide with Duskcap','Tan Barkboar Hide with Duskcap']) await doWork(name);
                // Same-day greeting and reentry must not be used to master the route.
                // On return, the discovered facility remains visible and can be retraced.
                await click(context().getByRole('button',{name:'Speak with Edrin Bale',exact:true}));
                await district('Thornwall Crownward');await workshopView();await approachRecipe('Seal Elderwood Hardwood Board');
                for(const name of ['Seal Elderwood Hardwood Board','Seal Elderwood Hardwood Board','Seal Elderwood Hardwood Board','Cook Amber Resin Pitch','Assemble Elderwood Trail Repair Bundle',"Shape Hunter's Timber Bracer"]) await doWork(name);
                await district(home);await workshopView();
                if(await card('Craft Waywarden Weather Mantle').count()!==1) throw new Error('Previously discovered Southgate Tannery not retained on return');
                await approachRecipe('Craft Waywarden Weather Mantle');await doWork('Craft Waywarden Weather Mantle');
                await view('Character');
                if(!/Waywarden Weather Mantle/.test(await page.locator('.primary-view').innerText()) || !/Hunter's Timber Bracer/.test(await page.locator('.primary-view').innerText()))throw new Error('Composite gear missing');
                await saveAndReopen();await view('Character');
                if(!/Waywarden Weather Mantle/.test(await page.locator('.primary-view').innerText()))throw new Error('Mantle missing after reopen');
                report.journey.t2cComposite={outcome:'PASS',scope:'QA raw grants, real district crossings, uncertain return and ten timed production jobs'};
                });
            }
        }
    } finally {
        report.journey.actionCount = report.journey.actions.length;
    }
}
