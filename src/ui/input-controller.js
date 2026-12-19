/* exported TicTacInputController */

const TicTacInputController = (() => {
    function create({
        gameState,
        ui,
        state,
        board,
        timer,
        turns,
        ai,
        timings,
        scheduleRoundTask,
        addMoveLog,
        placeSymbol,
        dispatch,
        performSwap,
        cancelSwap
    }) {
        const { phase, transition } = state;
        const helpOpen = () => ui.tutorialContainer?.open || ui.legendContainer?.open;

        function bind() {
            const grid = ui.cellContainer;
            grid.addEventListener('focusin', (event) => board.setBoardTabStop(grid, event.target.closest('.cell')));
            grid.addEventListener('keydown', (event) => {
                if (!helpOpen()) board.handleBoardKeydown(event, grid, gameState.settings.boardSize);
            });
            // Maus, Touch und native Tastaturaktivierung laufen über dasselbe Button-Ereignis.
            grid.addEventListener('click', (event) => {
                const cell = event.target.closest('.cell');
                if (!cell || helpOpen()) return;
                const index = Number(cell.dataset.index);
                if (grid.children[index] !== cell) return;
                board.setBoardTabStop(grid, cell);
                if (gameState.round.phase === phase.SWAP) return selectSwapTarget(index);
                play(index, phase.HUMAN);
            });
        }

        function beginTurn() {
            const { round, settings } = gameState;
            const computer = turns.isComputerTurn(gameState);
            const expected = computer ? phase.COMPUTER : phase.HUMAN;
            transition(round, expected);
            // Dieselbe Phase kann nach einem Extrazug oder Spielerwechsel erneut auftreten.
            const turnNumber = ++round.turnNumber;
            const isCurrentTurn = () =>
                gameState.round === round && round.turnNumber === turnNumber && round.phase === expected;
            ui.statusText.textContent = turns.describeTurn(gameState);
            if (computer) {
                scheduleRoundTask(() => {
                    if (!isCurrentTurn()) return;
                    const index = ai.chooseMove(
                        gameState,
                        () => board.getRoundResult(gameState),
                        (player) => board.hasWinningLine(gameState, player)
                    );
                    play(index, phase.COMPUTER);
                }, timings.computerMoveDelay);
            } else if (settings.blitzEnabled) {
                timer.startTurnTimer(ui.gameContainer, () => {
                    if (!isCurrentTurn()) return;
                    play(ai.chooseRandomMove(round.board), phase.HUMAN, true);
                });
            }
        }

        /**
         * @param {number} index
         * @param {'humanTurn'|'computerTurn'} expectedPhase Schließt Eingaben während der Auswertung aus.
         * @param {boolean} [timedOut=false] Bei einem Zufallszug bleibt keine Zeit für eine Tauschwahl.
         */
        function play(index, expectedPhase, timedOut = false) {
            const { round } = gameState;
            if (round.phase !== expectedPhase || !Number.isInteger(index) || round.board[index] !== '') return;
            transition(round, phase.RESOLVING);
            const computer = expectedPhase === phase.COMPUTER;
            const remaining = timer.pauseTurnTimer();
            if (timedOut) addMoveLog('⚡ Zeit abgelaufen! Zufallszug ausgeführt.');
            placeSymbol(index, round.currentPlayer, computer);
            if (computer) dispatch(index);
            else scheduleRoundTask(() => dispatch(index, timedOut ? 0 : remaining), timings.animationDelay);
        }

        /**
         * @param {number} source Index des belegten Tauschfelds.
         * @param {number[]} targets Nicht leere Liste erlaubter Ziele.
         * @param {number|null} remaining Restzeit des ursprünglichen Zugs in Millisekunden oder null ohne Uhr.
         * @returns {() => void} Abbruchfunktion, die nur für diese Auswahl gültig ist.
         */
        function beginSwapSelection(source, targets, remaining) {
            const { round } = gameState;
            transition(round, phase.SWAP);
            const selection = { source, targets };
            round.swap = selection;
            const timeout = () => {
                if (gameState.round.swap !== selection) return;
                addMoveLog('⚡ Zeit abgelaufen! Tauschziel automatisch gewählt.');
                selectSwapTarget(targets[Math.floor(Math.random() * targets.length)]);
            };
            if (remaining !== null) {
                if (remaining <= 0) timeout();
                else timer.startTurnTimer(ui.gameContainer, timeout, remaining);
            }
            return () => {
                if (gameState.round.swap === selection && !helpOpen()) resolveSwap(null);
            };
        }

        function selectSwapTarget(index) {
            if (!gameState.round.swap.targets.includes(index)) {
                ui.statusText.textContent = board.getShield(gameState, index)
                    ? 'Dieses Feld ist durch ein Schild geschützt und kann nicht getauscht werden!'
                    : 'Bitte wähle ein markiertes Gegnerfeld zum Tauschen (oder klicke auf „Tausch abbrechen“)!';
                return;
            }
            resolveSwap(index);
        }

        function resolveSwap(target) {
            const { round } = gameState;
            const { source } = round.swap;
            transition(round, phase.RESOLVING);
            round.swap = null;
            timer.stopTurnTimer();
            if (target === null) cancelSwap();
            else performSwap(source, target);
        }

        return { bind, beginTurn, beginSwapSelection };
    }

    return { create };
})();
