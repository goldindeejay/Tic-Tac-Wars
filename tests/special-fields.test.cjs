module.exports = function ({
    assert,
    createMatch,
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
    const feedback = {
        playSound() {},
        animations: { pulse() {} },
        particles: { burst() {}, explosion() {}, swap() {}, wild() {}, shield() {} }
    };
    const mockUi = { cellContainer, statusText: statusElement, gameContainer };
    for (let i = 0; i < 25; i++) {
        const c = document.createElement('div');
        c.className = 'cell';
        c.dataset.index = String(i);
        cellContainer.appendChild(c);
    }
    const shiftState = createMatch({
        boardSize: 5,
        specialFieldsEnabled: true,
        enabledTypes: ['shift', 'shield', 'bomb']
    });
    shiftState.round.currentPlayer = 'X';
    shiftState.round.board.splice(0, 5, 'X', '', 'O', '', 'X');
    shiftState.round.specialFields.shift.push(0);
    shiftState.round.specialFields.bomb.push(1);
    shiftState.round.activeSpecialEffects.shields.push({ cellIndex: 2, owner: 'O', counterAvailable: false });
    vm.runInContext('globalThis.originalRandom = Math.random; Math.random = () => 0.1;', scriptContext);
    let shiftNotice;
    const shiftContext = {
        scheduleRoundTask: browserWindow.setTimeout,
        ...feedback,
        getShield: (index) => boardManager.getShield(shiftState, index),
        gameState: shiftState,
        ui: mockUi,
        consumeSpecialField: (i) => boardManager.consumeSpecialField(shiftState, mockUi, i),
        isSpecialFieldType: (i, t) => boardManager.isSpecialFieldType(shiftState, i, t),
        showSpecialEffectIndicator(type, text) {
            shiftNotice = text;
        },
        removeSpecialEffectIndicator() {},
        advanceToNextTurn() {}
    };
    TicTacSpecialFieldActions.activateShiftField(shiftContext, 0);
    assert(shiftNotice === 'Shift: Reihe 1 verschoben!', 'Shift meldet die verschobene Reihe');
    TicTacSpecialFieldActions.activateShiftField(shiftContext, 1);
    assert(shiftNotice === 'Shift: Reihe 1 blockiert!', 'Ein blockierter Shift meldet keine Verschiebung im Log');
    vm.runInContext('Math.random = originalRandom;', scriptContext);
    assert(
        shiftState.round.board.at(0) === '' &&
            shiftState.round.board.at(1) === 'X' &&
            shiftState.round.board.at(2) === 'O',
        'Shift: X rutscht bis vor Schild'
    );
    assert(!shiftState.round.specialFields.bomb.includes(1), 'Shift: Überrollte Bombe verbraucht');

    // Der Tausch erhält ein eigenes Brett ohne Schild.
    const swapState = createMatch();
    swapState.round.board.splice(1, 2, 'X', 'O');
    let swapContinued = false;
    TicTacSwapController.performSwap(
        {
            scheduleRoundTask: browserWindow.setTimeout,
            ...feedback,
            getShield: (index) => boardManager.getShield(swapState, index),
            gameState: swapState,
            refreshCellLabels() {},
            ui: mockUi,
            showSpecialEffectIndicator() {},
            removeSpecialEffectIndicator() {},
            advanceToNextTurn() {
                swapContinued = true;
            }
        },
        1,
        2
    );
    assert(
        swapState.round.board.at(1) === 'O' && swapState.round.board.at(2) === 'X' && swapContinued === true,
        'Swap: Tausch & anschließende Zugfreigabe laufen fehlerfrei durch'
    );

    const mirrorState = createMatch({ specialFieldsEnabled: true, enabledTypes: ['mirror'] });
    mirrorState.round.currentPlayer = 'X';
    mirrorState.round.board[0] = 'X';
    mirrorState.round.specialFields.mirror.push(0);
    vm.runInContext('globalThis.originalRandom = Math.random; Math.random = () => 0.1;', scriptContext);
    TicTacSpecialFieldActions.activateMirrorField(
        {
            scheduleRoundTask: browserWindow.setTimeout,
            ...feedback,
            getShield: (index) => boardManager.getShield(mirrorState, index),
            gameState: mirrorState,
            ui: mockUi,
            isSpecialCell: () => false,
            showSpecialEffectIndicator() {},
            removeSpecialEffectIndicator() {},
            advanceToNextTurn() {}
        },
        0,
        'X'
    );
    vm.runInContext('Math.random = originalRandom;', scriptContext);
    assert(mirrorState.round.board.at(8) === 'X', 'Spiegelfeld: Kopiert X von Index 0 punktgespiegelt auf Index 8');

    const protectedState = createMatch();
    protectedState.round.currentPlayer = 'O';
    protectedState.round.board.splice(0, 2, 'O', 'X');
    protectedState.round.activeSpecialEffects.shields.push({ cellIndex: 1, owner: 'X', counterAvailable: false });
    let turnChanges = 0;
    TicTacSwapController.startSwap(
        {
            ...feedback,
            getShield: (index) => boardManager.getShield(protectedState, index),
            gameState: protectedState,
            isComputerTurn: () => true,
            isSpecialFieldType: () => false,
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

    const defense = createMatch();
    defense.round.currentPlayer = 'O';
    defense.round.board.splice(0, 5, 'X', 'O', 'X', '', 'O');
    defense.round.activeSpecialEffects.shields.push(
        { cellIndex: 0, owner: 'X', counterAvailable: false },
        { cellIndex: 1, owner: 'O', counterAvailable: true }
    );
    const effectContext = {
        ...feedback,
        getShield: (index) => boardManager.getShield(defense, index),
        gameState: defense,
        ui: mockUi,
        scheduleRoundTask: browserWindow.setTimeout,
        getNeighborIndices: (index) => boardManager.getNeighborIndices(defense.settings.boardSize, index),
        isSpecialFieldType: () => false,
        showSpecialEffectIndicator() {},
        removeSpecialEffectIndicator() {},
        advanceToNextTurn() {}
    };
    vm.runInContext('Math.random = () => 0.1;', scriptContext);
    TicTacSpecialFieldActions.activateBombField(effectContext, 4);
    assert(defense.round.board.slice(0, 3).join(',') === 'X,O,', 'Bombe trifft nur ungeschützte Nachbarfelder');
    assert(boardManager.getShield(defense, 1).counterAvailable, 'Eigene Bombe verbraucht keinen Konter');
    defense.round.board[2] = 'O';
    TicTacSpecialFieldActions.activateWildField(effectContext, 2);
    assert(defense.round.board[0] === 'X', 'Joker kann das geschützte Symbol nach dem Konter nicht übernehmen');
    TicTacSwapController.performSwap(effectContext, 2, 0);
    assert(defense.round.board[0] === 'X', 'Tausch lehnt das geschützte Ziel nach dem Konter ab');
    vm.runInContext('Math.random = originalRandom;', scriptContext);
};
