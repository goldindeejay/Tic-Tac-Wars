/* global TicTacLanguage */
/* global
    TicTacFieldAnimations,
    createConfettiEffect,
    highlightWinnerCells,
    showExtraMoveBanner,
    showSpecialEffectBanner,
    removeSpecialEffectBanner,
    removeVictoryLine,
    TicTacParticles,
    TicTacAudioStats,
    TicTacMenuController,
    TicTacUIController,
    TicTacInputController,
    TicTacGameState,
    TicTacBoardManager,
    TicTacTournamentTimer,
    TicTacConfig,
    TicTacScoreController,
    TicTacTurnController,
    TicTacRoundController,
    createRoundClock,
    TicTacAI,
    TicTacShieldController,
    resolveCornerMove,
    TicTacFieldRegistry,
    TicTacSwapController,
    TicTacSpecialFieldDispatcher,
    TicTacSpecialFieldActions,
    TicTacComeback
 */
/* exported TicTacWars */

const TicTacWars = (() => {
    const state = TicTacGameState;
    const gameState = state.create();
    const board = TicTacBoardManager;
    const turns = TicTacTurnController;
    const ai = TicTacAI;
    const timer = TicTacTournamentTimer;
    const clock = createRoundClock();
    const turnTimer = timer.createTurnTimer(clock);
    const view = TicTacUIController;
    const registry = TicTacFieldRegistry;
    const audio = TicTacAudioStats;
    const animations = TicTacFieldAnimations;
    const particles = TicTacParticles;
    const timings = TicTacConfig.timings;

    const ui = view.getElements();

    let dialogs;
    function init() {
        if (dialogs) return;
        menu.bindMenuEvents();
        input.bind();
        dialogs = view.initTutorialAndLegend(ui, clock.setPaused);
    }

    function showTutorial() {
        dialogs.openTutorial();
    }
    function showLegend() {
        dialogs.openLegend();
    }
    function addMoveLog(message) {
        view.addMoveLog(ui, message, gameState);
    }

    function startConfiguredGame(options) {
        if (gameState.round.phase !== state.phase.MENU) return;
        gameState.settings = state.createSettings(options);
        ui.modeContainer.style.display = 'none';
        ui.gameContainer.style.display = 'block';
        startRound();
    }

    function resetGame() {
        if (gameState.round.phase !== state.phase.MENU) startRound();
    }

    function buildBoardCells() {
        // Spielfeld-Container leeren
        ui.cellContainer.innerHTML = '';

        // CSS-Klasse für die Spielfeldgröße setzen
        ui.cellContainer.className = `cell-container size-${gameState.settings.boardSize}`;
        ui.cellContainer.style.gridTemplateColumns = `repeat(${gameState.settings.boardSize}, 1fr)`;
        ui.cellContainer.style.gridTemplateRows = `repeat(${gameState.settings.boardSize}, 1fr)`;

        // Zellen erstellen
        for (let i = 0; i < gameState.settings.boardSize * gameState.settings.boardSize; i++) {
            const cell = document.createElement('button');
            cell.type = 'button';
            cell.className = 'cell';
            cell.tabIndex = i === 0 ? 0 : -1;
            cell.dataset.index = i;
            ui.cellContainer.appendChild(cell);
        }
    }

    function focusFirstCell() {
        const firstCell = ui.cellContainer.children[0];
        board.setBoardTabStop(ui.cellContainer, firstCell);
        firstCell?.focus();
    }

    function refreshCellLabels() {
        board.refreshCellLabels(gameState, ui);
    }

    function isSpecialFieldType(index, type) {
        return board.isSpecialFieldType(gameState, index, type);
    }
    function isSpecialCell(index) {
        return board.isSpecialCell(gameState, index);
    }
    function getNeighborIndices(index) {
        return board.getNeighborIndices(gameState.settings.boardSize, index);
    }
    function consumeSpecialField(index) {
        board.consumeSpecialField(gameState, ui, index);
    }

    // Funktion zum Aktualisieren der Punkteanzeige
    function updateScoresDisplay() {
        view.updateScoresDisplay(gameState, ui);
    }

    // Funktion zum Zurücksetzen der Spielerpunkte
    function resetScores() {
        gameState.scores = {
            player: 0,
            computer: 0,
            ties: 0
        };
        updateScoresDisplay();
    }

    function beginCurrentTurn() {
        refreshCellLabels();
        if (gameState.round.activeSpecialEffects.extraTurn) showExtraMoveBanner(ui.gameContainer);
        input.beginTurn();
    }

    function placeSymbol(index, symbol, isComputerMove) {
        const cell = ui.cellContainer.children[index];
        gameState.round.board[index] = symbol;
        cell.textContent = symbol;
        cell.classList.add('symbol-placed', symbol === 'X' ? 'x-symbol' : 'o-symbol');
        audio.playSound('place');
        refreshCellLabels();
        const player = isComputerMove ? `🤖 Computer (${symbol})` : `👤 ${symbol}`;
        const row = Math.floor(index / gameState.settings.boardSize) + 1;
        const column = (index % gameState.settings.boardSize) + 1;
        addMoveLog(TicTacLanguage.text('move', player, row, column));
        const bounds = cell.getBoundingClientRect();
        const colors = isComputerMove
            ? gameState.settings.difficulty === 'hard'
                ? ['#ff0000', '#ff5500', '#ffaa00']
                : ['#0000ff', '#00aaff', '#00ffff']
            : ['#ffff00', '#ff9900', '#ff0000'];
        particles.burst(bounds.left + bounds.width / 2, bounds.top + bounds.height / 2, colors);
    }

    function getComebackContext() {
        return {
            gameState,
            ui,
            isSpecialCell,
            particles,
            placeField: (type, index) => board.placeField(gameState, ui, type, index),
            getNeighborIndices,
            showSpecialEffectIndicator,
            scheduleRoundTask
        };
    }

    function trySpawnRoundStartField() {
        TicTacComeback.trySpawnRoundStartField(getComebackContext());
    }

    function trySpawnComebackField() {
        TicTacComeback.trySpawnComebackField(getComebackContext());
    }

    function completeMove(keepPlayer) {
        if (gameState.round.phase !== state.phase.RESOLVING || finishRoundIfNeeded()) return;
        if (keepPlayer) return beginCurrentTurn();
        trySpawnComebackField();
        document.querySelector('.extra-move-indicator')?.remove();
        turns.advance(gameState);
        beginCurrentTurn();
    }

    function showSpecialEffectIndicator(type, text, duration) {
        const banner = showSpecialEffectBanner(ui.gameContainer, type, text);
        // Ein früherer Hinweis darf keine neuere Meldung derselben Runde entfernen.
        if (duration !== undefined) scheduleRoundTask(() => banner.remove(), duration);
        const cellIndex = gameState.round.lastTriggeredIndex;
        const positionLabel =
            Number.isInteger(cellIndex) && cellIndex >= 0
                ? TicTacLanguage.text(
                      'position',
                      Math.floor(cellIndex / gameState.settings.boardSize) + 1,
                      (cellIndex % gameState.settings.boardSize) + 1,
                      cellIndex
                  )
                : '';
        addMoveLog(`✨ ${text}${positionLabel}`);
    }
    function removeSpecialEffectIndicator() {
        removeSpecialEffectBanner();
    }

    // Funktion zum Zurückkehren zum Hauptmenü
    function returnToMainMenu() {
        clearRoundState();
        gameState.settings = state.createSettings();
        menu.resetMenuUI();
        ui.modeButtons[0]?.focus();

        // Punkte zurücksetzen und ausblenden beim Zurück zum Hauptmenü
        resetScores();
        ui.scoresText.style.display = 'none';
    }

    const menu = TicTacMenuController.create({
        ui,
        ai,
        view,
        timer,
        startConfiguredGame,
        resetGame,
        resetScores,
        returnToMainMenu
    });
    const { startRound, clearRoundState, finishRoundIfNeeded, scheduleRoundTask } = TicTacRoundController.create({
        gameState,
        ui,
        state,
        registry,
        timer: turnTimer,
        clock,
        turns,
        board,
        view,
        ai,
        scores: TicTacScoreController.create({ ai, audio, timer, timings, highlightWinnerCells, createConfettiEffect }),
        animations,
        particles,
        removeVictoryLine,
        removeSpecialEffectBanner,
        buildBoardCells,
        trySpawnRoundStartField,
        updateScoresDisplay,
        focusFirstCell,
        beginCurrentTurn,
        addMoveLog
    });
    const handlers = {
        actions: TicTacSpecialFieldActions,
        swap: TicTacSwapController,
        shield: TicTacShieldController,
        resolveCornerMove
    };
    const fieldContext = {
        gameState,
        ui,
        consumeSpecialField,
        getNeighborIndices,
        isSpecialFieldType,
        isSpecialCell,
        showSpecialEffectIndicator,
        removeSpecialEffectIndicator,
        advanceToNextTurn: () => completeMove(false),
        grantExtraTurn: () => completeMove(true),
        scheduleRoundTask,
        addMoveLog,
        refreshCellLabels,
        animations,
        particles,
        playSound: audio.playSound,
        getShield: (index) => board.getShield(gameState, index),
        chooseSwapTarget: ai.chooseSwapTarget,
        isComputerTurn: () => turns.isComputerTurn(gameState)
    };
    const { dispatch } = TicTacSpecialFieldDispatcher.create(fieldContext, handlers, registry);
    const input = TicTacInputController.create({
        gameState,
        ui,
        state,
        board,
        timer: turnTimer,
        turns,
        ai,
        timings,
        scheduleRoundTask,
        addMoveLog,
        placeSymbol,
        dispatch,
        performSwap: (source, target) => handlers.swap.performSwap(fieldContext, source, target),
        cancelSwap: () => handlers.swap.cancelSwap(fieldContext)
    });

    // Initialisierung beim Laden der Seite
    init();

    // Öffentliche API - nur die Funktionen, die von außen zugänglich sein sollen
    return {
        init,
        resetGame,
        resetScores,
        returnToMainMenu,
        showTutorial,
        showLegend,
        snapshot: () => JSON.parse(JSON.stringify(gameState)),
        validateState: () => state.validate(gameState, turnTimer.isActive())
    };
})();
