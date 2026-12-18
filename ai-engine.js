const TicTacAI = (() => {
    const STORAGE_KEY_AI = 'tictacwars_ai_memory_v2';
    const config = TicTacConfig.ai;
    let memory = {};
    let currentEpisode = new Array();

    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY_AI));
        if (saved && typeof saved === 'object') memory = saved;
    } catch (_) {}

    function saveMemory() {
        try {
            const keys = Object.keys(memory);
            if (keys.length > config.memoryLimit)
                keys.slice(0, keys.length - config.memoryLimit).forEach((k) => delete memory[k]);
            localStorage.setItem(STORAGE_KEY_AI, JSON.stringify(memory));
        } catch (_) {}
    }

    function getStateKey(gameState, index) {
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
        const val = memory[getStateKey(gameState, index)];
        return typeof val === 'number' ? val : 0;
    }

    function recordMove(gameState, index) {
        if (index >= 0) currentEpisode.push(getStateKey(gameState, index));
    }

    function learnFromOutcome(outcome) {
        if (currentEpisode.length === 0) return 0;
        const delta =
            outcome === 'ai_win'
                ? config.adaptiveWinDelta
                : outcome === 'ai_loss'
                  ? config.adaptiveLossDelta
                  : config.adaptiveTieDelta;
        const count = currentEpisode.length;
        currentEpisode.forEach((key, step) => {
            const weight = (step + 1) / count;
            const prev = typeof memory[key] === 'number' ? memory[key] : 0;
            memory[key] = Math.max(
                config.minMemoryScore,
                Math.min(config.maxMemoryScore, Number((prev + delta * weight).toFixed(config.memoryPrecision)))
            );
        });
        currentEpisode = new Array();
        saveMemory();
        return count;
    }

    function resetEpisode() {
        currentEpisode = new Array();
    }

    function clearMemory() {
        memory = {};
        currentEpisode = new Array();
        try {
            localStorage.removeItem(STORAGE_KEY_AI);
        } catch (_) {}
    }

    function getRandomMove(board) {
        const available = new Array();
        for (let i = 0; i < board.length; i++) if (board[i] === '') available.push(i);
        return available.length === 0 ? -1 : available.at(Math.floor(Math.random() * available.length));
    }

    function isAnySpecial(gameState, idx) {
        const sf = gameState.specialFields;
        if (!sf || !sf.enabled) return false;
        return (
            (sf.cornerFields && sf.cornerFields.includes(idx)) ||
            (sf.bombFields && sf.bombFields.includes(idx)) ||
            (sf.shieldFields && sf.shieldFields.includes(idx)) ||
            (sf.swapFields && sf.swapFields.includes(idx)) ||
            (sf.wildFields && sf.wildFields.includes(idx)) ||
            (sf.crossFields && sf.crossFields.includes(idx)) ||
            (sf.diagonalFields && sf.diagonalFields.includes(idx)) ||
            (sf.shiftFields && sf.shiftFields.includes(idx)) ||
            (sf.mirrorFields && sf.mirrorFields.includes(idx))
        );
    }

    function findWinningMove(gameState, player, checkWinnerForPlayer) {
        for (let i = 0; i < gameState.board.length; i++) {
            if (gameState.board[i] === '') {
                gameState.board[i] = player;
                const won = checkWinnerForPlayer(player);
                gameState.board[i] = '';
                if (won) return i;
            }
        }
        return -1;
    }

    function evaluateBoardHeuristic(gameState) {
        const size = gameState.boardSize,
            req = gameState.requiredToWin;
        const ai = gameState.computerSymbol,
            human = gameState.playerSymbol;
        const dirs = [new Array(0, 1), new Array(1, 0), new Array(1, 1), [1, -1]];
        let total = 0;

        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                for (let d = 0; d < dirs.length; d++) {
                    const dr = dirs.at(d).at(0),
                        dc = dirs.at(d).at(1);
                    const endR = r + (req - 1) * dr,
                        endC = c + (req - 1) * dc;
                    if (endR < 0 || endR >= size || endC < 0 || endC >= size) continue;
                    let aiCount = 0,
                        humanCount = 0;
                    for (let i = 0; i < req; i++) {
                        const val = gameState.board[(r + i * dr) * size + (c + i * dc)];
                        if (val === ai) aiCount++;
                        else if (val === human) humanCount++;
                    }
                    if (aiCount > 0 && humanCount === 0) total += Math.pow(config.ownLineBase, aiCount);
                    else if (humanCount > 0 && aiCount === 0)
                        total -= Math.pow(config.ownLineBase, humanCount) * config.opponentThreatMultiplier;
                }
            }
        }
        return total;
    }

    function alphaBeta(gameState, checkWinner, depth, maxDepth, alpha, beta, isMaximizing, memo) {
        const key = JSON.stringify([isMaximizing, depth, gameState.board]);
        const originalAlpha = alpha,
            originalBeta = beta;
        const cached = memo.get(key);
        if (cached) {
            if (cached.flag === 'exact') return cached.value;
            if (cached.flag === 'lower') alpha = Math.max(alpha, cached.value);
            else if (cached.flag === 'upper') beta = Math.min(beta, cached.value);
            if (alpha >= beta) return cached.value;
        }
        // A pruned search yields a bound, not necessarily an exact score.
        const store = (value) =>
            memo.set(key, {
                value,
                flag: value <= originalAlpha ? 'upper' : value >= originalBeta ? 'lower' : 'exact'
            });

        const result = checkWinner();
        if (result === gameState.computerSymbol) return config.winScore - depth * config.depthPenalty;
        if (result === gameState.playerSymbol) return -config.winScore + depth * config.depthPenalty;
        if (result === 'Tie') return 0;
        if (depth >= maxDepth) return evaluateBoardHeuristic(gameState);

        const center = Math.floor(gameState.board.length / 2);
        const candidates = new Array();
        for (let i = 0; i < gameState.board.length; i++) {
            if (gameState.board[i] === '') candidates.push(i);
        }
        candidates.sort((a, b) => Math.abs(a - center) - Math.abs(b - center));

        if (isMaximizing) {
            let best = -Infinity;
            for (let k = 0; k < candidates.length; k++) {
                const i = candidates.at(k);
                gameState.board[i] = gameState.computerSymbol;
                const val = alphaBeta(gameState, checkWinner, depth + 1, maxDepth, alpha, beta, false, memo);
                gameState.board[i] = '';
                if (val > best) best = val;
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
                const val = alphaBeta(gameState, checkWinner, depth + 1, maxDepth, alpha, beta, true, memo);
                gameState.board[i] = '';
                if (val < best) best = val;
                if (best < beta) beta = best;
                if (beta <= alpha) break;
            }
            store(best);
            return best;
        }
    }

    function bestMove(gameState, checkWinner, checkWinnerForPlayer) {
        const directWin = findWinningMove(gameState, gameState.computerSymbol, checkWinnerForPlayer);
        if (directWin !== -1) return directWin;

        const blockMove = findWinningMove(gameState, gameState.playerSymbol, checkWinnerForPlayer);
        if (blockMove !== -1) return blockMove;

        const maxDepth =
            gameState.boardSize === 3 ? config.depth3x3 : gameState.boardSize === 5 ? config.depth5x5 : config.depth7x7;
        const memo = new Map();
        const center = Math.floor(gameState.board.length / 2);
        let bestScore = -Infinity;
        let chosenMove = -1;

        for (let i = 0; i < gameState.board.length; i++) {
            if (gameState.board[i] === '') {
                gameState.board[i] = gameState.computerSymbol;
                let score = alphaBeta(gameState, checkWinner, 1, maxDepth, -Infinity, Infinity, false, memo);
                gameState.board[i] = '';

                score -= Math.abs(i - center) * config.centerDistancePenalty;
                if (isAnySpecial(gameState, i)) score += config.specialFieldBonus;
                if (gameState.difficulty === 'adaptive')
                    score += getLearnedBonus(gameState, i) * config.adaptiveBonusMultiplier;

                if (score > bestScore) {
                    bestScore = score;
                    chosenMove = i;
                }
            }
        }
        return chosenMove !== -1 ? chosenMove : getRandomMove(gameState.board);
    }

    function chooseMove(gameState, checkWinner, checkWinnerForPlayer) {
        let chosen;
        switch (gameState.difficulty) {
            case 'easy':
                chosen = getRandomMove(gameState.board);
                break;
            case 'middle':
                chosen =
                    Math.random() < TicTacConfig.probabilities.mediumRandomMove
                        ? getRandomMove(gameState.board)
                        : bestMove(gameState, checkWinner, checkWinnerForPlayer);
                break;
            case 'adaptive':
            case 'hard':
            default:
                chosen = bestMove(gameState, checkWinner, checkWinnerForPlayer);
                break;
        }
        if (gameState.difficulty === 'adaptive') recordMove(gameState, chosen);
        return chosen;
    }

    return {
        chooseMove,
        getRandomMove,
        bestMove,
        learnFromOutcome,
        resetEpisode,
        clearMemory,
        getMemorySize: () => Object.keys(memory).length
    };
})();
