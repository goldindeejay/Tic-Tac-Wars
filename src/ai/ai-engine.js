/* global TicTacConfig, TicTacFieldRegistry, TicTacMoveSearch */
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
        if (!Number.isFinite(learnedScore)) return 0;
        return Math.max(aiConfig.minMemoryScore, Math.min(aiConfig.maxMemoryScore, learnedScore));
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

    function findBestMove(gameState) {
        const learned =
            gameState.settings.difficulty === 'adaptive'
                ? gameState.round.board.map((symbol, index) => (symbol ? 0 : getLearnedBonus(gameState, index)))
                : [];
        return TicTacMoveSearch.analyze(gameState, learned).index;
    }

    /**
     * Nur die adaptive KI merkt sich den gewählten Zug.
     * @param {GameState} gameState
     * @returns {number} Freier Feldindex oder -1 bei vollem Brett.
     */
    function chooseMove(gameState) {
        const difficulty = gameState.settings.difficulty;
        const random =
            difficulty === 'easy' ||
            (difficulty === 'middle' && Math.random() < TicTacConfig.probabilities.mediumRandomMove);
        const chosenMove = random ? chooseRandomMove(gameState.round.board) : findBestMove(gameState);
        if (difficulty === 'adaptive') recordMove(gameState, chosenMove);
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
