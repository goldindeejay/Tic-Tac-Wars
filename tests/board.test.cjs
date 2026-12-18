module.exports = function ({ assert, TicTacFieldFx, TicTacBoardManager: bm }) {
    const plan = TicTacFieldFx.plan;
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
    new Array(3, 5, 7).forEach((sz) => {
        const gs = {
            boardSize: sz,
            requiredToWin: sz,
            currentPlayer: 'X',
            board: Array(sz * sz).fill(''),
            combinationArray: new Array()
        };
        for (let c = 0; c < sz - 1; c++) gs.board.splice(c, 1, 'X');
        assert(bm.checkWinner(gs) === '', `${sz}x${sz} noch kein Sieg`);
        gs.board.splice(sz - 1, 1, 'X');
        assert(bm.checkWinner(gs) === 'X', `${sz}x${sz} Sieg bei ${sz}`);
    });
};
