const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { performance } = require('node:perf_hooks');
const createGame = require('./game-fixture.cjs');
const { scripts } = require('./game-scripts.cjs');

const { createMatch, TicTacAI: ai, TicTacBoardManager: board, TicTacMoveSearch: search } = createGame(scripts);
const samples = 30;
const warmups = 5;

function measure(operation, size, batch, run) {
    for (let i = 0; i < warmups; i++) run();
    const times = [];
    for (let sample = 0; sample < samples; sample++) {
        const start = performance.now();
        for (let i = 0; i < batch; i++) run();
        times.push((performance.now() - start) / batch);
    }
    times.sort((a, b) => a - b);
    const median = (times[samples / 2 - 1] + times[samples / 2]) / 2;
    const p95 = times[Math.ceil(samples * 0.95) - 1];
    return { operation, size, batch, medianMs: Number(median.toFixed(6)), p95Ms: Number(p95.toFixed(6)) };
}

const results = [];
for (const size of [3, 5, 7]) {
    // Gleiche Eröffnung auf allen Brettern. Kein sofortiger Gewinn oder erzwungener Block.
    const state = createMatch({ boardSize: size, difficulty: 'hard' });
    state.round.board[Math.floor(size ** 2 / 2)] = 'X';
    state.round.currentPlayer = 'O';
    const original = JSON.stringify(state);
    const result = () => board.getRoundResult(state);
    const choose = () => ai.chooseMove(state);
    assert.equal(result(), '');
    const move = choose();
    assert.ok(Number.isInteger(move) && state.round.board[move] === '');
    results.push(measure('getRoundResult', size, 1000, result));
    const timing = measure('chooseMove', size, 1, choose);
    // Ein separater Suchlauf liefert Kontext zur gemessenen Zugzeit.
    const { depth, nodes, interrupted } = search.analyze(state);
    results.push({ ...timing, depth, nodes, interrupted });
    const special = createMatch({
        boardSize: size,
        difficulty: 'hard',
        specialFieldsEnabled: true,
        enabledTypes: ['shield', 'mirror', 'swap']
    });
    special.round.board[Math.floor(size ** 2 / 2)] = 'X';
    Object.assign(special.round.specialFields, { shield: [1], mirror: [size], swap: [size + 2] });
    const measurement = measure('chooseWithFields', size, 1, () => ai.chooseMove(special));
    const specialSearch = search.analyze(special);
    results.push({
        ...measurement,
        depth: specialSearch.depth,
        nodes: specialSearch.nodes,
        interrupted: specialSearch.interrupted
    });
    assert.equal(JSON.stringify(state), original, 'Messung darf den Spielzustand nicht verändern');
}

console.table(results);
const directory = path.resolve(__dirname, '../benchmarks');
fs.mkdirSync(directory, { recursive: true });
const report = { node: process.version, platform: process.platform, arch: process.arch, samples, warmups, results };
fs.writeFileSync(path.join(directory, 'results.json'), JSON.stringify(report, null, 2) + '\n');
