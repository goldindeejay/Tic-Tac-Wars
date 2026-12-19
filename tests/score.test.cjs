module.exports = function ({ assert, createMatch, TicTacScoreController, statusElement, cellContainer }) {
    const state = createMatch({
        playMode: 'computer',
        difficulty: 'adaptive',
        playerSymbol: 'O',
        player1Name: 'Alice',
        player2Name: 'Computer'
    });
    const learned = [];
    const scores = TicTacScoreController.create({
        ai: {
            learnFromOutcome(result) {
                learned.push(result);
                return 0;
            }
        },
        audio: { recordOutcome() {} },
        timer: { checkSeriesWinner() {} },
        timings: { statusPulseDelay: 0 },
        highlightWinnerCells() {},
        createConfettiEffect() {}
    });
    for (const result of ['O', 'X', 'Tie']) {
        scores.finalize(result, {
            gameState: state,
            ui: { statusText: statusElement, cellContainer: cellContainer },
            scheduleRoundTask: (callback) => callback(),
            addMoveLog() {},
            updateScoresDisplay() {}
        });
    }
    assert(
        Object.values(state.scores).every((score) => score === 1),
        'Sieg, Niederlage und Remis werden einmal gewertet'
    );
    assert(
        learned.join() === 'ai_loss,ai_win,tie',
        'KI lernt auch bei vertauschten Symbolen aus der eigenen Perspektive'
    );
};
