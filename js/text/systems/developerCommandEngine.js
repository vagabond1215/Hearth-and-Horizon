import { DEVELOPER_MODE } from '../developerMode.js';
import { getCanonicalItem, listCanonicalItems } from '../data/canonicalItemRegistry.js';
import { normalizeItem } from '../data/itemSchema.js';
import { addItemToContainer } from './inventoryEngine.js';
import { calculateCombatProfile } from './statEngine.js';
import { COMBAT_SIDES, getCombatantSide, updateBattlePhase } from './battleEngine.js';
import { finalizeCombatState } from './combatTurnEngine.js';
import { getBlockingHandsOnTask } from './characterActivityEngine.js';

const LOG_KEY = 'hearthHorizonQaDiagnostics';
const LIMIT = 200;
const HELP = 'QA only: /dev giveitem <canonical ID or exact name> [quantity 1–99], /dev heal, /dev win, /dev log, /dev help.';
const success = message => ({ ok: true, message });
const failure = message => ({ ok: false, message });

export function createDeveloperCommandRouter(state, { enabled = DEVELOPER_MODE, storage = null } = {}) {
    let records = [];
    if (enabled) {
        try {
            const stored = JSON.parse(storage?.getItem(LOG_KEY) ?? '[]');
            if (Array.isArray(stored)) records = stored.slice(-LIMIT);
        } catch {}
    }
    return function route(raw) {
        if (!enabled) return 'Developer commands are disabled.';
        const input = String(raw ?? '').trim();
        const match = /^\/dev(?:\s+([a-z]+))?(?:\s+(.+))?$/i.exec(input);
        const verb = match?.[1]?.toLowerCase() ?? 'help';
        const args = match?.[2]?.trim() ?? '';
        if (verb === 'log' && !args) return records.length ? records.map(row => JSON.stringify(row)).join('\n') : 'No QA diagnostics yet.';
        const firstSequence = state.events?.nextSequence ?? 1;
        let result;
        if (!match) result = failure(HELP);
        else if (verb === 'help' && !args) result = success(HELP);
        else if (verb === 'giveitem') result = grantItem(state, args);
        else if (verb === 'heal' && !args) result = heal(state);
        else if (verb === 'win' && !args) result = win(state);
        else result = failure(HELP);
        // Preserve actual ecology/resource events and their IDs for system reconciliation,
        // but identify the direct QA intervention so it cannot be narrated as earned play.
        if (state.events?.records) {
            state.events.records = state.events.records.map(event => event.sequence >= firstSequence
                ? Object.freeze({ ...event, source: 'developerCommandEngine' }) : event);
        }
        records.push({ command: input, character: state.player?.identity?.name ?? null,
            worldTimeSeconds: state.worldTime?.totalSeconds ?? null, ok: result.ok, message: result.message });
        records = records.slice(-LIMIT);
        try { storage?.setItem(LOG_KEY, JSON.stringify(records)); } catch {}
        return 'QA ' + (result.ok ? 'OK: ' : 'REFUSED: ') + result.message;
    };
}

function grantItem(state, args) {
    if (!state.player?.inventoryState) return failure('No character inventory.');
    if (state.activeBattle?.phase === 'active' || state.travel?.active || getBlockingHandsOnTask(state)) return failure('Finish combat, travel or work first.');
    const match = /^(?:"([^"]+)"|(.+?))(?:\s+(\S+))?$/.exec(args);
    if (!match) return failure('Specify an item ID or quoted name and optional quantity.');
    // Unquoted multiword names are accepted, with a numeric trailing quantity.
    let query = match[1] ?? match[2];
    let quantity = match[3] ?? '1';
    if (!match[1] && match[3] && !/^[+-]?\d/.test(match[3])) {
        query = args;
        quantity = '1';
    }
    if (!/^\d+$/.test(quantity) || Number(quantity) < 1 || Number(quantity) > 99) return failure('Quantity must be an integer from 1 to 99.');
    const key = query.trim().toLowerCase();
    const direct = getCanonicalItem(key);
    const matches = direct ? [direct] : listCanonicalItems().filter(item => item.name.toLowerCase() === key);
    if (matches.length !== 1) return failure(matches.length ? 'Ambiguous item name; use canonical ID.' : 'Unknown canonical item.');
    const template = normalizeItem(matches[0]);
    const count = Number(quantity);
    const inventory = state.player.inventoryState;
    const trial = structuredClone(inventory);
    for (let remaining = count; remaining > 0;) {
        const batch = Math.min(remaining, template.maxStack);
        const item = { ...template, quantity: batch, provenance: [{ type: 'carriedInventory',
            sourceId: 'dev-giveitem', notes: 'QA grant, not an earned resource.', data: { developerAssisted: true } }] };
        const result = addItemToContainer(trial, 'inventory', item);
        if (!result.ok) return failure(result.reason);
        remaining -= batch;
    }
    // Keep existing inventory aliases intact; capacity failure is atomic.
    const items = inventory.containers.inventory.items;
    items.splice(0, items.length, ...trial.containers.inventory.items);
    return success('Granted ' + count + ' × ' + template.name + '.');
}

function heal(state) {
    if (!state.player || state.activeBattle?.phase === 'active' || state.travel?.active || getBlockingHandsOnTask(state)) return failure('Healing requires an idle character outside combat.');
    if (state.player.resources.hp <= 0 || (state.activeBattle?.phase === 'defeat' && !state.activeBattle.recoveryResolved)) return failure('Use normal defeat recovery first.');
    const profile = calculateCombatProfile(state.player);
    state.player.resources.hp = profile.resources.maxHp;
    state.player.resources.mp = profile.resources.maxMp;
    return success('Restored player HP and MP without advancing time.');
}

function win(state) {
    const battle = state.activeBattle;
    if (battle?.phase !== 'active') return failure('No active encounter.');
    if (!battle.combatants.some(actor => getCombatantSide(actor) === COMBAT_SIDES.ALLY && !actor.battle.defeated)) return failure('No surviving ally.');
    for (const actor of battle.combatants) {
        if (getCombatantSide(actor) !== COMBAT_SIDES.ENEMY) continue;
        actor.resources.hp = 0;
        actor.battle.defeated = true;
    }
    updateBattlePhase(battle);
    finalizeCombatState(state);
    return battle.rewards?.resolved ? success('Forced victory resolved via normal rewards and ecology.') : failure('Victory reward reconciliation failed; inspect encounter.');
}
