module.exports = function ({ assert, TicTacTournamentTimer, statusElement, createElementStub }) {
    const tournamentState = {
        scores: { player: 2, computer: 0, ties: 0 },
        player1Name: 'Spieler',
        player2Name: 'Computer'
    };
    TicTacTournamentTimer.injectMenuOptions(() => {});
    TicTacTournamentTimer.setSeriesTarget(2);
    assert(
        TicTacTournamentTimer.checkSeriesWinner(tournamentState, statusElement) === true,
        'Turnier: Best of 3 erkennt Sieger'
    );

    const unsafeName = '<img src=x onerror=alert(1)>';
    const unsafeStatus = createElementStub('div');
    TicTacTournamentTimer.setSeriesTarget(2);
    TicTacTournamentTimer.checkSeriesWinner(
        { scores: { player: 2, computer: 0, ties: 0 }, player1Name: unsafeName, player2Name: 'O' },
        unsafeStatus
    );
    assert(
        unsafeStatus.textContent.includes(unsafeName) && !unsafeStatus.innerHTML.includes('<img'),
        'Regression: tournament player names rendered as text'
    );
};
