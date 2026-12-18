const TicTacShieldController = (() => {
    const { timings } = TicTacConfig;
    function activateShieldField(context, index) {
        const {
            gameState,
            ui,
            consumeSpecialField,
            showSpecialEffectIndicator,
            removeSpecialEffectIndicator,
            advanceToNextTurn
        } = context;
        consumeSpecialField(index, 'shield');
        const cell = ui.cellContainer.children[index];
        gameState.activeSpecialEffects.shield = parseInt(index);
        gameState.activeSpecialEffects.shieldOwner = gameState.currentPlayer;
        cell.classList.add('shield-active');
        TicTacFieldAnimations.pulse(cell, 'shield', context.scheduleRoundTask);

        const rect = cell.getBoundingClientRect();
        triggerShieldEffect(rect.left + rect.width / 2, rect.top + rect.height / 2);

        ui.statusText.textContent = 'Schildfeld aktiviert! Schützt vor dem nächsten Angriff.';
        ui.statusText.classList.add('updated');
        context.scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);

        showSpecialEffectIndicator('shield', 'Schild aktiviert!');
        TicTacAudioStats.playSound('shield');

        context.scheduleRoundTask(() => advanceToNextTurn(), timings.animationDelay);
        context.scheduleRoundTask(removeSpecialEffectIndicator, timings.longIndicatorDelay);
    }

    function counterWithShield(context, index, blockedFieldType) {
        const {
            gameState,
            ui,
            scheduleRoundTask,
            consumeSpecialField,
            showSpecialEffectIndicator,
            removeSpecialEffectIndicator,
            finishRoundIfNeeded,
            advanceToNextTurn
        } = context;
        const shieldIndex = gameState.activeSpecialEffects.shield;
        const shieldCell = ui.cellContainer.children[shieldIndex];
        if (shieldCell) {
            const shieldBounds = shieldCell.getBoundingClientRect();
            triggerShieldEffect(shieldBounds.left + shieldBounds.width / 2, shieldBounds.top + shieldBounds.height / 2);
            shieldCell.classList.remove('shield-active');
            TicTacFieldAnimations.pulse(shieldCell, 'shield', scheduleRoundTask);
        }

        consumeSpecialField(index, blockedFieldType);
        consumeSpecialField(shieldIndex, 'shield');
        gameState.activeSpecialEffects.shield = null;
        gameState.activeSpecialEffects.shieldOwner = null;
        gameState.activeSpecialEffects.extraTurn = false;

        if (typeof TicTacAudioStats !== 'undefined') TicTacAudioStats.playSound('shield');
        ui.statusText.textContent = '🛡️ Schild-Konter! Gegnerischer Spezialeffekt wurde neutralisiert!';
        ui.statusText.classList.add('updated');
        scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);
        showSpecialEffectIndicator('shield', 'Schild-Konter: Effekt neutralisiert!');

        scheduleRoundTask(() => {
            removeSpecialEffectIndicator();
            finishRoundIfNeeded();
            advanceToNextTurn();
        }, timings.effectIndicatorDelay);
    }

    return { activateShieldField, counterWithShield };
})();
