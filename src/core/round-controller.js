/* exported TicTacRoundController */

const TicTacRoundController = (() => {
    function create({
        gameState,
        ui,
        state,
        registry,
        timer,
        clock,
        turns,
        board,
        view,
        ai,
        scores,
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
    }) {
        const { phase } = state;
        const fieldClasses = registry.all.flatMap(({ type, className }) => [className, type + '-active']);

        /**
         * @param {() => void} callback Entfällt nach Neustart oder Menüwechsel.
         * @param {number} delay Wartezeit in Millisekunden.
         * @returns {Object} Abbruch und Restzeit der geplanten Aktion.
         */
        function scheduleRoundTask(callback, delay) {
            const round = gameState.round;
            return clock.schedule(() => {
                if (gameState.round === round) callback();
            }, delay);
        }

        function clearBoardCells() {
            ui.statusText.classList.remove('updated');
            animations.clear(ui.cellContainer);
            removeVictoryLine();
            document.getElementById('cancel-swap-btn')?.remove();
            ui.cellContainer.querySelectorAll('.cell').forEach((cell) => {
                cell.textContent = '';
                cell.removeAttribute('title');
                cell.classList.remove(
                    'winner',
                    'symbol-placed',
                    'x-symbol',
                    'o-symbol',
                    'special-field',
                    'comeback-highlight',
                    'shield-spent',
                    'swap-target',
                    'cross-effect',
                    'diagonal-effect',
                    ...fieldClasses
                );
            });
        }

        function replaceRound(settings) {
            gameState.round = state.createRound(settings);
            timer.stopTurnTimer();
            clock.clear();
            particles.clear();
            ai.clearRoundMoves();
            clearBoardCells();
            document.querySelector('.extra-move-indicator')?.remove();
            removeSpecialEffectBanner();
        }

        function startRound() {
            replaceRound(gameState.settings);
            view.clearMoveLog();
            if (ui.cellContainer.children.length !== gameState.round.board.length) buildBoardCells();
            board.initializeSpecialFields(gameState, ui);
            if (gameState.settings.comebackEnabled) trySpawnRoundStartField();
            updateScoresDisplay();
            turns.start(gameState);
            beginCurrentTurn();
            focusFirstCell();
        }

        function finishRoundIfNeeded() {
            const { round } = gameState;
            if (round.phase === phase.FINISHED || round.phase === phase.MENU) return true;
            const { winner, winningCellIndices } = board.evaluateRound(gameState);
            if (!winner) return false;
            state.transition(round, phase.FINISHED);
            timer.stopTurnTimer();
            board.refreshCellLabels(gameState, ui);
            round.winningCellIndices = winningCellIndices;
            document.querySelector('.extra-move-indicator')?.remove();
            scores.finalize(winner, { gameState, ui, addMoveLog, scheduleRoundTask, updateScoresDisplay });
            return true;
        }

        return { startRound, clearRoundState: () => replaceRound(), finishRoundIfNeeded, scheduleRoundTask };
    }
    return { create };
})();
