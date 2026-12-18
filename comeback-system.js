const TicTacComeback = (() => {
    const { comeback, timings } = TicTacConfig;
    function spawnDynamicSpecialField(context, type, cellIndex) {
        const { gameState, ui, isSpecialCell } = context;
        if (
            cellIndex === undefined ||
            cellIndex === null ||
            gameState.board[cellIndex] !== '' ||
            isSpecialCell(cellIndex)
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
            context.scheduleRoundTask(() => cell.classList.remove(`${type}-active`), timings.comebackHighlight);
        }
        return true;
    }

    function findThreatLines(gameState, targetPlayer) {
        const size = gameState.boardSize;
        const lineLength = gameState.requiredToWin;
        const directions = [
            { rowStep: 0, columnStep: 1 },
            { rowStep: 1, columnStep: 0 },
            { rowStep: 1, columnStep: 1 },
            { rowStep: 1, columnStep: -1 }
        ];
        const threats = [];
        for (let row = 0; row < size; row++) {
            for (let column = 0; column < size; column++) {
                for (const { rowStep, columnStep } of directions) {
                    const endRow = row + (lineLength - 1) * rowStep;
                    const endColumn = column + (lineLength - 1) * columnStep;
                    if (endRow < 0 || endRow >= size || endColumn < 0 || endColumn >= size) continue;
                    let playerCount = 0,
                        emptyCells = [],
                        lineCells = [];
                    for (let i = 0; i < lineLength; i++) {
                        const cellIndex = (row + i * rowStep) * size + (column + i * columnStep);
                        lineCells.push(cellIndex);
                        if (gameState.board[cellIndex] === targetPlayer) playerCount++;
                        else if (gameState.board[cellIndex] === '') emptyCells.push(cellIndex);
                    }
                    if (playerCount === lineLength - 1 && emptyCells.length === 1) {
                        threats.push({ emptyIndex: emptyCells.at(0), lineCells });
                    }
                }
            }
        }
        return threats;
    }

    function trySpawnRoundStartField(context) {
        const { gameState, isSpecialCell, showSpecialEffectIndicator, removeSpecialEffectIndicator } = context;
        if (!gameState.comebackMechanism.enabled) return;
        const scoreGap = Math.abs(gameState.scores.player - gameState.scores.computer);
        if (scoreGap === 0 || Math.random() > (scoreGap === 1 ? comeback.onePointGapChance : comeback.largerGapChance))
            return;
        const size = gameState.boardSize,
            center = (size - 1) / 2,
            freeCells = [];
        for (let i = 0; i < size * size; i++) {
            if (gameState.board[i] === '' && !isSpecialCell(i)) {
                freeCells.push({ index: i, distance: Math.hypot(Math.floor(i / size) - center, (i % size) - center) });
            }
        }
        if (freeCells.length === 0) return;
        freeCells.sort((a, b) => a.distance - b.distance);
        const centerCandidates = freeCells.slice(0, comeback.centerCandidates);
        const chosenIndex = centerCandidates.at(Math.floor(Math.random() * centerCandidates.length)).index;
        const type = Math.random() < comeback.crossChance ? 'cross' : 'diagonal';
        if (spawnDynamicSpecialField(context, type, chosenIndex)) {
            gameState.lastTriggeredIndex = chosenIndex;
            showSpecialEffectIndicator(
                type,
                `Comeback-Hilfe: ${type === 'cross' ? 'Kreuzfeld (➕)' : 'Diagonalfeld (✖️)'} gespawnt!`
            );
            context.scheduleRoundTask(removeSpecialEffectIndicator, timings.comebackStartIndicator);
        }
    }

    function trySpawnComebackField(context) {
        const {
            gameState,
            isSpecialCell,
            getNeighborIndices,
            showSpecialEffectIndicator,
            removeSpecialEffectIndicator
        } = context;
        if (!gameState.comebackMechanism.enabled) return;
        const fillRatio = gameState.board.filter((symbol) => symbol !== '').length / gameState.board.length;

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
                    availableNeighbors = [];
                threat.lineCells.forEach((cellIndex) =>
                    getNeighborIndices(cellIndex).forEach((neighborIndex) => {
                        if (
                            gameState.board[neighborIndex] === '' &&
                            !isSpecialCell(neighborIndex) &&
                            !availableNeighbors.includes(neighborIndex)
                        )
                            availableNeighbors.push(neighborIndex);
                    })
                );
                const targetIndex =
                    availableNeighbors.length > 0
                        ? availableNeighbors.at(Math.floor(Math.random() * availableNeighbors.length))
                        : threat.emptyIndex;
                if (spawnDynamicSpecialField(context, 'bomb', targetIndex)) {
                    gameState.lastTriggeredIndex = targetIndex;
                    gameState.comebackMechanism.emergencySpawned = true;
                    showSpecialEffectIndicator('bomb', 'Comeback-Notbremse: Bombenfeld (💣) erschienen!');
                    context.scheduleRoundTask(removeSpecialEffectIndicator, timings.comebackIndicator);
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
                if (spawnDynamicSpecialField(context, type, chosenThreat.emptyIndex)) {
                    gameState.lastTriggeredIndex = chosenThreat.emptyIndex;
                    gameState.comebackMechanism.midMatchSpawned = true;
                    showSpecialEffectIndicator(
                        type,
                        `Gleichstands-Twist: ${type === 'shield' ? 'Schildfeld (🛡️)' : 'Übernahme-Joker (🃏)'} erschienen!`
                    );
                    context.scheduleRoundTask(removeSpecialEffectIndicator, timings.comebackIndicator);
                }
            }
        }
    }

    return { findThreatLines, trySpawnRoundStartField, trySpawnComebackField };
})();
