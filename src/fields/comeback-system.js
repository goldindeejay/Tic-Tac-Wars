/* global TicTacLanguage */
/* global TicTacConfig */
/* exported TicTacComeback */

const TicTacComeback = (() => {
    const { comeback, timings } = TicTacConfig;
    function spawnDynamicSpecialField(context, type, cellIndex) {
        const { ui, placeField } = context;
        if (!placeField(type, cellIndex)) return false;
        const cell = ui.cellContainer.children[cellIndex];
        if (cell) {
            cell.classList.add('comeback-highlight');
            const rect = cell.getBoundingClientRect();
            context.particles.burst(
                rect.left + rect.width / 2,
                rect.top + rect.height / 2,
                ['#ffd700', '#00ffff'],
                35,
                6
            );
            context.scheduleRoundTask(() => cell.classList.remove('comeback-highlight'), timings.comebackHighlight);
        }
        return true;
    }

    function findThreatLines(gameState, targetPlayer) {
        const size = gameState.settings.boardSize;
        const lineLength = gameState.settings.requiredToWin;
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
                        if (gameState.round.board[cellIndex] === targetPlayer) playerCount++;
                        else if (gameState.round.board[cellIndex] === '') emptyCells.push(cellIndex);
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
        const { gameState, isSpecialCell, showSpecialEffectIndicator } = context;
        if (!gameState.settings.comebackEnabled) return;
        const scoreGap = Math.abs(gameState.scores.player - gameState.scores.computer);
        if (scoreGap === 0 || Math.random() > (scoreGap === 1 ? comeback.onePointGapChance : comeback.largerGapChance))
            return;
        const size = gameState.settings.boardSize,
            center = (size - 1) / 2,
            freeCells = [];
        for (let i = 0; i < size * size; i++) {
            if (gameState.round.board[i] === '' && !isSpecialCell(i)) {
                freeCells.push({ index: i, distance: Math.hypot(Math.floor(i / size) - center, (i % size) - center) });
            }
        }
        if (freeCells.length === 0) return;
        freeCells.sort((a, b) => a.distance - b.distance);
        const centerCandidates = freeCells.slice(0, comeback.centerCandidates);
        const chosenIndex = centerCandidates.at(Math.floor(Math.random() * centerCandidates.length)).index;
        const type = Math.random() < comeback.crossChance ? 'cross' : 'diagonal';
        if (spawnDynamicSpecialField(context, type, chosenIndex)) {
            gameState.round.lastTriggeredIndex = chosenIndex;
            showSpecialEffectIndicator(
                type,
                TicTacLanguage.text`Comeback-Hilfe: ${type === 'cross' ? TicTacLanguage.text('Kreuzfeld (➕)') : TicTacLanguage.text('Diagonalfeld (✖️)')} gespawnt!`,
                timings.comebackStartIndicator
            );
        }
    }

    function trySpawnComebackField(context) {
        const { gameState, isSpecialCell, getNeighborIndices, showSpecialEffectIndicator } = context;
        if (!gameState.settings.comebackEnabled) return;
        const fillRatio = gameState.round.board.filter((symbol) => symbol !== '').length / gameState.round.board.length;

        if (!gameState.round.comeback.emergencySpawned && gameState.scores.player !== gameState.scores.computer) {
            const leader =
                gameState.scores.player > gameState.scores.computer
                    ? gameState.settings.playMode === 'computer'
                        ? gameState.settings.playerSymbol
                        : 'X'
                    : gameState.settings.playMode === 'computer'
                      ? gameState.settings.computerSymbol
                      : 'O';
            const threats = findThreatLines(gameState, leader);
            if (threats.length > 0 && Math.random() < comeback.emergencyChance) {
                const threat = threats.at(0),
                    availableNeighbors = [];
                threat.lineCells.forEach((cellIndex) =>
                    getNeighborIndices(cellIndex).forEach((neighborIndex) => {
                        if (
                            gameState.round.board[neighborIndex] === '' &&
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
                    gameState.round.lastTriggeredIndex = targetIndex;
                    gameState.round.comeback.emergencySpawned = true;
                    showSpecialEffectIndicator(
                        'bomb',
                        TicTacLanguage.text('Comeback-Notbremse: Bombenfeld (💣) erschienen!'),
                        timings.comebackIndicator
                    );
                    return;
                }
            }
        }

        if (
            !gameState.round.comeback.midMatchSpawned &&
            gameState.scores.player === gameState.scores.computer &&
            fillRatio >= comeback.minFill &&
            fillRatio <= comeback.maxFill
        ) {
            const allThreats = findThreatLines(gameState, 'X').concat(findThreatLines(gameState, 'O'));
            if (allThreats.length > 0 && Math.random() < comeback.midMatchChance) {
                const chosenThreat = allThreats.at(Math.floor(Math.random() * allThreats.length));
                const type = Math.random() < comeback.shieldChance ? 'shield' : 'wild';
                if (spawnDynamicSpecialField(context, type, chosenThreat.emptyIndex)) {
                    gameState.round.lastTriggeredIndex = chosenThreat.emptyIndex;
                    gameState.round.comeback.midMatchSpawned = true;
                    showSpecialEffectIndicator(
                        type,
                        TicTacLanguage.text`Gleichstands-Twist: ${type === 'shield' ? TicTacLanguage.text('Schildfeld (🛡️)') : TicTacLanguage.text('Übernahme-Joker (🃏)')} erschienen!`,
                        timings.comebackIndicator
                    );
                }
            }
        }
    }

    return { findThreatLines, trySpawnRoundStartField, trySpawnComebackField };
})();
