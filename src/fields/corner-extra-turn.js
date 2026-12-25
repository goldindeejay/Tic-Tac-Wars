/* global TicTacLanguage */
/* exported resolveCornerMove */

// Nur die erste Ecke in einer Zugfolge gewährt einen weiteren Zug.
function resolveCornerMove(context, index) {
    const { gameState, ui, scheduleRoundTask, addMoveLog, grantExtraTurn, advanceToNextTurn } = context;
    if (gameState.round.activeSpecialEffects.extraTurn) {
        ui.statusText.textContent = TicTacLanguage.text('cornerLimited');
        return advanceToNextTurn();
    }
    gameState.round.activeSpecialEffects.extraTurn = true;
    context.animations.pulse(ui.cellContainer.children[index], 'corner', scheduleRoundTask);

    ui.statusText.textContent = TicTacLanguage.text('cornerGranted');
    addMoveLog(
        TicTacLanguage.text(
            'cornerLog',
            Math.floor(index / gameState.settings.boardSize) + 1,
            (index % gameState.settings.boardSize) + 1
        )
    );
    grantExtraTurn();
}
