const STORAGE_KEY = 'proto-submitted-quotes';
const _listeners = new Set();

function _notify() {
    _listeners.forEach((fn) => fn(getSubmittedQuotes()));
}

function _generateId() {
    return Math.random().toString(36).slice(2, 11);
}

function _generateQuoteNumber() {
    return String(Math.floor(10000000 + Math.random() * 90000000));
}

export function createQuoteRecord() {
    const number = _generateQuoteNumber();
    return {
        id: _generateId(),
        quoteNumber: number,
        quoteName: `${number} New Business`,
        account: 'Acme Corp NBA Core Edition',
        status: 'In Approval',
        createdAt: new Date().toLocaleDateString('en-US'),
    };
}

export function getSubmittedQuotes() {
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

export function addSubmittedQuote(quote) {
    try {
        const quotes = getSubmittedQuotes();
        quotes.push(quote);
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(quotes));
        _notify();
    } catch { /* storage unavailable */ }
}

export function getQuoteById(id) {
    return getSubmittedQuotes().find((q) => q.id === id) ?? null;
}

export function hasSubmittedQuotes() {
    return getSubmittedQuotes().length > 0;
}

export function clearSubmittedQuotes() {
    try {
        sessionStorage.removeItem(STORAGE_KEY);
        _notify();
    } catch { /* storage unavailable */ }
}

export function subscribeQuotesStore(callback) {
    _listeners.add(callback);
    return () => _listeners.delete(callback);
}
