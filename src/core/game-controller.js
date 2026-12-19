/* global TicTacLanguage */
/* global
    TicTacFieldAnimations,
    createConfettiEffect,
    highlightWinnerCells,
    showExtraMoveBanner,
    showSpecialEffectBanner,
    removeSpecialEffectBanner,
    removeVictoryLine,
    triggerParticleEffect,
    triggerExplosionEffect,
    triggerShieldEffect,
    triggerSwapEffect,
    triggerWildEffect,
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
    const view = TicTacUIController;
    const registry = TicTacFieldRegistry;
    const audio = TicTacAudioStats;
    const animations = TicTacFieldAnimations;
    const particles = {
        burst: triggerParticleEffect,
        explosion: triggerExplosionEffect,
        shield: triggerShieldEffect,
        swap: triggerSwapEffect,
        wild: triggerWildEffect
    };
    const timings = TicTacConfig.timings;

    // UI-Elemente in einem Objekt organisieren
    const ui = {
        // Spielmodus-Elemente
        modeContainer: document.querySelector('.mode-container'),
        gameContainer: document.querySelector('.game-container'),
        cellContainer: document.getElementById('cell-container'),
        statusText: document.querySelector('.status-text'),
        scoresText: document.getElementById('scores-text'),

        // Buttons
        modeButtons: document.querySelectorAll('.mode-button'),
        difficultyButtons: document.querySelectorAll('.difficulty-button'),
        boardSizeButtons: document.querySelectorAll('.board-size-button'),
        symbolButtons: document.querySelectorAll('.symbol-button'),
        startButton: document.querySelector('.play-button'),
        restartButton: document.querySelector('.restart-button'),
        menuButton: document.querySelector('.menu-button'),
        helpButton: document.querySelector('.help-button'),
        tutorialButtons: document.querySelectorAll('.tutorial-button'),

        // Spezielle Felder Toggles
        specialFieldsToggle: document.getElementById('special-fields-toggle'),
        // Spieler-Namen Eingabefelder
        player1Input: document.getElementById('player1Name'),
        player2Input: document.getElementById('player2Name'),
        playerNamesContainer: document.getElementById('playerNamesContainer'),

        // Fehlertext
        errorText: document.getElementById('error-text'),

        // Tutorial und Legende
        tutorialContainer: document.querySelector('.tutorial-container'),
        legendContainer: document.querySelector('.legend-container'),
        tutorialSteps: document.querySelectorAll('.tutorial-step'),
        tutorialPrev: document.querySelector('.tutorial-prev'),
        tutorialNext: document.querySelector('.tutorial-next'),
        tutorialClose: document.querySelector('.tutorial-close'),
        tutorialDots: document.querySelector('.tutorial-dots'),
        legendClose: document.querySelector('.legend-close')
    };

    let initialized = false;
    function init() {
        if (initialized) return;
        initialized = true;
        menu.bindMenuEvents();
        input.bind();
        view.initTutorialAndLegend(ui);
    }

    function showTutorial() {
        view.openTutorial(ui);
    }
    function showLegend() {
        view.openLegend(ui);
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
        addMoveLog(TicTacLanguage.text`${player} → Zeile ${row}, Spalte ${column}`);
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
                ? TicTacLanguage.text` (Zeile ${Math.floor(cellIndex / gameState.settings.boardSize) + 1}, Spalte ${(cellIndex % gameState.settings.boardSize) + 1} | Index ${cellIndex})`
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
        timer,
        turns,
        board,
        view,
        ai,
        scores: TicTacScoreController.create({ ai, audio, timer, timings, highlightWinnerCells, createConfettiEffect }),
        animations,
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
        isComputerTurn: () => turns.isComputerTurn(gameState),
        beginSwapSelection: (...args) => input.beginSwapSelection(...args)
    };
    const { dispatch } = TicTacSpecialFieldDispatcher.create(fieldContext, handlers, registry);
    const input = TicTacInputController.create({
        gameState,
        ui,
        state,
        board,
        timer,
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
        showLegend
    };
})();
