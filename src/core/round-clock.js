/* exported createRoundClock */

// Nur die Spielzeit steht bei geöffneter Hilfe still. Die Legende hat eigene Animationen.
function createRoundClock() {
    const tasks = new Set();
    let paused = false;

    function arm(task) {
        task.deadline = performance.now() + task.delay;
        const token = {};
        task.token = token;
        task.id = setTimeout(() => {
            if (paused || task.token !== token || !tasks.delete(task)) return;
            task.callback();
        }, task.delay);
    }

    function cancel(task) {
        clearTimeout(task.id);
        tasks.delete(task);
    }

    function schedule(callback, delay) {
        const task = { callback, delay };
        tasks.add(task);
        if (!paused) arm(task);
        return {
            cancel: () => cancel(task),
            remaining: () => (paused ? task.delay : Math.max(0, task.deadline - performance.now()))
        };
    }

    function setPaused(next) {
        if (next === paused) return;
        paused = next;
        const now = performance.now();
        for (const task of [...tasks]) {
            if (paused) {
                task.delay = Math.max(0, task.deadline - now);
                clearTimeout(task.id);
            } else arm(task);
        }
    }

    return { schedule, setPaused, clear: () => tasks.forEach(cancel) };
}
