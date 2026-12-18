const TicTacSwapController = (() => {
    const { timings } = TicTacConfig;
    function startSwap(context, index, remainingTurnMs) {
        const { gameState, ui, consumeSpecialField, advanceToNextTurn, refreshCellLabels } = context;
        if (gameState.playMode === 'computer' && !gameState.humanTurn) {
            consumeSpecialField(index, 'swap');
            return chooseComputerSwapTarget(context, index);
        }
        if (!gameState.board.some((value, i) => i !== index && value !== '')) {
            consumeSpecialField(index, 'swap');
            ui.statusText.textContent = 'Tauschfeld besetzt! (Kein zweites belegtes Feld zum Tauschen vorhanden.)';
            return advanceToNextTurn();
        }
        activateSwapField(context, index);
        refreshCellLabels();
        if (gameState.activeSpecialEffects.swapMode && remainingTurnMs !== null) {
            resumeSwapTimer(context, remainingTurnMs);
        }
    }

    function chooseComputerSwapTarget(context, index) {
        const { gameState, isSpecialFieldType, scheduleRoundTask, advanceToNextTurn } = context;
        // Computer wählt zufällig ein belegtes Feld zum Tauschen
        const enemyCells = [];
        const fallbackCells = [];
        for (let i = 0; i < gameState.board.length; i++) {
            if (
                i !== index &&
                gameState.board[i] !== '' &&
                !isSpecialFieldType(i, 'shield') &&
                gameState.activeSpecialEffects.shield !== i
            ) {
                if (gameState.board[i] === gameState.playerSymbol) enemyCells.push(i);
                else fallbackCells.push(i);
            }
        }
        const occupiedCells = enemyCells.length > 0 ? enemyCells : fallbackCells;

        if (occupiedCells.length > 0) {
            const targetIndex = occupiedCells[Math.floor(Math.random() * occupiedCells.length)];
            scheduleRoundTask(() => {
                performSwap(context, index, targetIndex);
            }, timings.animationDelay);
        } else {
            advanceToNextTurn();
        }
    }

    function resumeSwapTimer(context, remaining) {
        const { gameState, ui, addMoveLog } = context;
        const finish = () => {
            if (!gameState.boardInputEnabled || !gameState.activeSpecialEffects.swapMode) return;
            const targets = ui.cellContainer.querySelectorAll('.swap-target');
            if (!targets.length) return;
            const target = targets[Math.floor(Math.random() * targets.length)];
            addMoveLog('⚡ Zeit abgelaufen! Tauschziel automatisch gewählt.');
            selectTarget(context, Number(target.dataset.index));
        };
        if (remaining <= 0) finish();
        else TicTacTournamentTimer.startTurnTimer(ui.gameContainer, finish, remaining);
    }

    function selectTarget(context, index) {
        const { gameState, ui, isSpecialFieldType } = context;
        if (isSpecialFieldType(index, 'shield') || gameState.activeSpecialEffects.shield === index) {
            ui.statusText.textContent = 'Dieses Feld ist durch ein Schild geschützt und kann nicht getauscht werden!';
            return;
        }
        const opponent = gameState.currentPlayer === 'X' ? 'O' : 'X';
        if (gameState.board[index] === opponent && index !== gameState.activeSpecialEffects.swapFirstCell) {
            gameState.boardInputEnabled = false;
            if (typeof TicTacTournamentTimer !== 'undefined') TicTacTournamentTimer.stopTurnTimer();
            performSwap(context, gameState.activeSpecialEffects.swapFirstCell, index);
        } else {
            ui.statusText.textContent =
                'Bitte wähle ein markiertes Gegnerfeld zum Tauschen (oder klicke auf „Tausch abbrechen“)!';
        }
    }

    function activateSwapField(context, index) {
        const {
            gameState,
            ui,
            consumeSpecialField,
            isSpecialFieldType,
            showSpecialEffectIndicator,
            removeSpecialEffectIndicator,
            finishRoundIfNeeded,
            advanceToNextTurn
        } = context;
        index = Number(index);
        consumeSpecialField(index, 'swap');
        const cell = ui.cellContainer.children[index];
        const opponent = gameState.currentPlayer === 'X' ? 'O' : 'X';

        let targets = 0;
        ui.cellContainer.querySelectorAll('.cell').forEach((otherCell, otherIndex) => {
            const isShielded =
                gameState.activeSpecialEffects.shield === otherIndex || isSpecialFieldType(otherIndex, 'shield');
            if (otherIndex !== index && gameState.board[otherIndex] === opponent && !isShielded) {
                otherCell.classList.add('swap-target');
                targets++;
            }
        });

        if (targets === 0) {
            ui.statusText.textContent = 'Tauschfeld aktiviert, aber kein ungeschütztes Gegnerfeld verfügbar!';
            showSpecialEffectIndicator('swap', 'Kein Gegnerfeld zum Tauschen frei!');
            context.scheduleRoundTask(() => {
                removeSpecialEffectIndicator();
                finishRoundIfNeeded();
                advanceToNextTurn();
            }, timings.effectIndicatorDelay);
            return;
        }

        gameState.activeSpecialEffects.swapMode = true;
        gameState.activeSpecialEffects.swapFirstCell = index;
        cell.classList.add('swap-active');
        TicTacFieldAnimations.pulse(cell, 'swap', context.scheduleRoundTask);
        const rect = cell.getBoundingClientRect();
        triggerSwapEffect(rect.left + rect.width / 2, rect.top + rect.height / 2);

        ui.statusText.textContent = 'Tauschfeld aktiviert! Wähle ein markiertes Gegnerfeld zum Tauschen.';
        ui.statusText.classList.add('updated');
        context.scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);
        showSpecialEffectIndicator('swap', 'Wähle ein Gegnerfeld zum Tauschen!');
        TicTacAudioStats.playSound('special');

        createCancelButton(context, index);
        gameState.boardInputEnabled = true;
    }

    function createCancelButton(context, index) {
        const { gameState, ui, removeSpecialEffectIndicator, advanceToNextTurn } = context;
        let cancelButton = document.getElementById('cancel-swap-btn');
        if (!cancelButton && ui.gameContainer) {
            cancelButton = document.createElement('button');
            cancelButton.id = 'cancel-swap-btn';
            cancelButton.textContent = '❌ Tausch abbrechen';
            cancelButton.type = 'button';
            cancelButton.onclick = () => {
                if (!gameState.boardInputEnabled || !gameState.activeSpecialEffects.swapMode) return;
                gameState.boardInputEnabled = false;
                if (typeof TicTacTournamentTimer !== 'undefined') TicTacTournamentTimer.stopTurnTimer();
                gameState.activeSpecialEffects.swapMode = false;
                gameState.activeSpecialEffects.swapFirstCell = null;
                ui.cellContainer
                    .querySelectorAll('.cell')
                    .forEach((c) => c.classList.remove('swap-target', 'swap-active'));
                removeSpecialEffectIndicator();
                cancelButton.remove();
                advanceToNextTurn();
            };
            const anchor = ui.gameContainer.querySelector('.game-board') || ui.statusText;
            anchor.insertAdjacentElement('afterend', cancelButton);
        }
    }

    function performSwap(context, sourceIndex, targetIndex) {
        const {
            gameState,
            ui,
            showSpecialEffectIndicator,
            removeSpecialEffectIndicator,
            finishRoundIfNeeded,
            advanceToNextTurn
        } = context;
        sourceIndex = parseInt(sourceIndex);
        targetIndex = parseInt(targetIndex);
        if (
            !Number.isInteger(sourceIndex) ||
            !Number.isInteger(targetIndex) ||
            !Object.hasOwn(gameState.board, sourceIndex) ||
            !Object.hasOwn(gameState.board, targetIndex)
        )
            return;

        const temp = gameState.board[sourceIndex];
        gameState.board[sourceIndex] = gameState.board[targetIndex];
        gameState.board[targetIndex] = temp;

        [sourceIndex, targetIndex].forEach((cellIndex) => {
            const cell = ui.cellContainer.children[cellIndex];
            cell.textContent = gameState.board[cellIndex];
            cell.classList.remove('x-symbol', 'o-symbol');
            if (gameState.board[cellIndex] === 'X') cell.classList.add('x-symbol');
            else if (gameState.board[cellIndex] === 'O') cell.classList.add('o-symbol');
            cell.classList.add('swap-active');
            TicTacFieldAnimations.pulse(cell, 'swap', context.scheduleRoundTask);
            const rect = cell.getBoundingClientRect();
            triggerSwapEffect(rect.left + rect.width / 2, rect.top + rect.height / 2);
        });

        ui.statusText.textContent = 'Symbole getauscht!';
        const boardSize = gameState.boardSize;
        showSpecialEffectIndicator(
            'swap',
            `Tausch: (Z${Math.floor(sourceIndex / boardSize) + 1}/S${(sourceIndex % boardSize) + 1} ↔ Z${Math.floor(targetIndex / boardSize) + 1}/S${(targetIndex % boardSize) + 1})`
        );
        ui.statusText.classList.add('updated');
        context.scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);

        ui.cellContainer.querySelectorAll('.cell').forEach((c) => c.classList.remove('swap-target'));
        context.refreshCellLabels();
        const cancelSwapButton = document.getElementById('cancel-swap-btn');
        if (cancelSwapButton) cancelSwapButton.remove();

        context.scheduleRoundTask(() => {
            try {
                if (ui.cellContainer.children[sourceIndex])
                    ui.cellContainer.children[sourceIndex].classList.remove('swap-active');
                if (ui.cellContainer.children[targetIndex])
                    ui.cellContainer.children[targetIndex].classList.remove('swap-active');
                gameState.activeSpecialEffects.swapMode = false;
                gameState.activeSpecialEffects.swapFirstCell = null;
                removeSpecialEffectIndicator();
                finishRoundIfNeeded();
                if (!gameState.roundOver) advanceToNextTurn();
            } catch (err) {
                console.error('Swap-Fehler:', err);
                ui.statusText.textContent = 'Fehler nach Tausch: ' + err.message;
            }
        }, timings.animationDelay);
    }

    return { startSwap, selectTarget, performSwap };
})();
