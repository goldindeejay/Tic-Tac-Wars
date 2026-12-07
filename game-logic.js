/* 
 * Tic-Tac-Wars - Finale Version
 * Kombinierte und verbesserte Version mit:
 * - Verschiedenen Spielfeldgrößen (3x3, 5x5, 7x7)
 * - Speziellen Feldern mit Extrazügen
 * - Innovativen Spielfeldtypen (Bomben, Schilde, Tausch, Joker, Kreuz, Diagonal)
 * - Comeback-Mechanismus für ausgewogeneres Spielerlebnis
 */

// Das gesamte Spiel wird in einem IIFE (Immediately Invoked Function Expression) gekapselt
const TicTacWars = (() => {
    // Kapselung des Spielzustands in einem Objekt
    const gameState = {
        board: [],
        boardSize: 3,
        requiredToWin: 3,
        currentPlayer: '',
        playerSymbol: 'X',
        computerSymbol: 'O',
        gameRunning: false,
        clicksEnabled: false,
        roundId: 0,
        isBotThinking: false,
        /** @type {string} */
        result: '',
        scores: {
            player: 0,
            computer: 0,
            ties: 0
        },
        playMode: 'computer',
        difficulty: 'middle',
        player1Name: "Spieler 1",
        player2Name: "Spieler 2",
        humanTurn: null,
        combinationArray: [],
        specialFields: {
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
        },
        activeSpecialEffects: {
            extraTurn: false,
            shield: null,
            shieldOwner: null,
            swapMode: false,
            swapFirstCell: null
        },
        // Comeback-Mechanismus
        comebackMechanism: {
            enabled: false,
            playerAdvantage: null,
            advantageLevel: 0,
            midMatchSpawned: false,
            emergencySpawned: false
        }
    };

    // Konstanten
    const delays = {
        botPlayDelay: 400,
        playDelay: 350,
        animationDelay: 300,
        explosionDelay: 500
    };

    // UI-Elemente in einem Objekt organisieren
    const ui = {
        // Spielmodus-Elemente
        modeContainer: document.querySelector('.mode-container'),
        gameContainer: document.querySelector('.game-container'),
        cellContainer: document.getElementById('cell-container'),
        statusText: document.querySelector('.status-text'),
        scoresText: document.getElementById('scores-text'),
        
        // Buttons
        playButtons: document.querySelectorAll('.mode-button'),
        difficultyButtons: document.querySelectorAll('.difficulty-button'),
        boardSizeButtons: document.querySelectorAll('.board-size-button'),
        symbolButtons: document.querySelectorAll('.symbol-button'),
        playButton: document.querySelector('.play-button'),
        restartButton: document.querySelector('.restart-button'),
        menuButton: document.querySelector('.menu-button'),
        helpButton: document.querySelector('.help-button'),
        tutorialButtons: document.querySelectorAll('.tutorial-button'),
        
        // Spezielle Felder Toggles
        specialFieldsToggle: document.getElementById('special-fields-toggle'),
        bombFieldsToggle: document.getElementById('bomb-fields-toggle'),
        shieldFieldsToggle: document.getElementById('shield-fields-toggle'),
        swapFieldsToggle: document.getElementById('swap-fields-toggle'),
        wildFieldsToggle: document.getElementById('wild-fields-toggle'),
        crossFieldsToggle: null,  // Wird später initialisiert
        diagonalFieldsToggle: null, // Wird später initialisiert
        comebackToggle: null,     // Wird später initialisiert
        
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

    // A delayed move or effect belongs only to the round that scheduled it.
    function scheduleRoundTask(callback, delay) {
        const roundId = gameState.roundId;
        return setTimeout(() => {
            if (gameState.roundId === roundId) callback();
        }, delay);
    }

    function resetSpecialEffectsState() {
        gameState.activeSpecialEffects.extraTurn = false;
        gameState.activeSpecialEffects.shield = null;
        gameState.activeSpecialEffects.shieldOwner = null;
        gameState.activeSpecialEffects.swapMode = false;
        gameState.activeSpecialEffects.swapFirstCell = null;
        gameState.comebackMechanism.midMatchSpawned = false;
        gameState.comebackMechanism.emergencySpawned = false;
    }

    function applyBoardSize(size) {
        gameState.boardSize = parseInt(size);
        gameState.requiredToWin = gameState.boardSize;
    }

    function clearBoardCells() {
        ui.statusText.classList.remove('updated');
        TicTacFieldFx.clear(ui.cellContainer);
        if (typeof removeVictoryLine === 'function') removeVictoryLine();
        const cb = document.getElementById('cancel-swap-btn');
        if (cb) cb.remove();
        ui.cellContainer.querySelectorAll('.cell').forEach(cell => {
            cell.textContent = '';
            cell.classList.remove('winner', 'symbol-placed', 'x-symbol', 'o-symbol', 'special-field',
                'bomb-field', 'shield-field', 'swap-field', 'wild-field', 'cross-field', 'diagonal-field', 'shift-field', 'mirror-field', 'corner-field',
                'bomb-active', 'shield-active', 'swap-active', 'wild-active', 'cross-active', 'diagonal-active', 'shift-active', 'mirror-active', 'swap-target', 'cross-effect', 'diagonal-effect');
        });
    }

    function finalizeRoundOutcome(winner) {
        if (winner === "Tie") {
            ui.statusText.textContent = 'Unentschieden!';
            addMoveLog('🤝 Rundenende: Unentschieden!');
            ui.statusText.classList.add('updated');
            scheduleRoundTask(() => ui.statusText.classList.remove('updated'), 500);
            gameState.scores.ties++;
            if (typeof TicTacAudioStats !== 'undefined') TicTacAudioStats.recordOutcome('tie'); if (typeof TicTacAI !== 'undefined' && gameState.playMode === 'computer' && gameState.difficulty === 'adaptive') { const n = TicTacAI.learnFromOutcome('tie'); if (n > 0) addMoveLog(`🧠 KI lernt aus ${n} Zügen (Muster: ${TicTacAI.getMemorySize()})`); }
        } else {
            changeWinnerBlockColor(gameState.combinationArray);
            if (typeof createConfettiEffect === 'function') createConfettiEffect();
            const p1Symbol = gameState.playMode === 'computer' ? gameState.playerSymbol : 'X';
            if (winner === p1Symbol) {
                ui.statusText.textContent = `${gameState.player1Name} gewinnt!`;
                addMoveLog(`🏆 Rundenende: ${gameState.player1Name} gewinnt!`);
                gameState.scores.player++;
                if (typeof TicTacAudioStats !== 'undefined') TicTacAudioStats.recordOutcome('win'); if (typeof TicTacAI !== 'undefined' && gameState.playMode === 'computer' && gameState.difficulty === 'adaptive') { const n = TicTacAI.learnFromOutcome('ai_loss'); if (n > 0) addMoveLog(`🧠 KI merkt sich Niederlage (${n} Züge angepasst, Speicher: ${TicTacAI.getMemorySize()})`); }
            } else {
                ui.statusText.textContent = `${gameState.player2Name} gewinnt!`;
                addMoveLog(`🏆 Rundenende: ${gameState.player2Name} gewinnt!`);
                gameState.scores.computer++;
                if (typeof TicTacAudioStats !== 'undefined') TicTacAudioStats.recordOutcome('lose'); if (typeof TicTacAI !== 'undefined' && gameState.playMode === 'computer' && gameState.difficulty === 'adaptive') { const n = TicTacAI.learnFromOutcome('ai_win'); if (n > 0) addMoveLog(`🧠 KI verstärkt Siegstrategie (${n} Züge gespeichert: ${TicTacAI.getMemorySize()})`); }
            }
        }
        updateScoresDisplay(); if (typeof TicTacTournamentTimer !== 'undefined') TicTacTournamentTimer.checkSeriesWinner(gameState, ui.statusText);
    }

    // Initialisierungsfunktion
    const init = () => {
        TicTacMenuController.bindMenuEvents(gameState, ui, {
            applyBoardSize,
            resetGame, resetScores,
            returnToMainMenu,
            startConfiguredGame: () => { initGameVariables(); mainGame(); focusFirstCell(); }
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
                if (gameState.clicksEnabled) handleCellClick({ target: cell });
            });
        }

        TicTacUIController.initTutorialAndLegend(ui);
    };

    function createNewSpecialFieldsUI() { TicTacUIController.createNewSpecialFieldsUI(gameState, ui); }
    function initTutorialAndLegend() { TicTacUIController.initTutorialAndLegend(ui); }
    function showTutorial() { TicTacUIController.openTutorial(ui); }
    function showLegend() { ui.legendContainer.style.display = 'flex'; }
    function addMoveLog(msg) { TicTacUIController.addMoveLog(ui, msg, gameState); }
    function clearMoveLog() { TicTacUIController.clearMoveLog();
        if (typeof TicTacAI !== 'undefined') TicTacAI.resetEpisode(); }

    // Funktion zum Initialisieren der Spielvariablen
    function initGameVariables() {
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
        const activePlayButton = document.querySelector('.mode-button.active');
        if (activePlayButton) {
            gameState.playMode = activePlayButton.id;
        }
        
        // Schwierigkeitsgrad aus der Auswahl übernehmen
        const activeDifficultyButton = document.querySelector('.difficulty-button.active');
        if (activeDifficultyButton) {
            gameState.difficulty = activeDifficultyButton.id;
        }
        
        // Überprüfe, ob spezielle Felder aktiviert sind
        gameState.specialFields.enabled = ui.specialFieldsToggle && ui.specialFieldsToggle.checked;
        gameState.specialFields.bombEnabled = ui.bombFieldsToggle && ui.bombFieldsToggle.checked;
        gameState.specialFields.shieldEnabled = ui.shieldFieldsToggle && ui.shieldFieldsToggle.checked;
        gameState.specialFields.swapEnabled = ui.swapFieldsToggle && ui.swapFieldsToggle.checked;
        gameState.specialFields.wildEnabled = ui.wildFieldsToggle && ui.wildFieldsToggle.checked;
        gameState.specialFields.crossEnabled = ui.crossFieldsToggle && ui.crossFieldsToggle.checked;
        gameState.specialFields.diagonalEnabled = ui.diagonalFieldsToggle && ui.diagonalFieldsToggle.checked;
        gameState.specialFields.shiftEnabled = ui.shiftFieldsToggle && ui.shiftFieldsToggle.checked;
        gameState.specialFields.mirrorEnabled = ui.mirrorFieldsToggle && ui.mirrorFieldsToggle.checked;
        gameState.comebackMechanism.enabled = ui.comebackToggle && ui.comebackToggle.checked;
        
        // Zurücksetzen der speziellen Feld-Zustände
        resetSpecialEffectsState();
        
        // Spielfeld initialisieren
        initializeBoard();
        
        // Punkte anzeigen beim Spielstart
        updateScoresDisplay(); if (typeof TicTacTournamentTimer !== 'undefined') TicTacTournamentTimer.checkSeriesWinner(gameState, ui.statusText);
    }

    // Funktion zum Initialisieren des Spielfelds
    function initializeBoard() {
        // Leeres Spielfeld erstellen
        clearMoveLog();
        if (typeof TicTacAI !== 'undefined') TicTacAI.resetEpisode();
        gameState.board = Array(gameState.boardSize * gameState.boardSize).fill("");
        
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
        
        // Spezielle Feldtypen platzieren, wenn aktiviert
        if (gameState.specialFields.enabled) {
            initializeSpecialFields();
            triggerRoundStartComebackSpawn();
        }
    }
    
    function isBoardHelpOpen() {
        return ui.tutorialContainer?.open || ui.legendContainer?.style.display === 'flex';
    }

    function focusFirstCell() {
        const firstCell = ui.cellContainer.children[0];
        TicTacBoardManager.setBoardTabStop(ui.cellContainer, firstCell);
        firstCell?.focus();
    }

    function refreshCellLabels() { TicTacBoardManager.refreshCellLabels(gameState, ui); }

    function initializeSpecialFields() { TicTacBoardManager.initializeSpecialFields(gameState, ui); }
    function isCornerCell(index) { return TicTacBoardManager.isCornerCell(gameState, index); }
    function isSpecialFieldType(index, type) { return TicTacBoardManager.isSpecialFieldType(gameState, index, type); }
    function isAnySpecialField(index) { return TicTacBoardManager.isAnySpecialField(gameState, index); }
    function getNeighborCells(index) { return TicTacBoardManager.getNeighborCells(gameState.boardSize, index); }
    function consumeSpecialField(index, type) { TicTacBoardManager.consumeSpecialField(gameState, ui, index, type); }

    // Funktion zum Aktualisieren der Punkteanzeige
    function updateScoresDisplay() { TicTacUIController.updateScoresDisplay(gameState, ui); }

    // Funktion zum Zurücksetzen der Spielerpunkte
    function resetScores() {
        gameState.scores = {
            player: 0,
            computer: 0,
            ties: 0
        };
        updateScoresDisplay(); if (typeof TicTacTournamentTimer !== 'undefined') TicTacTournamentTimer.checkSeriesWinner(gameState, ui.statusText);
    }

    // Funktion zum Zurücksetzen des Spiels
    function resetGame() {
        gameState.roundId++;
        gameState.isBotThinking = false;
        // Spielvariablen zurücksetzen
        gameState.humanTurn = null;
        gameState.result = "";
        gameState.combinationArray = [];
        resetSpecialEffectsState();
        
        // Leeres Spielfeld erstellen
        clearMoveLog();
        if (typeof TicTacAI !== 'undefined') TicTacAI.resetEpisode();
        gameState.board = Array(gameState.boardSize * gameState.boardSize).fill("");

        clearBoardCells();

        // Extrazug-Indikator entfernen, falls vorhanden
        const extraMoveIndicator = document.querySelector('.extra-move-indicator');
        if (extraMoveIndicator) {
            extraMoveIndicator.remove();
        }
        
        // Spezialeffekt-Indikator entfernen, falls vorhanden
        const specialEffectIndicator = document.querySelector('.special-effect-indicator');
        if (specialEffectIndicator) {
            specialEffectIndicator.remove();
        }

        // Klicks erst wieder freigeben, wenn startGame den aktuellen Spieler kennt
        toggleCellClickListeners(false); if (typeof TicTacTournamentTimer !== 'undefined') TicTacTournamentTimer.stopTurnTimer();

        if (gameState.specialFields.enabled) {
            initializeSpecialFields();
            triggerRoundStartComebackSpawn();
        }

        // Nach einem Turniersieg wurden die Punkte für die nächste Serie zurückgesetzt.
        updateScoresDisplay();
        // Spiel neu starten
        startGame();
        focusFirstCell();
    }

    // Funktion zum Starten des Spiels
    function startGame() {
        gameState.gameRunning = false;
        gameState.humanTurn = determineStartingPlayer();
        gameState.result = "";
        
        if (gameState.playMode === 'computer') {
            gameState.currentPlayer = gameState.humanTurn ? gameState.playerSymbol : gameState.computerSymbol;
        } else {
            // Auch im Duell startet zufällig X oder O
            gameState.currentPlayer = gameState.humanTurn ? 'X' : 'O';
        }
        
        // Klicks nur freigeben, wenn wirklich ein Mensch an der Reihe ist
        toggleCellClickListeners(false); if (typeof TicTacTournamentTimer !== 'undefined') TicTacTournamentTimer.stopTurnTimer();
        
        runGame();
    }

    // Funktion zum Bestimmen des startenden Spielers
    function determineStartingPlayer() {
        return Math.random() < 0.5;
    }

    // Funktion für den Spielablauf
    function runGame() {
        refreshCellLabels();
        // Spezialeffekte werten das Spielende bereits aus. Nicht ein zweites Mal punkten.
        if (gameState.gameRunning) {
            return;
        }

        if (gameResult()) {
            const extraInd = document.querySelector('.extra-move-indicator');
            if (extraInd) extraInd.remove();
            finalizeRoundOutcome(gameState.result);
        } else {
            // Wenn ein Extrazug verfügbar ist, zeige dies an
            if (gameState.activeSpecialEffects.extraTurn) {
                showExtraMoveIndicator();
            }
            
            // Wenn Tausch-Modus aktiv ist, warte auf zweiten Klick
            if (gameState.activeSpecialEffects.swapMode) {
                ui.statusText.textContent = `Wähle ein zweites Feld zum Tauschen.`;
                return;
            }
            
            if (gameState.playMode === 'computer') {
                if (gameState.humanTurn) {
                    ui.statusText.textContent = `Dein Zug (${gameState.playerSymbol})`;
                    humanPlay();
                } else {
                    ui.statusText.textContent = `Computer denkt nach...`;
                    botPlay();
                }
            } else { // Mensch vs. Mensch
                if (gameState.currentPlayer === 'X') {
                    ui.statusText.textContent = `${gameState.player1Name} ist am Zug (X)`;
                } else {
                    ui.statusText.textContent = `${gameState.player2Name} ist am Zug (O)`;
                }
                humanPlay();
            }
        }
    }

    // Funktion für das Spielende
    function gameResult() {
        gameState.result = checkWinner();
        if (gameState.result === "") {
            gameState.gameRunning = false;
            return false;
        } else {
            gameState.gameRunning = true;
            return true;
        }
    }

    function changeWinnerBlockColor(combination) { highlightWinnerCells(ui.cellContainer, ui.statusText, combination); }

    // Funktion für den menschlichen Zug
    function humanPlay() {
        if (!gameState.gameRunning) {
            toggleCellClickListeners(true);
            if (typeof TicTacTournamentTimer !== 'undefined') {
                TicTacTournamentTimer.startTurnTimer(ui.gameContainer, () => {
                    if (!gameState.clicksEnabled || gameState.gameRunning) return;
                    const empty = [];
                    gameState.board.forEach((v, i) => { if (v === '') empty.push(i); });
                    if (empty.length > 0) {
                        const rnd = empty[Math.floor(Math.random() * empty.length)];
                        addMoveLog('⚡ Zeit abgelaufen! Zufallszug ausgeführt.');
                        handleCellClick({ target: ui.cellContainer.children[rnd] }, true);
                    }
                });
            }
        }
    }

    // Funktion für den Zug des Computers
    function botPlay() {
        if (!gameState.gameRunning && !gameState.isBotThinking) {
            gameState.isBotThinking = true;
            scheduleRoundTask(() => {
                gameState.isBotThinking = false;
                if (gameState.gameRunning) return;
                let move;

                move = TicTacAI.chooseMove(gameState, checkWinner, checkWinnerForPlayer);

                const cell = ui.cellContainer.children[move];
                if (move < 0 || !cell || gameState.gameRunning) return;

                // Symbol setzen mit Animation
                cell.textContent = gameState.computerSymbol;
                cell.classList.add('symbol-placed'); if (typeof TicTacAudioStats !== 'undefined') TicTacAudioStats.playSound('place');
                
                // Farbklasse basierend auf Symbol hinzufügen
                if (gameState.computerSymbol === 'X') {
                    cell.classList.add('x-symbol');
                } else {
                    cell.classList.add('o-symbol');
                }
                
                gameState.board[move] = gameState.computerSymbol;
                refreshCellLabels();
                addMoveLog(`🤖 Computer (${gameState.computerSymbol}) → Zeile ${Math.floor(move / gameState.boardSize) + 1}, Spalte ${(move % gameState.boardSize) + 1}`);
                
                // Position für Partikeleffekt ermitteln
                const rect = cell.getBoundingClientRect();
                const x = rect.left + rect.width / 2;
                const y = rect.top + rect.height / 2;
                
                // Partikeleffekt für Computerzug
                if (gameState.difficulty === 'hard') {
                    // Stärkerer Effekt für schwierigen Modus
                    triggerParticleEffect(x, y, ["#ff0000", "#ff5500", "#ffaa00"]);
                } else {
                    triggerParticleEffect(x, y, ["#0000ff", "#00aaff", "#00ffff"]);
                }
                
                // Prüfe auf spezielle Feldtypen
                handleSpecialField(move);
            }, delays.botPlayDelay);
        }
    }
    

    // Funktion zum Behandeln spezieller Felder
    function handleSpecialField(index, blitzRemaining = null) {
        gameState.lastTriggeredIndex = Number(index);
        const offensiveTypes = ['bomb', 'swap', 'wild', 'cross', 'diagonal', 'shift', 'mirror'];
        const triggeredOffensive = offensiveTypes.find(t => isSpecialFieldType(index, t));

        // Freundes-Vorschlag: Aktives Schild neutralisiert den nächsten gegnerischen Spezialeffekt
        if (triggeredOffensive &&
            gameState.activeSpecialEffects.shield !== null &&
            gameState.activeSpecialEffects.shieldOwner &&
            gameState.activeSpecialEffects.shieldOwner !== gameState.currentPlayer) {

            const shieldIdx = gameState.activeSpecialEffects.shield;
            const shieldCell = ui.cellContainer.children[shieldIdx];
            if (shieldCell) {
                const sRect = shieldCell.getBoundingClientRect();
                triggerShieldEffect(sRect.left + sRect.width / 2, sRect.top + sRect.height / 2);
                shieldCell.classList.remove('shield-active');
                TicTacFieldFx.pulse(shieldCell, 'shield', scheduleRoundTask);
            }

            consumeSpecialField(index, triggeredOffensive);
            consumeSpecialField(shieldIdx, 'shield');
            gameState.activeSpecialEffects.shield = null;
            gameState.activeSpecialEffects.shieldOwner = null;
            gameState.activeSpecialEffects.extraTurn = false;

            if (typeof TicTacAudioStats !== 'undefined') TicTacAudioStats.playSound('shield');
            ui.statusText.textContent = '🛡️ Schild-Konter! Gegnerischer Spezialeffekt wurde neutralisiert!';
            ui.statusText.classList.add('updated');
            scheduleRoundTask(() => ui.statusText.classList.remove('updated'), 500);
            showSpecialEffectIndicator('shield', 'Schild-Konter: Effekt neutralisiert!');

            scheduleRoundTask(() => {
                removeSpecialEffectIndicator();
                checkGameStateAfterSpecialEffect();
                checkForExtraMoveAndContinue();
            }, 1100);
            return;
        }

        // Prüfe auf Bombenfeld
        if (isSpecialFieldType(index, 'bomb')) {
            activateBombField(index);
            return;
        }
        
        // Prüfe auf Schildfeld
        if (isSpecialFieldType(index, 'shield')) {
            activateShieldField(index);
            return;
        }
        
        // Prüfe auf Tauschfeld
        if (isSpecialFieldType(index, 'swap')) {
            consumeSpecialField(index, 'swap');
            const botTurn = gameState.playMode === 'computer' && !gameState.humanTurn;
            if (botTurn) {
                // Computer wählt zufällig ein belegtes Feld zum Tauschen
                const enemyCells = [];
                const fallbackCells = [];
                for (let i = 0; i < gameState.board.length; i++) {
                    if (i !== index && gameState.board[i] !== "" && !isSpecialFieldType(i, 'shield')) {
                        if (gameState.board[i] === gameState.playerSymbol) enemyCells.push(i);
                        else fallbackCells.push(i);
                    }
                }
                const occupiedCells = enemyCells.length > 0 ? enemyCells : fallbackCells;
                
                if (occupiedCells.length > 0) {
                    const targetIndex = occupiedCells[Math.floor(Math.random() * occupiedCells.length)];
                    scheduleRoundTask(() => {
                        performSwap(index, targetIndex);
                    }, delays.animationDelay);
                } else {
                    checkForExtraMoveAndContinue(index);
                }
                return;
            } else {
                const hasOtherOccupied = gameState.board.some((val, i) => i !== index && val !== "");
                if (!hasOtherOccupied) {
                    ui.statusText.textContent = 'Tauschfeld besetzt! (Kein zweites belegtes Feld zum Tauschen vorhanden.)';
                    checkForExtraMoveAndContinue(index);
                    return;
                }
                activateSwapField(index);
                if (gameState.activeSpecialEffects.swapMode && blitzRemaining !== null) {
                    startBlitzSwapSelection(blitzRemaining);
                }
                return;
            }
        }
        
        // Prüfe auf Jokerfeld
        if (isSpecialFieldType(index, 'wild')) {
            activateWildField(index);
            return;
        }
        
        // Prüfe auf Kreuzfeld
        if (isSpecialFieldType(index, 'cross')) {
            activateCrossField(index, gameState.board[index]);
            return;
        }
        
        // Prüfe auf Diagonalfeld
        if (isSpecialFieldType(index, 'diagonal')) {
            activateDiagonalField(index, gameState.board[index]);
            return;
        }

        // Prüfe auf Shift-Feld
        if (isSpecialFieldType(index, 'shift')) {
            activateShiftField(index);
            return;
        }
        if (isSpecialFieldType(index, 'mirror')) {
            activateMirrorField(index, gameState.board[index]);
            return;
        }
        
        // Eckfeld: maximal 1 Extrazug in Folge (keine Extrazug-Ketten über alle Ecken)
        if (isCornerCell(index) && gameState.specialFields.enabled) {
            consumeSpecialField(index, 'corner');

            if (!gameState.activeSpecialEffects.extraTurn) {
                gameState.activeSpecialEffects.extraTurn = true;
                TicTacFieldFx.pulse(ui.cellContainer.children[index], 'corner', scheduleRoundTask);
                showExtraMoveIndicator();
                ui.statusText.textContent = 'Eckfeld! Du erhältst genau einen Extrazug.';
                addMoveLog(`⭐ Eckfeld aktiviert! Extrazug (Zeile ${Math.floor(index / gameState.boardSize) + 1}, Spalte ${(index % gameState.boardSize) + 1})`);
                runGame();
                return;
            } else {
                gameState.activeSpecialEffects.extraTurn = false;
                ui.statusText.textContent = 'Eckfeld im Extrazug (kein weiterer Extrazug in Folge).';
            }
        } else {
            gameState.activeSpecialEffects.extraTurn = false;
        }
        
        // Kein spezielles Feld oder Extrazug
        checkForExtraMoveAndContinue(index);
    }
    
    // Funktion zum Prüfen auf Extrazug und Fortfahren
    function getComebackContext() {
        return { gameState, ui, isAnySpecialField, getNeighborCells, showSpecialEffectIndicator, removeSpecialEffectIndicator, scheduleRoundTask };
    }


    function triggerRoundStartComebackSpawn() {
        TicTacComeback.triggerRoundStartComebackSpawn(getComebackContext());
    }

    function evaluateDynamicComebackSpawns() {
        TicTacComeback.evaluateDynamicComebackSpawns(getComebackContext());
    }

    function checkForExtraMoveAndContinue() {
        if (gameState.gameRunning) return;
        evaluateDynamicComebackSpawns();
        swapTurn();
        runGame();
    }
    
    function showExtraMoveIndicator() { showExtraMoveBanner(ui.gameContainer); }
    
    // Funktion zum Wechseln des Zuges
    function swapTurn() {
        const indicator = document.querySelector('.extra-move-indicator');
        if (indicator) indicator.remove();

        if (gameState.playMode === 'computer') {
            gameState.humanTurn = !gameState.humanTurn;
            gameState.currentPlayer = gameState.humanTurn ? gameState.playerSymbol : gameState.computerSymbol;
        } else {
            gameState.currentPlayer = gameState.currentPlayer === 'X' ? 'O' : 'X';
        }
    }
    
    function getSpecialFieldContext() {
        return {
            gameState, ui, delays, consumeSpecialField, getNeighborCells,
            isSpecialFieldType, isAnySpecialField, showSpecialEffectIndicator,
            removeSpecialEffectIndicator, checkGameStateAfterSpecialEffect,
            checkForExtraMoveAndContinue, scheduleRoundTask
        };
    }

    function activateBombField(index) { TicTacSpecialFieldLogic.activateBombField(getSpecialFieldContext(), index); }
    function activateShieldField(index) { TicTacSpecialFieldLogic.activateShieldField(getSpecialFieldContext(), index); }
    function activateSwapField(index) {
        TicTacSpecialFieldLogic.activateSwapField(getSpecialFieldContext(), index);
        refreshCellLabels();
    }
    function performSwap(index1, index2) {
        TicTacSpecialFieldLogic.performSwap(getSpecialFieldContext(), index1, index2);
        refreshCellLabels();
    }
    function activateWildField(index) { TicTacSpecialFieldLogic.activateWildField(getSpecialFieldContext(), index); }
    function activateCrossField(index, symbol) { TicTacSpecialFieldLogic.activateCrossField(getSpecialFieldContext(), index, symbol); }
    function activateDiagonalField(index, symbol) { TicTacSpecialFieldLogic.activateDiagonalField(getSpecialFieldContext(), index, symbol); }
    function activateShiftField(index) { TicTacSpecialFieldLogic.activateShiftField(getSpecialFieldContext(), index); }
    function activateMirrorField(index, symbol) { TicTacSpecialFieldLogic.activateMirrorField(getSpecialFieldContext(), index, symbol); }

    
    function showSpecialEffectIndicator(type, text) {
        showSpecialEffectBanner(ui.gameContainer, type, text);
        const idx = gameState.lastTriggeredIndex;
        const pos = Number.isInteger(idx) && idx >= 0
            ? ` (Zeile ${Math.floor(idx / gameState.boardSize) + 1}, Spalte ${(idx % gameState.boardSize) + 1} | Index ${idx})`
            : '';
        addMoveLog(`✨ ${text}${pos}`);
    }
    function removeSpecialEffectIndicator() { removeSpecialEffectBanner(); }
    
    
    // Funktion zum Überprüfen des Spielzustands nach einem speziellen Effekt
    function checkGameStateAfterSpecialEffect() {
        refreshCellLabels();
        // Prüfe auf Gewinner
        const result = checkWinner();
        if (result !== "") {
            finalizeRoundOutcome(result);
            
            // Spiel als beendet markieren
            gameState.gameRunning = true;
        }
    }
    
    // Funktion zum Zurückkehren zum Hauptmenü
    function returnToMainMenu() {
        gameState.roundId++;
        gameState.isBotThinking = false;
        toggleCellClickListeners(false); if (typeof TicTacTournamentTimer !== 'undefined') TicTacTournamentTimer.stopTurnTimer();
        clearBoardCells();

        const extraMoveIndicator = document.querySelector('.extra-move-indicator');
        if (extraMoveIndicator) extraMoveIndicator.remove();
        removeSpecialEffectIndicator();

        gameState.result = "";
        gameState.board = [];
        gameState.gameRunning = false;
        resetSpecialEffectsState();

        TicTacMenuController.resetMenuUI(ui);
        ui.playButtons[0]?.focus();

        // Punkte zurücksetzen und ausblenden beim Zurück zum Hauptmenü
        resetScores();
        ui.scoresText.style.display = 'none';
    }
    
    function checkWinner() { return TicTacBoardManager.checkWinner(gameState); }
    function checkWinnerForPlayer(player) { return TicTacBoardManager.checkWinnerForPlayer(gameState, player); }

    
    function startBlitzSwapSelection(remaining) {
        const finish = () => {
            if (!gameState.clicksEnabled || !gameState.activeSpecialEffects.swapMode) return;
            const targets = ui.cellContainer.querySelectorAll('.swap-target');
            if (!targets.length) return;
            const target = targets[Math.floor(Math.random() * targets.length)];
            addMoveLog('⚡ Zeit abgelaufen! Tauschziel automatisch gewählt.');
            handleCellClick({ target });
        };
        if (remaining <= 0) finish();
        else TicTacTournamentTimer.startTurnTimer(ui.gameContainer, finish, remaining);
    }

    // Klick-Ereignis für Zellen
    function handleCellClick(e, timedOut = false) {
        const index = parseInt(e.target.dataset.index);
        
        // Wenn Tausch-Modus aktiv ist und ein zweites Feld ausgewählt wird
        if (gameState.activeSpecialEffects.swapMode && gameState.activeSpecialEffects.swapFirstCell !== null) {
            if (isSpecialFieldType(index, 'shield') || gameState.activeSpecialEffects.shield === index) {
                ui.statusText.textContent = 'Dieses Feld ist durch ein Schild geschützt und kann nicht getauscht werden!';
                return;
            }
            const opponent = gameState.currentPlayer === 'X' ? 'O' : 'X';
            if (gameState.board[index] === opponent && index !== gameState.activeSpecialEffects.swapFirstCell) {
                toggleCellClickListeners(false);
                if (typeof TicTacTournamentTimer !== 'undefined') TicTacTournamentTimer.stopTurnTimer();
                performSwap(gameState.activeSpecialEffects.swapFirstCell, index);
            } else {
                ui.statusText.textContent = 'Bitte wähle ein markiertes Gegnerfeld zum Tauschen (oder klicke auf „Tausch abbrechen“)!';
            }
            return;
        }
        
        // Normaler Spielzug
        if (gameState.board[index] === '' && !gameState.gameRunning) {
            // Während der Animation pausiert die Uhr. Die Tauschzielwahl nutzt nur die Restzeit.
            toggleCellClickListeners(false);
            const remaining = typeof TicTacTournamentTimer !== 'undefined' ? TicTacTournamentTimer.pauseTurnTimer() : null;
            const blitzRemaining = timedOut ? 0 : remaining;
            
            // Symbol setzen
            const cell = e.target;
            const currentSymbol = gameState.playMode === 'computer' ? 
                                 gameState.playerSymbol : 
                                 gameState.currentPlayer;
            
            cell.textContent = currentSymbol;
            gameState.board[index] = currentSymbol;
            refreshCellLabels();
            addMoveLog(`👤 ${currentSymbol} → Zeile ${Math.floor(index / gameState.boardSize) + 1}, Spalte ${(index % gameState.boardSize) + 1}`);
            
            // Farbklasse basierend auf Symbol hinzufügen
            if (currentSymbol === 'X') {
                cell.classList.add('x-symbol');
            } else {
                cell.classList.add('o-symbol');
            }
            
            // Animation hinzufügen
            cell.classList.add('symbol-placed'); if (typeof TicTacAudioStats !== 'undefined') TicTacAudioStats.playSound('place');
            
            // Position für Partikeleffekt ermitteln
            const rect = cell.getBoundingClientRect();
            const x = rect.left + rect.width / 2;
            const y = rect.top + rect.height / 2;
            
            // Partikeleffekt für Spielerzug
            triggerParticleEffect(x, y, ["#ffff00", "#ff9900", "#ff0000"]);
            
            // Prüfe auf spezielle Feldtypen
            scheduleRoundTask(() => {
                handleSpecialField(index, blitzRemaining);
            }, delays.animationDelay);
        }
    }
    
    // Klicks per Status-Flag steuern (Event-Delegation statt 49 Einzel-Listener)
    function toggleCellClickListeners(enable) {
        gameState.clicksEnabled = Boolean(enable);
    }
    
    // Hauptspiellogik
    function mainGame() {
        // Spielsymbol aus der Auswahl übernehmen
        const activeSymbolButton = document.querySelector('.symbol-button.active');
        if (activeSymbolButton) {
            gameState.playerSymbol = activeSymbolButton.textContent;
            gameState.computerSymbol = gameState.playerSymbol === 'X' ? 'O' : 'X';
        }
        
        startGame();
    }

    // Initialisierung beim Laden der Seite
    init();

    // Öffentliche API - nur die Funktionen, die von außen zugänglich sein sollen
    return {
        init,
        resetGame, resetScores,
        returnToMainMenu,
        showTutorial,
        showLegend
    };
})();


