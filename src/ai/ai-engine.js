/* global TicTacConfig, TicTacFieldRegistry, TicTacMoveSearch */
/* exported TicTacAI */

const TicTacAI = (() => {
    const AI_MEMORY_KEY = 'tictacwars_ai_memory_v2';
    const aiConfig = TicTacConfig.ai;
    const FIELD_MEMORY_KEY = 'tictacwars_field_memory_v1';
    const swapPlans = new WeakMap();
    let fieldMemory = loadFieldMemory();
    function loadFieldMemory() {
        const result = {};
        try {
            const saved = JSON.parse(localStorage.getItem(FIELD_MEMORY_KEY));
            for (const { type } of TicTacFieldRegistry.all) {
                const value = saved?.[type];
                if (Number.isFinite(value) && Math.abs(value) <= aiConfig.fieldMemoryLimit) result[type] = value;
            }
        } catch {
            /* Neue Sitzung ohne gespeicherte Feldbewertungen. */
        }
        return result;
    }
    const fieldType = (state, index) => TicTacFieldRegistry.findAt(state.round.specialFields, index)?.type;
    let memory = loadMemory();
    let roundMoves = [];

    // Das v2-Format enthält pro Position einen JSON-Schlüssel und einen begrenzten Lernwert.
    function validMoveKey(key) {
        try {
            const data = JSON.parse(key);
            if (!Array.isArray(data) || data.length !== 8) return false;
            const [size, win, symbol, board, fields, effects, comeback, index] = data;
            return (
                [3, 5, 7].includes(size) &&
                win === size &&
                ['X', 'O'].includes(symbol) &&
                Array.isArray(board) &&
                board.length === size ** 2 &&
                board.every((mark) => ['', 'X', 'O'].includes(mark)) &&
                Number.isInteger(index) &&
                board[index] === '' &&
                [fields, effects, comeback].every(
                    (value) => value && typeof value === 'object' && !Array.isArray(value)
                )
            );
        } catch {
            return false;
        }
    }
    function loadMemory() {
        try {
            const saved = JSON.parse(localStorage.getItem(AI_MEMORY_KEY));
            if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
                return Object.fromEntries(
                    Object.entries(saved)
                        .filter(([key, score]) => Number.isFinite(score) && validMoveKey(key))
                        .slice(-aiConfig.memoryLimit)
                        .map(([key, score]) => [
                            key,
                            Math.max(aiConfig.minMemoryScore, Math.min(aiConfig.maxMemoryScore, score))
                        ])
                );
            }
        } catch {
            // Der Browser kann den Zugriff auf localStorage sperren.
        }
        return {};
    }
    function saveMemory() {
        try {
            const keys = Object.keys(memory);
            if (keys.length > aiConfig.memoryLimit)
                keys.slice(0, keys.length - aiConfig.memoryLimit).forEach((k) => delete memory[k]);
            localStorage.setItem(AI_MEMORY_KEY, JSON.stringify(memory));
            localStorage.setItem(FIELD_MEMORY_KEY, JSON.stringify(fieldMemory));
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
        if (!Number.isFinite(learnedScore)) return fieldMemory[fieldType(gameState, index)] ?? 0;
        return Math.max(aiConfig.minMemoryScore, Math.min(aiConfig.maxMemoryScore, learnedScore));
    }

    function recordMove(gameState, index) {
        if (index >= 0)
            roundMoves.push({ key: createMoveMemoryKey(gameState, index), type: fieldType(gameState, index) });
    }

    function learnFromOutcome(outcome) {
        if (roundMoves.length === 0) return 0;
        const delta =
            outcome === 'ai_win'
                ? aiConfig.adaptiveWinDelta
                : outcome === 'ai_loss'
                  ? aiConfig.adaptiveLossDelta
                  : aiConfig.adaptiveTieDelta;
        const count = roundMoves.length;
        roundMoves.forEach(({ key, type }, step) => {
            const weight = (step + 1) / count;
            // Leicht gewichtete Erfahrung fließt auch bei unbekannten Stellungen ein.
            if (type) {
                const old = fieldMemory[type] ?? 0;
                const updated = old + aiConfig.fieldLearningRate * (weight * delta - old);
                fieldMemory[type] = Math.max(-aiConfig.fieldMemoryLimit, Math.min(aiConfig.fieldMemoryLimit, updated));
            }
            const previousScore = typeof memory[key] === 'number' ? memory[key] : 0;
            memory[key] = Math.max(
                aiConfig.minMemoryScore,
                Math.min(
                    aiConfig.maxMemoryScore,
                    Number((previousScore + delta * weight).toFixed(aiConfig.memoryPrecision))
                )
            );
        });
        roundMoves = [];
        saveMemory();
        return count;
    }

    function clearRoundMoves() {
        roundMoves = [];
    }

    function clearMemory() {
        memory = {};
        fieldMemory = {};
        roundMoves = [];
        try {
            localStorage.removeItem(AI_MEMORY_KEY);
            localStorage.removeItem(FIELD_MEMORY_KEY);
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
        const plan = TicTacMoveSearch.analyze(gameState, learned);
        if (plan.target !== undefined) swapPlans.set(gameState.round, plan);
        return plan.index;
    }

    /**
     * Nur die adaptive KI merkt sich den gewählten Zug.
     * @param {GameState} gameState
     * @returns {number} Freier Feldindex oder -1 bei vollem Brett.
     */
    function chooseMove(gameState) {
        swapPlans.delete(gameState.round);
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
        chooseSwapTarget(state, source, targets) {
            const plan = swapPlans.get(state.round);
            if (plan?.index === source && targets.includes(plan.target)) return plan.target;
            return TicTacMoveSearch.chooseSwapTarget(state, source, targets);
        },
        chooseRandomMove,
        findBestMove,
        learnFromOutcome,
        clearRoundMoves,
        clearMemory,
        getMemorySize: () => Object.keys(memory).length
    };
})();
