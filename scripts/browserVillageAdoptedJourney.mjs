// Ordinary adopted-mode village probe. Use visible controls and public commands
// only; the pre-adoption directional journey remains in browserVillageJourney.mjs.
export async function runAdoptedVillageJourney({ getPage, report, proof, stage, view, click, context, place, activity, observe, cross, reachVenue, characterWallet, quantity, playerCommand, waitHour, saveAndReopen, assertScene }) {
    const merewatch = 'Merewatch Landing', tideglass = 'Tideglass Landing', reedport = 'Mistmere Reedport';
    const greatMere = 'Great Mere Ferry', packet = 'Mere-Delta Packet Boat';
    Object.assign(proof, { mode: 'adopted-locality', ferries: [], trades: [], landJourneys: [], contacts: [], workshopContexts: [], landDepartureBlocked: 0 });
    const page = () => getPage();
    async function checkPlace(expected) {
        if (await place() !== expected) throw new Error('Expected ' + expected + '; got ' + await place());
    }
    async function contextButton(pattern, group) {
        await view('Area');
        const opts = typeof pattern === 'string' ? { name: pattern, exact: true } : { name: pattern };
        let target = context().getByRole('button', opts);
        if (group && (!await target.count() || !await target.first().isVisible())) {
            const toggle = context().getByRole('button', { name: new RegExp('^' + group + ' \\(\\d+\\)$') });
            if (await toggle.count() === 1 && await toggle.getAttribute('aria-expanded') !== 'true') await click(toggle);
            target = context().getByRole('button', opts);
        }
        return target;
    }
    async function leave() {
        const button = await contextButton('Leave', 'Routes');
        if (await button.count() === 1 && await button.isVisible()) await click(button);
    }
    async function arriveVillage(expected) {
        await checkPlace(expected);
        await assertScene('settlement');
        await observe('adopted village arrival: ' + expected);
    }
    async function awaitOpen(start, end) {
        for (let i = 0; i <= 24; i++) {
            const clock = (await page().locator('[data-world-time]').getAttribute('data-world-time')).match(/,\s*(\d{2}):/);
            if (!clock) throw new Error('Visible world clock unavailable');
            const hour = Number(clock[1]);
            if (hour >= start && hour < end) return;
            if (i < 24) await waitHour();
        }
        throw new Error('Authored opening window not reached');
    }
    async function interact(pattern, group = 'Contacts') {
        const button = await contextButton(pattern, group);
        await click(button);
        proof.contacts.push(await observe('reached interaction: ' + String(pattern)));
    }
    async function ferry(service, target, fare, contactPattern = null, persistence = false) {
        if (contactPattern) {
            await reachVenue(contactPattern);
            // No repeated contacts or learned-route prerequisite. The first
            // legitimate approach is sufficient; only wait for authored hours.
            if (await place() === tideglass) await awaitOpen(5, 18);
        }
        const before = await characterWallet();
        const button = await contextButton(new RegExp('^' + service + ' → ' + target + ' ·'), 'Departures');
        if (await button.count() !== 1 || !await button.isEnabled()) throw new Error('First contextual departure unavailable: ' + service + ' to ' + target);
        const quote = await button.innerText();
        if (!new RegExp(' · ' + fare + ' coin ·', 'i').test(quote)) throw new Error('Unexpected displayed fare: ' + quote);
        await click(button);
        if (await characterWallet() !== before - fare) throw new Error('Fare not debited exactly once');
        await view('Area');
        if (persistence) {
            if (!/Waiting to depart/i.test(await activity())) throw new Error('Booked waiting phase not visible');
            await saveAndReopen();
            await view('Area');
            if (!/Waiting to depart/i.test(await activity())) throw new Error('Waiting booking not preserved');
            proof.waitingReopened = true;
            for (let i = 0; i < 4 && /Waiting to depart/i.test(await activity()); i++) await waitHour();
            if (!/Traveling/i.test(await activity()) || await place() === target) throw new Error('In-transit phase unavailable after ordinary wait');
            await saveAndReopen();
            await view('Area');
            if (!/Traveling/i.test(await activity())) throw new Error('In-transit booking not preserved');
            proof.inTransitReopened = true;
        }
        await click(context().getByRole('button', { name: 'Finish Journey', exact: true }));
        await checkPlace(target);
        if (await characterWallet() !== before - fare) throw new Error('Additional debit on arrival');
        proof.ferries.push({ service, destination: target, fare, quote, before, after: before - fare, contextualApproach: Boolean(contactPattern) });
        proof.route.push(target);
    }
    async function tradeSection() {
        await view('Craft');
        const tab = page().locator('[data-view-section="trade"]');
        if (await tab.count() === 1 && await tab.getAttribute('aria-pressed') !== 'true') await click(tab);
        return page().locator('.craft-view section[aria-labelledby="craft-trade-heading"]');
    }
    async function tradeAt(pattern, name, item, openHour, closeHour, buyPrice, sellPrice) {
        await reachVenue(pattern);
        await awaitOpen(openHour, closeHour);
        await interact(/^Browse wares with /);
        const before = await characterWallet(), carried = await quantity(item);
        let trade = await tradeSection();
        const buy = trade.getByRole('button', { name: 'Buy · ' + item, exact: true });
        if (await buy.count() !== 1 || !(await buy.locator('xpath=ancestor::article[1]').innerText()).includes(buyPrice + ' Coin')) throw new Error('Incorrect rendered purchase offer: ' + item);
        await click(buy);
        const afterBuy = await characterWallet();
        if (afterBuy !== before - buyPrice || await quantity(item) !== carried + 1) throw new Error('Rendered purchase failed: ' + item);
        trade = await tradeSection();
        const sale = trade.getByRole('button', { name: 'Sell 1 · ' + item, exact: true });
        if (await sale.count() !== 1 || !(await sale.locator('xpath=ancestor::article[1]').innerText()).includes(sellPrice + ' Coin each')) throw new Error('Incorrect rendered sale offer: ' + item);
        await click(sale);
        const afterSale = await characterWallet();
        if (afterSale !== afterBuy + sellPrice || await quantity(item) !== carried) throw new Error('Rendered sale failed: ' + item);
        proof.trades.push({ merchant: name, item, before, afterBuy, afterSale, buyPrice, sellPrice, surface: 'rendered trade cards' });
        await leave();
    }
    async function workshop(pattern, action, label, hours = null) {
        await reachVenue(pattern);
        if (hours) await awaitOpen(...hours);
        await interact(action);
        const open = await contextButton('Open Craft', 'Workshop');
        if (await open.count() !== 1 || !await open.isEnabled()) throw new Error('Reached workshop lacks contextual Craft control: ' + label);
        await click(open);
        proof.workshopContexts.push({ label, observation: await observe('reached workshop: ' + label) });
        await leave();
    }
    async function land(destinationName, approachPattern = null) {
        if (approachPattern) {
            await reachVenue(approachPattern);
            await interact(/^Examine /);
            await click(await contextButton('Travel to ' + destinationName, 'Routes'));
        } else {
            await playerCommand('/travel ' + destinationName);
        }
        await view('Area');
        await click(context().getByRole('button', { name: 'Finish Journey', exact: true }));
        await checkPlace(destinationName);
        proof.landJourneys.push(destinationName);
        await observe('canonical arrival: ' + destinationName);
    }
    async function wrongStop(destinationName, origin) {
        await playerCommand('/travel ' + destinationName);
        await view('Area');
        await checkPlace(origin);
        if (await context().getByRole('button', { name: 'Finish Journey', exact: true }).count()) throw new Error('Land route started from unrelated venue');
        proof.landDepartureBlocked++;
    }
    await stage('ferry to Merewatch', async () => {
        await cross(reedport);
        await reachVenue(/Reedport Transit House|Boatmen, caravan agents/i);
        await ferry(greatMere, merewatch, 14);
        await arriveVillage(merewatch);
    });
    await stage('Merewatch commerce and shore access', async () => {
        await tradeAt(/Fishery factor buying lake catches|Essel Wren/i, 'Essel Wren', 'Lake Cress', 5, 15, 11, 5);
        await workshop(/Lakesmen.s hall for fishing guidance|Jory Tamm/i, /^Speak with /, 'Lakesmen’s Hall', [7, 19]);
        await workshop(/Shared smokehouse, cook hearth|Merewatch Smokehouse and Common Loft/i, /^Examine /, 'Merewatch Smokehouse');
        await wrongStop('Great Mere Westshore', merewatch);
        await land('Great Mere Westshore', /A marked land approach to the East Fen Shore Track|East Fen Shore Track/i);
        await assertScene('wilderness');
        proof.westshoreObservation = await observe('actual shore field context');
        await land(merewatch);
        await arriveVillage(merewatch);
    });
    await stage('packet to Tideglass and reopen', async () => {
        await ferry(packet, tideglass, 24, /Marked ferry slips for Reedport|Nara Veil/i, true);
        await arriveVillage(tideglass);
    });
    await stage('Tideglass commerce and coast access', async () => {
        await tradeAt(/Delta exchange buying catches|Lessa Venn/i, 'Lessa Venn', 'Flask of Water', 6, 16, 8, 4);
        await workshop(/Shared smokehouse and cook shed|Maela Thorne/i, /^Speak with /, 'Tideglass Smokehouse');
        await workshop(/Open workyard for salt cleaning|Tideglass Tideworks Yard/i, /^Examine /, 'Tideworks Yard');
        await wrongStop('Starfen Brackish Coast', tideglass);
        await land('Starfen Brackish Coast', /A marked land approach to the Tideglass Coast Track|Tideglass Coast Track/i);
        await assertScene('wilderness');
        proof.coastObservation = await observe('actual coast field context');
        await land(tideglass);
        await arriveVillage(tideglass);
    });
    await stage('return by packet and ferry', async () => {
        await ferry(packet, merewatch, 24, /Pilot house posting channel marks|Orin Cade/i);
        await arriveVillage(merewatch);
        await ferry(greatMere, reedport, 14, /Marked ferry slips for Reedport|Nara Veil/i);
    });
    await stage('village save and reopen', async () => {
        const before = await characterWallet();
        await saveAndReopen();
        await checkPlace(reedport);
        if (await characterWallet() !== before || proof.ferries.reduce((sum, row) => sum + row.fare, 0) !== 76 ||
            proof.landJourneys.length !== 4 || proof.trades.length !== 2 || proof.workshopContexts.length !== 4 ||
            proof.landDepartureBlocked !== 2 || !proof.waitingReopened || !proof.inTransitReopened ||
            report.journey.developerInterventions.length) throw new Error('Adopted village return-loop evidence incomplete');
        if (before !== 26) throw new Error('Expected 26 earned Coin after return loop; got ' + before);
        proof.finalCoin = before;
        proof.outcome = 'PASS';
    });
}
