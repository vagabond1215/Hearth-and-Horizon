// Ordinary QA-disabled village probe; all gameplay access via rendered controls or whitelisted public commands.
export async function runVillageJourney({ getPage, report, proof, stage, view, click, context, place, activity, observe, cross, reachVenue, characterWallet, quantity, playerCommand, waitHour, saveAndReopen, assertScene }) {
    const merewatch = 'Merewatch Landing', tideglass = 'Tideglass Landing', reedport = 'Mistmere Reedport';
    const greatMere = 'Great Mere Ferry', packet = 'Mere-Delta Packet Boat';
    proof.ferries = []; proof.trades = []; proof.landJourneys = []; proof.contacts = [];
    async function contextButton(pattern, group) {
        await view('Area');
        const opts = typeof pattern === 'string' ? { name: pattern, exact: true } : { name: pattern };
        let target = context().getByRole('button', opts);
        if (!await target.count() && group) {
            const toggle = context().getByRole('button', { name: new RegExp('^' + group + ' \\(\\d+\\)$') });
            if (await toggle.count() === 1 && await toggle.getAttribute('aria-expanded') !== 'true') await click(toggle);
            target = context().getByRole('button', opts);
        }
        return target;
    }
    async function walk(directions) {
        await view('Area');
        for (const direction of directions) await click(getPage().getByRole('button', { name: 'Move ' + direction, exact: true }));
    }
    async function checkPlace(expected) {
        if (await place() !== expected) throw new Error('Expected ' + expected + '; got ' + await place());
    }
    async function contact(name) {
        const target = await contextButton('Talk · ' + name, 'Contacts');
        if (await target.count() !== 1) throw new Error('Contextual contact unavailable: ' + name);
        await click(target);
        proof.contacts.push(name);
    }
    async function openDeparture(service, target, villageContact) {
        const pattern = new RegExp('^' + service + ' → ' + target + ' ·');
        for (let i = 0; i <= 5; i++) {
            const button = await contextButton(pattern, 'Departures');
            if (await button.count() === 1) return button;
            if (!villageContact || i === 5) break;
            await contact(villageContact);
        }
        throw new Error('Ordinary departure not exposed: ' + service + ' to ' + target);
    }
    async function ferry(service, target, fare, villageContact, persistence = false) {
        const before = await characterWallet();
        const button = await openDeparture(service, target, villageContact);
        const quote = await button.innerText();
        if (!new RegExp(' · ' + fare + ' coin ·', 'i').test(quote)) throw new Error('Unexpected displayed fare: ' + quote);
        await click(button);
        if (await characterWallet() !== before - fare) throw new Error('Ferry fare not debited exactly once');
        await view('Area');
        if (persistence) {
            if (!/Waiting to depart/i.test(await activity())) throw new Error('Booked waiting phase not visible');
            await saveAndReopen();
            await view('Area');
            if (!/Waiting to depart/i.test(await activity())) throw new Error('Waiting booking not preserved on reopen');
            proof.waitingReopened = true;
            for (let i = 0; i < 4 && /Waiting to depart/i.test(await activity()); i++) await waitHour();
            if (!/Traveling/i.test(await activity()) || await place() === target) throw new Error('In-transit phase unavailable after ordinary wait');
            await saveAndReopen();
            await view('Area');
            if (!/Traveling/i.test(await activity())) throw new Error('In-transit booking not preserved on reopen');
            proof.inTransitReopened = true;
        }
        await click(context().getByRole('button', { name: 'Finish Journey', exact: true }));
        await checkPlace(target);
        if (await characterWallet() !== before - fare) throw new Error('Additional fare debit on arrival');
        proof.ferries.push({ service, destination: target, fare, quote, before, after: before - fare });
        proof.route.push(target);
    }
    async function tradeAt(name, item, openHour, closeHour) {
        await view('Area');
        for (let i = 0; i < 24; i++) {
            const clock = (await getPage().locator('[data-world-time]').getAttribute('data-world-time')).match(/,\s*(\d{2}):/);
            if (!clock) throw new Error('Visible world clock unavailable');
            const hour = Number(clock[1]);
            if (hour >= openHour && hour < closeHour) break;
            await waitHour();
            if (i === 23) throw new Error('Merchant hours never opened: ' + name);
        }
        await click(await contextButton('Shop · ' + name, 'Contacts'));
        const before = await characterWallet(), carried = await quantity(item);
        await playerCommand('/buy ' + item);
        const afterBuy = await characterWallet();
        if (afterBuy >= before || await quantity(item) !== carried + 1) throw new Error('Ordinary contextual purchase failed: ' + item);
        await playerCommand('/sell ' + item);
        const afterSale = await characterWallet();
        if (afterSale <= afterBuy || await quantity(item) !== carried) throw new Error('Ordinary contextual sale failed: ' + item);
        proof.trades.push({ merchant: name, item, before, afterBuy, afterSale });
    }
    async function land(destinationName) {
        await playerCommand('/travel ' + destinationName);
        await view('Area');
        await click(context().getByRole('button', { name: 'Finish Journey', exact: true }));
        await checkPlace(destinationName);
        proof.landJourneys.push(destinationName);
        await observe('field or village arrival: ' + destinationName);
    }
    async function wrongStop(destinationName, origin) {
        await playerCommand('/travel ' + destinationName);
        await view('Area');
        await checkPlace(origin);
        if (await context().getByRole('button', { name: 'Finish Journey', exact: true }).count()) throw new Error('Land route started from wrong departure position');
        proof.landDepartureBlocked = (proof.landDepartureBlocked ?? 0) + 1;
    }
    await stage('ferry to Merewatch', async () => {
        await cross(reedport);
        await reachVenue(/Reedport Transit House|Boatmen, caravan agents/i);
        await ferry(greatMere, merewatch, 14);
        await assertScene('wilderness');
    });
    await stage('Merewatch commerce and shore access', async () => {
        await walk(['west', 'north']);
        await tradeAt('Essel Wren', 'Lake Cress', 5, 15);
        await walk(['west']);
        await contact('Jory Tamm');
        await contact('Merewatch Smokehouse and Common Loft');
        await wrongStop('Great Mere Westshore', merewatch);
        await walk(['south', 'west']);
        await land('Great Mere Westshore');
        await assertScene('wilderness');
        await land(merewatch);
    });
    await stage('packet to Tideglass and reopen', async () => {
        await walk(['east', 'east']);
        await ferry(packet, tideglass, 24, 'Nara Veil', true);
        await assertScene('wilderness');
    });
    await stage('Tideglass commerce and coast access', async () => {
        await walk(['east', 'east', 'north']);
        await tradeAt('Lessa Venn', 'Flask of Water', 6, 16);
        await walk(['west']);
        await contact('Maela Thorne');
        await walk(['west']);
        await contact('Tideglass Tideworks Yard');
        await wrongStop('Starfen Brackish Coast', tideglass);
        await walk(['south', 'east', 'east', 'east', 'east']);
        await land('Starfen Brackish Coast');
        await assertScene('wilderness');
        await land(tideglass);
    });
    await stage('return by packet and ferry', async () => {
        await walk(['west', 'west']);
        await ferry(packet, merewatch, 24, 'Orin Cade');
        await walk(['west']);
        await ferry(greatMere, reedport, 14, 'Nara Veil');
    });
    await stage('village save and reopen', async () => {
        const before = await characterWallet();
        await saveAndReopen();
        await checkPlace(reedport);
        if (await characterWallet() !== before || proof.ferries.reduce((sum, row) => sum + row.fare, 0) !== 76 ||
            proof.landJourneys.length !== 4 || proof.trades.length !== 2 ||
            report.journey.developerInterventions.length) throw new Error('Village return-loop evidence incomplete');
        proof.finalCoin = before;
        proof.outcome = 'PASS';
    });
}
