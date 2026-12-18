const TicTacSpecialFieldLogic = (() => {
    const { probabilities, timings } = TicTacConfig;
    function isValidIndex(gameState, idx) {
        return Number.isInteger(idx) && idx >= 0 && idx < gameState.board.length;
    }
    function playAudio(sound) {
        if (typeof TicTacAudioStats !== 'undefined') TicTacAudioStats.playSound(sound);
    }

    function activateBombField(ctx, index) {
        const {
            gameState,
            ui,
            consumeSpecialField,
            getNeighborCells,
            isSpecialFieldType,
            showSpecialEffectIndicator,
            removeSpecialEffectIndicator,
            checkGameStateAfterSpecialEffect,
            checkForExtraMoveAndContinue
        } = ctx;
        index = Number(index);
        const cell = ui.cellContainer.children[index];
        consumeSpecialField(index, 'bomb');

        if (Math.random() > probabilities.bombTrigger) {
            ui.statusText.textContent = `Blindgänger! Die Bombe hat nicht gezündet (${TicTacConfig.chanceLabel('bombTrigger')} Chance).`;
            ui.statusText.classList.add('updated');
            ctx.scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);
            showSpecialEffectIndicator('bomb', 'Blindgänger! Bombe nicht gezündet.');
            playAudio('dud');
            ctx.scheduleRoundTask(() => {
                removeSpecialEffectIndicator();
                checkGameStateAfterSpecialEffect();
                checkForExtraMoveAndContinue(index);
            }, timings.dudIndicatorDelay);
            return;
        }

        cell.classList.add('bomb-active');
        TicTacFieldFx.pulse(cell, 'bomb', ctx.scheduleRoundTask);
        const rect = cell.getBoundingClientRect();
        triggerExplosionEffect(rect.left + rect.width / 2, rect.top + rect.height / 2);

        const neighbors = getNeighborCells(index);
        ui.statusText.textContent = 'Bombenfeld aktiviert! Benachbarte Felder werden zerstört.';
        ui.statusText.classList.add('updated');
        ctx.scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);

        showSpecialEffectIndicator('bomb', 'Bombenfeld aktiviert!');
        playAudio('bomb');

        ctx.scheduleRoundTask(() => {
            neighbors.forEach((neighborIndex) => {
                if (!isValidIndex(gameState, neighborIndex)) return;
                const nCell = ui.cellContainer.children[neighborIndex];
                if (
                    gameState.activeSpecialEffects.shield === neighborIndex ||
                    (isSpecialFieldType(neighborIndex, 'shield') && nCell && nCell.classList.contains('shield-active'))
                ) {
                    nCell.classList.add('shield-active');
                    TicTacFieldFx.pulse(nCell, 'shield', ctx.scheduleRoundTask);
                    const shieldRect = nCell.getBoundingClientRect();
                    triggerShieldEffect(shieldRect.left + shieldRect.width / 2, shieldRect.top + shieldRect.height / 2);
                    ctx.scheduleRoundTask(() => {
                        nCell.classList.remove('shield-active');
                        gameState.activeSpecialEffects.shield = null;
                        gameState.activeSpecialEffects.shieldOwner = null;
                        consumeSpecialField(neighborIndex, 'shield');
                        ctx.showSpecialEffectIndicator(
                            'shield',
                            `Schild auf Z${Math.floor(neighborIndex / gameState.boardSize) + 1}/S${(neighborIndex % gameState.boardSize) + 1} wehrt Bombe ab!`
                        );
                    }, timings.shieldFlashDelay);
                    return;
                }

                if (gameState.board[neighborIndex] !== '' && nCell) {
                    gameState.board[neighborIndex] = '';
                    nCell.textContent = '';
                    TicTacFieldFx.pulse(nCell, 'bomb', ctx.scheduleRoundTask);
                    nCell.classList.remove('symbol-placed', 'x-symbol', 'o-symbol', 'winner');
                    const nRect = nCell.getBoundingClientRect();
                    triggerParticleEffect(
                        nRect.left + nRect.width / 2,
                        nRect.top + nRect.height / 2,
                        ['#ff0000', '#ff5500'],
                        30,
                        8
                    );
                }
            });

            cell.classList.remove('bomb-active');
            removeSpecialEffectIndicator();
            checkGameStateAfterSpecialEffect();
            checkForExtraMoveAndContinue(index);
        }, timings.explosionDelay);
    }

    function activateShieldField(ctx, index) {
        const {
            gameState,
            ui,
            consumeSpecialField,
            showSpecialEffectIndicator,
            removeSpecialEffectIndicator,
            checkForExtraMoveAndContinue
        } = ctx;
        consumeSpecialField(index, 'shield');
        const cell = ui.cellContainer.children[index];
        gameState.activeSpecialEffects.shield = parseInt(index);
        gameState.activeSpecialEffects.shieldOwner = gameState.currentPlayer;
        cell.classList.add('shield-active');
        TicTacFieldFx.pulse(cell, 'shield', ctx.scheduleRoundTask);

        const rect = cell.getBoundingClientRect();
        triggerShieldEffect(rect.left + rect.width / 2, rect.top + rect.height / 2);

        ui.statusText.textContent = 'Schildfeld aktiviert! Schützt vor dem nächsten Angriff.';
        ui.statusText.classList.add('updated');
        ctx.scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);

        showSpecialEffectIndicator('shield', 'Schild aktiviert!');
        playAudio('shield');

        ctx.scheduleRoundTask(() => checkForExtraMoveAndContinue(index), timings.animationDelay);
        ctx.scheduleRoundTask(removeSpecialEffectIndicator, timings.longIndicatorDelay);
    }

    function activateSwapField(ctx, index) {
        const {
            gameState,
            ui,
            consumeSpecialField,
            isSpecialFieldType,
            showSpecialEffectIndicator,
            removeSpecialEffectIndicator,
            checkGameStateAfterSpecialEffect,
            checkForExtraMoveAndContinue
        } = ctx;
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
            ctx.scheduleRoundTask(() => {
                removeSpecialEffectIndicator();
                checkGameStateAfterSpecialEffect();
                checkForExtraMoveAndContinue(index);
            }, timings.effectIndicatorDelay);
            return;
        }

        gameState.activeSpecialEffects.swapMode = true;
        gameState.activeSpecialEffects.swapFirstCell = index;
        cell.classList.add('swap-active');
        TicTacFieldFx.pulse(cell, 'swap', ctx.scheduleRoundTask);
        const rect = cell.getBoundingClientRect();
        triggerSwapEffect(rect.left + rect.width / 2, rect.top + rect.height / 2);

        ui.statusText.textContent = 'Tauschfeld aktiviert! Wähle ein markiertes Gegnerfeld zum Tauschen.';
        ui.statusText.classList.add('updated');
        ctx.scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);
        showSpecialEffectIndicator('swap', 'Wähle ein Gegnerfeld zum Tauschen!');
        playAudio('special');

        let cancelBtn = document.getElementById('cancel-swap-btn');
        if (!cancelBtn && ui.gameContainer) {
            cancelBtn = document.createElement('button');
            cancelBtn.id = 'cancel-swap-btn';
            cancelBtn.textContent = '❌ Tausch abbrechen';
            cancelBtn.type = 'button';
            cancelBtn.onclick = () => {
                if (!gameState.clicksEnabled || !gameState.activeSpecialEffects.swapMode) return;
                gameState.clicksEnabled = false;
                if (typeof TicTacTournamentTimer !== 'undefined') TicTacTournamentTimer.stopTurnTimer();
                gameState.activeSpecialEffects.swapMode = false;
                gameState.activeSpecialEffects.swapFirstCell = null;
                ui.cellContainer
                    .querySelectorAll('.cell')
                    .forEach((c) => c.classList.remove('swap-target', 'swap-active'));
                removeSpecialEffectIndicator();
                cancelBtn.remove();
                checkForExtraMoveAndContinue(index);
            };
            const anchor = ui.gameContainer.querySelector('.game-board') || ui.statusText;
            anchor.insertAdjacentElement('afterend', cancelBtn);
        }
        gameState.clicksEnabled = true;
    }

    function performSwap(ctx, index1, index2) {
        const {
            gameState,
            ui,
            showSpecialEffectIndicator,
            removeSpecialEffectIndicator,
            checkGameStateAfterSpecialEffect,
            checkForExtraMoveAndContinue
        } = ctx;
        index1 = parseInt(index1);
        index2 = parseInt(index2);
        if (!isValidIndex(gameState, index1) || !isValidIndex(gameState, index2)) return;

        const temp = gameState.board[index1];
        gameState.board[index1] = gameState.board[index2];
        gameState.board[index2] = temp;

        [index1, index2].forEach((idx) => {
            const cell = ui.cellContainer.children[idx];
            cell.textContent = gameState.board[idx];
            cell.classList.remove('x-symbol', 'o-symbol');
            if (gameState.board[idx] === 'X') cell.classList.add('x-symbol');
            else if (gameState.board[idx] === 'O') cell.classList.add('o-symbol');
            cell.classList.add('swap-active');
            TicTacFieldFx.pulse(cell, 'swap', ctx.scheduleRoundTask);
            const rect = cell.getBoundingClientRect();
            triggerSwapEffect(rect.left + rect.width / 2, rect.top + rect.height / 2);
        });

        ui.statusText.textContent = 'Symbole getauscht!';
        const sz = gameState.boardSize;
        showSpecialEffectIndicator(
            'swap',
            `Tausch: (Z${Math.floor(index1 / sz) + 1}/S${(index1 % sz) + 1} ↔ Z${Math.floor(index2 / sz) + 1}/S${(index2 % sz) + 1})`
        );
        ui.statusText.classList.add('updated');
        ctx.scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);

        ui.cellContainer.querySelectorAll('.cell').forEach((c) => c.classList.remove('swap-target'));
        const cb = document.getElementById('cancel-swap-btn');
        if (cb) cb.remove();

        ctx.scheduleRoundTask(() => {
            try {
                if (ui.cellContainer.children[index1])
                    ui.cellContainer.children[index1].classList.remove('swap-active');
                if (ui.cellContainer.children[index2])
                    ui.cellContainer.children[index2].classList.remove('swap-active');
                gameState.activeSpecialEffects.swapMode = false;
                gameState.activeSpecialEffects.swapFirstCell = null;
                removeSpecialEffectIndicator();
                checkGameStateAfterSpecialEffect();
                if (!gameState.roundOver) checkForExtraMoveAndContinue(index1);
            } catch (err) {
                console.error('Swap-Fehler:', err);
                ui.statusText.textContent = 'Fehler nach Tausch: ' + err.message;
            }
        }, timings.animationDelay);
    }

    function activateWildField(ctx, index) {
        const {
            gameState,
            ui,
            consumeSpecialField,
            isSpecialFieldType,
            showSpecialEffectIndicator,
            removeSpecialEffectIndicator,
            checkGameStateAfterSpecialEffect,
            checkForExtraMoveAndContinue
        } = ctx;
        consumeSpecialField(index, 'wild');
        const cell = ui.cellContainer.children[index];
        const owner = gameState.currentPlayer;
        const opponent = owner === 'X' ? 'O' : 'X';

        gameState.board[index] = owner;
        cell.textContent = owner;
        cell.classList.remove('x-symbol', 'o-symbol');
        cell.classList.add(owner === 'X' ? 'x-symbol' : 'o-symbol', 'wild-active');
        TicTacFieldFx.pulse(cell, 'wild', ctx.scheduleRoundTask);

        const rect = cell.getBoundingClientRect();
        triggerWildEffect(rect.left + rect.width / 2, rect.top + rect.height / 2);

        const candidates = new Array();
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
                TicTacFieldFx.pulse(targetCell, 'wild', ctx.scheduleRoundTask);
                const tRect = targetCell.getBoundingClientRect();
                triggerWildEffect(tRect.left + tRect.width / 2, tRect.top + tRect.height / 2);
                ctx.scheduleRoundTask(() => targetCell.classList.remove('wild-active'), timings.longIndicatorDelay);
            }
            ui.statusText.textContent = `Übernahme-Joker! Ein gegnerisches Feld (${opponent} → ${owner}) wurde übernommen!`;
            showSpecialEffectIndicator('wild', 'Übernahme-Joker: Gegnerfeld bekehrt!');
            playAudio('wild');
        } else {
            ui.statusText.textContent = 'Jokerfeld besetzt! (Kein ungeschütztes Gegnerfeld zur Übernahme frei.)';
            showSpecialEffectIndicator('wild', 'Jokerfeld besetzt!');
        }

        ui.statusText.classList.add('updated');
        ctx.scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);
        ctx.scheduleRoundTask(() => {
            checkGameStateAfterSpecialEffect();
            checkForExtraMoveAndContinue(index);
        }, timings.animationDelay);
        ctx.scheduleRoundTask(() => {
            removeSpecialEffectIndicator();
            cell.classList.remove('wild-active');
        }, timings.longIndicatorDelay);
    }
    function activateDirectionalField(ctx, index, symbol, type) {
        index = Number(index);
        const {
            gameState,
            ui,
            consumeSpecialField,
            isAnySpecialField,
            showSpecialEffectIndicator,
            removeSpecialEffectIndicator,
            checkGameStateAfterSpecialEffect,
            checkForExtraMoveAndContinue,
            scheduleRoundTask
        } = ctx;
        if (!isValidIndex(gameState, index)) return;
        const label = type === 'cross' ? 'Kreuzfeld' : 'Diagonalfeld';
        consumeSpecialField(index, type);
        if (Math.random() > probabilities.directionalTrigger) {
            ui.statusText.textContent =
                label +
                ` überladen! Ausbreitung fehlgeschlagen (${TicTacConfig.chanceLabel('directionalTrigger')} Chance).`;
            ui.statusText.classList.add('updated');
            scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);
            showSpecialEffectIndicator(type, label + ' nicht ausgelöst!');
            playAudio('dud');
            scheduleRoundTask(() => {
                removeSpecialEffectIndicator();
                checkGameStateAfterSpecialEffect();
                checkForExtraMoveAndContinue(index);
            }, timings.dudIndicatorDelay);
            return;
        }

        const grid = ui.cellContainer;
        const cell = grid.children[index];
        const fx = TicTacFieldFx;
        const size = gameState.boardSize;
        const targets = fx.plan(
            type,
            size,
            index,
            (i) => gameState.board[i] === '' && !isAnySpecialField(i) && gameState.activeSpecialEffects.shield !== i
        );
        const bounces = targets.filter((target) => target.bounce).length;
        const motion = !fx.reduced();
        const detail = bounces ? ' · ' + bounces + ' Abpraller' : '';
        const status = label + ' aktiviert!' + detail;
        cell.classList.add(type + '-active');
        fx.pulse(cell, type, scheduleRoundTask);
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
                  ? start + fx.flightTime
                  : timings.directStart + step * timings.directStep;
            if (motion && target.bounce)
                scheduleRoundTask(() => fx.trail(grid, index, target, size, scheduleRoundTask), start);
            const place = () => {
                const tile = grid.children[target.index];
                tile.textContent = symbol;
                tile.classList.add(symbol === 'X' ? 'x-symbol' : 'o-symbol');
                fx.pulse(tile, target.bounce ? 'ricochet' : type, scheduleRoundTask);
            };
            if (arrive) scheduleRoundTask(place, arrive);
            else place();
            finalDelay = Math.max(finalDelay, arrive);
        });
        scheduleRoundTask(
            () => {
                removeSpecialEffectIndicator();
                cell.classList.remove(type + '-active');
                checkGameStateAfterSpecialEffect();
                checkForExtraMoveAndContinue(index);
            },
            finalDelay + (motion ? timings.directionalResolutionDelay : timings.reducedMotionDelay)
        );
    }

    function activateCrossField(ctx, index, symbol) {
        activateDirectionalField(ctx, index, symbol, 'cross');
    }
    function activateDiagonalField(ctx, index, symbol) {
        activateDirectionalField(ctx, index, symbol, 'diagonal');
    }

    function activateShiftField(ctx, index) {
        const {
            gameState,
            ui,
            consumeSpecialField,
            isSpecialFieldType,
            showSpecialEffectIndicator,
            removeSpecialEffectIndicator,
            checkGameStateAfterSpecialEffect,
            checkForExtraMoveAndContinue
        } = ctx;
        index = Number(index);
        if (!isValidIndex(gameState, index)) return;
        consumeSpecialField(index, 'shift');

        if (Math.random() > probabilities.shiftTrigger) {
            ui.statusText.textContent = `Shift-Feld überladen! Verschiebung fehlgeschlagen (${TicTacConfig.chanceLabel('shiftTrigger')} Chance).`;
            ui.statusText.classList.add('updated');
            ctx.scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);
            showSpecialEffectIndicator('shift', 'Shift-Feld nicht ausgelöst!');
            playAudio('dud');
            ctx.scheduleRoundTask(() => {
                removeSpecialEffectIndicator();
                checkGameStateAfterSpecialEffect();
                checkForExtraMoveAndContinue(index);
            }, timings.dudIndicatorDelay);
            return;
        }

        const cell = ui.cellContainer.children[index];
        if (cell) cell.classList.add('shift-active');
        TicTacFieldFx.pulse(cell, 'shift', ctx.scheduleRoundTask);
        const rect = cell.getBoundingClientRect();
        triggerParticleEffect(rect.left + rect.width / 2, rect.top + rect.height / 2, ['#00b4d8', '#90e0ef'], 60, 9);

        const size = gameState.boardSize;
        const row = Math.floor(index / size);
        const rowIndices = [];
        for (let c = 0; c < size; c++) rowIndices.push(row * size + c);

        let segment = [];
        let anyMoved = false;
        const flushSegment = () => {
            if (segment.length === 0) return;
            const symbols = segment.map((idx) => gameState.board[idx]).filter((s) => s !== '');
            const newVals = Array(segment.length - symbols.length)
                .fill('')
                .concat(symbols);
            segment.forEach((idx, pos) => {
                const prevVal = gameState.board[idx];
                const nextVal = newVals[pos];
                if (prevVal !== nextVal) anyMoved = true;
                gameState.board[idx] = nextVal;
                if (prevVal === '' && nextVal !== '') consumeSpecialField(idx, 'shift');
                const cEl = ui.cellContainer.children[idx];
                if (cEl) {
                    cEl.textContent = nextVal;
                    if (prevVal !== nextVal && cEl !== cell) TicTacFieldFx.pulse(cEl, 'shift', ctx.scheduleRoundTask);
                    cEl.classList.remove('x-symbol', 'o-symbol', 'symbol-placed');
                    if (nextVal === 'X') cEl.classList.add('x-symbol', 'symbol-placed');
                    else if (nextVal === 'O') cEl.classList.add('o-symbol', 'symbol-placed');
                }
            });
            segment = [];
        };

        rowIndices.forEach((idx) => {
            if (gameState.activeSpecialEffects.shield === idx || isSpecialFieldType(idx, 'shield')) flushSegment();
            else segment.push(idx);
        });
        flushSegment();

        ui.statusText.textContent = anyMoved
            ? `Shift-Feld aktiviert! Reihe ${row + 1} wurde nach rechts zusammengeschoben.`
            : `Shift-Feld aktiviert, aber Reihe ${row + 1} war bereits blockiert!`;
        ui.statusText.classList.add('updated');
        ctx.scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);
        showSpecialEffectIndicator('shift', `Shift: Reihe ${row + 1} verschoben!`);
        playAudio('special');

        ctx.scheduleRoundTask(() => {
            if (cell) cell.classList.remove('shift-active');
            removeSpecialEffectIndicator();
            checkGameStateAfterSpecialEffect();
            checkForExtraMoveAndContinue(index);
        }, timings.shiftResolutionDelay);
    }

    function activateMirrorField(ctx, index, symbol) {
        const {
            gameState,
            ui,
            consumeSpecialField,
            isAnySpecialField,
            showSpecialEffectIndicator,
            removeSpecialEffectIndicator,
            checkGameStateAfterSpecialEffect,
            checkForExtraMoveAndContinue
        } = ctx;
        index = Number(index);
        if (!isValidIndex(gameState, index)) return;
        consumeSpecialField(index, 'mirror');

        if (Math.random() > probabilities.mirrorTrigger) {
            ui.statusText.textContent = `Spiegelfeld blind! Keine Spiegelung ausgelöst (${TicTacConfig.chanceLabel('mirrorTrigger')} Chance).`;
            showSpecialEffectIndicator('mirror', 'Spiegelfeld nicht ausgelöst!');
            playAudio('dud');
            ctx.scheduleRoundTask(() => {
                removeSpecialEffectIndicator();
                checkGameStateAfterSpecialEffect();
                checkForExtraMoveAndContinue(index);
            }, timings.shortIndicatorDelay);
            return;
        }

        const total = gameState.boardSize * gameState.boardSize;
        const target = total - 1 - index;
        const cell = ui.cellContainer.children[index];
        if (cell) cell.classList.add('mirror-active');
        TicTacFieldFx.pulse(cell, 'mirror', ctx.scheduleRoundTask);

        let copied = false;
        if (
            target !== index &&
            gameState.board[target] === '' &&
            !isAnySpecialField(target) &&
            gameState.activeSpecialEffects.shield !== target
        ) {
            gameState.board[target] = symbol;
            const tCell = ui.cellContainer.children[target];
            if (tCell) {
                tCell.textContent = symbol;
                TicTacFieldFx.pulse(tCell, 'mirror', ctx.scheduleRoundTask);
                tCell.classList.add(symbol === 'X' ? 'x-symbol' : 'o-symbol', 'symbol-placed', 'mirror-active');
                ctx.scheduleRoundTask(() => tCell.classList.remove('mirror-active'), timings.mirrorResolutionDelay);
            }
            copied = true;
        }

        const sz = gameState.boardSize;
        ui.statusText.textContent = copied
            ? `Spiegelfeld aktiviert! Symbol auf (Z${Math.floor(target / sz) + 1}/S${(target % sz) + 1}) gespiegelt.`
            : 'Spiegelfeld aktiviert, aber Zielfeld war bereits blockiert!';
        showSpecialEffectIndicator(
            'mirror',
            copied ? `Spiegelfeld → Z${Math.floor(target / sz) + 1}/S${(target % sz) + 1}` : 'Spiegelziel blockiert!'
        );
        playAudio('special');
        ctx.scheduleRoundTask(() => {
            if (cell) cell.classList.remove('mirror-active');
            removeSpecialEffectIndicator();
            checkGameStateAfterSpecialEffect();
            checkForExtraMoveAndContinue(index);
        }, timings.mirrorResolutionDelay);
    }

    return {
        activateBombField,
        activateShieldField,
        activateSwapField,
        performSwap,
        activateWildField,
        activateCrossField,
        activateDiagonalField,
        activateShiftField,
        activateMirrorField
    };
})();
