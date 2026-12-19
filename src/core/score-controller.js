/* global TicTacLanguage */
/* exported TicTacScoreController */

const TicTacScoreController = (() => {
    const results = {
        playerOneWin: { stats: 'win', ai: 'ai_loss' },
        playerTwoWin: { stats: 'lose', ai: 'ai_win' },
        tie: { stats: 'tie', ai: 'tie' }
    };

    function create({ ai, audio, timer, timings, highlightWinnerCells, createConfettiEffect }) {
        function recordRoundStats(gameState, result, addMoveLog) {
            audio.recordOutcome(result.stats);
            if (gameState.settings.playMode !== 'computer' || gameState.settings.difficulty !== 'adaptive') return;

            // Im KI-Modus ist Spieler 1 immer der Mensch, unabhängig vom gewählten Symbol.
            const aiOutcome = result.ai;
            const learnedMoveCount = ai.learnFromOutcome(aiOutcome);
            if (!learnedMoveCount) return;
            const memorySize = ai.getMemorySize();
            if (aiOutcome === 'tie')
                addMoveLog(TicTacLanguage.text`🧠 KI lernt aus ${learnedMoveCount} Zügen (Muster: ${memorySize})`);
            else if (aiOutcome === 'ai_loss')
                addMoveLog(
                    TicTacLanguage.text`🧠 KI merkt sich Niederlage (${learnedMoveCount} Züge angepasst, Speicher: ${memorySize})`
                );
            else
                addMoveLog(
                    TicTacLanguage.text`🧠 KI verstärkt Siegstrategie (${learnedMoveCount} Züge gespeichert: ${memorySize})`
                );
        }

        function finalize(winner, { gameState, ui, addMoveLog, scheduleRoundTask, updateScoresDisplay }) {
            if (winner === 'Tie') {
                ui.statusText.textContent = TicTacLanguage.text('Unentschieden!');
                addMoveLog(TicTacLanguage.text('🤝 Rundenende: Unentschieden!'));
                ui.statusText.classList.add('updated');
                scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);
                gameState.scores.ties++;
                recordRoundStats(gameState, results.tie, addMoveLog);
            } else {
                highlightWinnerCells(
                    ui.cellContainer,
                    ui.statusText,
                    gameState.round.winningCellIndices,
                    scheduleRoundTask
                );
                createConfettiEffect();
                const playerOneWon =
                    winner === (gameState.settings.playMode === 'computer' ? gameState.settings.playerSymbol : 'X');
                const name = playerOneWon ? gameState.settings.player1Name : gameState.settings.player2Name;
                ui.statusText.textContent = TicTacLanguage.text`${name} gewinnt!`;
                addMoveLog(TicTacLanguage.text`🏆 Rundenende: ${name} gewinnt!`);
                gameState.scores[playerOneWon ? 'player' : 'computer']++;
                recordRoundStats(gameState, playerOneWon ? results.playerOneWin : results.playerTwoWin, addMoveLog);
            }
            // Der Serienabschluss setzt den internen Punktestand für die nächste Runde zurück.
            updateScoresDisplay();
            timer.checkSeriesWinner(gameState, ui.statusText);
        }
        return { finalize };
    }
    return { create };
})();
