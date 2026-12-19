module.exports = function ({
    assert,
    createMatch,
    TicTacGameState: state,
    TicTacFieldRegistry: registry,
    TicTacBoardManager: board,
    html,
    document
}) {
    const { phase, transition } = state;
    const menu = state.create();
    assert(menu.round.phase === phase.MENU && menu.round.board.length === 0, 'Menü ohne spielbares Brett');
    for (const invalid of [{ boardSize: 4 }, { difficulty: 'unknown' }, { seriesTarget: 0 }, { playerSymbol: 'Y' }]) {
        let rejected = false;
        try {
            state.createSettings(invalid);
        } catch {
            rejected = true;
        }
        assert(rejected, 'Ungültige Einstellungen abgelehnt ' + JSON.stringify(invalid));
    }
    const chosen = ['mirror', 'cross'];
    const game = createMatch({
        boardSize: 5,
        playerSymbol: 'O',
        specialFieldsEnabled: true,
        enabledTypes: chosen,
        comebackEnabled: true,
        seriesTarget: 3,
        blitzEnabled: true
    });
    const { settings, round } = game;
    chosen.push('shift');
    assert(
        Object.isFrozen(settings) &&
            Object.isFrozen(settings.enabledTypes) &&
            settings.enabledTypes.join() === 'cross,mirror',
        'Die Partie übernimmt die gewählten Feldtypen unabhängig von späteren Menüänderungen'
    );
    assert(
        settings.computerSymbol === 'X' && settings.requiredToWin === 5 && round.board.length === 25,
        'Symbol und Siegbedingung passen zur Konfiguration'
    );
    round.board[1] = 'O';
    round.specialFields.mirror.push(4);
    round.activeSpecialEffects.shields.push({ cellIndex: 1, owner: 'O', counterAvailable: true });
    round.comeback.midMatchSpawned = true;
    game.scores.player++;
    game.round = state.createRound(settings);
    assert(
        game.round.phase === phase.STARTING &&
            game.round.board.every((value) => !value) &&
            !game.round.specialFields.mirror.length &&
            !game.round.activeSpecialEffects.shields.length &&
            !game.round.comeback.midMatchSpawned &&
            game.round.swap === null,
        'Neue Runde hat ein eigenes Brett, eigene Effekte und eigene Comeback-Marker'
    );
    assert(
        game.settings === settings && settings.seriesTarget === 3 && settings.blitzEnabled && game.scores.player === 1,
        'Partieoptionen und Punktestand überdauern die Runde'
    );

    const rejects = (round, next) => {
        const before = round.phase;
        try {
            transition(round, next);
        } catch (error) {
            return error.message.startsWith('Invalid game phase') && round.phase === before;
        }
        return false;
    };
    assert(
        rejects(menu.round, phase.HUMAN) && rejects(round, phase.SWAP),
        'Menü und Rundenaufbau sperren vorzeitige Eingaben'
    );
    transition(round, phase.COMPUTER);
    assert(rejects(round, phase.HUMAN), 'Kein Spielerwechsel ohne Zugauflösung');
    transition(round, phase.RESOLVING);
    transition(round, phase.SWAP);
    assert(rejects(round, phase.COMPUTER), 'Tausch muss vor dem nächsten Zug abgeschlossen werden');
    transition(round, phase.RESOLVING);
    transition(round, phase.FINISHED);
    assert(
        Object.values(phase).every((next) => rejects(round, next)),
        'Beendete Runden können keine neuen Aktionen starten'
    );

    const enabled = createMatch({
        specialFieldsEnabled: true,
        enabledTypes: registry.selectable.map((f) => f.type),
        boardSize: 7
    });
    const children = enabled.round.board.map(() => document.createElement('button'));
    const ui = { cellContainer: { children } };
    board.initializeSpecialFields(enabled, ui);
    board.refreshCellLabels(enabled, ui);
    assert(
        registry.all.length === 9 &&
            registry.selectable.length === 8 &&
            registry.selectable.every((field) => html.includes('id="' + field.toggleId + '"')),
        'Registry enthält alle wählbaren Typen und die automatischen Ecken'
    );
    for (const field of registry.all) {
        const index = enabled.round.specialFields[field.type][0];
        const cell = children[index];
        assert(
            registry.findAt(enabled.round.specialFields, index) === field &&
                cell.classList.contains(field.className) &&
                cell.title === field.tooltip &&
                cell.attributes['aria-label'].includes(field.label) &&
                typeof field.activate === 'function',
            'Registry verbindet Erkennung, Anzeige und Aktion für ' + field.type
        );
        board.consumeSpecialField(enabled, ui, index);
        assert(
            !board.isSpecialCell(enabled, index) && !cell.classList.contains(field.className),
            'Einmaliger Verbrauch von ' + field.type
        );
    }
};
