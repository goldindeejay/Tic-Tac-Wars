// Nur die erste Ecke in einer Zugfolge gewährt einen weiteren Zug.
function resolveCornerMove(context, index) {
    const { gameState, ui, consumeSpecialField, scheduleRoundTask, addMoveLog, beginCurrentTurn, advanceToNextTurn } =
        context;
    consumeSpecialField(index, 'corner');
    if (gameState.activeSpecialEffects.extraTurn) {
        gameState.activeSpecialEffects.extraTurn = false;
        ui.statusText.textContent = 'Eckfeld im Extrazug (kein weiterer Extrazug in Folge).';
        return advanceToNextTurn();
    }
    gameState.activeSpecialEffects.extraTurn = true;
    TicTacFieldAnimations.pulse(ui.cellContainer.children[index], 'corner', scheduleRoundTask);

    ui.statusText.textContent = 'Eckfeld! Du erhältst genau einen Extrazug.';
    addMoveLog(
        `⭐ Eckfeld aktiviert! Extrazug (Zeile ${Math.floor(index / gameState.boardSize) + 1}, Spalte ${(index % gameState.boardSize) + 1})`
    );
    beginCurrentTurn();
}
