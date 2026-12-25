/* global TicTacLanguage */
/* global TicTacFieldAnimations, TicTacConfig, TicTacFieldRegistry */
/* exported TicTacUIController */

const TicTacUIController = (() => {
    function getElements() {
        return {
            // Spielmodus-Elemente
            modeContainer: document.querySelector('.mode-container'),
            gameContainer: document.querySelector('.game-container'),
            cellContainer: document.getElementById('cell-container'),
            statusText: document.querySelector('.status-text'),
            scoresText: document.getElementById('scores-text'),

            // Buttons
            modeButtons: document.querySelectorAll('.mode-button'),
            difficultyButtons: document.querySelectorAll('.difficulty-button'),
            boardSizeButtons: document.querySelectorAll('.board-size-button'),
            symbolButtons: document.querySelectorAll('.symbol-button'),
            startButton: document.querySelector('.play-button'),
            restartButton: document.querySelector('.restart-button'),
            menuButton: document.querySelector('.menu-button'),
            helpButton: document.querySelector('.help-button'),
            tutorialButtons: document.querySelectorAll('.tutorial-button'),

            // Spezielle Felder Toggles
            specialFieldsToggle: document.getElementById('special-fields-toggle'),
            // Spieler-Namen Eingabefelder
            player1Input: document.getElementById('player1Name'),
            player2Input: document.getElementById('player2Name'),
            playerNamesContainer: document.getElementById('playerNamesContainer'),

            // Fehlertext
            errorText: document.getElementById('error-text'),

            // Tutorial und Legende
            tutorialContainer: document.querySelector('.tutorial-container'),
            legendContainer: document.querySelector('.legend-container'),
            tutorialSteps: document.querySelectorAll('.tutorial-step'),
            tutorialPrev: document.querySelector('.tutorial-prev'),
            tutorialNext: document.querySelector('.tutorial-next'),
            tutorialClose: document.querySelector('.tutorial-close'),
            tutorialDots: document.querySelector('.tutorial-dots'),
            legendClose: document.querySelector('.legend-close')
        };
    }
    const types = TicTacFieldRegistry.selectable.map((field) => field.type);
    const fieldPresets = {
        classic: { fields: [], comeback: false },
        tactic: { fields: ['shield', 'swap', 'wild', 'shift'], comeback: false },
        chaos: { fields: types, comeback: true }
    };

    function syncSpecialFieldOptions(ui) {
        const panel = document.getElementById('special-field-options');
        if (panel) panel.hidden = !ui.specialFieldsToggle.checked;
        const enabled = types.filter((key) => ui.fieldToggles[key].checked);
        const total = types.length;
        const master = document.getElementById('master-special-toggle');
        if (master) {
            master.checked = enabled.length === total;
            master.indeterminate = enabled.length > 0 && enabled.length < total;
        }
        const summary = document.getElementById('special-fields-summary');
        const text = enabled.length + TicTacLanguage.text('of') + total + TicTacLanguage.text('enabledCount');
        if (summary && summary.textContent !== text) summary.textContent = text;
        panel?.querySelectorAll('[data-preset]').forEach((button) => {
            const preset = fieldPresets[button.dataset.preset];
            const selected =
                ui.comebackToggle.checked === preset.comeback &&
                enabled.length === preset.fields.length &&
                enabled.every((key) => preset.fields.includes(key));
            button.setAttribute('aria-pressed', String(selected));
        });
    }

    function initSpecialFieldOptions(ui) {
        ui.fieldToggles = Object.fromEntries(
            TicTacFieldRegistry.selectable.map(({ type, toggleId }) => [type, document.getElementById(toggleId)])
        );
        ui.comebackToggle = document.getElementById('comeback-mechanism-toggle');
        const sync = () => syncSpecialFieldOptions(ui);

        [ui.specialFieldsToggle, ui.comebackToggle, ...types.map((key) => ui.fieldToggles[key])].forEach((input) =>
            input.addEventListener('change', sync)
        );
        const master = document.getElementById('master-special-toggle');
        master?.addEventListener('change', () => {
            for (const key of types) ui.fieldToggles[key].checked = master.checked;
            sync();
        });
        document
            .getElementById('special-field-options')
            ?.querySelectorAll('[data-preset]')
            .forEach((button) => {
                button.addEventListener('click', () => {
                    const preset = fieldPresets[button.dataset.preset];
                    for (const key of types) ui.fieldToggles[key].checked = preset.fields.includes(key);
                    ui.comebackToggle.checked = preset.comeback;
                    sync();
                });
            });
        sync();
    }

    function readSpecialFieldOptions(ui) {
        return {
            specialFieldsEnabled: ui.specialFieldsToggle.checked,
            enabledTypes: types.filter((type) => ui.fieldToggles[type].checked),
            comebackEnabled: ui.comebackToggle.checked
        };
    }

    function resetSpecialFieldOptions(ui) {
        ui.specialFieldsToggle.checked = false;
        ui.comebackToggle.checked = false;
        for (const key of types) ui.fieldToggles[key].checked = false;
        syncSpecialFieldOptions(ui);
    }

    function getCurrentTutorialStep(ui) {
        const activeStep = ui.tutorialContainer.querySelector('.tutorial-step.active');
        return activeStep ? Number(activeStep.dataset.step) : 1;
    }

    function showTutorialStep(ui, step) {
        ui.tutorialSteps.forEach((s) => s.classList.toggle('active', Number(s.dataset.step) === step));
        Array.from(ui.tutorialDots.children).forEach((dot) => {
            const active = Number(dot.dataset.step) === step;
            dot.classList.toggle('active', active);
            if (active) dot.setAttribute('aria-current', 'step');
            else dot.removeAttribute('aria-current');
        });

        const prevHadFocus = document.activeElement === ui.tutorialPrev;
        ui.tutorialPrev.style.display = step === 1 ? 'none' : 'inline-block';
        ui.tutorialNext.textContent =
            step === ui.tutorialSteps.length ? TicTacLanguage.text('done') : TicTacLanguage.text('next');
        if (step === 1 && prevHadFocus) ui.tutorialNext.focus();

        const progress = document.getElementById('tutorial-progress');
        if (progress) {
            const title = ui.tutorialSteps[step - 1]?.querySelector('h3')?.textContent;
            progress.textContent =
                TicTacLanguage.text('step') +
                step +
                TicTacLanguage.text('of') +
                ui.tutorialSteps.length +
                (title ? ': ' + title : '');
        }
    }

    function initTutorialAndLegend(ui, setPaused) {
        let tutorialOpener = null;
        const syncPause = () => setPaused(Boolean(ui.tutorialContainer.open || ui.legendContainer.open));
        for (const dialog of [ui.tutorialContainer, ui.legendContainer]) dialog.addEventListener('close', syncPause);
        function openTutorial(opener) {
            if (ui.tutorialContainer.open) return;
            const mobile = window.matchMedia?.('(max-width: 768px), (pointer: coarse)')?.matches;
            tutorialOpener = opener ?? (mobile ? null : ui.tutorialButtons[0]);
            const target = mobile ? document.getElementById('tutorial-title') : ui.tutorialNext;
            target.autofocus = true;
            showTutorialStep(ui, 1);
            ui.tutorialContainer.showModal();
            syncPause();
            target.autofocus = false;
            target.focus({ preventScroll: true });
            const content = ui.tutorialContainer.querySelector('.tutorial-content');
            if (content) content.scrollTop = 0;
        }

        function closeTutorial() {
            if (!ui.tutorialContainer.open) return;
            const opener = tutorialOpener;
            tutorialOpener = null;
            ui.tutorialContainer.close();
            syncPause();
            opener?.focus({ preventScroll: true });
        }

        function openLegend() {
            if (ui.legendContainer.open) return;
            ui.legendContainer.showModal();
            syncPause();
            const panel = ui.legendContainer.querySelector('.legend-panel');
            if (panel) panel.scrollTop = 0;
        }

        document.querySelectorAll('[data-probability]').forEach((label) => {
            label.textContent = TicTacConfig.chanceLabel(label.dataset.probability);
        });
        for (let i = 0; i < ui.tutorialSteps.length; i++) {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'tutorial-dot';
            dot.dataset.step = i + 1;
            const title = ui.tutorialSteps[i].querySelector('h3')?.textContent;
            dot.setAttribute('aria-label', TicTacLanguage.text('step') + (i + 1) + (title ? ': ' + title : ''));
            dot.addEventListener('click', () => showTutorialStep(ui, i + 1));
            ui.tutorialDots.appendChild(dot);
        }
        ui.tutorialPrev.addEventListener('click', () => {
            const currentStep = getCurrentTutorialStep(ui);
            if (currentStep > 1) showTutorialStep(ui, currentStep - 1);
        });
        ui.tutorialNext.addEventListener('click', () => {
            const currentStep = getCurrentTutorialStep(ui);
            if (currentStep < ui.tutorialSteps.length) showTutorialStep(ui, currentStep + 1);
            else closeTutorial();
        });
        ui.tutorialClose.addEventListener('click', () => closeTutorial());
        const resetDemo = TicTacFieldAnimations.initializeLegendDemo(document.getElementById('ricochet-demo'));
        const closeLegend = () => {
            resetDemo();
            ui.legendContainer.close();
            syncPause();
            ui.helpButton.focus({ preventScroll: true });
        };
        ui.legendClose.addEventListener('click', closeLegend);
        ui.helpButton.addEventListener('click', () => openLegend());
        ui.legendContainer.addEventListener('cancel', (event) => {
            event.preventDefault();
            closeLegend();
        });
        ui.tutorialButtons.forEach((btn) => btn.addEventListener('click', () => openTutorial(btn)));
        ui.tutorialContainer.addEventListener('cancel', (e) => {
            e.preventDefault();
            closeTutorial();
        });
        document.addEventListener('keydown', (e) => {
            if (ui.tutorialContainer.open) {
                if (e.key === 'Tab') {
                    const first =
                        ui.tutorialPrev.style.display === 'none' ? ui.tutorialDots.children[0] : ui.tutorialPrev;
                    const last = ui.tutorialClose;
                    if (e.shiftKey && document.activeElement === first) {
                        e.preventDefault();
                        last.focus();
                    } else if (!e.shiftKey && document.activeElement === last) {
                        e.preventDefault();
                        first.focus();
                    }
                } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                    e.preventDefault();
                    const step = getCurrentTutorialStep(ui) + (e.key === 'ArrowRight' ? 1 : -1);
                    if (step >= 1 && step <= ui.tutorialSteps.length) showTutorialStep(ui, step);
                }
            }
        });
        return { openTutorial, openLegend };
    }

    function updateScoresDisplay(gameState, ui) {
        if (gameState.settings.playMode === 'computer') {
            ui.scoresText.textContent = TicTacLanguage.text(
                'symbolsScore',
                gameState.settings.player1Name,
                gameState.scores.player,
                gameState.settings.player2Name,
                gameState.scores.computer,
                gameState.scores.ties
            );
        } else {
            ui.scoresText.textContent = TicTacLanguage.text(
                'scores',
                gameState.settings.player1Name,
                gameState.scores.player,
                gameState.settings.player2Name,
                gameState.scores.computer,
                gameState.scores.ties
            );
        }
        ui.scoresText.style.display = 'block';
    }

    let fullLogHistory = [];

    function exportMoveLog(gameState) {
        const lines = [
            '=== TIC-TAC-WARS DEBUG-LOG ===',
            TicTacLanguage.text('logTime', new Date().toLocaleString(TicTacLanguage.locale)),
            gameState
                ? TicTacLanguage.text(
                      'logSettings',
                      gameState.settings.playMode,
                      gameState.settings.difficulty,
                      gameState.settings.boardSize,
                      gameState.settings.boardSize,
                      gameState.settings.requiredToWin
                  )
                : '',
            gameState ? TicTacLanguage.text('logPlayer', gameState.round.currentPlayer, gameState.round.phase) : '',
            gameState ? TicTacLanguage.text('logEffects', JSON.stringify(gameState.round.activeSpecialEffects)) : '',
            gameState ? TicTacLanguage.text('logFields', JSON.stringify(gameState.round.specialFields)) : '',
            gameState ? TicTacLanguage.text('logBoard', JSON.stringify(gameState.round.board)) : '',
            TicTacLanguage.text('logEvents'),
            ...fullLogHistory
        ]
            .filter(Boolean)
            .join('\n');

        const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `tictacwars-log-${Date.now()}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    }

    function addMoveLog(ui, message, gameState) {
        const timestamp = new Date().toLocaleTimeString(TicTacLanguage.locale, {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        const stamped = `[${timestamp}] ${message}`;
        fullLogHistory.push(stamped);

        let panel = document.getElementById('move-log-panel');
        if (!panel && ui.gameContainer) {
            panel = document.createElement('div');
            panel.id = 'move-log-panel';
            panel.className = 'move-log-panel';
            panel.innerHTML =
                '<div class="move-log-title"><span data-i18n="moves">📜 Spielverlauf</span><button type="button" id="export-log-btn" data-i18n="export">📥 Log exportieren</button></div><div id="move-log-list" class="move-log-list"></div>';
            TicTacLanguage.translateMarkup(panel);
            ui.gameContainer.appendChild(panel);
            const exportButton = document.getElementById('export-log-btn');
            if (exportButton) exportButton.onclick = () => exportMoveLog(gameState);
        }
        const list = document.getElementById('move-log-list');
        if (!list) return;
        const entry = document.createElement('div');
        entry.className = 'move-log-entry';
        entry.textContent = stamped;
        list.prepend(entry);
        while (list.children.length > TicTacConfig.ui.maxVisibleLogEntries) list.removeChild(list.lastChild);
    }

    function clearMoveLog() {
        fullLogHistory = [];
        const list = document.getElementById('move-log-list');
        if (list) list.innerHTML = '';
    }

    return {
        getElements,
        initSpecialFieldOptions,
        resetSpecialFieldOptions,
        readSpecialFieldOptions,
        initTutorialAndLegend,

        updateScoresDisplay,
        addMoveLog,
        clearMoveLog
    };
})();
