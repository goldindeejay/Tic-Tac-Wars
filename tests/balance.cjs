const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const createGame = require('./game-fixture.cjs');
const installClock = require('./round-clock.cjs');
const { scripts } = require('./game-scripts.cjs');
const { prepareMatch, seededRandom } = require('./random-matches.test.cjs');

// Zwei getrennte KI-Instanzen spielen über dieselbe Eingabesteuerung wie zwei Menschen.
// Suchzeit und Zufallszahlen sind unabhängig von der Geschwindigkeit der CI-Maschine.
function makeAgent(difficulty) {
    const game = createGame(scripts);
    installClock(game.browserWindow);
    let elapsed = 0;
    game.browserWindow.performance = { now: () => ++elapsed / 16 };
    return { difficulty, ai: game.TicTacAI };
}
function play(size, special, seed, agents) {
    const {
        TicTacWars: app,
        cellContainer,
        flush
    } = prepareMatch({ size, mode: 'human', seed, special }, seededRandom(seed));
    const first = app.snapshot().round.currentPlayer;
    const used = {};
    const select = (index) => {
        assert.ok(Number.isInteger(index) && cellContainer.children[index]);
        cellContainer.dispatchEvent({ type: 'click', target: cellContainer.children[index] });
        flush();
        app.validateState();
    };
    for (let moves = 0; moves < size * size * 4; moves++) {
        const state = app.snapshot();
        const { round, settings, scores } = state;
        if (round.phase === 'finished') {
            assert.equal(scores.player + scores.computer + scores.ties, 1);
            const winner = scores.player ? 'X' : scores.computer ? 'O' : null;
            for (const [symbol, agent] of Object.entries(agents)) {
                if (agent.difficulty === 'adaptive')
                    agent.ai.learnFromOutcome(!winner ? 'tie' : symbol === winner ? 'ai_win' : 'ai_loss');
            }
            return { seed, first, moves, winner, winningLevel: agents[winner]?.difficulty ?? null, used };
        }
        assert.equal(round.phase, 'humanTurn');
        const symbol = round.currentPlayer;
        const { ai, difficulty } = agents[symbol];
        Object.assign(settings, {
            playMode: 'computer',
            difficulty,
            computerSymbol: symbol,
            playerSymbol: symbol === 'O' ? 'X' : 'O'
        });
        const index = ai.chooseMove(state);
        assert.equal(round.board[index], '');
        for (const [type, indices] of Object.entries(round.specialFields))
            if (indices.includes(index)) used[type] = (used[type] ?? 0) + 1;
        select(index);
        const after = app.snapshot();
        if (after.round.swap) {
            const { source, targets } = after.round.swap;
            state.round.board = after.round.board;
            select(ai.chooseSwapTarget(state, source, targets));
        }
    }
    throw Error('Match exceeded move limit, seed ' + seed);
}
const samples = Number(process.argv[2] ?? 4);
assert.ok(Number.isSafeInteger(samples) && samples > 0 && samples <= 1000);
const groups = [];
const sizes = process.argv[3] ? [Number(process.argv[3])] : [3, 5, 7];
for (const size of sizes) {
    assert.ok([3, 5, 7].includes(size));
    for (const special of [false, true]) {
        const games = [];
        const hard = makeAgent('hard'),
            adaptive = makeAgent('adaptive');
        for (let seed = 41; seed < 41 + samples; seed++) {
            for (const agents of [
                { X: hard, O: adaptive },
                { X: adaptive, O: hard }
            ])
                games.push(play(size, special, seed, agents));
        }
        const wins = (level) => games.filter((g) => g.winningLevel === level).length;
        const summary = {
            size,
            special,
            games: games.length,
            hard: wins('hard'),
            adaptive: wins('adaptive'),
            draws: wins(null),
            firstWins: games.filter((g) => g.first === g.winner).length,
            averageMoves: Number((games.reduce((s, g) => s + g.moves, 0) / games.length).toFixed(2))
        };
        groups.push({ summary, games });
    }
}
console.table(groups.map((g) => g.summary));
const output = path.join(__dirname, '..', 'benchmarks');
fs.mkdirSync(output, { recursive: true });
fs.writeFileSync(path.join(output, 'balance.json'), JSON.stringify(groups, null, 2) + '\n');
