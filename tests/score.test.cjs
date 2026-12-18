module.exports = function ({ assert, TicTacScoreController: scores, TicTacAI: ai, statusEl, cellC }) {
    const state = {
        playMode: 'computer',
        difficulty: 'adaptive',
        playerSymbol: 'O',
        player1Name: 'Alice',
        player2Name: 'Computer',
        combinationArray: [],
        scores: { player: 0, computer: 0, ties: 0 }
    };
    const learned = [];
    ai.learnFromOutcome = (result) => {
        learned.push(result);
        return 0;
    };
    for (const result of ['O', 'X', 'Tie']) {
        scores.finalize(result, {
            gameState: state,
            ui: { statusText: statusEl, cellContainer: cellC },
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
