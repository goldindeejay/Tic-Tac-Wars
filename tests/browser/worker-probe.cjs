const assert = require('node:assert/strict');

// Die Laufzeit umfasst beim Worker auch das Kopieren der Stellung und die Antwort.
module.exports = async function compareWorker(page) {
    const report = await page.evaluate(async () => {
        const state = TicTacGameState.create();
        state.settings = TicTacGameState.createSettings({ boardSize: 7, difficulty: 'hard' });
        state.round = TicTacGameState.createRound(state.settings);
        state.round.currentPlayer = 'O';
        for (let i = 1; i <= 5; i++) {
            state.round.board[i] = 'O';
            state.round.board[i * 7] = 'O';
        }
        for (const index of [8, 10, 12, 16, 19, 22, 25, 30, 34, 40, 44]) state.round.board[index] = 'X';
        // Die linke obere Ecke erzeugt zwei verschiedene Gewinnfelder.
        const start = performance.now();
        const worker = new Worker('tests/browser/search-worker.js');
        const receive = () =>
            new Promise((resolve, reject) => {
                const timer = setTimeout(() => reject(new Error('Worker antwortet nicht')), 10000);
                worker.onmessage = ({ data }) => {
                    clearTimeout(timer);
                    resolve(data);
                };
                worker.onerror = (error) => {
                    clearTimeout(timer);
                    reject(new Error(error.message));
                };
            });
        try {
            const ready = await receive();
            const startupMs = performance.now() - start;
            const main = [],
                background = [],
                moves = [];
            for (let i = 0; i < 6; i++) {
                const before = performance.now();
                const direct = TicTacMoveSearch.analyze(state);
                const sent = performance.now();
                const response = receive();
                worker.postMessage({ state, learned: [] });
                const remote = await response;
                const end = performance.now();
                moves.push(direct.index, remote.index);
                if (i > 0) {
                    main.push(sent - before);
                    background.push(end - sent);
                }
            }
            const median = (times) => times.sort((a, b) => a - b)[2];
            return { ready, moves, startupMs, mainMs: median(main), workerMs: median(background) };
        } finally {
            worker.terminate();
        }
    });
    assert.equal(report.ready, 'ready');
    assert.deepEqual(report.moves, Array(12).fill(0), 'Worker und Hauptthread erkennen die Doppelbedrohung');
    console.log(
        'PASS: 7x7 worker probe (ms) startup',
        report.startupMs.toFixed(2),
        'main',
        report.mainMs.toFixed(2),
        'worker round trip',
        report.workerMs.toFixed(2)
    );
};
