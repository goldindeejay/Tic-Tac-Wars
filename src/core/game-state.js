/* global TicTacLanguage */
/* global TicTacFieldRegistry */
/* exported TicTacGameState */

/**
 * @typedef {'X'|'O'} PlayerSymbol
 * @typedef {'menu'|'starting'|'humanTurn'|'computerTurn'|'resolvingMove'|'selectingSwap'|'finished'} GamePhase
 *
 * @typedef {Object} MatchSettings
 * @property {3|5|7} boardSize
 * @property {number} requiredToWin
 * @property {PlayerSymbol} playerSymbol
 * @property {PlayerSymbol} computerSymbol
 * @property {'computer'|'human'} playMode
 * @property {'easy'|'middle'|'hard'|'adaptive'} difficulty
 * @property {string} player1Name
 * @property {string} player2Name
 * @property {boolean} specialFieldsEnabled
 * @property {ReadonlyArray<FieldType>} enabledTypes Wählbare Typen ohne die automatisch belegten Ecken.
 * @property {boolean} comebackEnabled
 * @property {1|2|3} seriesTarget Anzahl benötigter Siege.
 * @property {boolean} blitzEnabled
 *
 * @typedef {{cellIndex: number, owner: PlayerSymbol, counterAvailable: boolean}} Shield
 * @typedef {{source: number, targets: number[]}} SwapSelection
 *
 * @typedef {Object} RoundState
 * @property {GamePhase} phase
 * @property {Array<PlayerSymbol|''>} board Zeilenweise, ab Index 0. Leere Felder enthalten den leeren String.
 * @property {PlayerSymbol|''} currentPlayer Bis zur Startspielerwahl leer.
 * @property {number} turnNumber Steigt auch bei einem Extrazug.
 * @property {number[]} winningCellIndices
 * @property {Record<FieldType, number[]>} specialFields Noch nicht verbrauchte Felder.
 * @property {{extraTurn: boolean, shields: Shield[]}} activeSpecialEffects
 * @property {SwapSelection|null} swap
 * @property {number|null} lastTriggeredIndex
 * @property {{midMatchSpawned: boolean, emergencySpawned: boolean}} comeback
 *
 * @typedef {Object} GameState
 * @property {Readonly<MatchSettings>} settings
 * @property {{player: number, computer: number, ties: number}} scores Auch lokal steht computer für Spieler 2.
 * @property {RoundState} round Neustart und Menüwechsel ersetzen dieses Objekt.
 */
