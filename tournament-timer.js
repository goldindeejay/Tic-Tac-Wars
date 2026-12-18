const TicTacTournamentTimer = (() => {
    let seriesTarget = 1; // 1 = Einzelspiel, 2 = Best of 3, 3 = Best of 5
    let blitzEnabled = false;
    let timerInterval = null;
    let timerTimeout = null;
    let deadline = null;
    const { turnDuration, timerRefresh } = TicTacConfig.timings;
    const { timerWarningFraction, timerCriticalFraction } = TicTacConfig.ui;
    const blitzLabel = () => `⚡ Blitz (${turnDuration / 1000}s): ${blitzEnabled ? 'AN' : 'AUS'}`;

    function injectMenuOptions(onReset) {
        const diffSection = document.querySelector('.difficulty-container');
        if (!diffSection || document.getElementById('tournament-mode-section')) return;

        const sec = document.createElement('div');
        sec.id = 'tournament-mode-section';
        sec.className = 'mode-section';
        sec.innerHTML = `
            <div class="mode-title">Turnier & Tempo</div>
            <div class="difficulty-buttons" id="series-buttons">
                <button type="button" class="difficulty-button series-btn active" data-target="1">Einzelspiel</button>
                <button type="button" class="difficulty-button series-btn" data-target="2">Best of 3 🏆</button>
                <button type="button" class="difficulty-button series-btn" data-target="3">Best of 5 🏆</button>
                <button type="button" class="difficulty-button" id="blitz-mode-btn">${blitzLabel()}</button>
            </div>
        `;
        diffSection.insertAdjacentElement('afterend', sec);

        sec.querySelectorAll('.series-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                sec.querySelectorAll('.series-btn').forEach((b) => b.classList.remove('active'));
                btn.classList.add('active');
                seriesTarget = parseInt(btn.dataset.target, 10) || 1;
                if (typeof onReset === 'function') onReset();
            });
        });

        const blitzBtn = document.getElementById('blitz-mode-btn');
        blitzBtn.addEventListener('click', () => {
            blitzEnabled = !blitzEnabled;
            blitzBtn.classList.toggle('active', blitzEnabled);
            blitzBtn.textContent = blitzLabel();
        });
    }

    function stopTurnTimer() {
        clearInterval(timerInterval);
        clearTimeout(timerTimeout);
        timerInterval = timerTimeout = deadline = null;
        const bar = document.getElementById('blitz-timer-wrap');
        if (bar) bar.style.visibility = 'hidden';
    }

    function pauseTurnTimer() {
        const remaining = deadline === null ? null : Math.max(0, deadline - performance.now());
        stopTurnTimer();
        return remaining;
    }

    function startTurnTimer(gameContainer, onTimeout, duration = turnDuration) {
        stopTurnTimer();
        if (!blitzEnabled || !gameContainer) return;

        let wrap = document.getElementById('blitz-timer-wrap');
        if (!wrap) {
            wrap = document.createElement('div');
            wrap.id = 'blitz-timer-wrap';
            wrap.style.cssText =
                'max-width:500px; margin:0 auto 12px auto; background:#0f3460; border-radius:8px; overflow:hidden; height:10px; border:1px solid rgba(255,153,0,0.4);';
            wrap.innerHTML =
                '<div id="blitz-timer-fill" style="height:100%; width:100%; background:#4caf50; transition:width 0.2s linear;"></div>';
            const board = gameContainer.querySelector('.game-board');
            if (board) board.insertAdjacentElement('beforebegin', wrap);
        }
        wrap.style.visibility = 'visible';
        const fill = document.getElementById('blitz-timer-fill');
        deadline = performance.now() + duration;
        const render = () => {
            const remaining = Math.max(0, deadline - performance.now());
            if (fill) {
                fill.style.width = (remaining / turnDuration) * 100 + '%';
                fill.style.background =
                    remaining <= turnDuration * timerCriticalFraction
                        ? '#e63946'
                        : remaining <= turnDuration * timerWarningFraction
                          ? '#ff9900'
                          : '#4caf50';
            }
        };
        render();
        timerInterval = setInterval(render, timerRefresh);
        timerTimeout = setTimeout(() => {
            stopTurnTimer();
            onTimeout?.();
        }, duration);
    }

    function checkSeriesWinner(gameState, statusEl) {
        if (seriesTarget <= 1) return false;
        const p1 = gameState.scores.player;
        const p2 = gameState.scores.computer;
        if (p1 >= seriesTarget || p2 >= seriesTarget) {
            const champ = p1 >= seriesTarget ? gameState.player1Name : gameState.player2Name;
            if (statusEl) statusEl.textContent = `🏆 TURNIERSIEGER: ${champ} (${p1} : ${p2})!`;
            if (typeof createConfettiEffect === 'function') createConfettiEffect();
            gameState.scores.player = 0;
            gameState.scores.computer = 0;
            gameState.scores.ties = 0;
            return true;
        }
        return false;
    }

    function resetOptions() {
        seriesTarget = 1;
        blitzEnabled = false;
        stopTurnTimer();
        document.getElementById('blitz-timer-wrap')?.remove();
        const sec = document.getElementById('tournament-mode-section');
        if (sec) {
            sec.querySelectorAll('.series-btn').forEach((b) => b.classList.remove('active'));
            const first = sec.querySelector('.series-btn[data-target="1"]');
            if (first) first.classList.add('active');
            const blitzBtn = document.getElementById('blitz-mode-btn');
            if (blitzBtn) {
                blitzBtn.classList.remove('active');
                blitzBtn.textContent = blitzLabel();
            }
        }
    }

    return {
        injectMenuOptions,
        setSeriesTarget: (t) => {
            seriesTarget = t;
        },
        resetOptions,
        startTurnTimer,
        stopTurnTimer,
        pauseTurnTimer,
        checkSeriesWinner,
        getSeriesLabel: () => (seriesTarget > 1 ? ` (Best of ${seriesTarget * 2 - 1})` : '')
    };
})();
