const TicTacTurnController = (() => {
    function setActivePlayer(state, isFirstPlayer) {
        if (state.playMode === 'computer') {
            state.humanTurn = isFirstPlayer;
            state.currentPlayer = isFirstPlayer ? state.playerSymbol : state.computerSymbol;
        } else {
            state.currentPlayer = isFirstPlayer ? 'X' : 'O';
        }
    }

    function start(state) {
        setActivePlayer(state, Math.random() < TicTacConfig.probabilities.startingPlayerHuman);
    }

    function advance(state) {
        if (state.playMode === 'computer') {
            setActivePlayer(state, !state.humanTurn);
            return;
        }
        state.currentPlayer = state.currentPlayer === 'X' ? 'O' : 'X';
    }

    function play(state, statusElement, beginHumanTurn, scheduleComputerMove) {
        if (state.activeSpecialEffects.swapMode) {
            statusElement.textContent = 'Wähle ein zweites Feld zum Tauschen.';
            return;
        }
        if (state.playMode === 'computer' && !state.humanTurn) {
            statusElement.textContent = 'Computer denkt nach...';
            return scheduleComputerMove();
        }
        const playerName = state.currentPlayer === 'X' ? state.player1Name : state.player2Name;
        statusElement.textContent =
            state.playMode === 'computer'
                ? `Dein Zug (${state.playerSymbol})`
                : `${playerName} ist am Zug (${state.currentPlayer})`;
        beginHumanTurn();
    }

    return { start, advance, play };
})();
