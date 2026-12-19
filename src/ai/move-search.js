/* global TicTacBoardGeometry, TicTacFieldPreview, TicTacConfig */
/* exported TicTacMoveSearch */

const TicTacMoveSearch = (() => {
    const config = TicTacConfig.ai;
    const timeout = Symbol('search deadline');

    // Zwei offene Linien mit demselben Zielfeld lassen sich mit einem einzigen Zug schließen.
    function evaluate(board, position, computerNext, depth) {
        const { lines, computer, human, weights } = position;
        let score = 0;
        let computerTarget = -1,
            humanTarget = -1;
        let computerFork = false,
            humanFork = false;
        let computerWon = false,
            humanWon = false;
        for (const line of lines) {
            let own = 0,
                opponent = 0,
                empty = -1;
            for (const index of line) {
                if (board[index] === computer) own++;
                else if (board[index] === human) opponent++;
                else empty = index;
            }
            if (own && opponent) continue;
            if (own === line.length) computerWon = true;
            else if (opponent === line.length) humanWon = true;
            else if (own) {
                score += weights[own];
                if (own === line.length - 1) {
                    if (computerTarget !== -1 && computerTarget !== empty) computerFork = true;
                    computerTarget = empty;
                }
            } else if (opponent) {
                score -= weights[opponent] * config.opponentThreatMultiplier;
                if (opponent === line.length - 1) {
                    if (humanTarget !== -1 && humanTarget !== empty) humanFork = true;
                    humanTarget = empty;
                }
            }
        }
        const win = config.winScore - depth * config.depthPenalty;
        // Bei zwei Siegern nach Shift hat wie im Spiel der auslösende Spieler Vorrang.
        if (computerWon || humanWon) return { resolved: true, score: computerWon ? win : -win };
        if (!board.includes('')) return { resolved: true, score: 0 };
        const immediate = computerNext ? computerTarget : humanTarget;
        if (immediate !== -1) return { resolved: true, score: (computerNext ? 1 : -1) * (win - config.depthPenalty) };
        if (computerNext ? humanFork : computerFork) {
            return { resolved: true, score: (computerNext ? -1 : 1) * (win - 2 * config.depthPenalty) };
        }
        return { resolved: false, score };
    }

    function search(board, position, depth, computerNext, alpha, beta) {
        if (
            position.timed &&
            (position.nodes >= config.nodeLimit ||
                (position.nodes % config.clockInterval === 0 && position.now() >= position.deadline))
        )
            throw timeout;
        position.nodes++;
        const result = evaluate(board, position, computerNext, depth);
        if (result.resolved || depth >= position.limit) return result.score;

        const key = depth + ':' + computerNext + ':' + board.join('.');
        const cached = position.cache.get(key);
        const originalAlpha = alpha,
            originalBeta = beta;
        if (cached) {
            if (cached.flag === 'exact') return cached.value;
            if (cached.flag === 'lower') alpha = Math.max(alpha, cached.value);
            else beta = Math.min(beta, cached.value);
            if (alpha >= beta) return cached.value;
        }
        let best = computerNext ? -Infinity : Infinity;
        for (const index of position.order) {
            if (board[index]) continue;
            board[index] = computerNext ? position.computer : position.human;
            let value;
            try {
                value = search(board, position, depth + 1, !computerNext, alpha, beta);
            } finally {
                board[index] = '';
            }
            if (computerNext) {
                best = Math.max(best, value);
                alpha = Math.max(alpha, best);
            } else {
                best = Math.min(best, value);
                beta = Math.min(beta, best);
            }
            if (beta <= alpha) break;
        }
        const flag = best <= originalAlpha ? 'upper' : best >= originalBeta ? 'lower' : 'exact';
        position.cache.set(key, { value: best, flag });
        return best;
    }

    function createPosition(settings, now) {
        const { boardSize: size, requiredToWin } = settings;
        const center = (size - 1) / 2;
        const distance = (i) => Math.abs(Math.floor(i / size) - center) + Math.abs((i % size) - center);
        const order = Array.from({ length: size * size }, (_, i) => i).sort((a, b) => distance(a) - distance(b));
        return {
            computer: settings.computerSymbol,
            human: settings.playerSymbol,
            order,
            distance,
            lines: TicTacBoardGeometry.winningLines(size, requiredToWin),
            weights: Array.from({ length: requiredToWin }, (_, n) => config.ownLineBase ** n),
            nodes: 0,
            cache: new Map(),
            limit: 1,
            timed: false,
            now,
            deadline: now() + config.searchBudgetMs
        };
    }

    function rankMoves(moves, position) {
        let highest = -Infinity,
            index = -1;
        for (const move of moves) {
            let score = move.bonus;
            for (const { board, probability } of move.branches) {
                score += probability * search(board, position, 1, move.extraTurn, -Infinity, Infinity);
            }
            if (score > highest) {
                highest = score;
                index = move.index;
            }
        }
        return index;
    }

    /**
     * Die erste Bewertung umfasst immer alle Züge. Abgebrochene Vertiefungen werden verworfen.
     * @param {GameState} state
     * @param {number[]} [learned] Gelernte Werte pro Feld.
     * @param {() => number} [now] Monotone Zeit in Millisekunden.
     * @returns {{index:number, depth:number, nodes:number, interrupted:boolean}}
     */
    function analyze(state, learned = [], now = () => performance.now()) {
        const size = state.settings.boardSize;
        const position = createPosition(state.settings, now);
        const moves = [];
        for (const index of position.order) {
            if (state.round.board[index]) continue;
            const move = TicTacFieldPreview.preview(state, index);
            move.index = index;
            move.bonus +=
                (learned[index] ?? 0) * config.adaptiveBonusMultiplier -
                position.distance(index) * config.centerDistancePenalty;
            moves.push(move);
        }
        if (!moves.length) return { index: -1, depth: 0, nodes: 0, interrupted: false };
        // Das klassische 3×3 bleibt unabhängig von der Geschwindigkeit des Geräts exakt.
        const exact = size === 3 && moves.every((move) => !move.extraTurn && move.branches.length === 1);
        let index = -1,
            depth = 0,
            interrupted = false;
        const maxDepth = config.depthLimit[size];
        for (let limit = exact ? maxDepth : 1; limit <= maxDepth; limit++) {
            position.limit = limit;
            position.cache.clear();
            position.timed = !exact && limit > 1;
            try {
                if (position.timed && now() >= position.deadline) throw timeout;
                index = rankMoves(moves, position);
                depth = limit;
            } catch (error) {
                if (error !== timeout) throw error;
                interrupted = true;
                break;
            }
        }
        return { index, depth, nodes: position.nodes, interrupted };
    }

    return Object.freeze({ analyze });
})();
