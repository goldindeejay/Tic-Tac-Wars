/* global TicTacConfig, TicTacFieldRegistry */
/* exported TicTacAI */

const TicTacAI = (() => {
    const AI_MEMORY_KEY = 'tictacwars_ai_memory_v2';
    const aiConfig = TicTacConfig.ai;
    let memory = {};
    let roundMoveKeys = [];

    try {
        const saved = JSON.parse(localStorage.getItem(AI_MEMORY_KEY));
        if (saved && typeof saved === 'object') memory = saved;
    } catch {
        // Bei ungültigen oder gesperrten Speicherdaten beginnt die KI mit leerem Gedächtnis.
    }

    function saveMemory() {
        try {
            const keys = Object.keys(memory);
            if (keys.length > aiConfig.memoryLimit)
                keys.slice(0, keys.length - aiConfig.memoryLimit).forEach((k) => delete memory[k]);
            localStorage.setItem(AI_MEMORY_KEY, JSON.stringify(memory));
        } catch {
            // Bei gesperrtem oder vollem Speicher bleibt das Gelernte in dieser Sitzung erhalten.
        }
    }

    // Reihenfolge und Namen sind Teil des gespeicherten v2-Schlüssels.
    function createMoveMemoryKey({ settings, round }, index) {
        const fields = { enabled: settings.specialFieldsEnabled };
        for (const { type } of TicTacFieldRegistry.selectable)
            fields[type + 'Enabled'] = settings.enabledTypes.includes(type);
        for (const { type } of TicTacFieldRegistry.all) fields[type + 'Fields'] = round.specialFields[type];
        const { extraTurn, shields } = round.activeSpecialEffects;
        const effects = {
            extraTurn,
            ...(shields.length ? { shields } : { shield: null, shieldOwner: null }),
            swapMode: Boolean(round.swap),
            swapFirstCell: round.swap?.source ?? null
        };
        const comeback = {
            enabled: settings.comebackEnabled,
            playerAdvantage: null,
            advantageLevel: 0,
            ...round.comeback
        };
        return JSON.stringify([
            settings.boardSize,
            settings.requiredToWin,
            settings.computerSymbol,
            round.board,
            fields,
            effects,
            comeback,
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
        } catch {
            // Das Gedächtnis dieser Sitzung ist auch bei gesperrtem Speicher geleert.
        }
    }

    function chooseRandomMove(board) {
        const available = [];
        for (let i = 0; i < board.length; i++) if (board[i] === '') available.push(i);
        return available.length === 0 ? -1 : available.at(Math.floor(Math.random() * available.length));
    }

    function findWinningMove(gameState, player, hasWinningLine) {
        for (let i = 0; i < gameState.round.board.length; i++) {
            if (gameState.round.board[i] === '') {
                gameState.round.board[i] = player;
                const won = hasWinningLine(player);
                gameState.round.board[i] = '';
                if (won) return i;
            }
        }
        return -1;
    }

    function evaluateBoardHeuristic(gameState) {
        const size = gameState.settings.boardSize,
            lineLength = gameState.settings.requiredToWin;
        const ai = gameState.settings.computerSymbol,
            human = gameState.settings.playerSymbol;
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
                        const symbol = gameState.round.board[(row + i * rowStep) * size + (column + i * columnStep)];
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
        const key = JSON.stringify([isMaximizing, depth, gameState.round.board]);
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
        if (result === gameState.settings.computerSymbol) return aiConfig.winScore - depth * aiConfig.depthPenalty;
        if (result === gameState.settings.playerSymbol) return -aiConfig.winScore + depth * aiConfig.depthPenalty;
        if (result === 'Tie') return 0;
        if (depth >= maxDepth) return evaluateBoardHeuristic(gameState);

        const center = Math.floor(gameState.round.board.length / 2);
        const candidates = [];
        for (let i = 0; i < gameState.round.board.length; i++) {
            if (gameState.round.board[i] === '') candidates.push(i);
        }
        candidates.sort((a, b) => Math.abs(a - center) - Math.abs(b - center));

        if (isMaximizing) {
            let best = -Infinity;
            for (let k = 0; k < candidates.length; k++) {
                const i = candidates.at(k);
                gameState.round.board[i] = gameState.settings.computerSymbol;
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
                gameState.round.board[i] = '';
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
                gameState.round.board[i] = gameState.settings.playerSymbol;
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
                gameState.round.board[i] = '';
                if (branchScore < best) best = branchScore;
                if (best < beta) beta = best;
                if (beta <= alpha) break;
            }
            store(best);
            return best;
        }
    }

    function findBestMove(gameState, getRoundResult, hasWinningLine) {
        const winningMove = findWinningMove(gameState, gameState.settings.computerSymbol, hasWinningLine);
        if (winningMove !== -1) return winningMove;

        const blockingMove = findWinningMove(gameState, gameState.settings.playerSymbol, hasWinningLine);
        if (blockingMove !== -1) return blockingMove;

        const maxDepth =
            gameState.settings.boardSize === 3
                ? aiConfig.depth3x3
                : gameState.settings.boardSize === 5
                  ? aiConfig.depth5x5
                  : aiConfig.depth7x7;
        const scoreCache = new Map();
        const center = Math.floor(gameState.round.board.length / 2);
        let bestScore = -Infinity;
        let chosenMove = -1;

        for (let i = 0; i < gameState.round.board.length; i++) {
            if (gameState.round.board[i] === '') {
                gameState.round.board[i] = gameState.settings.computerSymbol;
                let score = alphaBeta(gameState, getRoundResult, 1, maxDepth, -Infinity, Infinity, false, scoreCache);
                gameState.round.board[i] = '';

                score -= Math.abs(i - center) * aiConfig.centerDistancePenalty;
                if (TicTacFieldRegistry.findAt(gameState.round.specialFields, i)) score += aiConfig.specialFieldBonus;
                if (gameState.settings.difficulty === 'adaptive')
                    score += getLearnedBonus(gameState, i) * aiConfig.adaptiveBonusMultiplier;

                if (score > bestScore) {
                    bestScore = score;
                    chosenMove = i;
                }
            }
        }
        return chosenMove !== -1 ? chosenMove : chooseRandomMove(gameState.round.board);
    }

    /**
     * Die Suche belegt leere Felder vorübergehend. Beide Rückrufe müssen das aktuelle Brett
     * ohne Nebenwirkungen auswerten. Nur die adaptive KI merkt sich den gewählten Zug.
     * @param {GameState} gameState
     * @param {() => (PlayerSymbol|'Tie'|'')} getRoundResult
     * @param {(player: PlayerSymbol) => boolean} hasWinningLine
     * @returns {number} Freier Feldindex oder -1 bei vollem Brett.
     */
    function chooseMove(gameState, getRoundResult, hasWinningLine) {
        let chosenMove;
        switch (gameState.settings.difficulty) {
            case 'easy':
                chosenMove = chooseRandomMove(gameState.round.board);
                break;
            case 'middle':
                chosenMove =
                    Math.random() < TicTacConfig.probabilities.mediumRandomMove
                        ? chooseRandomMove(gameState.round.board)
                        : findBestMove(gameState, getRoundResult, hasWinningLine);
                break;
            case 'adaptive':
            case 'hard':
            default:
                chosenMove = findBestMove(gameState, getRoundResult, hasWinningLine);
                break;
        }
        if (gameState.settings.difficulty === 'adaptive') recordMove(gameState, chosenMove);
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
