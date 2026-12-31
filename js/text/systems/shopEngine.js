import { evaluateVillageMerchantAccess, usesVillageMerchantAccess } from './villageMerchantAccessEngine.js';
import { planCoinCredit, planCoinDebit } from './walletEngine.js';
import { formatCurrencyAmount, formatCurrencyBalance } from '../data/currencyCatalog.js';
import { getCanonicalItem } from '../data/canonicalItemRegistry.js';
import { enrichEquipmentItem } from '../data/equipmentCatalog.js';
import { getShopCatalogForPoi } from '../data/shopCatalogs.js';
import { getContextualPois } from '../data/pointsOfInterest.js';
import { actionFailure, actionSuccess, describeActionResult } from './actionResult.js';
import { canSellItem } from './itemBehaviorEngine.js';
import { addItemToContainer, findItemInContainer, removeItemQuantityFromContainer } from './inventoryEngine.js';
import { discoverPoi } from './poiEngine.js';
import { emitSemanticEvent } from './semanticEventEngine.js';
import { describeNpcScheduleStatus, getPoiScheduleStatus } from './npcScheduleEngine.js';
import { describeActiveWorkToolBinding } from './workToolBindingEngine.js';

export function buyFromCurrentShop(state, itemQuery = '', shopQuery = '') {
    return describeActionResult(buyFromCurrentShopAction(state, itemQuery, shopQuery));
}

export function buyFromCurrentShopAction(state, itemQuery = '', shopQuery = '') {
    const access = resolveCurrentShopAccess(state, shopQuery);
    if (!access.ok) return failure(access.code, access.reason, { itemQuery, shopQuery });
    const shopPoi = access.poi;

    const catalog = getShopCatalogForPoi(shopPoi.id);
    if (!catalog) return failure('shop.catalog-missing', `${shopPoi.name} has no shop catalog yet.`, { shopPoiId: shopPoi.id });

    const item = findCatalogItem(catalog, itemQuery);
    if (!item) {
        return failure('shop.item-not-found', [
            `No matching item in ${catalog.name}: ${itemQuery || '<empty>'}`,
            'Available:',
            ...catalog.items.map((entry) => `- ${entry.name}: ${formatCurrencyAmount(entry.priceCoin)}`),
        ].join('\n'), { shopPoiId: shopPoi.id, itemQuery });
    }

    const coin = state.player?.wallet?.coin ?? 0;
    const nextCoin = planCoinDebit(state.player?.wallet, item.priceCoin);
    if (nextCoin === null) {
        return failure('shop.insufficient-funds', `Not enough money. ${item.name} costs ${formatCurrencyAmount(item.priceCoin)}; you have ${formatCurrencyAmount(coin)}.`, {
            shopPoiId: shopPoi.id,
            itemId: item.id,
            priceCoin: item.priceCoin,
            coin,
        });
    }

    const inventoryState = state.player?.inventoryState;
    const purchaseItem = createInventoryItemFromShopItem(item, shopPoi, catalog);
    const addResult = addItemToContainer(inventoryState, 'inventory', purchaseItem);
    if (!addResult.ok) return failure('shop.storage-blocked', addResult.reason, { shopPoiId: shopPoi.id, itemId: item.id });

    state.player.wallet.coin = nextCoin;
    discoverPoi(state, shopPoi);
    const event = emitSemanticEvent(state, 'shop.purchase', {
        shopPoiId: shopPoi.id,
        catalogName: catalog.name,
        itemId: item.id,
        quantity: 1,
        coinSpent: item.priceCoin,
        coinRemaining: state.player.wallet.coin,
    }, { source: 'shopEngine' });

    return actionSuccess({
        action: 'shop.buy',
        code: 'shop.purchased',
        outcome: 'purchased',
        data: {
            shopPoiId: shopPoi.id,
            itemId: item.id,
            quantity: 1,
            coinSpent: item.priceCoin,
            coinRemaining: state.player.wallet.coin,
            eventId: event.id,
        },
        display: {
            text: [
                `Bought ${item.name} for ${formatCurrencyAmount(item.priceCoin)} from ${shopPoi.name}.`,
                `Money remaining: ${formatCurrencyBalance(state.player.wallet.coin)}`,
                'Stored in Inventory.',
            ].join('\n'),
        },
    });
}

