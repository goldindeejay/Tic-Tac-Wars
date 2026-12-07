const TicTacUIController = (() => {
    function syncAllSpecialFieldToggles(gameState, ui) {
        const map = [
            [ui.bombFieldsToggle, 'bombEnabled'],
            [ui.shieldFieldsToggle, 'shieldEnabled'],
            [ui.swapFieldsToggle, 'swapEnabled'],
            [ui.wildFieldsToggle, 'wildEnabled'],
            [ui.crossFieldsToggle, 'crossEnabled'],
            [ui.diagonalFieldsToggle, 'diagonalEnabled'],
            [ui.shiftFieldsToggle, 'shiftEnabled'],
            [ui.mirrorFieldsToggle, 'mirrorEnabled']
        ];
        let allOn = true;
        map.forEach(([el, prop]) => {
            if (el) {
                el.checked = Boolean(gameState.specialFields[prop]);
                if (!el.checked) allOn = false;
            }
        });
        const master = document.getElementById('master-special-toggle');
        if (master) master.checked = allOn;
    }

    function createNewSpecialFieldsUI(gameState, ui) {
        const container = document.querySelector('.special-fields-options');
        if (!container || document.getElementById('cross-fields-toggle')) return;

        const bar = document.createElement('div');
        bar.id = 'special-presets-bar';
        bar.style.cssText = 'grid-column: 1 / -1; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; padding:10px 12px; margin-bottom:10px; background:rgba(15,52,96,0.75); border-radius:10px; border:1px solid rgba(255,153,0,0.4);';
        bar.innerHTML = `
            <label style="display:flex; align-items:center; gap:8px; cursor:pointer; font-weight:bold; color:#ff9900; font-size:0.92rem;">
                <input type="checkbox" id="master-special-toggle" style="width:18px; height:18px; accent-color:#ff9900; cursor:pointer;">
                <span>⚡ Alle Spezialfelder</span>
            </label>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <button type="button" class="preset-btn" data-preset="classic" style="padding:4px 10px; border-radius:6px; border:1px solid #4361ee; background:#16213e; color:#fff; font-size:0.8rem; cursor:pointer;">Klassik</button>
                <button type="button" class="preset-btn" data-preset="tactic" style="padding:4px 10px; border-radius:6px; border:1px solid #4361ee; background:#16213e; color:#fff; font-size:0.8rem; cursor:pointer;">Taktik-Mix</button>
                <button type="button" class="preset-btn" data-preset="chaos" style="padding:4px 10px; border-radius:6px; border:1px solid #ff9900; background:#16213e; color:#ff9900; font-weight:bold; cursor:pointer;">Full Chaos 🔥</button>
            </div>
        `;
        container.prepend(bar);

        const items = [
            { id: 'cross-fields-toggle', label: 'Kreuzfelder (➕)', desc: 'Besetzt mit 85 % Chance die vier benachbarten Felder oben, unten, links und rechts.', checked: false, prop: 'crossEnabled', target: 'specialFields' },
            { id: 'diagonal-fields-toggle', label: 'Diagonalfelder (✖️)', desc: 'Besetzt mit 85 % Chance die vier diagonal benachbarten Felder.', checked: false, prop: 'diagonalEnabled', target: 'specialFields' },
            { id: 'shift-fields-toggle', label: 'Shift-Felder (⏩)', desc: 'Schiebt mit 80 % Chance alle ungeschützten Symbole der Reihe nach rechts zusammen.', checked: false, prop: 'shiftEnabled', target: 'specialFields' },
            { id: 'mirror-fields-toggle', label: 'Spiegelfelder (🪞)', desc: 'Kopiert dein Symbol mit 70 % Chance zusätzlich auf das punktgespiegelte freie Feld.', checked: false, prop: 'mirrorEnabled', target: 'specialFields' },
            { id: 'comeback-mechanism-toggle', label: 'Comeback-Mechanismus', desc: 'Spawnt bei Gleichstand oder drohender Niederlage taktische Zusatzfelder (➕, ✖️, 🛡️, 🃏, 💣).', checked: false, prop: 'enabled', target: 'comebackMechanism', divider: true }
        ];

        items.forEach(item => {
            if (item.divider) {
                const sep = document.createElement('div');
                sep.style.cssText = 'margin: 14px 0 10px 0; padding-top: 10px; border-top: 1px solid rgba(255, 153, 0, 0.35); color: #ff9900; font-weight: bold; font-size: 0.9rem; text-align: center;';
                sep.textContent = '⚡ Optionale Spielregel';
                container.appendChild(sep);
            }
            const opt = document.createElement('div');
            opt.className = 'special-field-option';
            opt.innerHTML = `<label class="switch"><input type="checkbox" id="${item.id}" ${item.checked ? 'checked' : ''}><span class="slider round"></span></label><span class="toggle-label">${item.label}</span>`;
            const desc = document.createElement('div');
            desc.className = 'special-field-description';
            desc.textContent = item.desc;
            container.append(opt, desc);
        });

        ui.crossFieldsToggle = document.getElementById('cross-fields-toggle');
        ui.diagonalFieldsToggle = document.getElementById('diagonal-fields-toggle');
        ui.shiftFieldsToggle = document.getElementById('shift-fields-toggle');
        ui.mirrorFieldsToggle = document.getElementById('mirror-fields-toggle');
        ui.comebackToggle = document.getElementById('comeback-mechanism-toggle');

        ui.crossFieldsToggle.addEventListener('change', () => { gameState.specialFields.crossEnabled = ui.crossFieldsToggle.checked; });
        ui.diagonalFieldsToggle.addEventListener('change', () => { gameState.specialFields.diagonalEnabled = ui.diagonalFieldsToggle.checked; });
        ui.shiftFieldsToggle.addEventListener('change', () => { gameState.specialFields.shiftEnabled = ui.shiftFieldsToggle.checked; });
        ui.mirrorFieldsToggle.addEventListener('change', () => { gameState.specialFields.mirrorEnabled = ui.mirrorFieldsToggle.checked; });

        const allProps = ['bombEnabled', 'shieldEnabled', 'swapEnabled', 'wildEnabled', 'crossEnabled', 'diagonalEnabled', 'shiftEnabled', 'mirrorEnabled'];
        const setAll = (val) => {
            allProps.forEach(p => { gameState.specialFields[p] = val; });
            syncAllSpecialFieldToggles(gameState, ui);
        };
        const masterEl = document.getElementById('master-special-toggle');
        if (masterEl) masterEl.addEventListener('change', () => setAll(masterEl.checked));

        container.querySelectorAll('.preset-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const mode = btn.dataset.preset;
                if (mode === 'classic') {
                    setAll(false);
                    gameState.comebackMechanism.enabled = false;
                } else if (mode === 'tactic') {
                    setAll(false);
                    ['shieldEnabled', 'swapEnabled', 'wildEnabled', 'shiftEnabled'].forEach(p => { gameState.specialFields[p] = true; });
                    gameState.comebackMechanism.enabled = false;
                } else if (mode === 'chaos') {
                    setAll(true);
                    gameState.comebackMechanism.enabled = true;
                }
                const cb = document.getElementById('comeback-mechanism-toggle');
                if (cb) cb.checked = gameState.comebackMechanism.enabled;
                syncAllSpecialFieldToggles(gameState, ui);
            });
        });

        [ui.bombFieldsToggle, ui.shieldFieldsToggle, ui.swapFieldsToggle, ui.wildFieldsToggle, ui.crossFieldsToggle, ui.diagonalFieldsToggle, ui.shiftFieldsToggle, ui.mirrorFieldsToggle].forEach(t => {
            if (t) t.addEventListener('change', () => syncAllSpecialFieldToggles(gameState, ui));
        });
        ui.comebackToggle.addEventListener('change', () => { gameState.comebackMechanism.enabled = ui.comebackToggle.checked; });
    }

    let tutorialOpener = null;

    function getCurrentTutorialStep(ui) {
        const activeStep = ui.tutorialContainer.querySelector('.tutorial-step.active');
        return activeStep ? Number(activeStep.dataset.step) : 1;
    }

    function showTutorialStep(ui, step) {
        ui.tutorialSteps.forEach(s => s.classList.toggle('active', Number(s.dataset.step) === step));
        Array.from(ui.tutorialDots.children).forEach(dot => {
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

    function initTutorialAndLegend(ui) {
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
            const cur = getCurrentTutorialStep(ui);
            if (cur > 1) showTutorialStep(ui, cur - 1);
        });
        ui.tutorialNext.addEventListener('click', () => {
            const cur = getCurrentTutorialStep(ui);
            if (cur < ui.tutorialSteps.length) showTutorialStep(ui, cur + 1);
            else closeTutorial(ui);
        });
        ui.tutorialClose.addEventListener('click', () => closeTutorial(ui));
        const resetDemo = TicTacFieldFx.initDemo(document.getElementById('ricochet-demo'));
        const closeLegend = () => { resetDemo(); ui.legendContainer.style.display = 'none'; ui.helpButton.focus(); };
        ui.legendClose.addEventListener('click', closeLegend);
        ui.helpButton.addEventListener('click', () => { ui.legendContainer.style.display = 'flex'; });
        ui.tutorialButtons.forEach(btn => btn.addEventListener('click', () => openTutorial(ui, btn)));
        ui.tutorialContainer.addEventListener('cancel', (e) => {
            e.preventDefault();
            closeTutorial(ui);
        });
        document.addEventListener('keydown', (e) => {
            if (ui.tutorialContainer.open) {
                if (e.key === 'Tab') {
                    const first = ui.tutorialPrev.style.display === 'none' ? ui.tutorialDots.children[0] : ui.tutorialPrev;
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
            } else if (e.key === 'Escape' && ui.legendContainer?.style.display === 'flex') {
                closeLegend();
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
            gameState ? `Modus: ${gameState.playMode} | Schwierigkeit: ${gameState.difficulty} | Brett: ${gameState.boardSize}x${gameState.boardSize} (Sieg: ${gameState.requiredToWin})` : '',
            gameState ? `Aktiver Spieler: ${gameState.currentPlayer} | GameRunning: ${gameState.gameRunning}` : '',
            gameState ? `Aktive Effekte: ${JSON.stringify(gameState.activeSpecialEffects)}` : '',
            gameState ? `Spezialfelder: ${JSON.stringify(gameState.specialFields)}` : '',
            gameState ? `Brett: ${JSON.stringify(gameState.board)}` : '',
            '--- Ereignisprotokoll (chronologisch) ---',
            ...fullLogHistory
        ].filter(Boolean).join('\n');

        const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `tictacwars-log-${Date.now()}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    }

    function addMoveLog(ui, message, gameState) {
        const ts = new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const stamped = `[${ts}] ${message}`;
        fullLogHistory.push(stamped);

        let panel = document.getElementById('move-log-panel');
        if (!panel && ui.gameContainer) {
            panel = document.createElement('div');
            panel.id = 'move-log-panel';
            panel.className = 'move-log-panel';
            panel.innerHTML = '<div class="move-log-title" style="display:flex; justify-content:space-between; align-items:center;"><span>📜 Spielverlauf</span><button type="button" id="export-log-btn" style="padding:2px 8px; font-size:0.75rem; border-radius:6px; border:1px solid #ff9900; background:#0f3460; color:#fff; cursor:pointer;">📥 Log exportieren</button></div><div id="move-log-list" class="move-log-list"></div>';
            ui.gameContainer.appendChild(panel);
            const expBtn = document.getElementById('export-log-btn');
            if (expBtn) expBtn.onclick = () => exportMoveLog(window._ttwDebugState || gameState);
        }
        if (gameState) window._ttwDebugState = gameState;
        const list = document.getElementById('move-log-list');
        if (!list) return;
        const entry = document.createElement('div');
        entry.className = 'move-log-entry';
        entry.textContent = stamped;
        list.prepend(entry);
        while (list.children.length > 25) list.removeChild(list.lastChild);
    }

    function clearMoveLog() {
        fullLogHistory = [];
        const list = document.getElementById('move-log-list');
        if (list) list.innerHTML = '';
    }

    return {
        createNewSpecialFieldsUI,
        initTutorialAndLegend,
        openTutorial,
        updateScoresDisplay,
        addMoveLog,
        clearMoveLog
    };
})();
