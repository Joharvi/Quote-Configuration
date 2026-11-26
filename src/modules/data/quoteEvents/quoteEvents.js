const _listeners = [];

export function onQuoteUpdate(fn) {
    _listeners.push(fn);
    return function unsubscribe() {
        const i = _listeners.indexOf(fn);
        if (i >= 0) _listeners.splice(i, 1);
    };
}

export function notifyQuoteUpdate() {
    _listeners.slice().forEach(fn => fn());
}
