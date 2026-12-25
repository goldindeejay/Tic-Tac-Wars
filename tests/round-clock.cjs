// Lässt Animationen und KI-Antworten in zeitlicher Reihenfolge ohne reale Wartezeit ablaufen.
module.exports = function installRoundClock(browserWindow) {
    const pending = new Map();
    let now = 0;
    let nextId = 0;
    browserWindow.performance = { now: () => now };
    browserWindow.setTimeout = (callback, delay = 0) => {
        const id = ++nextId;
        pending.set(id, { callback, at: now + delay });
        return id;
    };
    browserWindow.clearTimeout = (id) => pending.delete(id);

    function tick(ms) {
        const end = now + ms;
        let callbacks = 0;
        while (pending.size) {
            const [id, task] = [...pending].sort((a, b) => a[1].at - b[1].at)[0];
            if (task.at > end) break;
            if (++callbacks > 1000) throw new Error('Zug kommt nach 1000 Timer-Aufrufen nicht zum Ende');
            pending.delete(id);
            now = task.at;
            task.callback();
        }
        if (Number.isFinite(end)) now = end;
    }
    return { tick, flush: () => tick(Infinity) };
};
