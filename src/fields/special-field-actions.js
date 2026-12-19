/* global TicTacLanguage */
/* global TicTacConfig, TicTacBoardGeometry */
/* exported TicTacSpecialFieldActions */

const TicTacSpecialFieldActions = (() => {
    const { probabilities, timings } = TicTacConfig;
    function isValidCellIndex(gameState, cellIndex) {
        return Number.isInteger(cellIndex) && cellIndex >= 0 && cellIndex < gameState.round.board.length;
    }
    function finishFailedEffect(context, delay) {
        context.playSound('dud');
        context.scheduleRoundTask(() => {
            context.removeSpecialEffectIndicator();
            context.advanceToNextTurn();
        }, delay);
    }

    function activateBombField(context, index) {
        const {
            gameState,
            ui,
            getNeighborIndices,
            showSpecialEffectIndicator,
            removeSpecialEffectIndicator,
            advanceToNextTurn
        } = context;
        index = Number(index);
        if (!isValidCellIndex(gameState, index)) return;
        const cell = ui.cellContainer.children[index];

        if (Math.random() > probabilities.bombTrigger) {
            ui.statusText.textContent = TicTacLanguage.text`Blindgänger! Die Bombe hat nicht gezündet (${TicTacConfig.chanceLabel('bombTrigger')} Chance).`;
            ui.statusText.classList.add('updated');
            context.scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);
            showSpecialEffectIndicator('bomb', TicTacLanguage.text('Blindgänger! Bombe nicht gezündet.'));
            return finishFailedEffect(context, timings.dudIndicatorDelay);
        }

        cell.classList.add('bomb-active');
        context.animations.pulse(cell, 'bomb', context.scheduleRoundTask);
        const rect = cell.getBoundingClientRect();
        context.particles.explosion(rect.left + rect.width / 2, rect.top + rect.height / 2);

        const neighbors = getNeighborIndices(index);
        ui.statusText.textContent = TicTacLanguage.text('Bombenfeld aktiviert! Benachbarte Felder werden zerstört.');
        ui.statusText.classList.add('updated');
        context.scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);

        showSpecialEffectIndicator('bomb', TicTacLanguage.text('Bombenfeld aktiviert!'));
        context.playSound('bomb');

        context.scheduleRoundTask(() => {
            neighbors.forEach((neighborIndex) => {
                if (!isValidCellIndex(gameState, neighborIndex)) return;
                const neighborCell = ui.cellContainer.children[neighborIndex];
                if (context.getShield(neighborIndex)) {
                    context.animations.pulse(neighborCell, 'shield', context.scheduleRoundTask);
                    const shieldRect = neighborCell.getBoundingClientRect();
                    context.particles.shield(
                        shieldRect.left + shieldRect.width / 2,
                        shieldRect.top + shieldRect.height / 2
                    );
                    return;
                }

                if (gameState.round.board[neighborIndex] !== '' && neighborCell) {
                    gameState.round.board[neighborIndex] = '';
                    neighborCell.textContent = '';
                    context.animations.pulse(neighborCell, 'bomb', context.scheduleRoundTask);
                    neighborCell.classList.remove('symbol-placed', 'x-symbol', 'o-symbol', 'winner');
                    const neighborBounds = neighborCell.getBoundingClientRect();
                    context.particles.burst(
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
            advanceToNextTurn();
        }, timings.explosionDelay);
    }

    function activateWildField(context, index) {
        const { gameState, ui, isSpecialFieldType, showSpecialEffectIndicator, advanceToNextTurn } = context;
        const cell = ui.cellContainer.children[index];
        const owner = gameState.round.currentPlayer;
        const opponent = owner === 'X' ? 'O' : 'X';

        gameState.round.board[index] = owner;
        cell.textContent = owner;
        cell.classList.remove('x-symbol', 'o-symbol');
        cell.classList.add(owner === 'X' ? 'x-symbol' : 'o-symbol', 'wild-active');
        context.animations.pulse(cell, 'wild', context.scheduleRoundTask);

        const rect = cell.getBoundingClientRect();
        context.particles.wild(rect.left + rect.width / 2, rect.top + rect.height / 2);

        const candidates = [];
        for (let i = 0; i < gameState.round.board.length; i++) {
            if (gameState.round.board[i] === opponent && !isSpecialFieldType(i, 'shield') && !context.getShield(i)) {
                candidates.push(i);
            }
        }

        if (candidates.length > 0 && Math.random() > probabilities.wildTrigger) {
            ui.statusText.textContent = TicTacLanguage.text`Joker-Energie schwach! Keine Übernahme ausgelöst (${TicTacConfig.chanceLabel('wildTrigger')} Chance).`;
            showSpecialEffectIndicator(
                'wild',
                TicTacLanguage.text('Joker ohne Übernahme!'),
                timings.longIndicatorDelay
            );
        } else if (candidates.length > 0) {
            const targetIndex = candidates.at(Math.floor(Math.random() * candidates.length));
            gameState.round.board[targetIndex] = owner;
            const targetCell = ui.cellContainer.children[targetIndex];
            if (targetCell) {
                targetCell.textContent = owner;
                targetCell.classList.remove('x-symbol', 'o-symbol');
                targetCell.classList.add(owner === 'X' ? 'x-symbol' : 'o-symbol', 'wild-active');
                context.animations.pulse(targetCell, 'wild', context.scheduleRoundTask);
                const targetBounds = targetCell.getBoundingClientRect();
                context.particles.wild(
                    targetBounds.left + targetBounds.width / 2,
                    targetBounds.top + targetBounds.height / 2
                );
                context.scheduleRoundTask(() => targetCell.classList.remove('wild-active'), timings.longIndicatorDelay);
            }
            ui.statusText.textContent = TicTacLanguage.text`Übernahme-Joker! Ein gegnerisches Feld (${opponent} → ${owner}) wurde übernommen!`;
            showSpecialEffectIndicator(
                'wild',
                TicTacLanguage.text('Übernahme-Joker: Gegnerfeld bekehrt!'),
                timings.longIndicatorDelay
            );
            context.playSound('wild');
        } else {
            ui.statusText.textContent = TicTacLanguage.text(
                'Jokerfeld besetzt! (Kein ungeschütztes Gegnerfeld zur Übernahme frei.)'
            );
            showSpecialEffectIndicator('wild', TicTacLanguage.text('Jokerfeld besetzt!'), timings.longIndicatorDelay);
        }

        ui.statusText.classList.add('updated');
        context.scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);
        context.scheduleRoundTask(() => {
            advanceToNextTurn();
        }, timings.animationDelay);
        context.scheduleRoundTask(() => {
            cell.classList.remove('wild-active');
        }, timings.longIndicatorDelay);
    }
    function activateDirectionalField(context, index, symbol, type) {
        index = Number(index);
        const {
            gameState,
            ui,
            isSpecialCell,
            showSpecialEffectIndicator,
            removeSpecialEffectIndicator,
            advanceToNextTurn,
            scheduleRoundTask
        } = context;
        if (!isValidCellIndex(gameState, index)) return;
        const label = type === 'cross' ? TicTacLanguage.text('Kreuzfeld') : TicTacLanguage.text('Diagonalfeld');
        if (Math.random() > probabilities.directionalTrigger) {
            ui.statusText.textContent =
                label +
                TicTacLanguage.text` überladen! Ausbreitung fehlgeschlagen (${TicTacConfig.chanceLabel('directionalTrigger')} Chance).`;
            ui.statusText.classList.add('updated');
            scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);
            showSpecialEffectIndicator(type, label + TicTacLanguage.text(' nicht ausgelöst!'));
            return finishFailedEffect(context, timings.dudIndicatorDelay);
        }

        const grid = ui.cellContainer;
        const cell = grid.children[index];
        const fieldAnimations = context.animations;
        const size = gameState.settings.boardSize;
        const targets = fieldAnimations.plan(
            type,
            size,
            index,
            (i) => gameState.round.board[i] === '' && !isSpecialCell(i) && !context.getShield(i)
        );
        const bounces = targets.filter((target) => target.bounce).length;
        const motion = !fieldAnimations.reduced();
        const detail = bounces ? ' · ' + bounces + TicTacLanguage.text(' Abpraller') : '';
        const status = label + TicTacLanguage.text(' aktiviert!') + detail;
        cell.classList.add(type + '-active');
        fieldAnimations.pulse(cell, type, scheduleRoundTask);
        ui.statusText.textContent = status;
        ui.statusText.classList.add('updated');
        scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);
        showSpecialEffectIndicator(type, status);
        context.playSound('special');
        gameState.round.board[index] = symbol;

        let finalDelay = 0;
        targets.forEach((target, step) => {
            gameState.round.board[target.index] = symbol;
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
                advanceToNextTurn();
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
            isSpecialFieldType,
            showSpecialEffectIndicator,
            removeSpecialEffectIndicator,
            advanceToNextTurn
        } = context;
        index = Number(index);
        if (!isValidCellIndex(gameState, index)) return;

        if (Math.random() > probabilities.shiftTrigger) {
            ui.statusText.textContent = TicTacLanguage.text`Shift-Feld überladen! Verschiebung fehlgeschlagen (${TicTacConfig.chanceLabel('shiftTrigger')} Chance).`;
            ui.statusText.classList.add('updated');
            context.scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);
            showSpecialEffectIndicator('shift', TicTacLanguage.text('Shift-Feld nicht ausgelöst!'));
            return finishFailedEffect(context, timings.dudIndicatorDelay);
        }

        const cell = ui.cellContainer.children[index];
        if (cell) cell.classList.add('shift-active');
        context.animations.pulse(cell, 'shift', context.scheduleRoundTask);
        const rect = cell.getBoundingClientRect();
        context.particles.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, ['#00b4d8', '#90e0ef'], 60, 9);

        const size = gameState.settings.boardSize;
        const start = index - (index % size);
        const row = start / size;
        const board = gameState.round.board;
        const shifted = TicTacBoardGeometry.shiftedRow(
            board,
            size,
            index,
            (i) => context.getShield(i) || isSpecialFieldType(i, 'shield')
        );
        let anyMoved = false;
        shifted.forEach((symbol, column) => {
            const target = start + column;
            const previous = board[target];
            if (previous === symbol) return;
            anyMoved = true;
            board[target] = symbol;
            if (!previous && symbol) context.consumeSpecialField(target);
            const targetCell = ui.cellContainer.children[target];
            if (!targetCell) return;
            targetCell.textContent = symbol;
            if (targetCell !== cell) context.animations.pulse(targetCell, 'shift', context.scheduleRoundTask);
            targetCell.classList.remove('x-symbol', 'o-symbol', 'symbol-placed');
            if (symbol) targetCell.classList.add(symbol === 'X' ? 'x-symbol' : 'o-symbol', 'symbol-placed');
        });

        ui.statusText.textContent = anyMoved
            ? TicTacLanguage.text`Shift-Feld aktiviert! Reihe ${row + 1} wurde nach rechts zusammengeschoben.`
            : TicTacLanguage.text`Shift-Feld aktiviert, aber Reihe ${row + 1} war bereits blockiert!`;
        ui.statusText.classList.add('updated');
        context.scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);
        showSpecialEffectIndicator(
            'shift',
            anyMoved
                ? TicTacLanguage.text`Shift: Reihe ${row + 1} verschoben!`
                : TicTacLanguage.text`Shift: Reihe ${row + 1} blockiert!`
        );
        context.playSound('special');

        context.scheduleRoundTask(() => {
            if (cell) cell.classList.remove('shift-active');
            removeSpecialEffectIndicator();
            advanceToNextTurn();
        }, timings.shiftResolutionDelay);
    }

    function activateMirrorField(context, index, symbol) {
        const {
            gameState,
            ui,
            isSpecialCell,
            showSpecialEffectIndicator,
            removeSpecialEffectIndicator,
            advanceToNextTurn
        } = context;
        index = Number(index);
        if (!isValidCellIndex(gameState, index)) return;

        if (Math.random() > probabilities.mirrorTrigger) {
            ui.statusText.textContent = TicTacLanguage.text`Spiegelfeld blind! Keine Spiegelung ausgelöst (${TicTacConfig.chanceLabel('mirrorTrigger')} Chance).`;
            showSpecialEffectIndicator('mirror', TicTacLanguage.text('Spiegelfeld nicht ausgelöst!'));
            return finishFailedEffect(context, timings.shortIndicatorDelay);
        }

        const total = gameState.settings.boardSize * gameState.settings.boardSize;
        const target = total - 1 - index;
        const cell = ui.cellContainer.children[index];
        if (cell) cell.classList.add('mirror-active');
        context.animations.pulse(cell, 'mirror', context.scheduleRoundTask);

        let copied = false;
        if (
            target !== index &&
            gameState.round.board[target] === '' &&
            !isSpecialCell(target) &&
            !context.getShield(target)
        ) {
            gameState.round.board[target] = symbol;
            const targetCell = ui.cellContainer.children[target];
            if (targetCell) {
                targetCell.textContent = symbol;
                context.animations.pulse(targetCell, 'mirror', context.scheduleRoundTask);
                targetCell.classList.add(symbol === 'X' ? 'x-symbol' : 'o-symbol', 'symbol-placed', 'mirror-active');
                context.scheduleRoundTask(
                    () => targetCell.classList.remove('mirror-active'),
                    timings.mirrorResolutionDelay
                );
            }
            copied = true;
        }

        const boardSize = gameState.settings.boardSize;
        ui.statusText.textContent = copied
            ? TicTacLanguage.text`Spiegelfeld aktiviert! Symbol auf (Z${Math.floor(target / boardSize) + 1}/S${(target % boardSize) + 1}) gespiegelt.`
            : TicTacLanguage.text('Spiegelfeld aktiviert, aber Zielfeld war bereits blockiert!');
        showSpecialEffectIndicator(
            'mirror',
            copied
                ? TicTacLanguage.text`Spiegelfeld → Z${Math.floor(target / boardSize) + 1}/S${(target % boardSize) + 1}`
                : TicTacLanguage.text('Spiegelziel blockiert!')
        );
        context.playSound('special');
        context.scheduleRoundTask(() => {
            if (cell) cell.classList.remove('mirror-active');
            removeSpecialEffectIndicator();
            advanceToNextTurn();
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
