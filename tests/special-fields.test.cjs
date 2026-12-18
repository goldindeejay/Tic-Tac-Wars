module.exports = function ({
    assert,
    vm,
    ctx,
    win,
    TicTacSpecialFieldLogic,
    TicTacBoardManager: bm,
    cellC,
    statusEl,
    gameC,
    document
}) {
    const mockUI = { cellContainer: cellC, statusText: statusEl, gameContainer: gameC };
    for (let i = 0; i < 25; i++) {
        const c = document.createElement('div');
        c.className = 'cell';
        c.dataset.index = String(i);
        cellC.appendChild(c);
    }
    const sState = {
        boardSize: 5,
        requiredToWin: 5,
        currentPlayer: 'X',
        board: new Array('X', '', 'O', '', 'X').concat(Array(20).fill('')),
        specialFields: {
            enabled: true,
            shiftEnabled: true,
            shiftFields: [0],
            shieldEnabled: true,
            shieldFields: [2],
            bombEnabled: true,
            bombFields: [1],
            cornerFields: new Array(),
            swapFields: new Array(),
            wildFields: new Array(),
            crossFields: new Array(),
            diagonalFields: new Array()
        },
        activeSpecialEffects: { shield: 2, shieldOwner: 'O', extraTurn: false, swapMode: false, swapFirstCell: null }
    };
    vm.runInContext('globalThis.originalRandom = Math.random; Math.random = () => 0.1;', ctx);
    TicTacSpecialFieldLogic.activateShiftField(
        {
            scheduleRoundTask: win.setTimeout,
            gameState: sState,
            ui: mockUI,
            consumeSpecialField: (i, t) => bm.consumeSpecialField(sState, mockUI, i, t),
            isSpecialFieldType: (i, t) => bm.isSpecialFieldType(sState, i, t),
            showSpecialEffectIndicator() {},
            removeSpecialEffectIndicator() {},
            checkGameStateAfterSpecialEffect() {},
            checkForExtraMoveAndContinue() {}
        },
        0
    );
    vm.runInContext('Math.random = originalRandom;', ctx);
    assert(
        sState.board.at(0) === '' && sState.board.at(1) === 'X' && sState.board.at(2) === 'O',
        'Shift: X rutscht bis vor Schild'
    );
    assert(!sState.specialFields.bombFields.includes(1), 'Shift: Überrollte Bombe verbraucht');

    // Der Tausch erhält ein eigenes Brett ohne Schild.
    const swapState = {
        board: ['', 'X', 'O', ...Array(6).fill('')],
        boardSize: 3,
        activeSpecialEffects: { swapMode: true, swapFirstCell: 1 }
    };
    let swapContinued = false;
    TicTacSpecialFieldLogic.performSwap(
        {
            scheduleRoundTask: win.setTimeout,
            gameState: swapState,
            ui: mockUI,
            showSpecialEffectIndicator() {},
            removeSpecialEffectIndicator() {},
            checkGameStateAfterSpecialEffect() {},
            checkForExtraMoveAndContinue() {
                swapContinued = true;
            }
        },
        1,
        2
    );
    assert(
        swapState.board.at(1) === 'O' && swapState.board.at(2) === 'X' && swapContinued === true,
        'Swap: Tausch & anschließende Zugfreigabe laufen fehlerfrei durch'
    );

    const mState = {
        boardSize: 3,
        requiredToWin: 3,
        currentPlayer: 'X',
        board: new Array('X', '', '', '', '', '', '', '', ''),
        specialFields: {
            enabled: true,
            mirrorEnabled: true,
            mirrorFields: [0],
            cornerFields: new Array(),
            bombFields: new Array(),
            shieldFields: new Array(),
            swapFields: new Array(),
            wildFields: new Array(),
            crossFields: new Array(),
            diagonalFields: new Array(),
            shiftFields: new Array()
        },
        activeSpecialEffects: { shield: null }
    };
    vm.runInContext('globalThis.originalRandom = Math.random; Math.random = () => 0.1;', ctx);
    TicTacSpecialFieldLogic.activateMirrorField(
        {
            scheduleRoundTask: win.setTimeout,
            gameState: mState,
            ui: mockUI,
            consumeSpecialField: (i, t) => bm.consumeSpecialField(mState, mockUI, i, t),
            isAnySpecialField: () => false,
            showSpecialEffectIndicator() {},
            removeSpecialEffectIndicator() {},
            checkGameStateAfterSpecialEffect() {},
            checkForExtraMoveAndContinue() {}
        },
        0,
        'X'
    );
    vm.runInContext('Math.random = originalRandom;', ctx);
    assert(mState.board.at(8) === 'X', 'Spiegelfeld: Kopiert X von Index 0 punktgespiegelt auf Index 8');
};
