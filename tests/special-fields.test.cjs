module.exports = function ({
    assert,
    vm,
    scriptContext,
    browserWindow,
    TicTacSpecialFieldActions,
    TicTacSwapController,
    TicTacBoardManager: boardManager,
    cellContainer,
    statusElement,
    gameContainer,
    document
}) {
    const mockUi = { cellContainer, statusText: statusElement, gameContainer };
    for (let i = 0; i < 25; i++) {
        const c = document.createElement('div');
        c.className = 'cell';
        c.dataset.index = String(i);
        cellContainer.appendChild(c);
    }
    const shiftState = {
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
            cornerFields: [],
            swapFields: [],
            wildFields: [],
            crossFields: [],
            diagonalFields: []
        },
        activeSpecialEffects: { shield: 2, shieldOwner: 'O', extraTurn: false, swapMode: false, swapFirstCell: null }
    };
    vm.runInContext('globalThis.originalRandom = Math.random; Math.random = () => 0.1;', scriptContext);
    TicTacSpecialFieldActions.activateShiftField(
        {
            scheduleRoundTask: browserWindow.setTimeout,
            gameState: shiftState,
            ui: mockUi,
            consumeSpecialField: (i, t) => boardManager.consumeSpecialField(shiftState, mockUi, i, t),
            isSpecialFieldType: (i, t) => boardManager.isSpecialFieldType(shiftState, i, t),
            showSpecialEffectIndicator() {},
            removeSpecialEffectIndicator() {},
            finishRoundIfNeeded() {},
            advanceToNextTurn() {}
        },
        0
    );
    vm.runInContext('Math.random = originalRandom;', scriptContext);
    assert(
        shiftState.board.at(0) === '' && shiftState.board.at(1) === 'X' && shiftState.board.at(2) === 'O',
        'Shift: X rutscht bis vor Schild'
    );
    assert(!shiftState.specialFields.bombFields.includes(1), 'Shift: Überrollte Bombe verbraucht');

    // Der Tausch erhält ein eigenes Brett ohne Schild.
    const swapState = {
        board: ['', 'X', 'O', ...Array(6).fill('')],
        boardSize: 3,
        activeSpecialEffects: { swapMode: true, swapFirstCell: 1 }
    };
    let swapContinued = false;
    TicTacSwapController.performSwap(
        {
            scheduleRoundTask: browserWindow.setTimeout,
            gameState: swapState,
            refreshCellLabels() {},
            ui: mockUi,
            showSpecialEffectIndicator() {},
            removeSpecialEffectIndicator() {},
            finishRoundIfNeeded() {},
            advanceToNextTurn() {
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

    const mirrorState = {
        boardSize: 3,
        requiredToWin: 3,
        currentPlayer: 'X',
        board: new Array('X', '', '', '', '', '', '', '', ''),
        specialFields: {
            enabled: true,
            mirrorEnabled: true,
            mirrorFields: [0],
            cornerFields: [],
            bombFields: [],
            shieldFields: [],
            swapFields: [],
            wildFields: [],
            crossFields: [],
            diagonalFields: [],
            shiftFields: []
        },
        activeSpecialEffects: { shield: null }
    };
    vm.runInContext('globalThis.originalRandom = Math.random; Math.random = () => 0.1;', scriptContext);
    TicTacSpecialFieldActions.activateMirrorField(
        {
            scheduleRoundTask: browserWindow.setTimeout,
            gameState: mirrorState,
            ui: mockUi,
            consumeSpecialField: (i, t) => boardManager.consumeSpecialField(mirrorState, mockUi, i, t),
            isSpecialCell: () => false,
            showSpecialEffectIndicator() {},
            removeSpecialEffectIndicator() {},
            finishRoundIfNeeded() {},
            advanceToNextTurn() {}
        },
        0,
        'X'
    );
    vm.runInContext('Math.random = originalRandom;', scriptContext);
    assert(mirrorState.board.at(8) === 'X', 'Spiegelfeld: Kopiert X von Index 0 punktgespiegelt auf Index 8');

    const protectedState = {
        board: ['O', 'X', ''],
        currentPlayer: 'O',
        playerSymbol: 'X',
        playMode: 'computer',
        humanTurn: false,
        activeSpecialEffects: { shield: 1 }
    };
    let turnChanges = 0;
    TicTacSwapController.startSwap(
        {
            gameState: protectedState,
            isSpecialFieldType: () => false,
            consumeSpecialField() {},
            advanceToNextTurn() {
                turnChanges++;
            },
            scheduleRoundTask() {
                assert(false, 'Computer darf das aktiv geschützte Symbol nicht tauschen');
            }
        },
        0,
        null
    );
    assert(turnChanges === 1, 'Kein Tauschziel für die KI bei aktivem Schild');
};
