const TicTacMenuController = (() => {
    function updateMemoryCount() {
        const element = document.getElementById('ai-memory-count');
        if (element && typeof TicTacAI !== 'undefined' && typeof TicTacAI.getMemorySize === 'function') {
            element.textContent = TicTacAI.getMemorySize();
        }
    }

    function bindMenuEvents(gameState, ui, callbacks) {
        ui.modeContainer.style.display = 'block';
        ui.gameContainer.style.display = 'none';

        ui.modeButtons.forEach((button) => {
            button.addEventListener('click', () => {
                ui.modeButtons.forEach((btn) => btn.classList.remove('active'));
                button.classList.add('active');
                gameState.playMode = button.id;
                if (ui.playerNamesContainer)
                    ui.playerNamesContainer.style.display = button.id === 'human' ? 'block' : 'none';
                const difficultyContainer = document.querySelector('.difficulty-container');
                if (difficultyContainer)
                    difficultyContainer.style.display = button.id === 'computer' ? 'block' : 'none';
                const symbolContainer = document.querySelector('.symbol-container');
                if (symbolContainer) symbolContainer.style.display = button.id === 'computer' ? 'block' : 'none';
                const memoryBar = document.getElementById('ai-memory-bar');
                if (memoryBar) memoryBar.style.display = button.id === 'computer' ? 'block' : 'none';
            });
        });

        ui.difficultyButtons.forEach((button) => {
            button.addEventListener('click', () => {
                ui.difficultyButtons.forEach((btn) => btn.classList.remove('active'));
                button.classList.add('active');
                gameState.difficulty = button.id;
            });
        });

        ui.boardSizeButtons.forEach((button) => {
            button.addEventListener('click', () => {
                ui.boardSizeButtons.forEach((btn) => btn.classList.remove('active'));
                button.classList.add('active');
                callbacks.applyBoardSize(button.id.split('-').at(1));
            });
        });

        ui.symbolButtons.forEach((button) => {
            button.addEventListener('click', () => {
                ui.symbolButtons.forEach((btn) => btn.classList.remove('active'));
                button.classList.add('active');
                gameState.playerSymbol = button.textContent;
                gameState.computerSymbol = gameState.playerSymbol === 'X' ? 'O' : 'X';
            });
        });

        TicTacUIController.initSpecialFieldOptions(ui);
        if (typeof TicTacTournamentTimer !== 'undefined')
            TicTacTournamentTimer.injectMenuOptions(callbacks.resetScores);
        ui.startButton.addEventListener('click', () => handleStartRequest(gameState, ui, callbacks));
        ui.restartButton.addEventListener('click', callbacks.resetGame);
        ui.menuButton.addEventListener('click', callbacks.returnToMainMenu);

        updateMemoryCount();
        const symbolContainer = document.querySelector('.symbol-container');
        if (symbolContainer) symbolContainer.style.display = 'block';
        const resetMemoryButton = document.getElementById('ai-memory-reset');
        if (resetMemoryButton)
            resetMemoryButton.addEventListener('click', () => {
                if (
                    typeof TicTacAI !== 'undefined' &&
                    TicTacAI.clearMemory &&
                    confirm('Möchtest du alle gelernten KI-Stellungen wirklich unwiderruflich löschen?')
                ) {
                    TicTacAI.clearMemory();
                    updateMemoryCount();
                }
            });
    }

    function handleStartRequest(gameState, ui, callbacks) {
        const selectedMode = document.querySelector('.mode-button.active');
        const selectedDifficulty = document.querySelector('.difficulty-button.active');
        const selectedSymbol = document.querySelector('.symbol-button.active');

        if (selectedMode && selectedSymbol && (selectedMode.id !== 'computer' || selectedDifficulty)) {
            ui.errorText.style.display = 'none';
            if (gameState.playMode === 'human') {
                gameState.player1Name = ui.player1Input.value || 'Spieler 1';
                gameState.player2Name = ui.player2Input.value || 'Spieler 2';
            } else {
                gameState.player1Name = 'Spieler';
                gameState.player2Name = 'Computer';
            }
            callbacks.startConfiguredGame();
        } else {
            ui.errorText.style.display = 'block';
            if (!selectedMode) ui.errorText.textContent = 'Bitte wähle einen Spielmodus aus.';
            else if (selectedMode.id === 'computer' && !selectedDifficulty)
                ui.errorText.textContent = 'Bitte wähle eine Schwierigkeitsstufe aus.';
            else ui.errorText.textContent = 'Bitte wähle ein Symbol aus.';
        }
    }

    function resetMenuUI(ui) {
        if (ui.player1Input) ui.player1Input.value = '';
        if (ui.player2Input) ui.player2Input.value = '';
        if (ui.playerNamesContainer) ui.playerNamesContainer.style.display = 'none';

        ui.gameContainer.style.display = 'none';
        ui.modeContainer.style.display = 'block';

        [ui.modeButtons, ui.difficultyButtons, ui.symbolButtons, ui.boardSizeButtons].forEach((list) => {
            list.forEach((btn) => btn.classList.remove('active'));
        });

        const defaults = ['computer', 'middle', 'size-3'];
        defaults.forEach((id) => {
            const element = document.getElementById(id);
            if (element) element.classList.add('active');
        });
        const symbolButton = document.querySelector('.symbol-button');
        if (symbolButton) symbolButton.classList.add('active');

        TicTacUIController.resetSpecialFieldOptions(ui);
        updateMemoryCount();
        if (typeof TicTacTournamentTimer !== 'undefined' && TicTacTournamentTimer.resetOptions)
            TicTacTournamentTimer.resetOptions();
    }

    return { bindMenuEvents, resetMenuUI };
})();
