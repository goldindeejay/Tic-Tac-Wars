module.exports = function ({
    assert,
    createMatch,
    TicTacGameState: state,
    TicTacInputController: inputController,
    TicTacBoardManager: board,
    TicTacTurnController: turns,
    createElementStub
}) {
    const { phase } = state;
    const gameState = createMatch({ blitzEnabled: true });
    const grid = createElementStub();
    const ui = { cellContainer: grid, statusText: createElementStub(), legendContainer: createElementStub() };
    for (let i = 0; i < 9; i++) {
        const cell = createElementStub('button');
        cell.className = 'cell';
        cell.dataset.index = String(i);
        grid.appendChild(cell);
    }
    const click = (index) => grid.dispatchEvent({ type: 'click', target: grid.children[index] });
    const timers = [],
        tasks = [],
        moves = [],
        swaps = [];
    let cancelled = 0;
    const input = inputController.create({
        gameState,
        ui,
        state,
        board,
        turns,
        timings: { animationDelay: 300, computerMoveDelay: 400 },
        timer: {
            startTurnTimer(container, fire, remaining) {
                timers.push({ fire, remaining });
            },
            pauseTurnTimer: () => 900,
            stopTurnTimer() {}
        },
        ai: { chooseRandomMove: () => 5, chooseMove: () => 8 },
        scheduleRoundTask: (callback) => tasks.push(callback),
        addMoveLog() {},
        placeSymbol(index, symbol) {
            gameState.round.board[index] = symbol;
            moves.push(index);
        },
        dispatch() {},
        performSwap(source, target) {
            swaps.push([source, target]);
        },
        cancelSwap() {
            cancelled++;
        }
    });
    input.bind();
    const { round } = gameState;
    round.currentPlayer = 'X';
    input.beginTurn();
    ui.legendContainer.open = true;
    click(3);
    ui.legendContainer.open = false;
    assert(!moves.length && round.phase === phase.HUMAN, 'Dialog sperrt manuelle Züge');
    click(1);
    click(2);
    timers[0].fire();
    assert(
        round.phase === phase.RESOLVING && moves.join() === '1',
        'Klick, Doppelklick und Zeitablauf führen nur einen Zug aus'
    );
    tasks.shift()();
    round.board[3] = 'O';
    round.board[4] = 'O';
    round.activeSpecialEffects.shields.push({ cellIndex: 4, owner: 'O', counterAvailable: false });
    const cancel = input.beginSwapSelection(1, [3], 900);
    click(4);
    assert(
        round.phase === phase.SWAP &&
            !swaps.length &&
            ui.statusText.textContent.includes('geschützt') &&
            timers[1].remaining === 900,
        'Ungültiges Tauschziel verbraucht weder die Auswahl noch die Restzeit'
    );
    click(3);
    cancel();
    timers[1].fire();
    assert(
        round.phase === phase.RESOLVING &&
            round.swap === null &&
            swaps.length === 1 &&
            swaps[0].join() === '1,3' &&
            !cancelled,
        'Tauschziel wird trotz verspätetem Timer und Abbruch genau einmal bestätigt'
    );
    turns.advance(gameState);
    input.beginTurn();
    click(2);
    assert(
        round.phase === phase.COMPUTER && moves.length === 1,
        'Mensch kann während des Computerzugs kein Symbol setzen'
    );
    tasks.shift()();
    assert(round.phase === phase.RESOLVING && moves.join() === '1,8', 'Computer durchläuft dieselbe Zugauflösung');
    turns.advance(gameState);
    input.beginTurn();
    timers[0].fire();
    assert(
        round.phase === phase.HUMAN && moves.length === 2,
        'Verspäteter Zeitablauf des ersten Zugs greift nicht in den nächsten Menschenzug ein'
    );
    click(6);
    tasks.shift()();
    state.transition(round, phase.FINISHED);
    click(7);
    assert(moves.length === 3 && !round.board[7], 'Rundenende sperrt Eingaben');

    gameState.round = state.createRound(gameState.settings);
    gameState.round.currentPlayer = 'X';
    input.beginTurn();
    timers[0].fire();
    assert(
        gameState.round.phase === phase.HUMAN && !gameState.round.board.some(Boolean),
        'Timer einer alten Runde kann keinen Zug nachholen'
    );
    timers.at(-1).fire();
    assert(
        moves.at(-1) === 5 && gameState.round.phase === phase.RESOLVING,
        'Aktueller Blitz-Timer darf genau einen Zug setzen'
    );
    input.beginSwapSelection(5, [3], 0);
    assert(
        swaps.length === 2 && gameState.round.phase === phase.RESOLVING,
        'Ohne Restzeit wählt die Eingabesteuerung sofort ein Tauschziel'
    );
};
