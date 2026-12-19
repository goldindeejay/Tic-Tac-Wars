module.exports = function ({ assert, createMatch, TicTacTurnController: turns }) {
    const duel = createMatch({ playMode: 'human' });
    duel.round.currentPlayer = 'X';
    duel.round.activeSpecialEffects.extraTurn = true;
    turns.advance(duel);
    assert(!duel.round.activeSpecialEffects.extraTurn, 'Duell übernimmt keinen fremden Extrazug');
    assert(duel.round.currentPlayer === 'O', 'Duell wechselt von X zu O');
    turns.advance(duel);
    assert(duel.round.currentPlayer === 'X', 'Duell wechselt von O zu X');
    for (const playerSymbol of ['X', 'O']) {
        const computerSymbol = playerSymbol === 'X' ? 'O' : 'X';
        const state = createMatch({ playerSymbol });
        state.round.currentPlayer = playerSymbol;
        state.round.activeSpecialEffects.extraTurn = true;
        turns.advance(state);
        assert(!state.round.activeSpecialEffects.extraTurn, 'KI übernimmt keinen fremden Extrazug');
        assert(
            turns.isComputerTurn(state) && state.round.currentPlayer === computerSymbol,
            'Computer übernimmt ' + computerSymbol
        );
        turns.advance(state);
        assert(
            !turns.isComputerTurn(state) && state.round.currentPlayer === playerSymbol,
            'Mensch übernimmt ' + playerSymbol
        );
    }
};
