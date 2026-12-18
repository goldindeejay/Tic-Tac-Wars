const TicTacUIController = (() => {
    const fieldToggleIds = {
        bombFieldsToggle: 'bomb-fields-toggle',
        shieldFieldsToggle: 'shield-fields-toggle',
        swapFieldsToggle: 'swap-fields-toggle',
        wildFieldsToggle: 'wild-fields-toggle',
        crossFieldsToggle: 'cross-fields-toggle',
        diagonalFieldsToggle: 'diagonal-fields-toggle',
        shiftFieldsToggle: 'shift-fields-toggle',
        mirrorFieldsToggle: 'mirror-fields-toggle'
    };
    const fieldPresets = {
        classic: { fields: [], comeback: false },
        tactic: {
            fields: ['shieldFieldsToggle', 'swapFieldsToggle', 'wildFieldsToggle', 'shiftFieldsToggle'],
            comeback: false
        },
        chaos: { fields: Object.keys(fieldToggleIds), comeback: true }
    };

    function syncSpecialFieldOptions(ui) {
        const panel = document.getElementById('special-field-options');
        if (panel) panel.hidden = !ui.specialFieldsToggle.checked;
        const enabled = Object.keys(fieldToggleIds).filter((key) => ui[key].checked);
        const total = Object.keys(fieldToggleIds).length;
        const master = document.getElementById('master-special-toggle');
        if (master) {
            master.checked = enabled.length === total;
            master.indeterminate = enabled.length > 0 && enabled.length < total;
        }
        const summary = document.getElementById('special-fields-summary');
        const text = enabled.length + ' von ' + total + ' Feldtypen aktiv';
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
        for (const [key, id] of Object.entries(fieldToggleIds)) ui[key] = document.getElementById(id);
        ui.comebackToggle = document.getElementById('comeback-mechanism-toggle');
        const sync = () => syncSpecialFieldOptions(ui);

        [ui.specialFieldsToggle, ui.comebackToggle, ...Object.keys(fieldToggleIds).map((key) => ui[key])].forEach(
            (input) => input.addEventListener('change', sync)
        );
        const master = document.getElementById('master-special-toggle');
        master?.addEventListener('change', () => {
            for (const key of Object.keys(fieldToggleIds)) ui[key].checked = master.checked;
            sync();
        });
        document
            .getElementById('special-field-options')
            ?.querySelectorAll('[data-preset]')
            .forEach((button) => {
                button.addEventListener('click', () => {
                    const preset = fieldPresets[button.dataset.preset];
                    for (const key of Object.keys(fieldToggleIds)) ui[key].checked = preset.fields.includes(key);
                    ui.comebackToggle.checked = preset.comeback;
                    sync();
                });
            });
        sync();
    }

    function applySpecialFieldOptions(ui, gameState) {
        const fields = gameState.specialFields;
        fields.enabled = ui.specialFieldsToggle.checked;
        for (const key of Object.keys(fieldToggleIds)) {
            const type = key.replace('FieldsToggle', '');
            fields[`${type}Enabled`] = fields.enabled && ui[key].checked;
        }
        gameState.comebackMechanism.enabled = fields.enabled && ui.comebackToggle.checked;
    }

    function resetSpecialFieldOptions(ui) {
        ui.specialFieldsToggle.checked = false;
        ui.comebackToggle.checked = false;
        for (const key of Object.keys(fieldToggleIds)) ui[key].checked = false;
        syncSpecialFieldOptions(ui);
    }

    let tutorialOpener = null;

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
        ui.tutorialNext.textContent = step === ui.tutorialSteps.length ? 'Fertig' : 'Weiter';
        if (step === 1 && prevHadFocus) ui.tutorialNext.focus();

        const progress = document.getElementById('tutorial-progress');
        if (progress) {
            const title = ui.tutorialSteps[step - 1]?.querySelector('h3')?.textContent;
            progress.textContent = 'Schritt ' + step + ' von ' + ui.tutorialSteps.length + (title ? ': ' + title : '');
        }
    }

    function openTutorial(ui, opener = ui.tutorialButtons[0]) {
        if (ui.tutorialContainer.open) return;
        tutorialOpener = opener;
        showTutorialStep(ui, 1);
        ui.tutorialContainer.showModal();
        ui.tutorialNext.focus();
    }

    function closeTutorial(ui) {
        if (!ui.tutorialContainer.open) return;
        const opener = tutorialOpener;
        tutorialOpener = null;
        ui.tutorialContainer.close();
        opener?.focus();
    }

    function openLegend(ui) {
        if (!ui.legendContainer.open) ui.legendContainer.showModal();
    }

    function initTutorialAndLegend(ui) {
        document.querySelectorAll('[data-probability]').forEach((label) => {
            label.textContent = TicTacConfig.chanceLabel(label.dataset.probability);
        });
        for (let i = 0; i < ui.tutorialSteps.length; i++) {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'tutorial-dot';
            dot.dataset.step = i + 1;
            const title = ui.tutorialSteps[i].querySelector('h3')?.textContent;
            dot.setAttribute('aria-label', 'Schritt ' + (i + 1) + (title ? ': ' + title : ''));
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
            else closeTutorial(ui);
        });
        ui.tutorialClose.addEventListener('click', () => closeTutorial(ui));
        const resetDemo = TicTacFieldAnimations.initializeRicochetDemo(document.getElementById('ricochet-demo'));
        const closeLegend = () => {
            resetDemo();
            ui.legendContainer.close();
            ui.helpButton.focus();
        };
        ui.legendClose.addEventListener('click', closeLegend);
        ui.helpButton.addEventListener('click', () => openLegend(ui));
        ui.legendContainer.addEventListener('cancel', (event) => {
            event.preventDefault();
            closeLegend();
        });
        ui.tutorialButtons.forEach((btn) => btn.addEventListener('click', () => openTutorial(ui, btn)));
        ui.tutorialContainer.addEventListener('cancel', (e) => {
            e.preventDefault();
            closeTutorial(ui);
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
    }

    function updateScoresDisplay(gameState, ui) {
        if (gameState.playMode === 'computer') {
            ui.scoresText.textContent = `${gameState.player1Name}: ${gameState.scores.player} | ${gameState.player2Name}: ${gameState.scores.computer} | Unentschieden: ${gameState.scores.ties}`;
        } else {
            ui.scoresText.textContent = `${gameState.player1Name} (X): ${gameState.scores.player} | ${gameState.player2Name} (O): ${gameState.scores.computer} | Unentschieden: ${gameState.scores.ties}`;
        }
        ui.scoresText.style.display = 'block';
    }

    let fullLogHistory = [];

    function exportMoveLog(gameState) {
        const lines = [
            '=== TIC-TAC-WARS DEBUG-LOG ===',
            `Zeitpunkt: ${new Date().toLocaleString('de-DE')}`,
            gameState
                ? `Modus: ${gameState.playMode} | Schwierigkeit: ${gameState.difficulty} | Brett: ${gameState.boardSize}x${gameState.boardSize} (Sieg: ${gameState.requiredToWin})`
                : '',
            gameState ? `Aktiver Spieler: ${gameState.currentPlayer} | Runde beendet: ${gameState.roundOver}` : '',
            gameState ? `Aktive Effekte: ${JSON.stringify(gameState.activeSpecialEffects)}` : '',
            gameState ? `Spezialfelder: ${JSON.stringify(gameState.specialFields)}` : '',
            gameState ? `Brett: ${JSON.stringify(gameState.board)}` : '',
            '--- Ereignisprotokoll (chronologisch) ---',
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
        const timestamp = new Date().toLocaleTimeString('de-DE', {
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
                '<div class="move-log-title"><span>📜 Spielverlauf</span><button type="button" id="export-log-btn">📥 Log exportieren</button></div><div id="move-log-list" class="move-log-list"></div>';
            ui.gameContainer.appendChild(panel);
            const exportButton = document.getElementById('export-log-btn');
            if (exportButton) exportButton.onclick = () => exportMoveLog(window._ttwDebugState || gameState);
        }
        if (gameState) window._ttwDebugState = gameState;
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
        initSpecialFieldOptions,
        resetSpecialFieldOptions,
        applySpecialFieldOptions,
        initTutorialAndLegend,
        openTutorial,
        openLegend,
        updateScoresDisplay,
        addMoveLog,
        clearMoveLog
    };
})();
