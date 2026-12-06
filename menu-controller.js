const TicTacMenuController = (() => {
    function refreshAIMemoryDisplay() {
        const el = document.getElementById('ai-memory-count');
        if (el && typeof TicTacAI !== 'undefined' && typeof TicTacAI.getMemorySize === 'function') {
            el.textContent = TicTacAI.getMemorySize();
        }
    }

    function bindMenuEvents(gameState, ui, callbacks) {
        ui.modeContainer.style.display = 'block';
        ui.gameContainer.style.display = 'none';

        ui.playButtons.forEach(button => {
            button.addEventListener('click', () => {
                ui.playButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                gameState.playMode = button.id;
                if (ui.playerNamesContainer) ui.playerNamesContainer.style.display = button.id === 'human' ? 'block' : 'none';
                const diffContainer = document.querySelector('.difficulty-container');
                if (diffContainer) diffContainer.style.display = button.id === 'computer' ? 'block' : 'none';
                const symContainer = document.querySelector('.symbol-container');
                if (symContainer) symContainer.style.display = button.id === 'computer' ? 'block' : 'none';
                const aiMemBar = document.getElementById('ai-memory-bar');
                if (aiMemBar) aiMemBar.style.display = button.id === 'computer' ? 'block' : 'none';
            });
        });

        ui.difficultyButtons.forEach(button => {
            button.addEventListener('click', () => {
                ui.difficultyButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                gameState.difficulty = button.id;
            });
        });

        ui.boardSizeButtons.forEach(button => {
            button.addEventListener('click', () => {
                ui.boardSizeButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                callbacks.applyBoardSize(button.id.split('-').at(1));
            });
        });

        ui.symbolButtons.forEach(button => {
            button.addEventListener('click', () => {
                ui.symbolButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                gameState.playerSymbol = button.textContent;
                gameState.computerSymbol = gameState.playerSymbol === 'X' ? 'O' : 'X';
            });
        });

        if (ui.specialFieldsToggle) {
            ui.specialFieldsToggle.addEventListener('change', () => {
                gameState.specialFields.enabled = ui.specialFieldsToggle.checked;
                const opts = document.querySelector('.special-fields-options');
                if (opts) opts.style.display = ui.specialFieldsToggle.checked ? 'block' : 'none';
            });
        }

        const toggleMap = [
            ['bombFieldsToggle', 'bombEnabled'],
            ['shieldFieldsToggle', 'shieldEnabled'],
            ['swapFieldsToggle', 'swapEnabled'],
            ['wildFieldsToggle', 'wildEnabled']
        ];
        toggleMap.forEach(([elKey, stateKey]) => {
            if (ui[elKey]) {
                ui[elKey].addEventListener('change', () => {
                    gameState.specialFields[stateKey] = ui[elKey].checked;
                });
            }
        });

        TicTacUIController.createNewSpecialFieldsUI(gameState, ui);
        if (typeof TicTacTournamentTimer !== 'undefined') TicTacTournamentTimer.injectMenuOptions(callbacks.resetScores);
        ui.playButton.addEventListener('click', () => handlePlayClick(gameState, ui, callbacks));
        ui.restartButton.addEventListener('click', callbacks.resetGame);
        ui.menuButton.addEventListener('click', callbacks.returnToMainMenu);

        const opts = document.querySelector('.special-fields-options');
        if (opts) opts.style.display = 'none';
        refreshAIMemoryDisplay();
        const symContainer = document.querySelector('.symbol-container');
        if (symContainer) symContainer.style.display = 'block';
        const resetBtn = document.getElementById('ai-memory-reset');
        if (resetBtn) resetBtn.addEventListener('click', () => { if (typeof TicTacAI !== 'undefined' && TicTacAI.clearMemory && confirm('Möchtest du alle gelernten KI-Stellungen wirklich unwiderruflich löschen?')) { TicTacAI.clearMemory(); refreshAIMemoryDisplay(); } });
    }

    function handlePlayClick(gameState, ui, callbacks) {
        const activePlay = document.querySelector('.mode-button.active');
        const activeDiff = document.querySelector('.difficulty-button.active');
        const activeSym = document.querySelector('.symbol-button.active');

        if (activePlay && activeSym && (activePlay.id !== 'computer' || activeDiff)) {
            ui.errorText.style.display = 'none';
            if (gameState.playMode === 'human') {
                gameState.player1Name = ui.player1Input.value || "Spieler 1";
                gameState.player2Name = ui.player2Input.value || "Spieler 2";
            } else {
                gameState.player1Name = "Spieler";
                gameState.player2Name = "Computer";
            }
            callbacks.startConfiguredGame();
        } else {
            ui.errorText.style.display = 'block';
            if (!activePlay) ui.errorText.textContent = 'Bitte wähle einen Spielmodus aus.';
            else if (activePlay.id === 'computer' && !activeDiff) ui.errorText.textContent = 'Bitte wähle eine Schwierigkeitsstufe aus.';
            else ui.errorText.textContent = 'Bitte wähle ein Symbol aus.';
        }
    }

    function resetMenuUI(ui) {
        if (ui.player1Input) ui.player1Input.value = "";
        if (ui.player2Input) ui.player2Input.value = "";
        if (ui.playerNamesContainer) ui.playerNamesContainer.style.display = 'none';

        ui.gameContainer.style.display = 'none';
        ui.modeContainer.style.display = 'block';

        [ui.playButtons, ui.difficultyButtons, ui.symbolButtons, ui.boardSizeButtons].forEach(list => {
            list.forEach(btn => btn.classList.remove('active'));
        });

        const defaults = ['computer', 'middle', 'size-3'];
        defaults.forEach(id => { const el = document.getElementById(id); if (el) el.classList.add('active'); });
        const sym = document.querySelector('.symbol-button');
        if (sym) sym.classList.add('active');

        ['specialFieldsToggle', 'bombFieldsToggle', 'shieldFieldsToggle', 'swapFieldsToggle', 'wildFieldsToggle', 'crossFieldsToggle', 'diagonalFieldsToggle', 'shiftFieldsToggle', 'mirrorFieldsToggle'].forEach(k => {
            if (ui[k]) ui[k].checked = false;
        });
        if (ui.comebackToggle) ui.comebackToggle.checked = false;

        const opts = document.querySelector('.special-fields-options');
        if (opts) opts.style.display = 'none';
        refreshAIMemoryDisplay();
        if (typeof TicTacTournamentTimer !== 'undefined' && TicTacTournamentTimer.resetOptions) TicTacTournamentTimer.resetOptions();
    }

    return { bindMenuEvents, resetMenuUI };
})();
