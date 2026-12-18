const TicTacSpecialFieldActions = (() => {
    const { probabilities, timings } = TicTacConfig;
    function isValidCellIndex(gameState, cellIndex) {
        return Number.isInteger(cellIndex) && cellIndex >= 0 && cellIndex < gameState.board.length;
    }
    function playAudio(sound) {
        if (typeof TicTacAudioStats !== 'undefined') TicTacAudioStats.playSound(sound);
    }

    function finishFailedEffect(context, delay) {
        playAudio('dud');
        context.scheduleRoundTask(() => {
            context.removeSpecialEffectIndicator();
            if (!context.finishRoundIfNeeded()) context.advanceToNextTurn();
        }, delay);
    }

    function activateBombField(context, index) {
        const {
            gameState,
            ui,
            consumeSpecialField,
            getNeighborIndices,
            isSpecialFieldType,
            showSpecialEffectIndicator,
            removeSpecialEffectIndicator,
            finishRoundIfNeeded,
            advanceToNextTurn
        } = context;
        index = Number(index);
        if (!isValidCellIndex(gameState, index)) return;
        const cell = ui.cellContainer.children[index];
        consumeSpecialField(index, 'bomb');

        if (Math.random() > probabilities.bombTrigger) {
            ui.statusText.textContent = `Blindgänger! Die Bombe hat nicht gezündet (${TicTacConfig.chanceLabel('bombTrigger')} Chance).`;
            ui.statusText.classList.add('updated');
            context.scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);
            showSpecialEffectIndicator('bomb', 'Blindgänger! Bombe nicht gezündet.');
            return finishFailedEffect(context, timings.dudIndicatorDelay);
        }

        cell.classList.add('bomb-active');
        TicTacFieldAnimations.pulse(cell, 'bomb', context.scheduleRoundTask);
        const rect = cell.getBoundingClientRect();
        triggerExplosionEffect(rect.left + rect.width / 2, rect.top + rect.height / 2);

        const neighbors = getNeighborIndices(index);
        ui.statusText.textContent = 'Bombenfeld aktiviert! Benachbarte Felder werden zerstört.';
        ui.statusText.classList.add('updated');
        context.scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);

        showSpecialEffectIndicator('bomb', 'Bombenfeld aktiviert!');
        playAudio('bomb');

        context.scheduleRoundTask(() => {
            neighbors.forEach((neighborIndex) => {
                if (!isValidCellIndex(gameState, neighborIndex)) return;
                const neighborCell = ui.cellContainer.children[neighborIndex];
                if (
                    gameState.activeSpecialEffects.shield === neighborIndex ||
                    (isSpecialFieldType(neighborIndex, 'shield') &&
                        neighborCell &&
                        neighborCell.classList.contains('shield-active'))
                ) {
                    neighborCell.classList.add('shield-active');
                    TicTacFieldAnimations.pulse(neighborCell, 'shield', context.scheduleRoundTask);
                    const shieldRect = neighborCell.getBoundingClientRect();
                    triggerShieldEffect(shieldRect.left + shieldRect.width / 2, shieldRect.top + shieldRect.height / 2);
                    context.scheduleRoundTask(() => {
                        neighborCell.classList.remove('shield-active');
                        gameState.activeSpecialEffects.shield = null;
                        gameState.activeSpecialEffects.shieldOwner = null;
                        consumeSpecialField(neighborIndex, 'shield');
                        context.showSpecialEffectIndicator(
                            'shield',
                            `Schild auf Z${Math.floor(neighborIndex / gameState.boardSize) + 1}/S${(neighborIndex % gameState.boardSize) + 1} wehrt Bombe ab!`
                        );
                    }, timings.shieldFlashDelay);
                    return;
                }

                if (gameState.board[neighborIndex] !== '' && neighborCell) {
                    gameState.board[neighborIndex] = '';
                    neighborCell.textContent = '';
                    TicTacFieldAnimations.pulse(neighborCell, 'bomb', context.scheduleRoundTask);
                    neighborCell.classList.remove('symbol-placed', 'x-symbol', 'o-symbol', 'winner');
                    const neighborBounds = neighborCell.getBoundingClientRect();
                    triggerParticleEffect(
                        neighborBounds.left + neighborBounds.width / 2,
                        neighborBounds.top + neighborBounds.height / 2,
                        ['#ff0000', '#ff5500'],
                        30,
                        8
                    );
                }
            });

            cell.classList.remove('bomb-active');
            removeSpecialEffectIndicator();
            if (!finishRoundIfNeeded()) advanceToNextTurn();
        }, timings.explosionDelay);
    }

    function activateWildField(context, index) {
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
        consumeSpecialField(index, 'wild');
        const cell = ui.cellContainer.children[index];
        const owner = gameState.currentPlayer;
        const opponent = owner === 'X' ? 'O' : 'X';

        gameState.board[index] = owner;
        cell.textContent = owner;
        cell.classList.remove('x-symbol', 'o-symbol');
        cell.classList.add(owner === 'X' ? 'x-symbol' : 'o-symbol', 'wild-active');
        TicTacFieldAnimations.pulse(cell, 'wild', context.scheduleRoundTask);

        const rect = cell.getBoundingClientRect();
        triggerWildEffect(rect.left + rect.width / 2, rect.top + rect.height / 2);

        const candidates = [];
        for (let i = 0; i < gameState.board.length; i++) {
            if (
                gameState.board[i] === opponent &&
                !isSpecialFieldType(i, 'shield') &&
                gameState.activeSpecialEffects.shield !== i
            ) {
                candidates.push(i);
            }
        }

        if (candidates.length > 0 && Math.random() > probabilities.wildTrigger) {
            ui.statusText.textContent = `Joker-Energie schwach! Keine Übernahme ausgelöst (${TicTacConfig.chanceLabel('wildTrigger')} Chance).`;
            showSpecialEffectIndicator('wild', 'Joker ohne Übernahme!');
        } else if (candidates.length > 0) {
            const targetIndex = candidates.at(Math.floor(Math.random() * candidates.length));
            gameState.board[targetIndex] = owner;
            const targetCell = ui.cellContainer.children[targetIndex];
            if (targetCell) {
                targetCell.textContent = owner;
                targetCell.classList.remove('x-symbol', 'o-symbol');
                targetCell.classList.add(owner === 'X' ? 'x-symbol' : 'o-symbol', 'wild-active');
                TicTacFieldAnimations.pulse(targetCell, 'wild', context.scheduleRoundTask);
                const targetBounds = targetCell.getBoundingClientRect();
                triggerWildEffect(
                    targetBounds.left + targetBounds.width / 2,
                    targetBounds.top + targetBounds.height / 2
                );
                context.scheduleRoundTask(() => targetCell.classList.remove('wild-active'), timings.longIndicatorDelay);
            }
            ui.statusText.textContent = `Übernahme-Joker! Ein gegnerisches Feld (${opponent} → ${owner}) wurde übernommen!`;
            showSpecialEffectIndicator('wild', 'Übernahme-Joker: Gegnerfeld bekehrt!');
            playAudio('wild');
        } else {
            ui.statusText.textContent = 'Jokerfeld besetzt! (Kein ungeschütztes Gegnerfeld zur Übernahme frei.)';
            showSpecialEffectIndicator('wild', 'Jokerfeld besetzt!');
        }

        ui.statusText.classList.add('updated');
        context.scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);
        context.scheduleRoundTask(() => {
            if (!finishRoundIfNeeded()) advanceToNextTurn();
        }, timings.animationDelay);
        context.scheduleRoundTask(() => {
            removeSpecialEffectIndicator();
            cell.classList.remove('wild-active');
        }, timings.longIndicatorDelay);
    }
    function activateDirectionalField(context, index, symbol, type) {
        index = Number(index);
        const {
            gameState,
            ui,
            consumeSpecialField,
            isSpecialCell,
            showSpecialEffectIndicator,
            removeSpecialEffectIndicator,
            finishRoundIfNeeded,
            advanceToNextTurn,
            scheduleRoundTask
        } = context;
        if (!isValidCellIndex(gameState, index)) return;
        const label = type === 'cross' ? 'Kreuzfeld' : 'Diagonalfeld';
        consumeSpecialField(index, type);
        if (Math.random() > probabilities.directionalTrigger) {
            ui.statusText.textContent =
                label +
                ` überladen! Ausbreitung fehlgeschlagen (${TicTacConfig.chanceLabel('directionalTrigger')} Chance).`;
            ui.statusText.classList.add('updated');
            scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);
            showSpecialEffectIndicator(type, label + ' nicht ausgelöst!');
            return finishFailedEffect(context, timings.dudIndicatorDelay);
        }

        const grid = ui.cellContainer;
        const cell = grid.children[index];
        const fieldAnimations = TicTacFieldAnimations;
        const size = gameState.boardSize;
        const targets = fieldAnimations.plan(
            type,
            size,
            index,
            (i) => gameState.board[i] === '' && !isSpecialCell(i) && gameState.activeSpecialEffects.shield !== i
        );
        const bounces = targets.filter((target) => target.bounce).length;
        const motion = !fieldAnimations.reduced();
        const detail = bounces ? ' · ' + bounces + ' Abpraller' : '';
        const status = label + ' aktiviert!' + detail;
        cell.classList.add(type + '-active');
        fieldAnimations.pulse(cell, type, scheduleRoundTask);
        ui.statusText.textContent = status;
        ui.statusText.classList.add('updated');
        scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);
        showSpecialEffectIndicator(type, status);
        playAudio('special');
        gameState.board[index] = symbol;

        let finalDelay = 0;
        targets.forEach((target, step) => {
            gameState.board[target.index] = symbol;
            const start = target.bounce ? timings.bounceStart + step * timings.bounceStep : 0;
            const arrive = !motion
                ? 0
                : target.bounce
                  ? start + fieldAnimations.flightTime
                  : timings.directStart + step * timings.directStep;
            if (motion && target.bounce)
                scheduleRoundTask(() => fieldAnimations.trail(grid, index, target, size, scheduleRoundTask), start);
            const place = () => {
                const tile = grid.children[target.index];
                tile.textContent = symbol;
                tile.classList.add(symbol === 'X' ? 'x-symbol' : 'o-symbol');
                fieldAnimations.pulse(tile, target.bounce ? 'ricochet' : type, scheduleRoundTask);
            };
            if (arrive) scheduleRoundTask(place, arrive);
            else place();
            finalDelay = Math.max(finalDelay, arrive);
        });
        scheduleRoundTask(
            () => {
                removeSpecialEffectIndicator();
                cell.classList.remove(type + '-active');
                if (!finishRoundIfNeeded()) advanceToNextTurn();
            },
            finalDelay + (motion ? timings.directionalResolutionDelay : timings.reducedMotionDelay)
        );
    }

    function activateCrossField(context, index, symbol) {
        activateDirectionalField(context, index, symbol, 'cross');
    }
    function activateDiagonalField(context, index, symbol) {
        activateDirectionalField(context, index, symbol, 'diagonal');
    }

    function activateShiftField(context, index) {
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
        if (!isValidCellIndex(gameState, index)) return;
        consumeSpecialField(index, 'shift');

        if (Math.random() > probabilities.shiftTrigger) {
            ui.statusText.textContent = `Shift-Feld überladen! Verschiebung fehlgeschlagen (${TicTacConfig.chanceLabel('shiftTrigger')} Chance).`;
            ui.statusText.classList.add('updated');
            context.scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);
            showSpecialEffectIndicator('shift', 'Shift-Feld nicht ausgelöst!');
            return finishFailedEffect(context, timings.dudIndicatorDelay);
        }

        const cell = ui.cellContainer.children[index];
        if (cell) cell.classList.add('shift-active');
        TicTacFieldAnimations.pulse(cell, 'shift', context.scheduleRoundTask);
        const rect = cell.getBoundingClientRect();
        triggerParticleEffect(rect.left + rect.width / 2, rect.top + rect.height / 2, ['#00b4d8', '#90e0ef'], 60, 9);

        const size = gameState.boardSize;
        const row = Math.floor(index / size);
        const rowIndices = [];
        for (let column = 0; column < size; column++) rowIndices.push(row * size + column);

        let segment = [];
        let anyMoved = false;
        const shiftUnprotectedSegment = () => {
            if (segment.length === 0) return;
            const symbols = segment.map((cellIndex) => gameState.board[cellIndex]).filter((s) => s !== '');
            const shiftedSymbols = Array(segment.length - symbols.length)
                .fill('')
                .concat(symbols);
            segment.forEach((cellIndex, segmentOffset) => {
                const previousSymbol = gameState.board[cellIndex];
                const nextSymbol = shiftedSymbols[segmentOffset];
                if (previousSymbol !== nextSymbol) anyMoved = true;
                gameState.board[cellIndex] = nextSymbol;
                if (previousSymbol === '' && nextSymbol !== '') consumeSpecialField(cellIndex, 'shift');
                const segmentCell = ui.cellContainer.children[cellIndex];
                if (segmentCell) {
                    segmentCell.textContent = nextSymbol;
                    if (previousSymbol !== nextSymbol && segmentCell !== cell)
                        TicTacFieldAnimations.pulse(segmentCell, 'shift', context.scheduleRoundTask);
                    segmentCell.classList.remove('x-symbol', 'o-symbol', 'symbol-placed');
                    if (nextSymbol === 'X') segmentCell.classList.add('x-symbol', 'symbol-placed');
                    else if (nextSymbol === 'O') segmentCell.classList.add('o-symbol', 'symbol-placed');
                }
            });
            segment = [];
        };

        rowIndices.forEach((cellIndex) => {
            if (gameState.activeSpecialEffects.shield === cellIndex || isSpecialFieldType(cellIndex, 'shield'))
                shiftUnprotectedSegment();
            else segment.push(cellIndex);
        });
        shiftUnprotectedSegment();

        ui.statusText.textContent = anyMoved
            ? `Shift-Feld aktiviert! Reihe ${row + 1} wurde nach rechts zusammengeschoben.`
            : `Shift-Feld aktiviert, aber Reihe ${row + 1} war bereits blockiert!`;
        ui.statusText.classList.add('updated');
        context.scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);
        showSpecialEffectIndicator('shift', `Shift: Reihe ${row + 1} verschoben!`);
        playAudio('special');

        context.scheduleRoundTask(() => {
            if (cell) cell.classList.remove('shift-active');
            removeSpecialEffectIndicator();
            if (!finishRoundIfNeeded()) advanceToNextTurn();
        }, timings.shiftResolutionDelay);
    }

    function activateMirrorField(context, index, symbol) {
        const {
            gameState,
            ui,
            consumeSpecialField,
            isSpecialCell,
            showSpecialEffectIndicator,
            removeSpecialEffectIndicator,
            finishRoundIfNeeded,
            advanceToNextTurn
        } = context;
        index = Number(index);
        if (!isValidCellIndex(gameState, index)) return;
        consumeSpecialField(index, 'mirror');

        if (Math.random() > probabilities.mirrorTrigger) {
            ui.statusText.textContent = `Spiegelfeld blind! Keine Spiegelung ausgelöst (${TicTacConfig.chanceLabel('mirrorTrigger')} Chance).`;
            showSpecialEffectIndicator('mirror', 'Spiegelfeld nicht ausgelöst!');
            return finishFailedEffect(context, timings.shortIndicatorDelay);
        }

        const total = gameState.boardSize * gameState.boardSize;
        const target = total - 1 - index;
        const cell = ui.cellContainer.children[index];
        if (cell) cell.classList.add('mirror-active');
        TicTacFieldAnimations.pulse(cell, 'mirror', context.scheduleRoundTask);

        let copied = false;
        if (
            target !== index &&
            gameState.board[target] === '' &&
            !isSpecialCell(target) &&
            gameState.activeSpecialEffects.shield !== target
        ) {
            gameState.board[target] = symbol;
            const targetCell = ui.cellContainer.children[target];
            if (targetCell) {
                targetCell.textContent = symbol;
                TicTacFieldAnimations.pulse(targetCell, 'mirror', context.scheduleRoundTask);
                targetCell.classList.add(symbol === 'X' ? 'x-symbol' : 'o-symbol', 'symbol-placed', 'mirror-active');
                context.scheduleRoundTask(
                    () => targetCell.classList.remove('mirror-active'),
                    timings.mirrorResolutionDelay
                );
            }
            copied = true;
        }

        const boardSize = gameState.boardSize;
        ui.statusText.textContent = copied
            ? `Spiegelfeld aktiviert! Symbol auf (Z${Math.floor(target / boardSize) + 1}/S${(target % boardSize) + 1}) gespiegelt.`
            : 'Spiegelfeld aktiviert, aber Zielfeld war bereits blockiert!';
        showSpecialEffectIndicator(
            'mirror',
            copied
                ? `Spiegelfeld → Z${Math.floor(target / boardSize) + 1}/S${(target % boardSize) + 1}`
                : 'Spiegelziel blockiert!'
        );
        playAudio('special');
        context.scheduleRoundTask(() => {
            if (cell) cell.classList.remove('mirror-active');
            removeSpecialEffectIndicator();
            if (!finishRoundIfNeeded()) advanceToNextTurn();
        }, timings.mirrorResolutionDelay);
    }

    return {
        activateBombField,
        activateWildField,
        activateCrossField,
        activateDiagonalField,
        activateShiftField,
        activateMirrorField
    };
})();
