module.exports = function ({ assert, TicTacFieldAnimations, TicTacBoardManager: boardManager }) {
    const plan = TicTacFieldAnimations.plan;
    const hits = (kind, size, source, allowed = () => true) =>
        Array.from(plan(kind, size, source, allowed), (p) => [p.index, p.bounce]);
    const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    assert(
        equal(hits('cross', 5, 10), [
            [5, false],
            [15, false],
            [11, false],
            [12, true]
        ]),
        'Ricochet: Kreuz schlägt am linken Rand zwei Felder nach innen'
    );
    assert(
        equal(hits('cross', 5, 14), [
            [9, false],
            [19, false],
            [13, false],
            [12, true]
        ]),
        'Ricochet: Kreuz am rechten Rand symmetrisch'
    );
    assert(
        equal(hits('cross', 5, 12), [
            [7, false],
            [17, false],
            [11, false],
            [13, false]
        ]),
        'Ricochet: Kein Abpraller in der Brettmitte'
    );
    assert(
        equal(hits('diagonal', 5, 10), [
            [6, false],
            [16, false],
            [2, true],
            [22, true]
        ]),
        'Ricochet: Diagonal spiegelt nur blockierte Achse'
    );
    assert(
        equal(hits('diagonal', 5, 0), [
            [6, false],
            [12, true]
        ]),
        'Ricochet: Ecke spiegelt beide Achsen und doppelte Ziele zählen nur einmal'
    );
    assert(
        equal(
            hits('cross', 5, 10, (i) => i !== 12 && i !== 5),
            [
                [15, false],
                [11, false]
            ]
        ),
        'Ricochet: Gesperrte Direkt- und Abprallziele werden ausgelassen'
    );
    for (const size of [3, 5, 7]) {
        const valid = ['cross', 'diagonal'].every((kind) =>
            Array.from({ length: size * size }, (_, source) => {
                const destinations = plan(kind, size, source, () => true);
                return (
                    new Set(destinations.map((p) => p.index)).size === destinations.length &&
                    destinations.every((p) => {
                        const distance = Math.max(
                            Math.abs(Math.floor(p.index / size) - Math.floor(source / size)),
                            Math.abs((p.index % size) - (source % size))
                        );
                        return p.index >= 0 && p.index < size * size && distance === (p.bounce ? 2 : 1);
                    })
                );
            }).every(Boolean)
        );
        assert(valid, 'Ricochet: Keine Überläufe, Doppelziele oder falsche Distanzen auf ' + size + '×' + size);
    }
    [3, 5, 7].forEach((size) => {
        const gameState = {
            boardSize: size,
            requiredToWin: size,
            currentPlayer: 'X',
            board: Array(size * size).fill(''),
            winningCellIndices: []
        };
        for (let c = 0; c < size - 1; c++) gameState.board.splice(c, 1, 'X');
        assert(boardManager.getRoundResult(gameState) === '', `${size}x${size} noch kein Sieg`);
        gameState.board.splice(size - 1, 1, 'X');
        assert(boardManager.getRoundResult(gameState) === 'X', `${size}x${size} Sieg bei ${size}`);
    });
};
