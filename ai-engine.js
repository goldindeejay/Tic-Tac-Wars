const TicTacAI = (() => {
    const AI_MEMORY_KEY = 'tictacwars_ai_memory_v2';
    const aiConfig = TicTacConfig.ai;
    let memory = {};
    let roundMoveKeys = [];

    try {
        const saved = JSON.parse(localStorage.getItem(AI_MEMORY_KEY));
        if (saved && typeof saved === 'object') memory = saved;
    } catch (_) {}

    function saveMemory() {
        try {
            const keys = Object.keys(memory);
            if (keys.length > aiConfig.memoryLimit)
                keys.slice(0, keys.length - aiConfig.memoryLimit).forEach((k) => delete memory[k]);
            localStorage.setItem(AI_MEMORY_KEY, JSON.stringify(memory));
        } catch (_) {}
    }

    function createMoveMemoryKey(gameState, index) {
        return JSON.stringify([
            gameState.boardSize,
            gameState.requiredToWin,
            gameState.computerSymbol,
            gameState.board,
            gameState.specialFields || null,
            gameState.activeSpecialEffects || null,
            gameState.comebackMechanism || null,
            index
        ]);
    }

    function getLearnedBonus(gameState, index) {
        const learnedScore = memory[createMoveMemoryKey(gameState, index)];
        return typeof learnedScore === 'number' ? learnedScore : 0;
    }

    function recordMove(gameState, index) {
        if (index >= 0) roundMoveKeys.push(createMoveMemoryKey(gameState, index));
    }

    function learnFromOutcome(outcome) {
        if (roundMoveKeys.length === 0) return 0;
        const delta =
            outcome === 'ai_win'
                ? aiConfig.adaptiveWinDelta
                : outcome === 'ai_loss'
                  ? aiConfig.adaptiveLossDelta
                  : aiConfig.adaptiveTieDelta;
        const count = roundMoveKeys.length;
        roundMoveKeys.forEach((key, step) => {
            const weight = (step + 1) / count;
            const previousScore = typeof memory[key] === 'number' ? memory[key] : 0;
            memory[key] = Math.max(
                aiConfig.minMemoryScore,
                Math.min(
                    aiConfig.maxMemoryScore,
                    Number((previousScore + delta * weight).toFixed(aiConfig.memoryPrecision))
                )
            );
        });
        roundMoveKeys = [];
        saveMemory();
        return count;
    }

    function clearRoundMoves() {
        roundMoveKeys = [];
    }

    function clearMemory() {
        memory = {};
        roundMoveKeys = [];
        try {
            localStorage.removeItem(AI_MEMORY_KEY);
        } catch (_) {}
    }

    function chooseRandomMove(board) {
        const available = [];
        for (let i = 0; i < board.length; i++) if (board[i] === '') available.push(i);
        return available.length === 0 ? -1 : available.at(Math.floor(Math.random() * available.length));
    }

    function isSpecialMove(gameState, cellIndex) {
        const specialFields = gameState.specialFields;
        if (!specialFields || !specialFields.enabled) return false;
        return (
            (specialFields.cornerFields && specialFields.cornerFields.includes(cellIndex)) ||
            (specialFields.bombFields && specialFields.bombFields.includes(cellIndex)) ||
            (specialFields.shieldFields && specialFields.shieldFields.includes(cellIndex)) ||
            (specialFields.swapFields && specialFields.swapFields.includes(cellIndex)) ||
            (specialFields.wildFields && specialFields.wildFields.includes(cellIndex)) ||
            (specialFields.crossFields && specialFields.crossFields.includes(cellIndex)) ||
            (specialFields.diagonalFields && specialFields.diagonalFields.includes(cellIndex)) ||
            (specialFields.shiftFields && specialFields.shiftFields.includes(cellIndex)) ||
            (specialFields.mirrorFields && specialFields.mirrorFields.includes(cellIndex))
        );
    }

    function findWinningMove(gameState, player, hasWinningLine) {
        for (let i = 0; i < gameState.board.length; i++) {
            if (gameState.board[i] === '') {
                gameState.board[i] = player;
                const won = hasWinningLine(player);
                gameState.board[i] = '';
                if (won) return i;
            }
        }
        return -1;
    }

    function evaluateBoardHeuristic(gameState) {
        const size = gameState.boardSize,
            lineLength = gameState.requiredToWin;
        const ai = gameState.computerSymbol,
            human = gameState.playerSymbol;
        const directions = [new Array(0, 1), new Array(1, 0), new Array(1, 1), [1, -1]];
        let total = 0;

        for (let row = 0; row < size; row++) {
            for (let column = 0; column < size; column++) {
                for (let d = 0; d < directions.length; d++) {
                    const rowStep = directions.at(d).at(0),
                        columnStep = directions.at(d).at(1);
                    const endRow = row + (lineLength - 1) * rowStep,
                        endColumn = column + (lineLength - 1) * columnStep;
                    if (endRow < 0 || endRow >= size || endColumn < 0 || endColumn >= size) continue;
                    let aiCount = 0,
                        humanCount = 0;
                    for (let i = 0; i < lineLength; i++) {
                        const symbol = gameState.board[(row + i * rowStep) * size + (column + i * columnStep)];
                        if (symbol === ai) aiCount++;
                        else if (symbol === human) humanCount++;
                    }
                    if (aiCount > 0 && humanCount === 0) total += Math.pow(aiConfig.ownLineBase, aiCount);
                    else if (humanCount > 0 && aiCount === 0)
                        total -= Math.pow(aiConfig.ownLineBase, humanCount) * aiConfig.opponentThreatMultiplier;
                }
            }
        }
        return total;
    }

    function alphaBeta(gameState, getRoundResult, depth, maxDepth, alpha, beta, isMaximizing, scoreCache) {
        const key = JSON.stringify([isMaximizing, depth, gameState.board]);
        const originalAlpha = alpha,
            originalBeta = beta;
        const cached = scoreCache.get(key);
        if (cached) {
            if (cached.flag === 'exact') return cached.value;
            if (cached.flag === 'lower') alpha = Math.max(alpha, cached.value);
            else if (cached.flag === 'upper') beta = Math.min(beta, cached.value);
            if (alpha >= beta) return cached.value;
        }
        // A pruned search yields a bound, not necessarily an exact score.
        const store = (value) =>
            scoreCache.set(key, {
                value,
                flag: value <= originalAlpha ? 'upper' : value >= originalBeta ? 'lower' : 'exact'
            });

        const result = getRoundResult();
        if (result === gameState.computerSymbol) return aiConfig.winScore - depth * aiConfig.depthPenalty;
        if (result === gameState.playerSymbol) return -aiConfig.winScore + depth * aiConfig.depthPenalty;
        if (result === 'Tie') return 0;
        if (depth >= maxDepth) return evaluateBoardHeuristic(gameState);

        const center = Math.floor(gameState.board.length / 2);
        const candidates = [];
        for (let i = 0; i < gameState.board.length; i++) {
            if (gameState.board[i] === '') candidates.push(i);
        }
        candidates.sort((a, b) => Math.abs(a - center) - Math.abs(b - center));

        if (isMaximizing) {
            let best = -Infinity;
            for (let k = 0; k < candidates.length; k++) {
                const i = candidates.at(k);
                gameState.board[i] = gameState.computerSymbol;
                const branchScore = alphaBeta(
                    gameState,
                    getRoundResult,
                    depth + 1,
                    maxDepth,
                    alpha,
                    beta,
                    false,
                    scoreCache
                );
                gameState.board[i] = '';
                if (branchScore > best) best = branchScore;
                if (best > alpha) alpha = best;
                if (beta <= alpha) break;
            }
            store(best);
            return best;
        } else {
            let best = Infinity;
            for (let k = 0; k < candidates.length; k++) {
                const i = candidates.at(k);
                gameState.board[i] = gameState.playerSymbol;
                const branchScore = alphaBeta(
                    gameState,
                    getRoundResult,
                    depth + 1,
                    maxDepth,
                    alpha,
                    beta,
                    true,
                    scoreCache
                );
                gameState.board[i] = '';
                if (branchScore < best) best = branchScore;
                if (best < beta) beta = best;
                if (beta <= alpha) break;
            }
            store(best);
            return best;
        }
    }

    function findBestMove(gameState, getRoundResult, hasWinningLine) {
        const winningMove = findWinningMove(gameState, gameState.computerSymbol, hasWinningLine);
        if (winningMove !== -1) return winningMove;

        const blockingMove = findWinningMove(gameState, gameState.playerSymbol, hasWinningLine);
        if (blockingMove !== -1) return blockingMove;

        const maxDepth =
            gameState.boardSize === 3
                ? aiConfig.depth3x3
                : gameState.boardSize === 5
                  ? aiConfig.depth5x5
                  : aiConfig.depth7x7;
        const scoreCache = new Map();
        const center = Math.floor(gameState.board.length / 2);
        let bestScore = -Infinity;
        let chosenMove = -1;

        for (let i = 0; i < gameState.board.length; i++) {
            if (gameState.board[i] === '') {
                gameState.board[i] = gameState.computerSymbol;
                let score = alphaBeta(gameState, getRoundResult, 1, maxDepth, -Infinity, Infinity, false, scoreCache);
                gameState.board[i] = '';

                score -= Math.abs(i - center) * aiConfig.centerDistancePenalty;
                if (isSpecialMove(gameState, i)) score += aiConfig.specialFieldBonus;
                if (gameState.difficulty === 'adaptive')
                    score += getLearnedBonus(gameState, i) * aiConfig.adaptiveBonusMultiplier;

                if (score > bestScore) {
                    bestScore = score;
                    chosenMove = i;
                }
            }
        }
        return chosenMove !== -1 ? chosenMove : chooseRandomMove(gameState.board);
    }

    function chooseMove(gameState, getRoundResult, hasWinningLine) {
        let chosenMove;
        switch (gameState.difficulty) {
            case 'easy':
                chosenMove = chooseRandomMove(gameState.board);
                break;
            case 'middle':
                chosenMove =
                    Math.random() < TicTacConfig.probabilities.mediumRandomMove
                        ? chooseRandomMove(gameState.board)
                        : findBestMove(gameState, getRoundResult, hasWinningLine);
                break;
            case 'adaptive':
            case 'hard':
            default:
                chosenMove = findBestMove(gameState, getRoundResult, hasWinningLine);
                break;
        }
        if (gameState.difficulty === 'adaptive') recordMove(gameState, chosenMove);
        return chosenMove;
    }

    return {
        chooseMove,
        chooseRandomMove,
        findBestMove,
        learnFromOutcome,
        clearRoundMoves,
        clearMemory,
        getMemorySize: () => Object.keys(memory).length
    };
})();
