/* global TicTacBoardGeometry, TicTacFieldRegistry, TicTacConfig */
/* exported TicTacFieldPreview */

const TicTacFieldPreview = (() => {
    const { ai, probabilities } = TicTacConfig;

    // Beim Joker dienen die Zweiggewichte als Wahrscheinlichkeiten, beim Tausch entscheidet die Suche.
    function targetBranches(board, index, targets, chance, swap) {
        if (!targets.length) return [{ board, probability: 1 }];
        const branches = targets.map((target) => {
            const changed = board.slice();
            if (swap) changed[index] = board[target];
            changed[target] = board[index];
            return { board: changed, target, probability: chance / targets.length };
        });
        if (chance < 1) branches.push({ board, probability: 1 - chance });
        return branches;
    }

    /**
     * Bewertet den ersten Zug ohne Zufallsaufrufe und ohne das echte Brett zu verändern.
     * @param {GameState} state
     * @param {number} index Freies Feld
     * @returns {{branches: {board:string[],probability:number}[], bonus:number, extraTurn:boolean}}
     */
    function preview({ round, settings }, index) {
        const { boardSize: size, computerSymbol: computer, playerSymbol: human } = settings;
        const board = round.board.slice();
        board[index] = computer;
        const move = { index, branches: [{ board, probability: 1 }], bonus: 0, extraTurn: false };
        const field = TicTacFieldRegistry.findAt(round.specialFields, index);
        if (!field) return move;
        const { shields, extraTurn } = round.activeSpecialEffects;
        move.counter = field.counterable && shields.find((shield) => shield.owner === human && shield.counterAvailable);
        if (move.counter) {
            move.bonus = ai.counterUsedBonus;
            return move;
        }
        const protectedCell = (i) => shields.some((shield) => shield.cellIndex === i);
        const blocked = (i) => protectedCell(i) || round.specialFields.shield.includes(i);
        const available = (i) => !board[i] && !protectedCell(i) && !TicTacFieldRegistry.findAt(round.specialFields, i);
        const changed = board.slice();
        let chance;
        switch (field.type) {
            case 'corner':
                move.extraTurn = !extraTurn;
                if (move.extraTurn) move.bonus = ai.extraTurnBonus;
                return move;
            case 'shield':
                move.shield = true;
                move.bonus = ai.shieldBonus;
                return move;
            case 'swap':
            case 'wild': {
                const targets = [];
                board.forEach((symbol, i) => {
                    if (symbol === human && !blocked(i)) targets.push(i);
                });
                const swap = field.type === 'swap';
                move.choice = swap && targets.length > 0;
                move.branches = targetBranches(board, index, targets, swap ? 1 : probabilities.wildTrigger, swap);
                return move;
            }
            case 'bomb':
                chance = probabilities.bombTrigger;
                for (const i of TicTacBoardGeometry.getNeighborIndices(size, index)) {
                    if (!protectedCell(i)) changed[i] = '';
                }
                break;
            case 'cross':
            case 'diagonal':
                chance = probabilities.directionalTrigger;
                for (const target of TicTacBoardGeometry.plan(field.type, size, index, available))
                    changed[target.index] = computer;
                break;
            case 'mirror': {
                const target = board.length - 1 - index;
                if (!available(target)) return move;
                chance = probabilities.mirrorTrigger;
                changed[target] = computer;
                break;
            }
            case 'shift': {
                chance = probabilities.shiftTrigger;
                const row = TicTacBoardGeometry.shiftedRow(board, size, index, blocked);
                changed.splice(index - (index % size), size, ...row);
                break;
            }
            default:
                throw new Error('Unbekannter Feldtyp: ' + field.type);
        }
        if (changed.some((symbol, i) => symbol !== board[i])) {
            move.branches = [
                { board: changed, probability: chance },
                { board, probability: 1 - chance }
            ];
        }
        return move;
    }

    // Nur der eigentliche Zug verbraucht sein Feld. Auch nach einer Verschiebung
    // bleiben überrollte Felder verbraucht. Die Vorschau verändert die Runde nie.
    function nextState({ round, settings }, move, board) {
        const { computerSymbol, playerSymbol } = settings;
        const specialFields = {};
        for (const [type, indices] of Object.entries(round.specialFields)) {
            specialFields[type] = indices.filter((i) => i !== move.index && !board[i]);
        }
        const shields = round.activeSpecialEffects.shields.map((shield) =>
            shield === move.counter ? { ...shield, counterAvailable: false } : shield
        );
        if (move.shield) shields.push({ owner: computerSymbol, cellIndex: move.index, counterAvailable: true });
        const next = move.extraTurn
            ? settings
            : { ...settings, computerSymbol: playerSymbol, playerSymbol: computerSymbol };
        return {
            settings: next,
            round: {
                board,
                specialFields,
                currentPlayer: next.computerSymbol,
                activeSpecialEffects: { extraTurn: move.extraTurn, shields }
            }
        };
    }

    return Object.freeze({ preview, nextState });
})();
