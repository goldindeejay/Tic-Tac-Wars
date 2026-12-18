const TicTacComeback = (() => {
    const { comeback, timings } = TicTacConfig;
    function spawnDynamicSpecialField(ctx, type, cellIndex) {
        const { gameState, ui, isAnySpecialField } = ctx;
        if (
            cellIndex === undefined ||
            cellIndex === null ||
            gameState.board[cellIndex] !== '' ||
            isAnySpecialField(cellIndex)
        )
            return false;
        const map = {
            bomb: gameState.specialFields.bombFields,
            shield: gameState.specialFields.shieldFields,
            swap: gameState.specialFields.swapFields,
            wild: gameState.specialFields.wildFields,
            cross: gameState.specialFields.crossFields,
            diagonal: gameState.specialFields.diagonalFields
        };
        if (!map[type]) return false;
        gameState.specialFields[`${type}Enabled`] = true;
        map[type].push(cellIndex);
        const cell = ui.cellContainer.children[cellIndex];
        if (cell) {
            cell.classList.add(`${type}-field`, `${type}-active`);
            const rect = cell.getBoundingClientRect();
            if (typeof triggerParticleEffect === 'function') {
                triggerParticleEffect(
                    rect.left + rect.width / 2,
                    rect.top + rect.height / 2,
                    ['#ffd700', '#00ffff'],
                    35,
                    6
                );
            }
            ctx.scheduleRoundTask(() => cell.classList.remove(`${type}-active`), timings.comebackHighlight);
        }
        return true;
    }

    function findThreatLines(gameState, targetPlayer) {
        const size = gameState.boardSize;
        const req = gameState.requiredToWin;
        const directions = [
            { dr: 0, dc: 1 },
            { dr: 1, dc: 0 },
            { dr: 1, dc: 1 },
            { dr: 1, dc: -1 }
        ];
        const threats = new Array();
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                for (const { dr, dc } of directions) {
                    const endR = r + (req - 1) * dr;
                    const endC = c + (req - 1) * dc;
                    if (endR < 0 || endR >= size || endC < 0 || endC >= size) continue;
                    let playerCount = 0,
                        emptyCells = new Array(),
                        lineCells = new Array();
                    for (let i = 0; i < req; i++) {
                        const idx = (r + i * dr) * size + (c + i * dc);
                        lineCells.push(idx);
                        if (gameState.board[idx] === targetPlayer) playerCount++;
                        else if (gameState.board[idx] === '') emptyCells.push(idx);
                    }
                    if (playerCount === req - 1 && emptyCells.length === 1) {
                        threats.push({ emptyIndex: emptyCells.at(0), lineCells });
                    }
                }
            }
        }
        return threats;
    }

    function triggerRoundStartComebackSpawn(ctx) {
        const { gameState, isAnySpecialField, showSpecialEffectIndicator, removeSpecialEffectIndicator } = ctx;
        if (!gameState.comebackMechanism.enabled) return;
        const diff = Math.abs(gameState.scores.player - gameState.scores.computer);
        if (diff === 0 || Math.random() > (diff === 1 ? comeback.onePointGapChance : comeback.largerGapChance)) return;
        const size = gameState.boardSize,
            center = (size - 1) / 2,
            freeCells = new Array();
        for (let i = 0; i < size * size; i++) {
            if (gameState.board[i] === '' && !isAnySpecialField(i)) {
                freeCells.push({ index: i, dist: Math.hypot(Math.floor(i / size) - center, (i % size) - center) });
            }
        }
        if (freeCells.length === 0) return;
        freeCells.sort((a, b) => a.dist - b.dist);
        const top = freeCells.slice(0, comeback.centerCandidates);
        const chosen = top.at(Math.floor(Math.random() * top.length)).index;
        const type = Math.random() < comeback.crossChance ? 'cross' : 'diagonal';
        if (spawnDynamicSpecialField(ctx, type, chosen)) {
            gameState.lastTriggeredIndex = chosen;
            showSpecialEffectIndicator(
                type,
                `Comeback-Hilfe: ${type === 'cross' ? 'Kreuzfeld (➕)' : 'Diagonalfeld (✖️)'} gespawnt!`
            );
            ctx.scheduleRoundTask(removeSpecialEffectIndicator, timings.comebackStartIndicator);
        }
    }

    function evaluateDynamicComebackSpawns(ctx) {
        const {
            gameState,
            isAnySpecialField,
            getNeighborCells,
            showSpecialEffectIndicator,
            removeSpecialEffectIndicator
        } = ctx;
        if (!gameState.comebackMechanism.enabled) return;
        const fillRatio = gameState.board.filter((c) => c !== '').length / gameState.board.length;

        if (!gameState.comebackMechanism.emergencySpawned && gameState.scores.player !== gameState.scores.computer) {
            const leader =
                gameState.scores.player > gameState.scores.computer
                    ? gameState.playMode === 'computer'
                        ? gameState.playerSymbol
                        : 'X'
                    : gameState.playMode === 'computer'
                      ? gameState.computerSymbol
                      : 'O';
            const threats = findThreatLines(gameState, leader);
            if (threats.length > 0 && Math.random() < comeback.emergencyChance) {
                const threat = threats.at(0),
                    neigh = new Array();
                threat.lineCells.forEach((idx) =>
                    getNeighborCells(idx).forEach((nIdx) => {
                        if (gameState.board[nIdx] === '' && !isAnySpecialField(nIdx) && !neigh.includes(nIdx))
                            neigh.push(nIdx);
                    })
                );
                const targetIdx =
                    neigh.length > 0 ? neigh.at(Math.floor(Math.random() * neigh.length)) : threat.emptyIndex;
                if (spawnDynamicSpecialField(ctx, 'bomb', targetIdx)) {
                    gameState.lastTriggeredIndex = targetIdx;
                    gameState.comebackMechanism.emergencySpawned = true;
                    showSpecialEffectIndicator('bomb', 'Comeback-Notbremse: Bombenfeld (💣) erschienen!');
                    ctx.scheduleRoundTask(removeSpecialEffectIndicator, timings.comebackIndicator);
                    return;
                }
            }
        }

        if (
            !gameState.comebackMechanism.midMatchSpawned &&
            gameState.scores.player === gameState.scores.computer &&
            fillRatio >= comeback.minFill &&
            fillRatio <= comeback.maxFill
        ) {
            const allThreats = findThreatLines(gameState, 'X').concat(findThreatLines(gameState, 'O'));
            if (allThreats.length > 0 && Math.random() < comeback.midMatchChance) {
                const chosenThreat = allThreats.at(Math.floor(Math.random() * allThreats.length));
                const type = Math.random() < comeback.shieldChance ? 'shield' : 'wild';
                if (spawnDynamicSpecialField(ctx, type, chosenThreat.emptyIndex)) {
                    gameState.lastTriggeredIndex = chosenThreat.emptyIndex;
                    gameState.comebackMechanism.midMatchSpawned = true;
                    showSpecialEffectIndicator(
                        type,
                        `Gleichstands-Twist: ${type === 'shield' ? 'Schildfeld (🛡️)' : 'Übernahme-Joker (🃏)'} erschienen!`
                    );
                    ctx.scheduleRoundTask(removeSpecialEffectIndicator, timings.comebackIndicator);
                }
            }
        }
    }

    return { findThreatLines, triggerRoundStartComebackSpawn, evaluateDynamicComebackSpawns };
})();