const TicTacGameState = (() => {
    const phase = Object.freeze({
        MENU: 'menu',
        STARTING: 'starting',
        HUMAN: 'humanTurn',
        COMPUTER: 'computerTurn',
        RESOLVING: 'resolvingMove',
        SWAP: 'selectingSwap',
        FINISHED: 'finished'
    });

    // Menü und Neustart ersetzen die gesamte Runde. Innerhalb einer Runde gilt dieser Ablauf.
    const transitions = {
        [phase.STARTING]: [phase.HUMAN, phase.COMPUTER],
        [phase.HUMAN]: [phase.RESOLVING],
        [phase.COMPUTER]: [phase.RESOLVING],
        [phase.RESOLVING]: [phase.HUMAN, phase.COMPUTER, phase.SWAP, phase.FINISHED],
        [phase.SWAP]: [phase.RESOLVING]
    };

    /**
     * @param {RoundState} round
     * @param {GamePhase} next
     * @throws {Error} Bei einem unzulässigen Übergang innerhalb derselben Runde.
     */
    function transition(round, next) {
        if (!transitions[round.phase]?.includes(next)) {
            throw new Error(`Invalid game phase transition: ${round.phase} → ${next}`);
        }
        round.phase = next;
    }

    /**
     * @param {Partial<Omit<MatchSettings, 'requiredToWin'|'computerSymbol'>>} [options] Auswahl im Menü.
     * @returns {Readonly<MatchSettings>} Geprüfte Einstellungen mit abgeleitetem Gegensymbol und Siegziel.
     */
    function createSettings(options = {}) {
        const { boardSize = 3, playerSymbol = 'X', playMode = 'computer', specialFieldsEnabled = false } = options;
        if (![3, 5, 7].includes(boardSize)) throw new RangeError('Invalid board size');
        if (!['X', 'O'].includes(playerSymbol) || !['computer', 'human'].includes(playMode))
            throw new Error('Invalid player settings');
        const difficulty = options.difficulty ?? 'middle';
        const seriesTarget = options.seriesTarget ?? 1;
        if (!['easy', 'middle', 'hard', 'adaptive'].includes(difficulty)) throw new RangeError('Invalid difficulty');
        if (![1, 2, 3].includes(seriesTarget)) throw new RangeError('Invalid series target');
        const enabledTypes = TicTacFieldRegistry.selectable
            .map(({ type }) => type)
            .filter((type) => specialFieldsEnabled && options.enabledTypes?.includes(type));
        return Object.freeze({
            boardSize,
            requiredToWin: boardSize,
            playerSymbol,
            computerSymbol: playerSymbol === 'X' ? 'O' : 'X',
            playMode,
            difficulty,
            player1Name:
                options.player1Name ||
                (playMode === 'human' ? TicTacLanguage.text('playerOne') : TicTacLanguage.text('player')),
            player2Name:
                options.player2Name ||
                (playMode === 'human' ? TicTacLanguage.text('playerTwo') : TicTacLanguage.text('computerName')),
            specialFieldsEnabled,
            enabledTypes: Object.freeze(enabledTypes),
            comebackEnabled: specialFieldsEnabled && Boolean(options.comebackEnabled),
            seriesTarget,
            blitzEnabled: Boolean(options.blitzEnabled)
        });
    }

    /**
     * @param {Readonly<MatchSettings>} [settings] Ohne Einstellungen entsteht der Menüzustand.
     * @returns {RoundState} Eigene Listen für das Brett, die Spezialfelder und aktive Schilde.
     */
    function createRound(settings) {
        return {
            phase: settings ? phase.STARTING : phase.MENU,
            board: settings ? Array(settings.boardSize ** 2).fill('') : [],
            currentPlayer: '',
            turnNumber: 0,
            winningCellIndices: [],
            specialFields: TicTacFieldRegistry.emptyPositions(),
            activeSpecialEffects: { extraTurn: false, shields: [] },
            swap: null,
            lastTriggeredIndex: null,
            comeback: { midMatchSpawned: false, emergencySpawned: false }
        };
    }

    /**
     * @returns {GameState} Neue Partie im Menü mit leerem Punktestand.
     */
    function create() {
        return { settings: createSettings(), scores: { player: 0, computer: 0, ties: 0 }, round: createRound() };
    }

    /** Prüft die Runde zwischen zwei Eingaben oder nach einer geplanten Aktion. */
    function validate({ round, settings }, timerActive = false) {
        const { board, currentPlayer, swap, specialFields, winningCellIndices } = round;
        const validIndex = (index) => Number.isInteger(index) && index >= 0 && index < board.length;
        const symbols = ['X', 'O'];
        const idle = round.phase === phase.MENU || round.phase === phase.STARTING;
        function check(valid, field) {
            if (!valid) throw new Error('Invalid game state: ' + field);
        }
        check(Object.values(phase).includes(round.phase), 'phase');
        check(
            Array.isArray(board) && board.length === (round.phase === phase.MENU ? 0 : settings.boardSize ** 2),
            'board size'
        );
        check(
            [...board].every((mark) => mark === '' || symbols.includes(mark)),
            'board symbol'
        );
        check(idle ? currentPlayer === '' : symbols.includes(currentPlayer), 'current player');
        if (round.phase === phase.HUMAN || round.phase === phase.COMPUTER) {
            check(
                (round.phase === phase.COMPUTER) ===
                    (settings.playMode === 'computer' && currentPlayer === settings.computerSymbol),
                'turn owner'
            );
        }
        const occupied = new Set();
        for (const { type } of TicTacFieldRegistry.all) {
            check(Array.isArray(specialFields[type]), type);
            for (const index of specialFields[type]) {
                // Zwischen Setzen und Dispatch trägt das auslösende Feld schon ein Symbol.
                check(
                    validIndex(index) && !occupied.has(index) && (!board[index] || round.phase === phase.RESOLVING),
                    type
                );
                occupied.add(index);
            }
        }
        for (const { cellIndex, owner, counterAvailable } of round.activeSpecialEffects.shields) {
            check(
                validIndex(cellIndex) &&
                    !occupied.has(cellIndex) &&
                    symbols.includes(owner) &&
                    board[cellIndex] === owner &&
                    typeof counterAvailable === 'boolean',
                'shield'
            );
            occupied.add(cellIndex);
        }
        if (round.phase === phase.SWAP) {
            check(
                validIndex(swap?.source) && board[swap.source] === currentPlayer && !occupied.has(swap.source),
                'swap source'
            );
            check(
                Array.isArray(swap.targets) &&
                    swap.targets.length > 0 &&
                    new Set(swap.targets).size === swap.targets.length &&
                    swap.targets.every(
                        (i) => validIndex(i) && !occupied.has(i) && board[i] && board[i] !== currentPlayer
                    ),
                'swap targets'
            );
        } else check(swap === null, 'swap outside selection');
        check(
            Array.isArray(winningCellIndices) &&
                (!winningCellIndices.length ||
                    (round.phase === phase.FINISHED &&
                        winningCellIndices.length === settings.requiredToWin &&
                        new Set(winningCellIndices).size === winningCellIndices.length &&
                        winningCellIndices.every(
                            (i) => validIndex(i) && board[i] && board[i] === board[winningCellIndices[0]]
                        ))),
            'winning cells'
        );
        check(!timerActive || (settings.blitzEnabled && [phase.HUMAN, phase.SWAP].includes(round.phase)), 'turn timer');
        return true;
    }

    return Object.freeze({ phase, transition, validate, createSettings, createRound, create });
})();
