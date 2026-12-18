const TicTacSpecialFieldDispatcher = (() => {
    function create(ctx, logic) {
        const {
            gameState,
            ui,
            delays,
            consumeSpecialField,
            isSpecialFieldType,
            isCornerCell,
            scheduleRoundTask,
            showSpecialEffectIndicator,
            removeSpecialEffectIndicator,
            checkGameStateAfterSpecialEffect,
            checkForExtraMoveAndContinue,
            addMoveLog,
            runGame,
            refreshCellLabels,
            startBlitzSwapSelection
        } = ctx;

        const actions = {
            bomb: (index) => logic.activateBombField(ctx, index),
            shield: (index) => logic.activateShieldField(ctx, index),
            swap: startSwap,
            wild: (index) => logic.activateWildField(ctx, index),
            cross: (index) => logic.activateCrossField(ctx, index, gameState.board[index]),
            diagonal: (index) => logic.activateDiagonalField(ctx, index, gameState.board[index]),
            shift: (index) => logic.activateShiftField(ctx, index),
            mirror: (index) => logic.activateMirrorField(ctx, index, gameState.board[index])
        };
        const types = Object.keys(actions);

        function dispatch(index, blitzRemaining = null) {
            gameState.lastTriggeredIndex = index;
            const type = types.find((name) => isSpecialFieldType(index, name));
            if (!type) return handleCornerOrNormalMove(index);

            const { shield, shieldOwner } = gameState.activeSpecialEffects;
            if (type !== 'shield' && shield !== null && shieldOwner && shieldOwner !== gameState.currentPlayer) {
                return counterWithShield(index, type);
            }
            actions[type](index, blitzRemaining);
        }

        function counterWithShield(index, triggeredOffensive) {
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
            scheduleRoundTask(() => ui.statusText.classList.remove('updated'), delays.statusPulseDelay);
            showSpecialEffectIndicator('shield', 'Schild-Konter: Effekt neutralisiert!');

            scheduleRoundTask(() => {
                removeSpecialEffectIndicator();
                checkGameStateAfterSpecialEffect();
                checkForExtraMoveAndContinue();
            }, delays.effectIndicatorDelay);
        }

        function startSwap(index, blitzRemaining) {
            if (gameState.playMode === 'computer' && !gameState.humanTurn) {
                consumeSpecialField(index, 'swap');
                return chooseBotTarget(index);
            }
            if (!gameState.board.some((value, i) => i !== index && value !== '')) {
                consumeSpecialField(index, 'swap');
                ui.statusText.textContent = 'Tauschfeld besetzt! (Kein zweites belegtes Feld zum Tauschen vorhanden.)';
                return checkForExtraMoveAndContinue(index);
            }
            logic.activateSwapField(ctx, index);
            refreshCellLabels();
            if (gameState.activeSpecialEffects.swapMode && blitzRemaining !== null) {
                startBlitzSwapSelection(blitzRemaining);
            }
        }

        function chooseBotTarget(index) {
            // Computer wählt zufällig ein belegtes Feld zum Tauschen
            const enemyCells = [];
            const fallbackCells = [];
            for (let i = 0; i < gameState.board.length; i++) {
                if (i !== index && gameState.board[i] !== '' && !isSpecialFieldType(i, 'shield')) {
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
        }

        function performSwap(first, second) {
            logic.performSwap(ctx, first, second);
            refreshCellLabels();
        }

        function handleCornerOrNormalMove(index) {
            // Eckfeld: maximal 1 Extrazug in Folge (keine Extrazug-Ketten über alle Ecken)
            if (isCornerCell(index) && gameState.specialFields.enabled) {
                consumeSpecialField(index, 'corner');

                if (!gameState.activeSpecialEffects.extraTurn) {
                    gameState.activeSpecialEffects.extraTurn = true;
                    TicTacFieldFx.pulse(ui.cellContainer.children[index], 'corner', scheduleRoundTask);

                    ui.statusText.textContent = 'Eckfeld! Du erhältst genau einen Extrazug.';
                    addMoveLog(
                        `⭐ Eckfeld aktiviert! Extrazug (Zeile ${Math.floor(index / gameState.boardSize) + 1}, Spalte ${(index % gameState.boardSize) + 1})`
                    );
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

        return { dispatch, performSwap };
    }
    return { create };
})();
