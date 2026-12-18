module.exports = function ({ assert, TicTacTurnController: turns }) {
    const duel = { playMode: 'human', currentPlayer: 'X' };
    turns.advance(duel);
    assert(duel.currentPlayer === 'O', 'Duell wechselt von X zu O');
    turns.advance(duel);
    assert(duel.currentPlayer === 'X', 'Duell wechselt von O zu X');
    for (const playerSymbol of ['X', 'O']) {
        const computerSymbol = playerSymbol === 'X' ? 'O' : 'X';
        const state = {
            playMode: 'computer',
            playerSymbol,
            computerSymbol,
            currentPlayer: playerSymbol,
            humanTurn: true
        };
        turns.advance(state);
        assert(!state.humanTurn && state.currentPlayer === computerSymbol, 'Computer übernimmt ' + computerSymbol);
        turns.advance(state);
        assert(state.humanTurn && state.currentPlayer === playerSymbol, 'Mensch übernimmt ' + playerSymbol);
    }
};
