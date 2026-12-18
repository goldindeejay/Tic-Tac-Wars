const TicTacTurnController = (() => {
    function setPlayer(state, first) {
        if (state.playMode === 'computer') {
            state.humanTurn = first;
            state.currentPlayer = first ? state.playerSymbol : state.computerSymbol;
        } else {
            state.currentPlayer = first ? 'X' : 'O';
        }
    }

    function start(state) {
        setPlayer(state, Math.random() < TicTacConfig.probabilities.startingPlayerHuman);
    }

    function advance(state) {
        setPlayer(state, state.playMode === 'computer' ? !state.humanTurn : state.currentPlayer === 'O');
    }

    function play(state, status, humanPlay, botPlay) {
        if (state.activeSpecialEffects.swapMode) {
            status.textContent = 'Wähle ein zweites Feld zum Tauschen.';
            return;
        }
        if (state.playMode === 'computer' && !state.humanTurn) {
            status.textContent = 'Computer denkt nach...';
            return botPlay();
        }
        const name = state.currentPlayer === 'X' ? state.player1Name : state.player2Name;
        status.textContent =
            state.playMode === 'computer'
                ? `Dein Zug (${state.playerSymbol})`
                : `${name} ist am Zug (${state.currentPlayer})`;
        humanPlay();
    }

    return { start, advance, play };
})();
