const TicTacScoreController = (() => {
    function recordOutcome(gameState, outcome, addMoveLog) {
        if (typeof TicTacAudioStats !== 'undefined') TicTacAudioStats.recordOutcome(outcome);
        if (typeof TicTacAI === 'undefined' || gameState.playMode !== 'computer' || gameState.difficulty !== 'adaptive')
            return;

        const aiOutcome = { win: 'ai_loss', lose: 'ai_win', tie: 'tie' }[outcome];
        const moves = TicTacAI.learnFromOutcome(aiOutcome);
        if (!moves) return;
        const size = TicTacAI.getMemorySize();
        if (outcome === 'tie') addMoveLog(`🧠 KI lernt aus ${moves} Zügen (Muster: ${size})`);
        else if (outcome === 'win')
            addMoveLog(`🧠 KI merkt sich Niederlage (${moves} Züge angepasst, Speicher: ${size})`);
        else addMoveLog(`🧠 KI verstärkt Siegstrategie (${moves} Züge gespeichert: ${size})`);
    }

    function finalize(winner, { gameState, ui, addMoveLog, scheduleRoundTask, updateScoresDisplay }) {
        if (winner === 'Tie') {
            ui.statusText.textContent = 'Unentschieden!';
            addMoveLog('🤝 Rundenende: Unentschieden!');
            ui.statusText.classList.add('updated');
            scheduleRoundTask(() => ui.statusText.classList.remove('updated'), TicTacConfig.timings.statusPulseDelay);
            gameState.scores.ties++;
            recordOutcome(gameState, 'tie', addMoveLog);
        } else {
            highlightWinnerCells(ui.cellContainer, ui.statusText, gameState.combinationArray, scheduleRoundTask);
            if (typeof createConfettiEffect === 'function') createConfettiEffect();
            const firstWon = winner === (gameState.playMode === 'computer' ? gameState.playerSymbol : 'X');
            const name = firstWon ? gameState.player1Name : gameState.player2Name;
            ui.statusText.textContent = `${name} gewinnt!`;
            addMoveLog(`🏆 Rundenende: ${name} gewinnt!`);
            gameState.scores[firstWon ? 'player' : 'computer']++;
            recordOutcome(gameState, firstWon ? 'win' : 'lose', addMoveLog);
        }
        // Der Serienabschluss setzt den internen Punktestand für die nächste Runde zurück.
        updateScoresDisplay();
        if (typeof TicTacTournamentTimer !== 'undefined')
            TicTacTournamentTimer.checkSeriesWinner(gameState, ui.statusText);
    }
    return { finalize };
})();
