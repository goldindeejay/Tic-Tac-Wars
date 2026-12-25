module.exports = function ({
    assert,
    createMatch,
    TicTacMoveSearch: search,
    TicTacFieldPreview: fields,
    TicTacConfig: config,
    TicTacAI: ai
}) {
    function position(size, own = [], opponent = [], specialFields = {}) {
        const types = Object.keys(specialFields);
        const state = createMatch({
            boardSize: size,
            difficulty: 'hard',
            specialFieldsEnabled: types.length > 0,
            enabledTypes: types
        });
        state.round.currentPlayer = 'O';
        for (const index of own) state.round.board[index] = 'O';
        for (const index of opponent) state.round.board[index] = 'X';
        Object.assign(state.round.specialFields, specialFields);
        return state;
    }

    function firstPass(state) {
        let clock = 0;
        return search.analyze(state, [], () => (clock += config.ai.searchBudgetMs));
    }

    for (const size of [5, 7]) {
        const arms = Array.from({ length: size - 2 }, (_, i) => [i + 1, (i + 1) * size]).flat();
        const attack = position(size, arms);
        const defense = position(size, [], arms);
        assert(firstPass(attack).index === 0, size + '×' + size + ' erzeugt zwei getrennte Gewinnfelder');
        assert(
            search.analyze(defense, [], () => 0).index === 0,
            size + '×' + size + ' verhindert die gegnerische Gabel'
        );
        const nearWin = Array.from({ length: size - 1 }, (_, i) => size * (size - 1) + i);
        assert(
            firstPass(position(size, arms, nearWin)).index === size ** 2 - 1,
            'Direkten Verlust vor eigener Gabel abwehren'
        );
        assert(firstPass(position(size, nearWin, arms)).index === size ** 2 - 1, 'Sofort gewinnen vor Gabelabwehr');
    }
    const sharedTarget = position(5, [], [2, 7, 10, 11, 13, 14, 17, 22]);
    assert(ai.chooseMove(sharedTarget) === 12, 'Zwei Linien mit demselben Ziel lassen sich gemeinsam blockieren');
    const exact = firstPass(position(3, [4], [0]));
    assert(!exact.interrupted && exact.depth === 9, 'Klassisches 3×3 bleibt vom Zeitbudget unabhängig');
    const full = position(3, [0, 2, 4, 5, 7], [1, 3, 6, 8]);
    assert(ai.chooseMove(full) === -1, 'Auf einem vollen Brett gibt es keinen Zug');

    const state = position(7, [17], [24], { mirror: [3], bomb: [11], wild: [6] });
    const before = JSON.stringify(state);
    const shallow = firstPass(state);
    let calls = 0;
    const partial = search.analyze(state, [], () => (++calls < 3 ? 0 : config.ai.searchBudgetMs));
    assert(
        shallow.depth === 1 &&
            partial.interrupted &&
            partial.depth === 1 &&
            partial.nodes > shallow.nodes &&
            partial.index === shallow.index,
        'Zeitablauf mitten in der zweiten Suchtiefe behält das vollständige Ergebnis'
    );
    const deeper = search.analyze(state, [], () => 0);
    assert(
        deeper.depth >= 2 && deeper.nodes === config.ai.nodeLimit && deeper.interrupted,
        'Bei stehender Uhr begrenzt das Knotenlimit die Suche'
    );
    assert(JSON.stringify(state) === before, 'Zeitablauf und vollständige Auswertung lassen die Partie unverändert');

    const preview = (type, index, own = [], opponent = [], extra = {}) =>
        fields.preview(position(5, own, opponent, { [type]: [index], ...extra }), index);
    const bomb = preview('bomb', 12, [6], [7, 9]);
    assert(
        bomb.branches[0].probability === config.probabilities.bombTrigger &&
            bomb.branches[0].board[6] === '' &&
            bomb.branches[0].board[7] === '' &&
            bomb.branches[0].board[9] === 'X' &&
            bomb.branches[1].board[6] === 'O',
        'Explosion und Blindgänger berücksichtigen eigene und fremde Symbole'
    );
    const shield = preview('shield', 12);
    assert(shield.bonus > 0 && shield.branches.length === 1, 'Schutz bleibt ohne Zufallsprobe wertvoll');
    const swap = preview('swap', 7, [], [2, 4]);
    assert(
        swap.branches.length === 2 &&
            swap.branches.every(
                ({ board, probability }) =>
                    probability === 0.5 && board[7] === 'X' && [board[2], board[4]].sort().join('') === 'OX'
            ),
        'Tausch übergibt das Ausgangsfeld an den Gegner'
    );
    const wild = preview('wild', 7, [], [2, 4]);
    assert(
        wild.branches.length === 3 &&
            wild.branches[0].probability === config.probabilities.wildTrigger / 2 &&
            wild.branches.every(({ board }) => board[7] === 'O'),
        'Joker behält das Ausgangsfeld und kann fehlschlagen'
    );
    const cross = preview('cross', 10, [], [], { shield: [11] }).branches[0].board;
    assert(cross[5] === 'O' && cross[12] === 'O' && cross[11] === '', 'Kreuz mit Abpraller überspringt Spezialfelder');
    const diagonal = preview('diagonal', 12).branches[0].board;
    assert([6, 8, 16, 18].every((i) => diagonal[i] === 'O') && !diagonal[11], 'Diagonale erfasst nur diagonale Ziele');
    const shift = preview('shift', 0, [], [3], { shield: [2] }).branches[0].board;
    assert(shift[1] === 'O' && shift[4] === 'X' && !shift[2], 'Shift verschiebt getrennt an beiden Seiten des Schilds');
    assert(
        preview('mirror', 1).branches[0].board[23] === 'O' &&
            preview('mirror', 1, [], [23]).branches.length === 1 &&
            preview('mirror', 12).branches.length === 1,
        'Spiegel benötigt ein anderes freies Zielfeld'
    );
    const corner = position(5, [], [], { corner: [0] });
    assert(fields.preview(corner, 0).extraTurn, 'Ecke gibt einen zusätzlichen KI-Zug');
    corner.round.activeSpecialEffects.extraTurn = true;
    assert(!fields.preview(corner, 0).extraTurn, 'Ecke im Extrazug gibt keinen weiteren Zug');

    const counter = position(5, [11], [6], { bomb: [12] });
    const protection = { cellIndex: 6, owner: 'X', counterAvailable: true };
    counter.round.activeSpecialEffects.shields.push(protection);
    assert(
        fields.preview(counter, 12).branches.length === 1 && protection.counterAvailable,
        'Vorschau verbraucht keinen echten Konter'
    );
    protection.counterAvailable = false;
    const blast = fields.preview(counter, 12).branches[0].board;
    assert(blast[6] === 'X' && !blast[11], 'Verbrauchter Konter schützt sein Feld weiterhin');

    const shieldReply = position(5, [11], [], { shield: [12], bomb: [7] });
    const guard = fields.preview(shieldReply, 12);
    const next = fields.nextState(shieldReply, guard, guard.branches[0].board);
    const reply = fields.preview(next, 7);
    const continued = fields.nextState(next, reply, reply.branches[0].board);
    assert(
        next.settings.computerSymbol === 'X' &&
            reply.branches.length === 1 &&
            continued.round.board[11] === 'O' &&
            !continued.round.activeSpecialEffects.shields[0].counterAvailable &&
            next.round.activeSpecialEffects.shields[0].counterAvailable &&
            !continued.round.specialFields.bomb.length &&
            !continued.round.specialFields.shield.length,
        'Zweiter Halbzug berücksichtigt und verbraucht Schildkonter nur auf der Kopie'
    );
    const chain = position(5, [], [], { corner: [0, 4] });
    const firstCorner = fields.preview(chain, 0);
    const sameSide = fields.nextState(chain, firstCorner, firstCorner.branches[0].board);
    assert(
        sameSide.settings.computerSymbol === 'O' && !fields.preview(sameSide, 4).extraTurn,
        'Kein verketteter Extrazug in der Vorschau'
    );
    const swapWin = position(3, [0, 1], [2, 7], { swap: [5] });
    const planned = search.analyze(swapWin, [], () => 0);
    const swapBoard = position(3, [0, 1, 5], [2, 7]);
    assert(
        planned.index === 5 && planned.target === 2 && search.chooseSwapTarget(swapBoard, 5, [7, 2]) === 2,
        'Tausch vervollständigt gezielt die Gewinnreihe'
    );
    const trap = position(5, [0, 1, 2, 3, 5, 10, 15], [9], { swap: [4] });
    assert(ai.chooseMove(trap) === 20, 'Sicherer Sieg vor scheinbarer Gewinnlinie auf einem Tauschfeld');
    const directional = position(5, [10, 11, 14], [], { cross: [12] });
    assert(firstPass(directional).index === 12, 'Kreuz kann eine offene Reihe direkt vervollständigen');
};
