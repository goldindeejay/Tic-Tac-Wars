const TicTacWars = (() => {
    const gameState = createGameState();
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

    function applyBoardSize(size) {
        gameState.boardSize = parseInt(size);
        gameState.requiredToWin = gameState.boardSize;
    }

    let initialized = false;
    function init() {
        if (initialized) return;
        initialized = true;
        TicTacMenuController.bindMenuEvents(gameState, ui, {
            applyBoardSize,
            resetGame: startRound,
            resetScores,
            returnToMainMenu,
            startConfiguredGame: () => {
                applyMenuSettings();
                startRound();
            }
        });

        if (ui.cellContainer) {
            ui.cellContainer.addEventListener('focusin', (e) => {
                TicTacBoardManager.setBoardTabStop(ui.cellContainer, e.target.closest('.cell'));
            });
            ui.cellContainer.addEventListener('keydown', (e) => {
                if (!isBoardHelpOpen()) TicTacBoardManager.handleBoardKeydown(e, ui.cellContainer, gameState.boardSize);
            });
            ui.cellContainer.addEventListener('click', (e) => {
                const cell = e.target.closest('.cell');
                if (!cell || isBoardHelpOpen()) return;
                TicTacBoardManager.setBoardTabStop(ui.cellContainer, cell);
                selectCell(cell);
            });
        }

        TicTacUIController.initTutorialAndLegend(ui);
    }

    function showTutorial() {
        TicTacUIController.openTutorial(ui);
    }
    function showLegend() {
        TicTacUIController.openLegend(ui);
    }
    function addMoveLog(message) {
        TicTacUIController.addMoveLog(ui, message, gameState);
    }

    function applyMenuSettings() {
        // Wechsle zur Spielansicht
        ui.modeContainer.style.display = 'none';
        ui.gameContainer.style.display = 'block';

        // Spielfeldgröße aus der Auswahl übernehmen
        const activeBoardSizeButton = document.querySelector('.board-size-button.active');
        if (activeBoardSizeButton) {
            applyBoardSize(activeBoardSizeButton.id.split('-')[1]);
        }

        // Spielsymbol aus der Auswahl übernehmen
        const activeSymbolButton = document.querySelector('.symbol-button.active');
        if (activeSymbolButton) {
            gameState.playerSymbol = activeSymbolButton.textContent;
            gameState.computerSymbol = gameState.playerSymbol === 'X' ? 'O' : 'X';
        }

        // Spielmodus aus der Auswahl übernehmen
        const selectedModeButton = document.querySelector('.mode-button.active');
        if (selectedModeButton) {
            gameState.playMode = selectedModeButton.id;
        }

        // Schwierigkeitsgrad aus der Auswahl übernehmen
        const activeDifficultyButton = document.querySelector('.difficulty-button.active');
        if (activeDifficultyButton) {
            gameState.difficulty = activeDifficultyButton.id;
        }

        TicTacUIController.applySpecialFieldOptions(ui, gameState);
    }

    function buildBoardCells() {
        // Spielfeld-Container leeren
        ui.cellContainer.innerHTML = '';

        // CSS-Klasse für die Spielfeldgröße setzen
        ui.cellContainer.className = `cell-container size-${gameState.boardSize}`;
        ui.cellContainer.style.gridTemplateColumns = `repeat(${gameState.boardSize}, 1fr)`;
        ui.cellContainer.style.gridTemplateRows = `repeat(${gameState.boardSize}, 1fr)`;

        // Zellen erstellen
        for (let i = 0; i < gameState.boardSize * gameState.boardSize; i++) {
            const cell = document.createElement('button');
            cell.type = 'button';
            cell.className = 'cell';
            cell.tabIndex = i === 0 ? 0 : -1;
            cell.dataset.index = i;
            ui.cellContainer.appendChild(cell);
        }
    }

    function isBoardHelpOpen() {
        return ui.tutorialContainer?.open || ui.legendContainer?.open;
    }

    function focusFirstCell() {
        const firstCell = ui.cellContainer.children[0];
        TicTacBoardManager.setBoardTabStop(ui.cellContainer, firstCell);
        firstCell?.focus();
    }

    function refreshCellLabels() {
        TicTacBoardManager.refreshCellLabels(gameState, ui);
    }

    function initializeSpecialFields() {
        TicTacBoardManager.initializeSpecialFields(gameState, ui);
    }
    function isCornerCell(index) {
        return TicTacBoardManager.isCornerCell(gameState, index);
    }
    function isSpecialFieldType(index, type) {
        return TicTacBoardManager.isSpecialFieldType(gameState, index, type);
    }
    function isSpecialCell(index) {
        return TicTacBoardManager.isSpecialCell(gameState, index);
    }
    function getNeighborIndices(index) {
        return TicTacBoardManager.getNeighborIndices(gameState.boardSize, index);
    }
    function consumeSpecialField(index, type) {
        TicTacBoardManager.consumeSpecialField(gameState, ui, index, type);
    }

    // Funktion zum Aktualisieren der Punkteanzeige
    function updateScoresDisplay() {
        TicTacUIController.updateScoresDisplay(gameState, ui);
    }

    // Funktion zum Zurücksetzen der Spielerpunkte
    function resetScores() {
        gameState.scores = {
            player: 0,
            computer: 0,
            ties: 0
        };
        updateScoresDisplay();
        if (typeof TicTacTournamentTimer !== 'undefined')
            TicTacTournamentTimer.checkSeriesWinner(gameState, ui.statusText);
    }

    function beginCurrentTurn() {
        if (finishRoundIfNeeded()) return;
        if (gameState.activeSpecialEffects.extraTurn) showExtraMoveIndicator();
        TicTacTurnController.play(gameState, ui.statusText, beginHumanTurn, scheduleComputerMove);
    }

    function beginHumanTurn() {
        if (gameState.roundOver) return;
        gameState.boardInputEnabled = true;
        TicTacTournamentTimer.startTurnTimer(ui.gameContainer, playRandomMoveOnTimeout);
    }

    function playRandomMoveOnTimeout() {
        if (!gameState.boardInputEnabled || gameState.roundOver) return;
        const index = TicTacAI.chooseRandomMove(gameState.board);
        if (index < 0) return;
        addMoveLog('⚡ Zeit abgelaufen! Zufallszug ausgeführt.');
        selectCell(ui.cellContainer.children[index], true);
    }

    function scheduleComputerMove() {
        if (gameState.roundOver || gameState.isComputerThinking) return;
        gameState.isComputerThinking = true;
        scheduleRoundTask(() => {
            gameState.isComputerThinking = false;
            if (gameState.roundOver) return;
            const index = TicTacAI.chooseMove(gameState, getRoundResult, hasWinningLine);
            if (index < 0 || !ui.cellContainer.children[index]) return;
            placeSymbol(index, gameState.computerSymbol, true);
            fieldDispatcher.dispatch(index);
        }, timings.computerMoveDelay);
    }

    function placeSymbol(index, symbol, isComputerMove) {
        const cell = ui.cellContainer.children[index];
        gameState.board[index] = symbol;
        cell.textContent = symbol;
        cell.classList.add('symbol-placed', symbol === 'X' ? 'x-symbol' : 'o-symbol');
        TicTacAudioStats.playSound('place');
        refreshCellLabels();
        const player = isComputerMove ? `🤖 Computer (${symbol})` : `👤 ${symbol}`;
        const row = Math.floor(index / gameState.boardSize) + 1;
        const column = (index % gameState.boardSize) + 1;
        addMoveLog(`${player} → Zeile ${row}, Spalte ${column}`);
        const bounds = cell.getBoundingClientRect();
        const colors = isComputerMove
            ? gameState.difficulty === 'hard'
                ? ['#ff0000', '#ff5500', '#ffaa00']
                : ['#0000ff', '#00aaff', '#00ffff']
            : ['#ffff00', '#ff9900', '#ff0000'];
        triggerParticleEffect(bounds.left + bounds.width / 2, bounds.top + bounds.height / 2, colors);
    }

    function getComebackContext() {
        return {
            gameState,
            ui,
            isSpecialCell,
            getNeighborIndices,
            showSpecialEffectIndicator,
            removeSpecialEffectIndicator,
            scheduleRoundTask
        };
    }

    function trySpawnRoundStartField() {
        TicTacComeback.trySpawnRoundStartField(getComebackContext());
    }

    function trySpawnComebackField() {
        TicTacComeback.trySpawnComebackField(getComebackContext());
    }

    function advanceToNextTurn() {
        if (gameState.roundOver) return;
        trySpawnComebackField();
        document.querySelector('.extra-move-indicator')?.remove();
        TicTacTurnController.advance(gameState);
        beginCurrentTurn();
    }

    function showExtraMoveIndicator() {
        showExtraMoveBanner(ui.gameContainer);
    }

    function showSpecialEffectIndicator(type, text) {
        showSpecialEffectBanner(ui.gameContainer, type, text);
        const cellIndex = gameState.lastTriggeredIndex;
        const positionLabel =
            Number.isInteger(cellIndex) && cellIndex >= 0
                ? ` (Zeile ${Math.floor(cellIndex / gameState.boardSize) + 1}, Spalte ${(cellIndex % gameState.boardSize) + 1} | Index ${cellIndex})`
                : '';
        addMoveLog(`✨ ${text}${positionLabel}`);
    }
    function removeSpecialEffectIndicator() {
        removeSpecialEffectBanner();
    }

    // Funktion zum Zurückkehren zum Hauptmenü
    function returnToMainMenu() {
        clearRoundState();
        gameState.board = [];
        gameState.roundOver = false;
        TicTacMenuController.resetMenuUI(ui);
        ui.modeButtons[0]?.focus();

        // Punkte zurücksetzen und ausblenden beim Zurück zum Hauptmenü
        resetScores();
        ui.scoresText.style.display = 'none';
    }

    function getRoundResult() {
        return TicTacBoardManager.getRoundResult(gameState);
    }
    function hasWinningLine(player) {
        return TicTacBoardManager.hasWinningLine(gameState, player);
    }

    function selectCell(cell, timedOut = false) {
        if (!gameState.boardInputEnabled || gameState.roundOver) return;
        const index = Number(cell.dataset.index);
        if (gameState.activeSpecialEffects.swapMode) return fieldDispatcher.selectSwapTarget(index);
        if (gameState.board[index] !== '') return;

        // Während der Animation pausiert die Uhr. Für das Tauschziel bleibt nur die Restzeit.
        gameState.boardInputEnabled = false;
        const remaining = TicTacTournamentTimer.pauseTurnTimer();
        placeSymbol(index, gameState.currentPlayer, false);
        scheduleRoundTask(() => fieldDispatcher.dispatch(index, timedOut ? 0 : remaining), timings.animationDelay);
    }

    const { startRound, clearRoundState, finishRoundIfNeeded, scheduleRoundTask } = TicTacRoundController.create({
        gameState,
        ui,
        buildBoardCells,
        initializeSpecialFields,
        trySpawnRoundStartField,
        updateScoresDisplay,
        focusFirstCell,
        beginCurrentTurn,
        refreshCellLabels,
        getRoundResult,
        addMoveLog
    });

    const fieldDispatcher = TicTacSpecialFieldDispatcher.create(
        {
            gameState,
            ui,
            consumeSpecialField,
            getNeighborIndices,
            isSpecialFieldType,
            isSpecialCell,
            isCornerCell,
            showSpecialEffectIndicator,
            removeSpecialEffectIndicator,
            finishRoundIfNeeded,
            advanceToNextTurn,
            scheduleRoundTask,
            addMoveLog,
            beginCurrentTurn,
            refreshCellLabels
        },
        {
            actions: TicTacSpecialFieldActions,
            swap: TicTacSwapController,
            shield: TicTacShieldController,
            resolveCornerMove
        }
    );

    // Initialisierung beim Laden der Seite
    init();

    // Öffentliche API - nur die Funktionen, die von außen zugänglich sein sollen
    return {
        init,
        resetGame: startRound,
        resetScores,
        returnToMainMenu,
        showTutorial,
        showLegend
    };
})();
