/* global TicTacLanguage */
/* global TicTacConfig */
/* exported TicTacShieldController */

const TicTacShieldController = (() => {
    const { timings } = TicTacConfig;
    function activateShieldField(context, index) {
        const { gameState, ui, showSpecialEffectIndicator, advanceToNextTurn } = context;
        const cell = ui.cellContainer.children[index];
        gameState.round.activeSpecialEffects.shields.push({
            cellIndex: Number(index),
            owner: gameState.round.currentPlayer,
            counterAvailable: true
        });
        cell.classList.add('shield-active');
        cell.title = TicTacLanguage.text('Geschützt bis zum Rundenende. Konter bereit.');
        context.refreshCellLabels();
        context.animations.pulse(cell, 'shield', context.scheduleRoundTask);

        const rect = cell.getBoundingClientRect();
        context.particles.shield(rect.left + rect.width / 2, rect.top + rect.height / 2);

        ui.statusText.textContent = TicTacLanguage.text('Feld bis zum Rundenende geschützt. Ein Konter ist bereit.');
        ui.statusText.classList.add('updated');
        context.scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);

        showSpecialEffectIndicator('shield', TicTacLanguage.text('Schild aktiviert!'), timings.longIndicatorDelay);
        context.playSound('shield');

        context.scheduleRoundTask(() => advanceToNextTurn(), timings.animationDelay);
    }

    function findCounter(gameState) {
        return gameState.round.activeSpecialEffects.shields.find(
            (shield) => shield.counterAvailable && shield.owner !== gameState.round.currentPlayer
        );
    }

    function counterWithShield(context, shield) {
        const { ui, scheduleRoundTask, showSpecialEffectIndicator, removeSpecialEffectIndicator, advanceToNextTurn } =
            context;
        shield.counterAvailable = false;
        context.refreshCellLabels();
        const shieldCell = ui.cellContainer.children[shield.cellIndex];
        if (shieldCell) {
            const shieldBounds = shieldCell.getBoundingClientRect();
            context.particles.shield(
                shieldBounds.left + shieldBounds.width / 2,
                shieldBounds.top + shieldBounds.height / 2
            );
            shieldCell.classList.add('shield-spent');
            shieldCell.title = TicTacLanguage.text('Geschützt bis zum Rundenende. Konter verbraucht.');
            context.animations.pulse(shieldCell, 'shield', scheduleRoundTask);
        }

        context.playSound('shield');
        ui.statusText.textContent = TicTacLanguage.text(
            '🛡️ Schild-Konter! Gegnerischer Spezialeffekt wurde neutralisiert!'
        );
        ui.statusText.classList.add('updated');
        scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);
        showSpecialEffectIndicator('shield', TicTacLanguage.text('Schild-Konter: Effekt neutralisiert!'));

        scheduleRoundTask(() => {
            removeSpecialEffectIndicator();
            advanceToNextTurn();
        }, timings.effectIndicatorDelay);
    }

    return { activateShieldField, findCounter, counterWithShield };
})();
