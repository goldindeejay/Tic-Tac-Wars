const TicTacRoundController = (() => {
    function create({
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
    }) {
        // Verzögerte Aktionen dürfen nur die Runde verändern, in der sie geplant wurden.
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

        function clearBoardCells() {
            ui.statusText.classList.remove('updated');
            TicTacFieldAnimations.clear(ui.cellContainer);
            if (typeof removeVictoryLine === 'function') removeVictoryLine();
            const cancelSwapButton = document.getElementById('cancel-swap-btn');
            if (cancelSwapButton) cancelSwapButton.remove();
            ui.cellContainer.querySelectorAll('.cell').forEach((cell) => {
                cell.textContent = '';
                cell.removeAttribute('title');
                cell.classList.remove(
                    'winner',
                    'symbol-placed',
                    'x-symbol',
                    'o-symbol',
                    'special-field',
                    'bomb-field',
                    'shield-field',
                    'swap-field',
                    'wild-field',
                    'cross-field',
                    'diagonal-field',
                    'shift-field',
                    'mirror-field',
                    'corner-field',
                    'bomb-active',
                    'shield-active',
                    'swap-active',
                    'wild-active',
                    'cross-active',
                    'diagonal-active',
                    'shift-active',
                    'mirror-active',
                    'swap-target',
                    'cross-effect',
                    'diagonal-effect'
                );
            });
        }

        function clearRoundState() {
            gameState.roundId++;
            gameState.isComputerThinking = false;
            gameState.boardInputEnabled = false;
            gameState.humanTurn = null;
            gameState.winningCellIndices = [];
            TicTacTournamentTimer.stopTurnTimer();
            resetSpecialEffectsState();
            clearBoardCells();
            document.querySelector('.extra-move-indicator')?.remove();
            removeSpecialEffectBanner();
        }

        function startRound() {
            clearRoundState();
            gameState.roundOver = false;
            TicTacUIController.clearMoveLog();
            TicTacAI.clearRoundMoves();
            gameState.board = Array(gameState.boardSize ** 2).fill('');
            if (ui.cellContainer.children.length !== gameState.board.length) buildBoardCells();

            initializeSpecialFields();
            if (gameState.specialFields.enabled) trySpawnRoundStartField();
            updateScoresDisplay();
            TicTacTurnController.start(gameState);
            beginCurrentTurn();
            focusFirstCell();
        }

        // Normale und Spezialzüge prüfen das Rundenende über denselben Weg.
        function finishRoundIfNeeded() {
            refreshCellLabels();
            if (gameState.roundOver) return true;
            const winner = getRoundResult();
            if (!winner) return false;

            gameState.roundOver = true;
            document.querySelector('.extra-move-indicator')?.remove();
            TicTacScoreController.finalize(winner, {
                gameState,
                ui,
                addMoveLog,
                scheduleRoundTask,
                updateScoresDisplay
            });
            return true;
        }

        return { startRound, clearRoundState, finishRoundIfNeeded, scheduleRoundTask };
    }
    return { create };
})();
