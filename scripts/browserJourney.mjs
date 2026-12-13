// Scripted player journey only: all progression uses rendered buttons, never domain APIs.
export const THORNWALL_STEPS = ['orientation', 'field preparation', 'accept commitment', 'outbound journey', 'gather sweetroot', 'return journey', 'deliver commitment', 'save progress and reopen'];
export const JOURNEY_STEPS = [
    'orientation', 'field preparation', 'accept commitment', 'outbound journey',
    'field encounter and recovery', 'gather copper', 'return journey',
    'forge production', 'deliver commitment', 'save progress and reopen',
];

export async function assessJourney({ page, report, checkpoint, shot, reopen, thornwall = false }) {
    const region = thornwall ? 'Elderwood' : 'Redstone Reach';
    const destination = thornwall ? 'West Elderwood' : 'South Redstone Reach';
    const home = thornwall ? 'Thornwall Southgate' : 'Brasshaven Market Ring';
    const guide = thornwall ? 'Sera Talwin' : 'Varric';
    const contractName = thornwall ? 'Sweetroot for Southgate' : 'Copper for the Ring';
    const steps = thornwall ? THORNWALL_STEPS : JOURNEY_STEPS;
    report.journey = { kind: 'scripted E3 reachability probe', actions: [], observations: [], humanPlaytest: 'NOT RUN', maxDiscoveryActions: 16, maxTravelActions: 8, maxCombatActions: 80 };
    let phase = '';
    const nav = label => page.getByRole('navigation', { name: 'Game views' }).getByRole('button', { name: label, exact: true });
    const context = () => page.getByRole('region', { name: 'Context actions' });
    const cards = () => page.locator('.opportunity-group').filter({ has: page.getByRole('heading', { name: new RegExp('^' + region + '( · current)?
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
        await observe('after ' + label);
    }
    async function view(label) {
        if (!(await nav(label).getAttribute('class')).split(/\s+/).includes('selected')) await click(nav(label));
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
    async function travelTo(destination) {
        await view('Journal');
        for (let i = 0; i < 8; i++) {
            if ((await place()) === destination && !/Traveling|Waiting to depart/.test(await activity())) return;
            if (/Traveling|Waiting to depart/.test(await activity())) {
                const finish = context().getByRole('button', { name: /^Finish Journey$/i });
                if (await finish.count() === 1) { await click(finish); continue; }
                // A short observation window only, not an assumption that real time should run the simulation.
                const before = await activity();
                await page.waitForTimeout(1500);
                const after = await activity();
                if ((await place()) === destination && !/Traveling|Waiting to depart/.test(after)) return;
                throw new Error('Active travel has no unique visible completion/advance action. Activity before/after 1.5s: ' + before + ' / ' + after);
            }
            const work = byCategory('livelihood');
            const next = (thornwall && destination === home ? contract() : work).getByRole('button', { name: /^(Travel|Return|Go to|Explore for|Walk to)/i });
            if (await next.count() === 1) { await click(next); continue; }
            const look = context().getByRole('button', { name: 'Look Around', exact: true });
            if (await look.count() === 1) { await click(look); continue; }
            throw new Error('No visible livelihood route action to ' + destination);
        }
        throw new Error('Travel observation budget exhausted before ' + destination);
    }
    try {
        await stage('orientation', async () => {
            await view('Journal');
            for (let i = 0; i < 16; i++) {
                if (await byCategory('orientation').count() === 0 && await byCategory('preparation').count() === 1) return;
                const contact = byCategory('orientation').getByRole('button', { name: /^(Approach|Greet|Go to|Enter)/i });
                if (await contact.count() === 1) { await click(contact); continue; }
                const greet = context().getByRole('button', { name: new RegExp('^Greet · .*' + guide, 'i') });
                if (await greet.count() === 1) { await click(greet); continue; }
                const enter = context().getByRole('button', { name: new RegExp('^Enter · .*' + guide, 'i') });
                if (await enter.count() === 1) { await click(enter); continue; }
                const look = context().getByRole('button', { name: i < 8 ? 'Look Around' : 'Explore', exact: true });
                if (await look.count() === 1) { await click(look); continue; }
                const leave = context().getByRole('button', { name: 'Leave', exact: true });
                if (await leave.count() === 1) { await click(leave); continue; }
                throw new Error('No visible orientation or discovery action');
            }
            throw new Error('Guide not met within 16 ordinary discovery actions');
        });
        await stage('field preparation', async () => {
            await view('Journal');
            const prep = byCategory('preparation');
            if (await prep.getByRole('button', { name: /^Collect / }).count()) await action(prep, /^Collect /);
            if (await prep.getByRole('button', { name: /^Equip / }).count()) await action(prep, /^Equip /);
            if (!(await prep.innerText()).match(/preparation · complete/i)) throw new Error('Field preparation did not reach complete');
        });
        await stage('accept commitment', async () => {
            await action(contract(), new RegExp('^Accept · ' + contractName + '
            if (!(await contract().innerText()).match(/commitment · (active|ready|blocked)/i)) throw new Error('Copper commitment did not become accepted');
            const leave = context().getByRole('button', { name: 'Leave', exact: true });
            if (await leave.count() === 1) await click(leave);
        });
        await stage('outbound journey', () => travelTo(destination));
        if (thornwall) {
            await stage('gather sweetroot', async () => {
                await view('Journal');
                await action(contract(), /^Forage · Sweetroot Patch$/);
                if (!(await contract().innerText()).match(/commitment · active/i)) throw new Error('Active Sweetroot gathering not reflected in commitment');
                await click(context().getByRole('button', { name: /^Finish ·.*Sweetroot Patch/i }));
                await contract().getByText('Details', { exact: true }).click();
                if (!(await contract().innerText()).includes('✓ Carry 2 Elderwood Sweetroot')) throw new Error('Sweetroot delivery requirement not met');
                await view('Character');
                if (!(await page.locator('.primary-view').innerText()).match(/Elderwood Sweetroot/i)) throw new Error('Sweetroot not visible in inventory');
            });
            await stage('return journey', () => travelTo(home));
        } else {
        await stage('field encounter and recovery', async () => {
            await view('Journal');
            await action(byCategory('training'), /Seek a manageable field encounter/i);
            const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
            if (await attack().count() !== 1) throw new Error('Encounter did not expose Attack');
            for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                await click(attack());
                const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                if (await wait.count() === 1) await click(wait);
            }
            if (await attack().count()) throw new Error('Encounter still active after combat action budget');
            for (let i = 0; i < 3; i++) {
                const recover = byCategory('recovery').getByRole('button', { name: /^(Recover from defeat|Rest in safety|Catch your breath|Finish · (Recover from defeat|Rest in safety|Catch your breath))/i });
                if (await recover.count() !== 1) break;
                await click(recover);
            }
            if (await place() !== 'South Redstone Reach') throw new Error('Combat recovery returned character to another locality; field return not attempted in this scenario');
        });
        await stage('gather copper', async () => {
            await view('Journal');
            await action(byCategory('livelihood'), /^Mine .*copper ore/i);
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
                const next = work.getByRole('button');
                if (await context().getByRole('button', { name: /^Finish ·/ }).count() === 1) await click(context().getByRole('button', { name: /^Finish ·/ }));
                else if (await next.count() === 1) await click(next);
                else throw new Error('Forge opportunity lacks one actionable next step');
                if (i === 7) throw new Error('Forge work did not complete within action budget');
            }
            await view('Character');
            if (!(await page.locator('.primary-view').innerText()).match(/Redstone Copper Ingot/i)) throw new Error('Copper ingot not visible after smelting');
        });
        }
        await stage('deliver commitment', async () => {
            await view('Journal');
            await action(contract(), new RegExp('^Deliver · ' + contractName + '
            if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Delivery did not show credited or remembered consequence');
        });
        await stage('save progress and reopen', async () => {
            await page.getByRole('button', { name: 'Open menu', exact: true }).click();
            await page.getByRole('dialog').getByRole('button', { name: 'Save', exact: true }).first().click();
            page = await reopen();
            await page.locator('.status-panel').getByRole('heading', { name: 'R2 Wayfarer', exact: true }).waitFor();
            await view('Journal');
            if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Credited commitment not retained after reopening');
        });
    } finally {
        report.journey.actionCount = report.journey.actions.length;
    }
}
) }) }).locator('.opportunity-card');
    const byCategory = category => cards().filter({ has: page.locator('small').filter({ hasText: new RegExp('^' + category + ' ·', 'i') }) });
    const contract = () => cards().filter({ hasText: /Copper for the Ring/ });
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
        await observe('after ' + label);
    }
    async function view(label) {
        if (!(await nav(label).getAttribute('class')).split(/\s+/).includes('selected')) await click(nav(label));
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
            try { await run(); await observe('complete'); await shot('journey-' + String(JOURNEY_STEPS.indexOf(name)+1).padStart(2,'0')); }
            catch (error) {
                await observe('stopped: ' + error.message);
                await shot('journey-blocker').catch(() => {});
                throw error;
            }
        });
    }
    async function travelTo(destination) {
        await view('Journal');
        for (let i = 0; i < 8; i++) {
            if ((await place()) === destination && !/Traveling|Waiting to depart/.test(await activity())) return;
            if (/Traveling|Waiting to depart/.test(await activity())) {
                const finish = page.locator('.context-bar, .primary-view, .activity-panel').getByRole('button', { name: /^Finish.*(journey|travel)|^Continue (journey|travel)|^Advance/i });
                if (await finish.count() === 1) { await click(finish); continue; }
                // A short observation window only, not an assumption that real time should run the simulation.
                const before = await activity();
                await page.waitForTimeout(1500);
                const after = await activity();
                if ((await place()) === destination && !/Traveling|Waiting to depart/.test(after)) return;
                throw new Error('Active travel has no unique visible completion/advance action. Activity before/after 1.5s: ' + before + ' / ' + after);
            }
            const work = byCategory('livelihood');
            const next = work.getByRole('button', { name: /^(Travel|Return|Go to|Explore for|Walk to)/i });
            if (await next.count() === 1) { await click(next); continue; }
            const look = context().getByRole('button', { name: 'Look Around', exact: true });
            if (await look.count() === 1) { await click(look); continue; }
            throw new Error('No visible livelihood route action to ' + destination);
        }
        throw new Error('Travel observation budget exhausted before ' + destination);
    }
    try {
        await stage('orientation', async () => {
            await view('Journal');
            for (let i = 0; i < 16; i++) {
                if (await byCategory('preparation').count()) return;
                const contact = byCategory('orientation').getByRole('button', { name: /^(Approach|Greet|Go to|Enter)/i });
                if (await contact.count() === 1) { await click(contact); continue; }
                const greet = context().getByRole('button', { name: /^Greet · .*Varric/i });
                if (await greet.count() === 1) { await click(greet); continue; }
                const enter = context().getByRole('button', { name: /^Enter · .*Varric/i });
                if (await enter.count() === 1) { await click(enter); continue; }
                const look = context().getByRole('button', { name: i < 8 ? 'Look Around' : 'Explore', exact: true });
                if (await look.count() === 1) { await click(look); continue; }
                const leave = context().getByRole('button', { name: 'Leave', exact: true });
                if (await leave.count() === 1) { await click(leave); continue; }
                throw new Error('No visible orientation or discovery action');
            }
            throw new Error('Guide not met within 16 ordinary discovery actions');
        });
        await stage('field preparation', async () => {
            await view('Journal');
            const prep = byCategory('preparation');
            if (await prep.getByRole('button', { name: /^Collect / }).count()) await action(prep, /^Collect /);
            if (await prep.getByRole('button', { name: /^Equip / }).count()) await action(prep, /^Equip /);
            if (!(await prep.innerText()).match(/preparation · complete/i)) throw new Error('Field preparation did not reach complete');
        });
        await stage('accept commitment', async () => {
            await action(contract(), /^Accept · Copper for the Ring$/);
            if (!(await contract().innerText()).match(/commitment · (active|ready|blocked)/i)) throw new Error('Copper commitment did not become accepted');
            const leave = context().getByRole('button', { name: 'Leave', exact: true });
            if (await leave.count() === 1) await click(leave);
        });
        await stage('outbound journey', () => travelTo('South Redstone Reach'));
        await stage('field encounter and recovery', async () => {
            await view('Journal');
            await action(byCategory('training'), /Seek a manageable field encounter/i);
            const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
            if (await attack().count() !== 1) throw new Error('Encounter did not expose Attack');
            for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                await click(attack());
                const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                if (await wait.count() === 1) await click(wait);
            }
            if (await attack().count()) throw new Error('Encounter still active after combat action budget');
            for (let i = 0; i < 3; i++) {
                const recover = byCategory('recovery').getByRole('button', { name: /^(Recover from defeat|Rest in safety|Catch your breath|Finish · (Recover from defeat|Rest in safety|Catch your breath))/i });
                if (await recover.count() !== 1) break;
                await click(recover);
            }
            if (await place() !== 'South Redstone Reach') throw new Error('Combat recovery returned character to another locality; field return not attempted in this scenario');
        });
        await stage('gather copper', async () => {
            await view('Journal');
            await action(byCategory('livelihood'), /^Mine .*copper ore/i);
            await action(byCategory('livelihood'), /^Finish ·/);
            await view('Character');
            if (!(await page.locator('.primary-view').innerText()).match(/Redstone Copper Ore/i)) throw new Error('Copper ore not visible in carried items after work');
        });
        await stage('return journey', () => travelTo('Brasshaven Market Ring'));
        await stage('forge production', async () => {
            await view('Journal');
            for (let i = 0; i < 8; i++) {
                const work = byCategory('livelihood');
                if ((await work.innerText()).match(/livelihood · complete/i)) break;
                const next = work.getByRole('button');
                if (await next.count() === 1) await click(next);
                else throw new Error('Forge opportunity lacks one actionable next step');
                if (i === 7) throw new Error('Forge work did not complete within action budget');
            }
            await view('Character');
            if (!(await page.locator('.primary-view').innerText()).match(/Redstone Copper Ingot/i)) throw new Error('Copper ingot not visible after smelting');
        });
        await stage('deliver commitment', async () => {
            await view('Journal');
            await action(contract(), /^Deliver · Copper for the Ring$/);
            if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Delivery did not show credited or remembered consequence');
        });
        await stage('save progress and reopen', async () => {
            await page.getByRole('button', { name: 'Open menu', exact: true }).click();
            await page.getByRole('dialog').getByRole('button', { name: 'Save', exact: true }).first().click();
            page = await reopen();
            await page.locator('.status-panel').getByRole('heading', { name: 'R2 Wayfarer', exact: true }).waitFor();
            await view('Journal');
            if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Credited commitment not retained after reopening');
        });
    } finally {
        report.journey.actionCount = report.journey.actions.length;
    }
}
));
            if (!(await contract().innerText()).match(/commitment · (active|ready|blocked)/i)) throw new Error('Copper commitment did not become accepted');
            const leave = context().getByRole('button', { name: 'Leave', exact: true });
            if (await leave.count() === 1) await click(leave);
        });
        await stage('outbound journey', () => travelTo('South Redstone Reach'));
        await stage('field encounter and recovery', async () => {
            await view('Journal');
            await action(byCategory('training'), /Seek a manageable field encounter/i);
            const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
            if (await attack().count() !== 1) throw new Error('Encounter did not expose Attack');
            for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                await click(attack());
                const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                if (await wait.count() === 1) await click(wait);
            }
            if (await attack().count()) throw new Error('Encounter still active after combat action budget');
            for (let i = 0; i < 3; i++) {
                const recover = byCategory('recovery').getByRole('button', { name: /^(Recover from defeat|Rest in safety|Catch your breath|Finish · (Recover from defeat|Rest in safety|Catch your breath))/i });
                if (await recover.count() !== 1) break;
                await click(recover);
            }
            if (await place() !== 'South Redstone Reach') throw new Error('Combat recovery returned character to another locality; field return not attempted in this scenario');
        });
        await stage('gather copper', async () => {
            await view('Journal');
            await action(byCategory('livelihood'), /^Mine .*copper ore/i);
            await action(byCategory('livelihood'), /^Finish ·/);
            await view('Character');
            if (!(await page.locator('.primary-view').innerText()).match(/Redstone Copper Ore/i)) throw new Error('Copper ore not visible in carried items after work');
        });
        await stage('return journey', () => travelTo('Brasshaven Market Ring'));
        await stage('forge production', async () => {
            await view('Journal');
            for (let i = 0; i < 8; i++) {
                const work = byCategory('livelihood');
                if ((await work.innerText()).match(/livelihood · complete/i)) break;
                const next = work.getByRole('button');
                if (await next.count() === 1) await click(next);
                else throw new Error('Forge opportunity lacks one actionable next step');
                if (i === 7) throw new Error('Forge work did not complete within action budget');
            }
            await view('Character');
            if (!(await page.locator('.primary-view').innerText()).match(/Redstone Copper Ingot/i)) throw new Error('Copper ingot not visible after smelting');
        });
        await stage('deliver commitment', async () => {
            await view('Journal');
            await action(contract(), /^Deliver · Copper for the Ring$/);
            if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Delivery did not show credited or remembered consequence');
        });
        await stage('save progress and reopen', async () => {
            await page.getByRole('button', { name: 'Open menu', exact: true }).click();
            await page.getByRole('dialog').getByRole('button', { name: 'Save', exact: true }).first().click();
            page = await reopen();
            await page.locator('.status-panel').getByRole('heading', { name: 'R2 Wayfarer', exact: true }).waitFor();
            await view('Journal');
            if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Credited commitment not retained after reopening');
        });
    } finally {
        report.journey.actionCount = report.journey.actions.length;
    }
}
) }) }).locator('.opportunity-card');
    const byCategory = category => cards().filter({ has: page.locator('small').filter({ hasText: new RegExp('^' + category + ' ·', 'i') }) });
    const contract = () => cards().filter({ hasText: /Copper for the Ring/ });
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
        await observe('after ' + label);
    }
    async function view(label) {
        if (!(await nav(label).getAttribute('class')).split(/\s+/).includes('selected')) await click(nav(label));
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
            try { await run(); await observe('complete'); await shot('journey-' + String(JOURNEY_STEPS.indexOf(name)+1).padStart(2,'0')); }
            catch (error) {
                await observe('stopped: ' + error.message);
                await shot('journey-blocker').catch(() => {});
                throw error;
            }
        });
    }
    async function travelTo(destination) {
        await view('Journal');
        for (let i = 0; i < 8; i++) {
            if ((await place()) === destination && !/Traveling|Waiting to depart/.test(await activity())) return;
            if (/Traveling|Waiting to depart/.test(await activity())) {
                const finish = page.locator('.context-bar, .primary-view, .activity-panel').getByRole('button', { name: /^Finish.*(journey|travel)|^Continue (journey|travel)|^Advance/i });
                if (await finish.count() === 1) { await click(finish); continue; }
                // A short observation window only, not an assumption that real time should run the simulation.
                const before = await activity();
                await page.waitForTimeout(1500);
                const after = await activity();
                if ((await place()) === destination && !/Traveling|Waiting to depart/.test(after)) return;
                throw new Error('Active travel has no unique visible completion/advance action. Activity before/after 1.5s: ' + before + ' / ' + after);
            }
            const work = byCategory('livelihood');
            const next = work.getByRole('button', { name: /^(Travel|Return|Go to|Explore for|Walk to)/i });
            if (await next.count() === 1) { await click(next); continue; }
            const look = context().getByRole('button', { name: 'Look Around', exact: true });
            if (await look.count() === 1) { await click(look); continue; }
            throw new Error('No visible livelihood route action to ' + destination);
        }
        throw new Error('Travel observation budget exhausted before ' + destination);
    }
    try {
        await stage('orientation', async () => {
            await view('Journal');
            for (let i = 0; i < 16; i++) {
                if (await byCategory('preparation').count()) return;
                const contact = byCategory('orientation').getByRole('button', { name: /^(Approach|Greet|Go to|Enter)/i });
                if (await contact.count() === 1) { await click(contact); continue; }
                const greet = context().getByRole('button', { name: /^Greet · .*Varric/i });
                if (await greet.count() === 1) { await click(greet); continue; }
                const enter = context().getByRole('button', { name: /^Enter · .*Varric/i });
                if (await enter.count() === 1) { await click(enter); continue; }
                const look = context().getByRole('button', { name: i < 8 ? 'Look Around' : 'Explore', exact: true });
                if (await look.count() === 1) { await click(look); continue; }
                const leave = context().getByRole('button', { name: 'Leave', exact: true });
                if (await leave.count() === 1) { await click(leave); continue; }
                throw new Error('No visible orientation or discovery action');
            }
            throw new Error('Guide not met within 16 ordinary discovery actions');
        });
        await stage('field preparation', async () => {
            await view('Journal');
            const prep = byCategory('preparation');
            if (await prep.getByRole('button', { name: /^Collect / }).count()) await action(prep, /^Collect /);
            if (await prep.getByRole('button', { name: /^Equip / }).count()) await action(prep, /^Equip /);
            if (!(await prep.innerText()).match(/preparation · complete/i)) throw new Error('Field preparation did not reach complete');
        });
        await stage('accept commitment', async () => {
            await action(contract(), /^Accept · Copper for the Ring$/);
            if (!(await contract().innerText()).match(/commitment · (active|ready|blocked)/i)) throw new Error('Copper commitment did not become accepted');
            const leave = context().getByRole('button', { name: 'Leave', exact: true });
            if (await leave.count() === 1) await click(leave);
        });
        await stage('outbound journey', () => travelTo('South Redstone Reach'));
        await stage('field encounter and recovery', async () => {
            await view('Journal');
            await action(byCategory('training'), /Seek a manageable field encounter/i);
            const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
            if (await attack().count() !== 1) throw new Error('Encounter did not expose Attack');
            for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                await click(attack());
                const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                if (await wait.count() === 1) await click(wait);
            }
            if (await attack().count()) throw new Error('Encounter still active after combat action budget');
            for (let i = 0; i < 3; i++) {
                const recover = byCategory('recovery').getByRole('button', { name: /^(Recover from defeat|Rest in safety|Catch your breath|Finish · (Recover from defeat|Rest in safety|Catch your breath))/i });
                if (await recover.count() !== 1) break;
                await click(recover);
            }
            if (await place() !== 'South Redstone Reach') throw new Error('Combat recovery returned character to another locality; field return not attempted in this scenario');
        });
        await stage('gather copper', async () => {
            await view('Journal');
            await action(byCategory('livelihood'), /^Mine .*copper ore/i);
            await action(byCategory('livelihood'), /^Finish ·/);
            await view('Character');
            if (!(await page.locator('.primary-view').innerText()).match(/Redstone Copper Ore/i)) throw new Error('Copper ore not visible in carried items after work');
        });
        await stage('return journey', () => travelTo('Brasshaven Market Ring'));
        await stage('forge production', async () => {
            await view('Journal');
            for (let i = 0; i < 8; i++) {
                const work = byCategory('livelihood');
                if ((await work.innerText()).match(/livelihood · complete/i)) break;
                const next = work.getByRole('button');
                if (await next.count() === 1) await click(next);
                else throw new Error('Forge opportunity lacks one actionable next step');
                if (i === 7) throw new Error('Forge work did not complete within action budget');
            }
            await view('Character');
            if (!(await page.locator('.primary-view').innerText()).match(/Redstone Copper Ingot/i)) throw new Error('Copper ingot not visible after smelting');
        });
        await stage('deliver commitment', async () => {
            await view('Journal');
            await action(contract(), /^Deliver · Copper for the Ring$/);
            if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Delivery did not show credited or remembered consequence');
        });
        await stage('save progress and reopen', async () => {
            await page.getByRole('button', { name: 'Open menu', exact: true }).click();
            await page.getByRole('dialog').getByRole('button', { name: 'Save', exact: true }).first().click();
            page = await reopen();
            await page.locator('.status-panel').getByRole('heading', { name: 'R2 Wayfarer', exact: true }).waitFor();
            await view('Journal');
            if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Credited commitment not retained after reopening');
        });
    } finally {
        report.journey.actionCount = report.journey.actions.length;
    }
}
));
            if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Delivery did not show credited or remembered consequence');
        });
        await stage('save progress and reopen', async () => {
            await page.getByRole('button', { name: 'Open menu', exact: true }).click();
            await page.getByRole('dialog').getByRole('button', { name: 'Save', exact: true }).first().click();
            page = await reopen();
            await page.locator('.status-panel').getByRole('heading', { name: 'R2 Wayfarer', exact: true }).waitFor();
            await view('Journal');
            if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Credited commitment not retained after reopening');
        });
    } finally {
        report.journey.actionCount = report.journey.actions.length;
    }
}
) }) }).locator('.opportunity-card');
    const byCategory = category => cards().filter({ has: page.locator('small').filter({ hasText: new RegExp('^' + category + ' ·', 'i') }) });
    const contract = () => cards().filter({ hasText: /Copper for the Ring/ });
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
        await observe('after ' + label);
    }
    async function view(label) {
        if (!(await nav(label).getAttribute('class')).split(/\s+/).includes('selected')) await click(nav(label));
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
            try { await run(); await observe('complete'); await shot('journey-' + String(JOURNEY_STEPS.indexOf(name)+1).padStart(2,'0')); }
            catch (error) {
                await observe('stopped: ' + error.message);
                await shot('journey-blocker').catch(() => {});
                throw error;
            }
        });
    }
    async function travelTo(destination) {
        await view('Journal');
        for (let i = 0; i < 8; i++) {
            if ((await place()) === destination && !/Traveling|Waiting to depart/.test(await activity())) return;
            if (/Traveling|Waiting to depart/.test(await activity())) {
                const finish = page.locator('.context-bar, .primary-view, .activity-panel').getByRole('button', { name: /^Finish.*(journey|travel)|^Continue (journey|travel)|^Advance/i });
                if (await finish.count() === 1) { await click(finish); continue; }
                // A short observation window only, not an assumption that real time should run the simulation.
                const before = await activity();
                await page.waitForTimeout(1500);
                const after = await activity();
                if ((await place()) === destination && !/Traveling|Waiting to depart/.test(after)) return;
                throw new Error('Active travel has no unique visible completion/advance action. Activity before/after 1.5s: ' + before + ' / ' + after);
            }
            const work = byCategory('livelihood');
            const next = work.getByRole('button', { name: /^(Travel|Return|Go to|Explore for|Walk to)/i });
            if (await next.count() === 1) { await click(next); continue; }
            const look = context().getByRole('button', { name: 'Look Around', exact: true });
            if (await look.count() === 1) { await click(look); continue; }
            throw new Error('No visible livelihood route action to ' + destination);
        }
        throw new Error('Travel observation budget exhausted before ' + destination);
    }
    try {
        await stage('orientation', async () => {
            await view('Journal');
            for (let i = 0; i < 16; i++) {
                if (await byCategory('preparation').count()) return;
                const contact = byCategory('orientation').getByRole('button', { name: /^(Approach|Greet|Go to|Enter)/i });
                if (await contact.count() === 1) { await click(contact); continue; }
                const greet = context().getByRole('button', { name: /^Greet · .*Varric/i });
                if (await greet.count() === 1) { await click(greet); continue; }
                const enter = context().getByRole('button', { name: /^Enter · .*Varric/i });
                if (await enter.count() === 1) { await click(enter); continue; }
                const look = context().getByRole('button', { name: i < 8 ? 'Look Around' : 'Explore', exact: true });
                if (await look.count() === 1) { await click(look); continue; }
                const leave = context().getByRole('button', { name: 'Leave', exact: true });
                if (await leave.count() === 1) { await click(leave); continue; }
                throw new Error('No visible orientation or discovery action');
            }
            throw new Error('Guide not met within 16 ordinary discovery actions');
        });
        await stage('field preparation', async () => {
            await view('Journal');
            const prep = byCategory('preparation');
            if (await prep.getByRole('button', { name: /^Collect / }).count()) await action(prep, /^Collect /);
            if (await prep.getByRole('button', { name: /^Equip / }).count()) await action(prep, /^Equip /);
            if (!(await prep.innerText()).match(/preparation · complete/i)) throw new Error('Field preparation did not reach complete');
        });
        await stage('accept commitment', async () => {
            await action(contract(), /^Accept · Copper for the Ring$/);
            if (!(await contract().innerText()).match(/commitment · (active|ready|blocked)/i)) throw new Error('Copper commitment did not become accepted');
            const leave = context().getByRole('button', { name: 'Leave', exact: true });
            if (await leave.count() === 1) await click(leave);
        });
        await stage('outbound journey', () => travelTo('South Redstone Reach'));
        await stage('field encounter and recovery', async () => {
            await view('Journal');
            await action(byCategory('training'), /Seek a manageable field encounter/i);
            const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
            if (await attack().count() !== 1) throw new Error('Encounter did not expose Attack');
            for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                await click(attack());
                const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                if (await wait.count() === 1) await click(wait);
            }
            if (await attack().count()) throw new Error('Encounter still active after combat action budget');
            for (let i = 0; i < 3; i++) {
                const recover = byCategory('recovery').getByRole('button', { name: /^(Recover from defeat|Rest in safety|Catch your breath|Finish · (Recover from defeat|Rest in safety|Catch your breath))/i });
                if (await recover.count() !== 1) break;
                await click(recover);
            }
            if (await place() !== 'South Redstone Reach') throw new Error('Combat recovery returned character to another locality; field return not attempted in this scenario');
        });
        await stage('gather copper', async () => {
            await view('Journal');
            await action(byCategory('livelihood'), /^Mine .*copper ore/i);
            await action(byCategory('livelihood'), /^Finish ·/);
            await view('Character');
            if (!(await page.locator('.primary-view').innerText()).match(/Redstone Copper Ore/i)) throw new Error('Copper ore not visible in carried items after work');
        });
        await stage('return journey', () => travelTo('Brasshaven Market Ring'));
        await stage('forge production', async () => {
            await view('Journal');
            for (let i = 0; i < 8; i++) {
                const work = byCategory('livelihood');
                if ((await work.innerText()).match(/livelihood · complete/i)) break;
                const next = work.getByRole('button');
                if (await next.count() === 1) await click(next);
                else throw new Error('Forge opportunity lacks one actionable next step');
                if (i === 7) throw new Error('Forge work did not complete within action budget');
            }
            await view('Character');
            if (!(await page.locator('.primary-view').innerText()).match(/Redstone Copper Ingot/i)) throw new Error('Copper ingot not visible after smelting');
        });
        await stage('deliver commitment', async () => {
            await view('Journal');
            await action(contract(), /^Deliver · Copper for the Ring$/);
            if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Delivery did not show credited or remembered consequence');
        });
        await stage('save progress and reopen', async () => {
            await page.getByRole('button', { name: 'Open menu', exact: true }).click();
            await page.getByRole('dialog').getByRole('button', { name: 'Save', exact: true }).first().click();
            page = await reopen();
            await page.locator('.status-panel').getByRole('heading', { name: 'R2 Wayfarer', exact: true }).waitFor();
            await view('Journal');
            if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Credited commitment not retained after reopening');
        });
    } finally {
        report.journey.actionCount = report.journey.actions.length;
    }
}
));
            if (!(await contract().innerText()).match(/commitment · (active|ready|blocked)/i)) throw new Error('Copper commitment did not become accepted');
            const leave = context().getByRole('button', { name: 'Leave', exact: true });
            if (await leave.count() === 1) await click(leave);
        });
        await stage('outbound journey', () => travelTo('South Redstone Reach'));
        await stage('field encounter and recovery', async () => {
            await view('Journal');
            await action(byCategory('training'), /Seek a manageable field encounter/i);
            const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
            if (await attack().count() !== 1) throw new Error('Encounter did not expose Attack');
            for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                await click(attack());
                const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                if (await wait.count() === 1) await click(wait);
            }
            if (await attack().count()) throw new Error('Encounter still active after combat action budget');
            for (let i = 0; i < 3; i++) {
                const recover = byCategory('recovery').getByRole('button', { name: /^(Recover from defeat|Rest in safety|Catch your breath|Finish · (Recover from defeat|Rest in safety|Catch your breath))/i });
                if (await recover.count() !== 1) break;
                await click(recover);
            }
            if (await place() !== 'South Redstone Reach') throw new Error('Combat recovery returned character to another locality; field return not attempted in this scenario');
        });
        await stage('gather copper', async () => {
            await view('Journal');
            await action(byCategory('livelihood'), /^Mine .*copper ore/i);
            await action(byCategory('livelihood'), /^Finish ·/);
            await view('Character');
            if (!(await page.locator('.primary-view').innerText()).match(/Redstone Copper Ore/i)) throw new Error('Copper ore not visible in carried items after work');
        });
        await stage('return journey', () => travelTo('Brasshaven Market Ring'));
        await stage('forge production', async () => {
            await view('Journal');
            for (let i = 0; i < 8; i++) {
                const work = byCategory('livelihood');
                if ((await work.innerText()).match(/livelihood · complete/i)) break;
                const next = work.getByRole('button');
                if (await next.count() === 1) await click(next);
                else throw new Error('Forge opportunity lacks one actionable next step');
                if (i === 7) throw new Error('Forge work did not complete within action budget');
            }
            await view('Character');
            if (!(await page.locator('.primary-view').innerText()).match(/Redstone Copper Ingot/i)) throw new Error('Copper ingot not visible after smelting');
        });
        await stage('deliver commitment', async () => {
            await view('Journal');
            await action(contract(), /^Deliver · Copper for the Ring$/);
            if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Delivery did not show credited or remembered consequence');
        });
        await stage('save progress and reopen', async () => {
            await page.getByRole('button', { name: 'Open menu', exact: true }).click();
            await page.getByRole('dialog').getByRole('button', { name: 'Save', exact: true }).first().click();
            page = await reopen();
            await page.locator('.status-panel').getByRole('heading', { name: 'R2 Wayfarer', exact: true }).waitFor();
            await view('Journal');
            if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Credited commitment not retained after reopening');
        });
    } finally {
        report.journey.actionCount = report.journey.actions.length;
    }
}
) }) }).locator('.opportunity-card');
    const byCategory = category => cards().filter({ has: page.locator('small').filter({ hasText: new RegExp('^' + category + ' ·', 'i') }) });
    const contract = () => cards().filter({ hasText: /Copper for the Ring/ });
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
        await observe('after ' + label);
    }
    async function view(label) {
        if (!(await nav(label).getAttribute('class')).split(/\s+/).includes('selected')) await click(nav(label));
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
            try { await run(); await observe('complete'); await shot('journey-' + String(JOURNEY_STEPS.indexOf(name)+1).padStart(2,'0')); }
            catch (error) {
                await observe('stopped: ' + error.message);
                await shot('journey-blocker').catch(() => {});
                throw error;
            }
        });
    }
    async function travelTo(destination) {
        await view('Journal');
        for (let i = 0; i < 8; i++) {
            if ((await place()) === destination && !/Traveling|Waiting to depart/.test(await activity())) return;
            if (/Traveling|Waiting to depart/.test(await activity())) {
                const finish = page.locator('.context-bar, .primary-view, .activity-panel').getByRole('button', { name: /^Finish.*(journey|travel)|^Continue (journey|travel)|^Advance/i });
                if (await finish.count() === 1) { await click(finish); continue; }
                // A short observation window only, not an assumption that real time should run the simulation.
                const before = await activity();
                await page.waitForTimeout(1500);
                const after = await activity();
                if ((await place()) === destination && !/Traveling|Waiting to depart/.test(after)) return;
                throw new Error('Active travel has no unique visible completion/advance action. Activity before/after 1.5s: ' + before + ' / ' + after);
            }
            const work = byCategory('livelihood');
            const next = work.getByRole('button', { name: /^(Travel|Return|Go to|Explore for|Walk to)/i });
            if (await next.count() === 1) { await click(next); continue; }
            const look = context().getByRole('button', { name: 'Look Around', exact: true });
            if (await look.count() === 1) { await click(look); continue; }
            throw new Error('No visible livelihood route action to ' + destination);
        }
        throw new Error('Travel observation budget exhausted before ' + destination);
    }
    try {
        await stage('orientation', async () => {
            await view('Journal');
            for (let i = 0; i < 16; i++) {
                if (await byCategory('preparation').count()) return;
                const contact = byCategory('orientation').getByRole('button', { name: /^(Approach|Greet|Go to|Enter)/i });
                if (await contact.count() === 1) { await click(contact); continue; }
                const greet = context().getByRole('button', { name: /^Greet · .*Varric/i });
                if (await greet.count() === 1) { await click(greet); continue; }
                const enter = context().getByRole('button', { name: /^Enter · .*Varric/i });
                if (await enter.count() === 1) { await click(enter); continue; }
                const look = context().getByRole('button', { name: i < 8 ? 'Look Around' : 'Explore', exact: true });
                if (await look.count() === 1) { await click(look); continue; }
                const leave = context().getByRole('button', { name: 'Leave', exact: true });
                if (await leave.count() === 1) { await click(leave); continue; }
                throw new Error('No visible orientation or discovery action');
            }
            throw new Error('Guide not met within 16 ordinary discovery actions');
        });
        await stage('field preparation', async () => {
            await view('Journal');
            const prep = byCategory('preparation');
            if (await prep.getByRole('button', { name: /^Collect / }).count()) await action(prep, /^Collect /);
            if (await prep.getByRole('button', { name: /^Equip / }).count()) await action(prep, /^Equip /);
            if (!(await prep.innerText()).match(/preparation · complete/i)) throw new Error('Field preparation did not reach complete');
        });
        await stage('accept commitment', async () => {
            await action(contract(), /^Accept · Copper for the Ring$/);
            if (!(await contract().innerText()).match(/commitment · (active|ready|blocked)/i)) throw new Error('Copper commitment did not become accepted');
            const leave = context().getByRole('button', { name: 'Leave', exact: true });
            if (await leave.count() === 1) await click(leave);
        });
        await stage('outbound journey', () => travelTo('South Redstone Reach'));
        await stage('field encounter and recovery', async () => {
            await view('Journal');
            await action(byCategory('training'), /Seek a manageable field encounter/i);
            const attack = () => context().getByRole('button', { name: 'Attack', exact: true });
            if (await attack().count() !== 1) throw new Error('Encounter did not expose Attack');
            for (let i = 0; i < 80 && await attack().count() === 1; i++) {
                await click(attack());
                const wait = context().getByRole('button', { name: 'Wait · 3s', exact: true });
                if (await wait.count() === 1) await click(wait);
            }
            if (await attack().count()) throw new Error('Encounter still active after combat action budget');
            for (let i = 0; i < 3; i++) {
                const recover = byCategory('recovery').getByRole('button', { name: /^(Recover from defeat|Rest in safety|Catch your breath|Finish · (Recover from defeat|Rest in safety|Catch your breath))/i });
                if (await recover.count() !== 1) break;
                await click(recover);
            }
            if (await place() !== 'South Redstone Reach') throw new Error('Combat recovery returned character to another locality; field return not attempted in this scenario');
        });
        await stage('gather copper', async () => {
            await view('Journal');
            await action(byCategory('livelihood'), /^Mine .*copper ore/i);
            await action(byCategory('livelihood'), /^Finish ·/);
            await view('Character');
            if (!(await page.locator('.primary-view').innerText()).match(/Redstone Copper Ore/i)) throw new Error('Copper ore not visible in carried items after work');
        });
        await stage('return journey', () => travelTo('Brasshaven Market Ring'));
        await stage('forge production', async () => {
            await view('Journal');
            for (let i = 0; i < 8; i++) {
                const work = byCategory('livelihood');
                if ((await work.innerText()).match(/livelihood · complete/i)) break;
                const next = work.getByRole('button');
                if (await next.count() === 1) await click(next);
                else throw new Error('Forge opportunity lacks one actionable next step');
                if (i === 7) throw new Error('Forge work did not complete within action budget');
            }
            await view('Character');
            if (!(await page.locator('.primary-view').innerText()).match(/Redstone Copper Ingot/i)) throw new Error('Copper ingot not visible after smelting');
        });
        await stage('deliver commitment', async () => {
            await view('Journal');
            await action(contract(), /^Deliver · Copper for the Ring$/);
            if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Delivery did not show credited or remembered consequence');
        });
        await stage('save progress and reopen', async () => {
            await page.getByRole('button', { name: 'Open menu', exact: true }).click();
            await page.getByRole('dialog').getByRole('button', { name: 'Save', exact: true }).first().click();
            page = await reopen();
            await page.locator('.status-panel').getByRole('heading', { name: 'R2 Wayfarer', exact: true }).waitFor();
            await view('Journal');
            if (!(await contract().innerText()).match(/credited|remembered/i)) throw new Error('Credited commitment not retained after reopening');
        });
    } finally {
        report.journey.actionCount = report.journey.actions.length;
    }
}
