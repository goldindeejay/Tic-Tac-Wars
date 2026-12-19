/* exported resolveCornerMove */

// Nur die erste Ecke in einer Zugfolge gewährt einen weiteren Zug.
function resolveCornerMove(context, index) {
    const { gameState, ui, scheduleRoundTask, addMoveLog, grantExtraTurn, advanceToNextTurn } = context;
    if (gameState.round.activeSpecialEffects.extraTurn) {
        ui.statusText.textContent = 'Eckfeld im Extrazug (kein weiterer Extrazug in Folge).';
        return advanceToNextTurn();
    }
    gameState.round.activeSpecialEffects.extraTurn = true;
    context.animations.pulse(ui.cellContainer.children[index], 'corner', scheduleRoundTask);

    ui.statusText.textContent = 'Eckfeld! Du erhältst genau einen Extrazug.';
    addMoveLog(
        `⭐ Eckfeld aktiviert! Extrazug (Zeile ${Math.floor(index / gameState.settings.boardSize) + 1}, Spalte ${(index % gameState.settings.boardSize) + 1})`
    );
    grantExtraTurn();
}
