/* global TicTacLanguage */
/* exported TicTacMenuController */

const TicTacMenuController = (() => {
    function create({ ui, ai, view, timer, startConfiguredGame, resetGame, resetScores, returnToMainMenu }) {
        function updateMemoryCount() {
            const element = document.getElementById('ai-memory-count');
            if (element) element.textContent = ai.getMemorySize();
        }

        function select(buttons, selected) {
            for (const button of buttons) button.classList.toggle('active', button === selected);
        }

        function applyGameMode(mode) {
            ui.modeButtons.forEach((button) => button.classList.toggle('active', button.id === mode));
            const computer = mode === 'computer';
            ui.playerNamesContainer.style.display = computer ? 'none' : 'block';
            for (const selector of ['.difficulty-container', '.symbol-container', '#ai-memory-bar']) {
                const section = document.querySelector(selector);
                if (section) section.style.display = computer ? 'block' : 'none';
            }
        }

        function bindMenuEvents() {
            ui.modeContainer.style.display = 'block';
            ui.gameContainer.style.display = 'none';
            applyGameMode('computer');
            for (const button of ui.modeButtons) button.addEventListener('click', () => applyGameMode(button.id));
            for (const buttons of [ui.difficultyButtons, ui.boardSizeButtons, ui.symbolButtons]) {
                for (const button of buttons) button.addEventListener('click', () => select(buttons, button));
            }
            view.initSpecialFieldOptions(ui);
            timer.injectMenuOptions(resetScores);
            ui.startButton.addEventListener('click', handleStartRequest);
            ui.restartButton.addEventListener('click', resetGame);
            ui.menuButton.addEventListener('click', returnToMainMenu);
            updateMemoryCount();
            document.getElementById('ai-memory-reset')?.addEventListener('click', () => {
                if (
                    confirm(
                        TicTacLanguage.text('Möchtest du alle gelernten KI-Stellungen wirklich unwiderruflich löschen?')
                    )
                ) {
                    ai.clearMemory();
                    updateMemoryCount();
                }
            });
        }

        function handleStartRequest() {
            const selected = (buttons) => Array.from(buttons).find((button) => button.classList.contains('active'));
            const playMode = selected(ui.modeButtons)?.id;
            const difficulty = selected(ui.difficultyButtons)?.id;
            const playerSymbol = selected(ui.symbolButtons)?.textContent;
            const boardSize = Number(selected(ui.boardSizeButtons)?.id.split('-')[1]);
            if (!playMode || !playerSymbol || !boardSize || (playMode === 'computer' && !difficulty)) {
                ui.errorText.style.display = 'block';
                if (!playMode) ui.errorText.textContent = TicTacLanguage.text('Bitte wähle einen Spielmodus aus.');
                else if (!boardSize) ui.errorText.textContent = TicTacLanguage.text('Bitte wähle eine Brettgröße aus.');
                else if (!playerSymbol) ui.errorText.textContent = TicTacLanguage.text('Bitte wähle ein Symbol aus.');
                else ui.errorText.textContent = TicTacLanguage.text('Bitte wähle eine Schwierigkeitsstufe aus.');
                return;
            }
            ui.errorText.style.display = 'none';
            startConfiguredGame({
                playMode,
                difficulty,
                playerSymbol,
                boardSize,
                player1Name: playMode === 'human' ? ui.player1Input.value : '',
                player2Name: playMode === 'human' ? ui.player2Input.value : '',
                ...view.readSpecialFieldOptions(ui),
                ...timer.readOptions()
            });
        }

        function resetMenuUI() {
            ui.player1Input.value = '';
            ui.player2Input.value = '';
            applyGameMode('computer');
            ui.gameContainer.style.display = 'none';
            ui.modeContainer.style.display = 'block';
            select(ui.difficultyButtons, document.getElementById('middle'));
            select(ui.boardSizeButtons, document.getElementById('size-3'));
            select(ui.symbolButtons, ui.symbolButtons[0]);
            view.resetSpecialFieldOptions(ui);
            updateMemoryCount();
            timer.resetOptions();
        }

        return { bindMenuEvents, resetMenuUI };
    }
    return { create };
})();
