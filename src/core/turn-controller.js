/* global TicTacLanguage */
/* global TicTacConfig */
/* exported TicTacTurnController */

const TicTacTurnController = (() => {
    function start({ settings, round }) {
        const firstStarts = Math.random() < TicTacConfig.probabilities.startingPlayerHuman;
        const firstSymbol = settings.playMode === 'computer' ? settings.playerSymbol : 'X';
        const secondSymbol = firstSymbol === 'X' ? 'O' : 'X';
        round.currentPlayer = firstStarts ? firstSymbol : secondSymbol;
    }

    function advance({ round }) {
        round.activeSpecialEffects.extraTurn = false;
        round.currentPlayer = round.currentPlayer === 'X' ? 'O' : 'X';
    }

    function isComputerTurn({ settings, round }) {
        return settings.playMode === 'computer' && round.currentPlayer === settings.computerSymbol;
    }

    function describeTurn(gameState) {
        const { settings, round } = gameState;
        if (isComputerTurn(gameState)) return TicTacLanguage.text('Computer denkt nach...');
        if (settings.playMode === 'computer') return TicTacLanguage.text`Dein Zug (${settings.playerSymbol})`;
        const playerName = round.currentPlayer === 'X' ? settings.player1Name : settings.player2Name;
        return TicTacLanguage.text`${playerName} ist am Zug (${round.currentPlayer})`;
    }

    return { start, advance, isComputerTurn, describeTurn };
})();
