// Static authored commodity quotes; prices do not create shop stock or demand.
// npcPurchaseCoin is paid TO the player; npcSaleCoin is charged BY the NPC.
// Only reviewed commodities use this policy. Unreviewed goods retain legacy behavior.
export const COMMODITY_TRADE_CATALOG_VERSION = 3;

const QUOTES = Object.freeze({
    'item-redstone-copper-ore': quote(8, 10),
    'item-redstone-copper-ingot': quote(22, 28),
    'item-material-copper-wire': quote(16, 20),
    'item-copper-scrap': quote(6, 8),
    'item-copper-trail-clasp': quote(33, 42),
    'item-redstone-tin-ore': quote(12, 16),
    'item-redstone-lead-ore': quote(10, 13),
    'item-redstone-calamine-ore': quote(12, 15),
    'item-material-tin-ingot': quote(32, 40),
    'item-material-lead-ingot': quote(27, 34),
    'item-material-bronze-ingot': quote(46, 58),
    'item-material-brass-ingot': quote(49, 62),
    'item-material-pewter-ingot': quote(48, 64),
    'item-material-solder-bar': quote(33, 43),
    'item-material-bronze-sheet': quote(54, 68),
    'item-material-brass-sheet': quote(58, 73),
    'item-material-charcoal': quote(17, 22),
});

function quote(npcPurchaseCoin, npcSaleCoin) {
    return Object.freeze({ npcPurchaseCoin, npcSaleCoin });
}

export function getCommodityTradeQuote(itemId) {
    return Object.hasOwn(QUOTES, itemId) ? QUOTES[itemId] : null;
}
