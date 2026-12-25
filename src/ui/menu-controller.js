/* global TicTacLanguage */
/* exported TicTacMenuController */

const TicTacMenuController = (() => {
    function create({ ui, ai, view, timer, startConfiguredGame, resetGame, resetScores, returnToMainMenu }) {
        const remember = document.getElementById('remember-settings');
        const preferencesKey = 'tictacwars_match_v1';

        function savePreferences({
            playMode,
            difficulty,
            boardSize,
            playerSymbol,
            specialFieldsEnabled,
            enabledTypes,
            comebackEnabled,
            seriesTarget,
            blitzEnabled
        }) {
            if (!remember?.checked) return;
            try {
                localStorage.setItem(
                    preferencesKey,
                    JSON.stringify({
                        playMode,
                        difficulty,
                        boardSize,
                        playerSymbol,
                        specialFieldsEnabled,
                        enabledTypes,
                        comebackEnabled,
                        seriesTarget,
                        blitzEnabled
                    })
                );
            } catch {
                remember.checked = false;
            }
        }

        function restorePreferences() {
            if (!remember) return;
            let prefs;
            try {
                prefs = JSON.parse(localStorage.getItem(preferencesKey));
            } catch {
                return;
            }
            if (!prefs || !['computer', 'human'].includes(prefs.playMode)) return;
            remember.checked = true;
            applyGameMode(prefs.playMode);
            const restore = (buttons, find) => Array.from(buttons).find(find)?.click();
            restore(ui.boardSizeButtons, (b) => b.id === 'size-' + prefs.boardSize);
            restore(ui.symbolButtons, (b) => b.textContent === prefs.playerSymbol);
            restore(ui.difficultyButtons, (b) => b.id === prefs.difficulty);
            restore(document.querySelectorAll('.series-btn'), (b) => Number(b.dataset.target) === prefs.seriesTarget);
            if (prefs.blitzEnabled === true) document.getElementById('blitz-mode-btn')?.click();
            ui.specialFieldsToggle.checked = prefs.specialFieldsEnabled === true;
            ui.comebackToggle.checked = prefs.comebackEnabled === true;
            for (const [type, control] of Object.entries(ui.fieldToggles))
                control.checked = Array.isArray(prefs.enabledTypes) && prefs.enabledTypes.includes(type);
            ui.specialFieldsToggle.dispatchEvent(new Event('change'));
        }

        function updateMemoryCount() {
            const element = document.getElementById('ai-memory-count');
            if (element) element.textContent = ai.getMemorySize();
        }

        function select(buttons, selected) {
            for (const button of buttons) {
                button.classList.toggle('active', button === selected);
                button.setAttribute('aria-pressed', String(button === selected));
            }
        }

        function applyGameMode(mode) {
            select(
                ui.modeButtons,
                Array.from(ui.modeButtons).find((button) => button.id === mode)
            );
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
                select(
                    buttons,
                    Array.from(buttons).find((button) => button.classList.contains('active'))
                );
                for (const button of buttons) button.addEventListener('click', () => select(buttons, button));
            }
            view.initSpecialFieldOptions(ui);
            timer.injectMenuOptions(resetScores);
            restorePreferences();
            remember?.addEventListener('change', () => {
                if (!remember.checked) {
                    try {
                        localStorage.removeItem(preferencesKey);
                    } catch {
                        /* Speicher gesperrt */
                    }
                }
            });
            ui.startButton.addEventListener('click', handleStartRequest);
            ui.restartButton.addEventListener('click', resetGame);
            ui.menuButton.addEventListener('click', returnToMainMenu);
            updateMemoryCount();
            document.getElementById('ai-memory-reset')?.addEventListener('click', () => {
                if (confirm(TicTacLanguage.text('resetMemory'))) {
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
                if (!playMode) ui.errorText.textContent = TicTacLanguage.text('chooseMode');
                else if (!boardSize) ui.errorText.textContent = TicTacLanguage.text('chooseBoard');
                else if (!playerSymbol) ui.errorText.textContent = TicTacLanguage.text('chooseSymbol');
                else ui.errorText.textContent = TicTacLanguage.text('chooseDifficulty');
                return;
            }
            ui.errorText.style.display = 'none';
            const options = {
                playMode,
                difficulty,
                playerSymbol,
                boardSize,
                player1Name: playMode === 'human' ? ui.player1Input.value : '',
                player2Name: playMode === 'human' ? ui.player2Input.value : '',
                ...view.readSpecialFieldOptions(ui),
                ...timer.readOptions()
            };
            savePreferences(options);
            startConfiguredGame(options);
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
            if (remember?.checked) restorePreferences();
        }

        return { bindMenuEvents, resetMenuUI };
    }
    return { create };
})();