export function sellToCurrentShop(state, itemQuery = '', shopQuery = '') {
    return describeActionResult(sellToCurrentShopAction(state, itemQuery, shopQuery));
}

export function sellToCurrentShopAction(state, itemQuery = '', shopQuery = '') {
    const access = resolveCurrentShopAccess(state, shopQuery);
    if (!access.ok) return failure(access.code, access.reason, { itemQuery, shopQuery });
    const shopPoi = access.poi;

    const catalog = getShopCatalogForPoi(shopPoi.id);
    if (!catalog) return failure('shop.catalog-missing', `${shopPoi.name} has no shop catalog yet.`, { shopPoiId: shopPoi.id });

    const inventoryState = state.player?.inventoryState;
    if (!inventoryState) return failure('shop.inventory-missing', 'No inventory container state found.', { shopPoiId: shopPoi.id });

    const request = parseSellRequest(itemQuery);
    if (!request.itemQuery) return failure('shop.sell-item-required', 'Sell what? Use: sell <item> [quantity].', { shopPoiId: shopPoi.id });

    const found = findItemInContainer(inventoryState, 'inventory', request.itemQuery);
    if (!found.ok) return failure('shop.item-not-found', found.reason, { shopPoiId: shopPoi.id, itemQuery: request.itemQuery });
    const workLock = describeActiveWorkToolBinding(state, found.item.id, { sourceType: 'inventory', sourceId: 'inventory' });
    if (workLock) return failure('shop.item-in-use', workLock, { shopPoiId: shopPoi.id, itemId: found.item.id });

    const eligibility = canSellItem(found.item, { shopPoi, catalog });
    if (!eligibility.ok) return failure('shop.item-not-sellable', eligibility.reason, { shopPoiId: shopPoi.id, itemId: found.item.id });

    const available = Math.max(1, Number.parseInt(found.item.quantity, 10) || 1);
    if (request.quantity > available) return failure('shop.quantity-unavailable', `Only ${available} ${found.item.name} available in inventory.`, { shopPoiId: shopPoi.id, itemId: found.item.id, quantity: request.quantity });
    const coinEarned = eligibility.sellValueCoin * request.quantity;
    const nextCoin = planCoinCredit(state.player?.wallet, coinEarned);
    if (nextCoin === null) return failure('shop.wallet-limit', 'The sale cannot be credited to the current Coin balance.', { shopPoiId: shopPoi.id, itemId: found.item.id });
    const removeResult = removeItemQuantityFromContainer(inventoryState, 'inventory', request.itemQuery, request.quantity);
    if (!removeResult.ok) return failure('shop.quantity-unavailable', removeResult.reason, { shopPoiId: shopPoi.id, itemId: found.item.id, quantity: request.quantity });

    state.player.wallet.coin = nextCoin;
    discoverPoi(state, shopPoi);
    const event = emitSemanticEvent(state, 'shop.sale', {
        shopPoiId: shopPoi.id,
        catalogName: catalog.name,
        itemId: removeResult.item.id,
        quantity: removeResult.quantity,
        unitValueCoin: eligibility.sellValueCoin,
        coinEarned,
        coinNow: state.player.wallet.coin,
    }, { source: 'shopEngine' });

    return actionSuccess({
        action: 'shop.sell',
        code: 'shop.sold',
        outcome: 'sold',
        data: {
            shopPoiId: shopPoi.id,
            itemId: removeResult.item.id,
            quantity: removeResult.quantity,
            unitValueCoin: eligibility.sellValueCoin,
            coinEarned,
            coinNow: state.player.wallet.coin,
            eventId: event.id,
        },
        display: {
            text: [
                `Sold ${removeResult.item.name}${removeResult.quantity > 1 ? ` x${removeResult.quantity}` : ''} for ${formatCurrencyAmount(coinEarned)}.`,
                `Money now: ${formatCurrencyBalance(state.player.wallet.coin)}`,
            ].join('\n'),
        },
    });
}

export function findCurrentShopPoi(state, shopQuery = '') {
    return resolveCurrentShopAccess(state, shopQuery).poi;
}

