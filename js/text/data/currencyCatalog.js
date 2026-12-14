// Hearth & Horizon monetary authority: values are integer Coin accounting units (one 3g Cold Iron coin).
// A denomination breakdown is display only, not a claim that physical coins are held.
export const CURRENCY_CATALOG_VERSION = 2;
export const BASE_CURRENCY_UNIT = 'Coin';
export const BASE_CURRENCY_SYMBOL = 'Coin';
export const CURRENCY_DENOMINATIONS = Object.freeze([
    { id: 'cold-iron', name: 'Cold Iron', value: 1, massGrams: 3, form: 'coin' },
    { id: 'brass', name: 'Brass', value: 5, massGrams: null, form: 'coin' },
    { id: 'silver', name: 'Silver', value: 50, massGrams: null, form: 'coin' },
    { id: 'rose-gold', name: 'Rose Gold', value: 500, massGrams: null, form: 'coin' },
    { id: 'gold-finger', name: 'Gold Finger', value: 10000, massGrams: null, form: 'certified-bullion' },
    { id: 'mythril-crown', name: 'Mythril Crown', value: 5000000, massGrams: null, form: 'reserve-issue' },
].map(Object.freeze));

// Temporary 1:1 interpretation of the existing gil amount fields. Do not duplicate balances.
export function formatCurrencyAmount(amount) {
    if (!Number.isSafeInteger(amount)) return 'Unknown amount';
    const fingerValue = CURRENCY_DENOMINATIONS.find(d => d.id === 'gold-finger').value;
    const magnitude = Math.abs(amount);
    const fingers = Math.floor(magnitude / fingerValue);
    const coins = magnitude % fingerValue;
    const parts = [];
    if (fingers) parts.push(`${fingers.toLocaleString('en-US')} ${fingers === 1 ? 'Finger' : 'Fingers'}`);
    if (coins || !fingers) parts.push(`${coins.toLocaleString('en-US')} ${BASE_CURRENCY_SYMBOL}`);
    const display = parts.join(', ');
    return amount < 0 ? (parts.length > 1 ? `-(${display})` : `-${display}`) : display;
}

export function decomposeCurrency(amount) {
    if (!Number.isSafeInteger(amount) || amount < 0) return [];
    let remaining = amount;
    const result = [];
    for (const denomination of [...CURRENCY_DENOMINATIONS].reverse()) {
        const quantity = Math.floor(remaining / denomination.value);
        if (quantity > 0) result.push({ ...denomination, quantity });
        remaining %= denomination.value;
    }
    return result.length ? result : [{ ...CURRENCY_DENOMINATIONS[0], quantity: 0 }];
}

export function formatCurrencyBreakdown(amount) {
    return decomposeCurrency(amount).map(({ name, quantity }) => {
        const label = quantity !== 1 && (name === 'Gold Finger' || name === 'Mythril Crown') ? `${name}s` : name;
        return `${quantity} ${label}`;
    }).join(', ');
}

export function formatCurrencyBalance(amount) {
    const breakdown = formatCurrencyBreakdown(amount);
    return breakdown ? `${formatCurrencyAmount(amount)} (${breakdown})` : formatCurrencyAmount(amount);
}
