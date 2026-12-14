// Pure preflight helpers. The transaction owner commits the returned balance only after
// all its other preconditions and resource operations have succeeded.
export function isCoinAmount(amount) {
    return Number.isSafeInteger(amount) && amount >= 0;
}

export function planCoinCredit(wallet, amount) {
    if (!isCoinAmount(wallet?.coin) || !isCoinAmount(amount)) return null;
    const next = wallet.coin + amount;
    return isCoinAmount(next) ? next : null;
}

export function planCoinDebit(wallet, amount) {
    if (!isCoinAmount(wallet?.coin) || !isCoinAmount(amount) || amount > wallet.coin) return null;
    return wallet.coin - amount;
}