function resolveCurrentShopAccess(state, shopQuery) {
    if (usesVillageMerchantAccess(state?.currentPlaceId)) return evaluateVillageMerchantAccess(state, shopQuery);
    const poi = findLegacyContextualShop(state, shopQuery);
    if (!poi) return { ok: false, poi: null, code: 'shop.not-found', reason: 'There is no matching shop at this coordinate. Approach the merchant first.' };
    const schedule = getPoiScheduleStatus(state, poi);
    if (schedule.scheduled && !schedule.available) {
        return { ok: false, poi: null, code: 'shop.merchant-closed', reason: describeNpcScheduleStatus(schedule) };
    }
    if (schedule.npcId && !(state.npcs ?? []).some(npc => npc.id === schedule.npcId && npc.identity?.locationId === state.currentPlaceId)) {
        return { ok: false, poi: null, code: 'shop.merchant-absent', reason: 'The merchant is not currently here.' };
    }
    return { ok: true, poi };
}

function findLegacyContextualShop(state, shopQuery) {
    const pois = getContextualPois(state).filter((poi) => poi.actions.includes('shop')
        && (!state.activePoiId || poi.id === state.activePoiId));
    // Sharing an address does not mean sharing an engaged contact or venue.
    // Preserve coordinate-only callers when there is no active locality point.
    if (!shopQuery) return pois[0] ?? null;
    const normalized = normalize(shopQuery);
    return pois.find((poi) => normalize(poi.name).includes(normalized) || normalize(poi.id).includes(normalized)) ?? null;
}

function findCatalogItem(catalog, itemQuery) {
    const normalized = normalize(itemQuery);
    if (!normalized) return null;
    return catalog.items.find((item) => normalize(item.id) === normalized || normalize(item.name).includes(normalized)) ?? null;
}

function parseSellRequest(itemQuery) {
    const text = String(itemQuery ?? '').trim();
    if (!text) return { itemQuery: '', quantity: 1 };
    const match = text.match(/^(.*?)\s+(?:(?:x(\d+))|(?:qty\s+(\d+)))$/i);
    if (!match || !match[1].trim()) return { itemQuery: text, quantity: 1 };
    return {
        itemQuery: match[1].trim(),
        quantity: Math.max(1, Number.parseInt(match[2] ?? match[3], 10) || 1),
    };
}

function createInventoryItemFromShopItem(item, shopPoi, catalog) {
    const canonical = getCanonicalItem(item.id);
    if (canonical) {
        const baseItem = {
            ...canonical,
            quantity: 1,
            source: {
                type: 'shop',
                poiId: shopPoi.id,
                shopName: catalog.name,
            },
            valueCoin: item.priceCoin,
            provenance: [{
                type: 'commerce',
                sourceId: shopPoi.id,
                placeId: shopPoi.placeId ?? null,
                action: 'purchase',
                data: { catalogName: catalog.name, priceCoin: item.priceCoin },
            }],
        };
        return baseItem.kind === 'equipment' ? enrichEquipmentItem(baseItem) : baseItem;
    }

    const baseItem = {
        id: item.id,
        name: item.name,
        kind: inferItemKind(item.tags),
        quantity: 1,
        source: {
            type: 'shop',
            poiId: shopPoi.id,
            shopName: catalog.name,
        },
        valueCoin: item.priceCoin,
        tags: [...item.tags],
    };
    return baseItem.kind === 'equipment' ? enrichEquipmentItem(baseItem) : baseItem;
}

function inferItemKind(tags = []) {
    if (tags.includes('equipment') || tags.includes('tool') || tags.includes('weapon') || tags.includes('armor') || tags.includes('shield') || tags.includes('ring')) return 'equipment';
    if (tags.includes('consumable') || tags.includes('food')) return 'consumable';
    if (tags.includes('material')) return 'material';
    return 'misc';
}

function failure(code, text, data = {}) {
    return actionFailure({ action: 'shop', code, outcome: 'blocked', data, display: { text } });
}

function normalize(value) {
    return String(value ?? '').trim().toLowerCase().replace(/[’']/g, '').replace(/\s+/g, '-');
}
