const TicTacScoreController = (() => {
    const results = {
        playerOneWin: { stats: 'win', ai: 'ai_loss' },
        playerTwoWin: { stats: 'lose', ai: 'ai_win' },
        tie: { stats: 'tie', ai: 'tie' }
    };

    function recordRoundStats(gameState, result, addMoveLog) {
        if (typeof TicTacAudioStats !== 'undefined') TicTacAudioStats.recordOutcome(result.stats);
        if (typeof TicTacAI === 'undefined' || gameState.playMode !== 'computer' || gameState.difficulty !== 'adaptive')
            return;

        // Im KI-Modus ist Spieler 1 immer der Mensch, unabhängig vom gewählten Symbol.
        const aiOutcome = result.ai;
        const learnedMoveCount = TicTacAI.learnFromOutcome(aiOutcome);
        if (!learnedMoveCount) return;
        const memorySize = TicTacAI.getMemorySize();
        if (aiOutcome === 'tie') addMoveLog(`🧠 KI lernt aus ${learnedMoveCount} Zügen (Muster: ${memorySize})`);
        else if (aiOutcome === 'ai_loss')
            addMoveLog(`🧠 KI merkt sich Niederlage (${learnedMoveCount} Züge angepasst, Speicher: ${memorySize})`);
        else addMoveLog(`🧠 KI verstärkt Siegstrategie (${learnedMoveCount} Züge gespeichert: ${memorySize})`);
    }

    function finalize(winner, { gameState, ui, addMoveLog, scheduleRoundTask, updateScoresDisplay }) {
        if (winner === 'Tie') {
            ui.statusText.textContent = 'Unentschieden!';
            addMoveLog('🤝 Rundenende: Unentschieden!');
            ui.statusText.classList.add('updated');
            scheduleRoundTask(() => ui.statusText.classList.remove('updated'), TicTacConfig.timings.statusPulseDelay);
            gameState.scores.ties++;
            recordRoundStats(gameState, results.tie, addMoveLog);
        } else {
            highlightWinnerCells(ui.cellContainer, ui.statusText, gameState.winningCellIndices, scheduleRoundTask);
            if (typeof createConfettiEffect === 'function') createConfettiEffect();
            const playerOneWon = winner === (gameState.playMode === 'computer' ? gameState.playerSymbol : 'X');
            const name = playerOneWon ? gameState.player1Name : gameState.player2Name;
            ui.statusText.textContent = `${name} gewinnt!`;
            addMoveLog(`🏆 Rundenende: ${name} gewinnt!`);
            gameState.scores[playerOneWon ? 'player' : 'computer']++;
            recordRoundStats(gameState, playerOneWon ? results.playerOneWin : results.playerTwoWin, addMoveLog);
        }
        // Der Serienabschluss setzt den internen Punktestand für die nächste Runde zurück.
        updateScoresDisplay();
        if (typeof TicTacTournamentTimer !== 'undefined')
            TicTacTournamentTimer.checkSeriesWinner(gameState, ui.statusText);
    }
    return { finalize };
})();
