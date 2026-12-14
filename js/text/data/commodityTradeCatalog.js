// Static authored commodity quotes; prices do not create shop stock or demand.
// npcPurchaseGil is paid TO the player; npcSaleGil is charged BY the NPC.
// Only reviewed commodities use this policy. Unreviewed goods retain legacy behavior.
export const COMMODITY_TRADE_CATALOG_VERSION = 1;

const QUOTES = Object.freeze({
    'item-redstone-copper-ore': quote(8, 10),
    'item-redstone-copper-ingot': quote(22, 28),
    'item-material-copper-wire': quote(16, 20),
    'item-copper-scrap': quote(6, 8),
    'item-copper-trail-clasp': quote(33, 42),
});

function quote(npcPurchaseGil, npcSaleGil) {
    return Object.freeze({ npcPurchaseGil, npcSaleGil });
}

export function getCommodityTradeQuote(itemId) {
    return Object.hasOwn(QUOTES, itemId) ? QUOTES[itemId] : null;
}
