module.exports = function ({ assert, createMatch, TicTacAI: ai, TicTacBoardManager: boardManager, storage }) {
    const makeState = (board, options = {}) => {
        const state = createMatch({ difficulty: 'adaptive', ...options });
        state.round.currentPlayer = 'O';
        state.round.board = board;
        return state;
    };
    const blockingState = makeState(['X', 'X', '', 'O', '', '', '', '', '']);
    const beforeBlock = JSON.stringify(blockingState);
    assert(
        ai.chooseMove(
            blockingState,
            () => boardManager.getRoundResult(blockingState),
            (p) => boardManager.hasWinningLine(blockingState, p)
        ) === 2,
        'KI blockiert Sieg'
    );
    assert(
        JSON.stringify(blockingState) === beforeBlock,
        'KI hinterlässt nach dem Blocken keine simulierte Gewinnlinie'
    );
    assert(ai.learnFromOutcome('ai_win') === 1 && ai.getMemorySize() === 1, 'KI speichert Gelerntes');
    const [savedKey] = Object.keys(JSON.parse(storage.get('tictacwars_ai_memory_v2')));
    const previousFields = {
        enabled: false,
        bombEnabled: false,
        shieldEnabled: false,
        swapEnabled: false,
        wildEnabled: false,
        crossEnabled: false,
        diagonalEnabled: false,
        shiftEnabled: false,
        mirrorEnabled: false,
        cornerFields: [],
        bombFields: [],
        shieldFields: [],
        swapFields: [],
        wildFields: [],
        crossFields: [],
        diagonalFields: [],
        shiftFields: [],
        mirrorFields: []
    };
    const previousEffects = { extraTurn: false, shield: null, shieldOwner: null, swapMode: false, swapFirstCell: null };
    const previousComeback = {
        enabled: false,
        playerAdvantage: null,
        advantageLevel: 0,
        midMatchSpawned: false,
        emergencySpawned: false
    };
    assert(
        savedKey ===
            JSON.stringify([
                3,
                3,
                'O',
                blockingState.round.board,
                previousFields,
                previousEffects,
                previousComeback,
                2
            ]),
        'KI behält vorhandene v2-Schlüssel für Stellungen ohne Schild'
    );
    // Regression tests for state-key collisions and alpha-beta transposition bounds.
    ai.clearMemory();
    const record = (state) => {
        const move = ai.chooseMove(
            state,
            () => boardManager.getRoundResult(state),
            (p) => boardManager.hasWinningLine(state, p)
        );
        ai.learnFromOutcome('ai_win');
        return move;
    };
    // Same sequence of occupied symbols, same forced move, but different empty cells.
    const stateA = makeState(['X', 'X', '', 'O', '', '', '', '', '']);
    const stateB = makeState(['X', 'X', '', '', 'O', '', '', '', '']);
    assert(
        record(stateA) === 2 && record(stateB) === 2 && ai.getMemorySize() === 2,
        'Regression: separate learning keys for distinct board positions'
    );
    assert(
        JSON.parse(storage.get('tictacwars_ai_memory_v2') || '{}') &&
            Object.keys(JSON.parse(storage.get('tictacwars_ai_memory_v2') || '{}')).length === 2,
        'Regression: new memory format saved separately'
    );
    ai.clearMemory();
    // Reference minimax without pruning/caching. The engine is optimal for classical 3x3 games.
    const lines = [
        [0, 1, 2],
        [3, 4, 5],
        [6, 7, 8],
        [0, 3, 6],
        [1, 4, 7],
        [2, 5, 8],
        [0, 4, 8],
        [2, 4, 6]
    ];
    const winner = (b) => {
        for (const [a, c, d] of lines) if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
        return b.every(Boolean) ? 'Tie' : '';
    };
    const referenceMemo = new Map();
    function reference(b, turn) {
        const key = JSON.stringify([b, turn]);
        if (referenceMemo.has(key)) return referenceMemo.get(key);
        const w = winner(b);
        if (w) return w === 'O' ? 1 : w === 'X' ? -1 : 0;
        const values = [];
        for (let i = 0; i < 9; i++)
            if (!b[i]) {
                b[i] = turn;
                values.push(reference(b, turn === 'O' ? 'X' : 'O'));
                b[i] = '';
            }
        const val = turn === 'O' ? Math.max(...values) : Math.min(...values);
        referenceMemo.set(key, val);
        return val;
    }
    const visited = new Set();
    let checked = 0,
        mismatches = 0;
    function enumerate(b, turn) {
        const key = JSON.stringify([b, turn]);
        if (visited.has(key) || winner(b)) return;
        visited.add(key);
        if (turn === 'O') {
            const state = makeState([...b], { difficulty: 'hard' });
            const beforeSearch = JSON.stringify(state);
            const move = ai.chooseMove(
                state,
                () => boardManager.getRoundResult(state),
                (p) => boardManager.hasWinningLine(state, p)
            );
            const expected = reference([...b], 'O');
            if (move < 0 || b[move] !== '' || JSON.stringify(state) !== beforeSearch) mismatches++;
            else {
                b[move] = 'O';
                if (reference(b, 'X') !== expected) mismatches++;
                b[move] = '';
            }
            checked++;
        }
        for (let i = 0; i < 9; i++)
            if (!b[i]) {
                b[i] = turn;
                enumerate(b, turn === 'O' ? 'X' : 'O');
                b[i] = '';
            }
    }
    enumerate(Array(9).fill(''), 'X');
    assert(
        checked > 2000 && mismatches === 0,
        `Regression: classical 3x3 AI optimal in ${checked} positions (${mismatches} mismatches)`
    );
    console.log(`Reference minimax: ${checked} positions, ${mismatches} mismatches`);
    const mirrorChoice = makeState(Array(9).fill(''), {
        difficulty: 'hard',
        specialFieldsEnabled: true,
        enabledTypes: ['mirror']
    });
    mirrorChoice.round.specialFields.mirror = [0];
    assert(
        ai.chooseMove(
            mirrorChoice,
            () => boardManager.getRoundResult(mirrorChoice),
            (p) => boardManager.hasWinningLine(mirrorChoice, p)
        ) === 0,
        'Regression: mirror field counted as special in AI evaluation'
    );
};
