/* global TicTacLanguage */
/* global TicTacConfig */
/* exported TicTacSwapController */

const TicTacSwapController = (() => {
    const { timings } = TicTacConfig;

    function findTargets(context, source, computer) {
        const { gameState, isSpecialFieldType } = context;
        const { board, currentPlayer } = gameState.round;
        const enemies = [];
        const own = [];
        board.forEach((symbol, index) => {
            if (!symbol || index === source || isSpecialFieldType(index, 'shield') || context.getShield(index)) return;
            if (symbol === currentPlayer) own.push(index);
            else enemies.push(index);
        });
        return computer && !enemies.length ? own : enemies;
    }

    function startSwap(context, source, remainingTurnMs) {
        const { gameState, ui, advanceToNextTurn, scheduleRoundTask } = context;
        const computer = context.isComputerTurn();
        const targets = findTargets(context, source, computer);
        if (!targets.length) {
            if (computer || !gameState.round.board.some((symbol, i) => i !== source && symbol))
                return advanceToNextTurn();
            ui.statusText.textContent = TicTacLanguage.text(
                'Tauschfeld aktiviert, aber kein ungeschütztes Gegnerfeld verfügbar!'
            );
            context.showSpecialEffectIndicator('swap', TicTacLanguage.text('Kein Gegnerfeld zum Tauschen frei!'));
            return scheduleRoundTask(() => finishSwap(context), timings.effectIndicatorDelay);
        }
        if (computer) {
            const target = targets[Math.floor(Math.random() * targets.length)];
            return scheduleRoundTask(() => performSwap(context, source, target), timings.animationDelay);
        }
        for (const index of targets) ui.cellContainer.children[index].classList.add('swap-target');
        animateCell(context, source);
        showStatus(context, TicTacLanguage.text('Tauschfeld aktiviert! Wähle ein markiertes Gegnerfeld zum Tauschen.'));
        context.showSpecialEffectIndicator('swap', TicTacLanguage.text('Wähle ein Gegnerfeld zum Tauschen!'));
        context.playSound('special');
        const button = createCancelButton(ui);
        context.refreshCellLabels();
        button.onclick = context.beginSwapSelection(source, targets, remainingTurnMs);
    }

    function animateCell(context, index) {
        const cell = context.ui.cellContainer.children[index];
        cell.classList.add('swap-active');
        context.animations.pulse(cell, 'swap', context.scheduleRoundTask);
        const rect = cell.getBoundingClientRect();
        context.particles.swap(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }

    function showStatus({ ui, scheduleRoundTask }, text) {
        ui.statusText.textContent = text;
        ui.statusText.classList.add('updated');
        scheduleRoundTask(() => ui.statusText.classList.remove('updated'), timings.statusPulseDelay);
    }

    function createCancelButton(ui) {
        const button = document.createElement('button');
        button.id = 'cancel-swap-btn';
        button.textContent = TicTacLanguage.text('❌ Tausch abbrechen');
        button.type = 'button';
        const anchor = ui.gameContainer.querySelector('.game-board') || ui.statusText;
        anchor.insertAdjacentElement('afterend', button);
        return button;
    }

    function clearSelection(context) {
        document.getElementById('cancel-swap-btn')?.remove();
        for (const cell of context.ui.cellContainer.children) cell.classList.remove('swap-target', 'swap-active');
        context.refreshCellLabels();
    }

    function finishSwap(context) {
        context.removeSpecialEffectIndicator();
        context.advanceToNextTurn();
    }

    function cancelSwap(context) {
        clearSelection(context);
        finishSwap(context);
    }

    function performSwap(context, source, target) {
        const { gameState, ui, showSpecialEffectIndicator, scheduleRoundTask } = context;
        const { board } = gameState.round;
        const { boardSize } = gameState.settings;
        if (
            source === target ||
            [source, target].some((index) => !Number.isInteger(index) || !board[index] || context.getShield(index))
        )
            return;
        [board[source], board[target]] = [board[target], board[source]];
        clearSelection(context);
        for (const index of [source, target]) {
            const cell = ui.cellContainer.children[index];
            cell.textContent = board[index];
            cell.classList.toggle('x-symbol', board[index] === 'X');
            cell.classList.toggle('o-symbol', board[index] === 'O');
            animateCell(context, index);
        }
        showStatus(context, TicTacLanguage.text('Symbole getauscht!'));
        const position = (index) =>
            TicTacLanguage.text`Z${Math.floor(index / boardSize) + 1}/S${(index % boardSize) + 1}`;
        showSpecialEffectIndicator('swap', TicTacLanguage.text`Tausch: (${position(source)} ↔ ${position(target)})`);
        scheduleRoundTask(() => {
            for (const index of [source, target]) ui.cellContainer.children[index].classList.remove('swap-active');
            finishSwap(context);
        }, timings.animationDelay);
    }

    return { startSwap, performSwap, cancelSwap };
})();
