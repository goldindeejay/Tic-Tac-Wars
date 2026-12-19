module.exports = function ({ assert, createMatch, TicTacTournamentTimer, statusElement, createElementStub }) {
    const champion = (player1Name) => {
        const game = createMatch({ player1Name, player2Name: 'O', seriesTarget: 2 });
        game.scores.player = 2;
        return game;
    };
    const tournamentState = champion('Spieler');
    TicTacTournamentTimer.injectMenuOptions(() => {});
    assert(
        TicTacTournamentTimer.checkSeriesWinner(tournamentState, statusElement) === true,
        'Turnier: Best of 3 erkennt Sieger'
    );

    const unsafeName = '<img src=x onerror=alert(1)>';
    const unsafeStatus = createElementStub('div');
    TicTacTournamentTimer.checkSeriesWinner(champion(unsafeName), unsafeStatus);
    assert(
        unsafeStatus.textContent.includes(unsafeName) && !unsafeStatus.innerHTML.includes('<img'),
        'Regression: tournament player names rendered as text'
    );
};
