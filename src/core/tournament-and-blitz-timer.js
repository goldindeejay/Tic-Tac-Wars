/* global TicTacLanguage */
/* global createConfettiEffect, TicTacConfig */
/* exported TicTacTournamentTimer */

const TicTacTournamentTimer = (() => {
    let seriesTarget = 1; // 1 = Einzelspiel, 2 = Best of 3, 3 = Best of 5
    let blitzEnabled = false;
    const { turnDuration, timerRefresh } = TicTacConfig.timings;
    const { timerWarningFraction, timerCriticalFraction } = TicTacConfig.ui;
    const blitzLabel = () =>
        `⚡ Blitz (${turnDuration / 1000}s): ${blitzEnabled ? TicTacLanguage.text('on') : TicTacLanguage.text('off')}`;

    function injectMenuOptions(onReset) {
        const difficultySection = document.querySelector('.difficulty-container');
        if (!difficultySection || document.getElementById('tournament-mode-section')) return;

        const tournamentSection = document.createElement('div');
        tournamentSection.id = 'tournament-mode-section';
        tournamentSection.className = 'mode-section';
        tournamentSection.innerHTML = `
            <div class="mode-title" data-i18n="series">Turnier & Tempo</div>
            <div class="difficulty-buttons" id="series-buttons">
                <button type="button" class="difficulty-button series-btn active" data-target="1" data-i18n="single">Einzelspiel</button>
                <button type="button" class="difficulty-button series-btn" data-target="2" data-i18n="bestThree">Best of 3 🏆</button>
                <button type="button" class="difficulty-button series-btn" data-target="3" data-i18n="bestFive">Best of 5 🏆</button>
                <button type="button" class="difficulty-button" id="blitz-mode-btn">${blitzLabel()}</button>
            </div>
        `;
        TicTacLanguage.translateMarkup(tournamentSection);
        difficultySection.insertAdjacentElement('afterend', tournamentSection);

        tournamentSection.querySelectorAll('.series-btn').forEach((btn) => {
            btn.setAttribute('aria-pressed', String(btn.classList.contains('active')));
            btn.addEventListener('click', () => {
                tournamentSection.querySelectorAll('.series-btn').forEach((b) => {
                    b.classList.remove('active');
                    b.setAttribute('aria-pressed', 'false');
                });
                btn.classList.add('active');
                btn.setAttribute('aria-pressed', 'true');
                seriesTarget = parseInt(btn.dataset.target, 10) || 1;
                if (typeof onReset === 'function') onReset();
            });
        });

        const blitzButton = document.getElementById('blitz-mode-btn');
        blitzButton.setAttribute('aria-pressed', 'false');
        blitzButton.addEventListener('click', () => {
            blitzEnabled = !blitzEnabled;
            blitzButton.classList.toggle('active', blitzEnabled);
            blitzButton.setAttribute('aria-pressed', String(blitzEnabled));
            blitzButton.textContent = blitzLabel();
        });
    }

    function createTurnTimer(clock) {
        let countdown = null;
        let refresh = null;
        function stopTurnTimer() {
            refresh?.cancel();
            countdown?.cancel();
            refresh = countdown = null;
            const bar = document.getElementById('blitz-timer-wrap');
            if (bar) bar.style.visibility = 'hidden';
        }

        function pauseTurnTimer() {
            const remainingMs = countdown?.remaining() ?? null;
            stopTurnTimer();
            return remainingMs;
        }

        function startTurnTimer(gameContainer, onTimeout, remainingTurnMs = turnDuration) {
            stopTurnTimer();
            if (!gameContainer) return;

            let timerContainer = document.getElementById('blitz-timer-wrap');
            if (!timerContainer) {
                timerContainer = document.createElement('div');
                timerContainer.id = 'blitz-timer-wrap';
                timerContainer.innerHTML = '<div id="blitz-timer-fill"></div>';
                const board = gameContainer.querySelector('.game-board');
                if (board) board.insertAdjacentElement('beforebegin', timerContainer);
            }
            timerContainer.style.visibility = 'visible';
            const fill = document.getElementById('blitz-timer-fill');
            countdown = clock.schedule(() => {
                stopTurnTimer();
                onTimeout?.();
            }, remainingTurnMs);
            const render = () => {
                const remainingMs = countdown.remaining();
                if (fill) {
                    // Die Zielwahl setzt denselben Zug fort. 3 von 10 Sekunden entsprechen 30 %.
                    fill.style.width = (remainingMs / turnDuration) * 100 + '%';
                    fill.style.background =
                        remainingMs <= turnDuration * timerCriticalFraction
                            ? '#e63946'
                            : remainingMs <= turnDuration * timerWarningFraction
                              ? '#ff9900'
                              : '#4caf50';
                }
                if (remainingMs > timerRefresh) refresh = clock.schedule(render, timerRefresh);
            };
            render();
        }

        return { startTurnTimer, stopTurnTimer, pauseTurnTimer, isActive: () => countdown !== null };
    }

    function checkSeriesWinner(gameState, statusElement) {
        const { seriesTarget } = gameState.settings;
        if (seriesTarget <= 1) return false;
        const playerOneWins = gameState.scores.player;
        const playerTwoWins = gameState.scores.computer;
        if (playerOneWins >= seriesTarget || playerTwoWins >= seriesTarget) {
            const champion =
                playerOneWins >= seriesTarget ? gameState.settings.player1Name : gameState.settings.player2Name;
            if (statusElement)
                statusElement.textContent = TicTacLanguage.text('seriesWinner', champion, playerOneWins, playerTwoWins);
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
        document.getElementById('blitz-timer-wrap')?.remove();
        const tournamentSection = document.getElementById('tournament-mode-section');
        if (tournamentSection) {
            tournamentSection.querySelectorAll('.series-btn').forEach((b) => {
                b.classList.remove('active');
                b.setAttribute('aria-pressed', 'false');
            });
            const first = tournamentSection.querySelector('.series-btn[data-target="1"]');
            if (first) {
                first.classList.add('active');
                first.setAttribute('aria-pressed', 'true');
            }
            const blitzButton = document.getElementById('blitz-mode-btn');
            if (blitzButton) {
                blitzButton.classList.remove('active');
                blitzButton.setAttribute('aria-pressed', String(blitzEnabled));
                blitzButton.textContent = blitzLabel();
            }
        }
    }

    return {
        injectMenuOptions,
        readOptions: () => ({ seriesTarget, blitzEnabled }),
        resetOptions,
        createTurnTimer,
        checkSeriesWinner
    };
})();
