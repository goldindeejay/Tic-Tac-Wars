module.exports = function ({ assert, TicTacTournamentTimer, statusEl, makeEl }) {
    const tourneyS = { scores: { player: 2, computer: 0, ties: 0 }, player1Name: 'Spieler', player2Name: 'Computer' };
    TicTacTournamentTimer.injectMenuOptions(() => {});
    TicTacTournamentTimer.setSeriesTarget(2);
    assert(TicTacTournamentTimer.checkSeriesWinner(tourneyS, statusEl) === true, 'Turnier: Best of 3 erkennt Sieger');

    const unsafeName = '<img src=x onerror=alert(1)>';
    const unsafeStatus = makeEl('div');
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
