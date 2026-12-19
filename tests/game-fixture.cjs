const vm = require('node:vm');

module.exports = function createGame(scripts) {
    const byId = new Map(),
        storage = new Map();

    function createElementStub(tag = 'div', id = '') {
        const el = {
            tagName: tag.toUpperCase(),
            id,
            className: '',
            children: [],
            parentNode: null,
            dataset: {},
            style: {},
            attributes: {},
            listeners: {},
            checked: false,
            disabled: false,
            value: '',
            _text: '',
            _html: '',
            classList: {
                set: new Set(),
                add(...c) {
                    c.forEach((x) => this.set.add(x));
                },
                remove(...c) {
                    c.forEach((x) => this.set.delete(x));
                },
                toggle(c, f) {
                    (f === undefined ? !this.set.has(c) : f) ? this.set.add(c) : this.set.delete(c);
                },
                contains(c) {
                    return this.set.has(c);
                }
            },
            get textContent() {
                return this._text;
            },
            set textContent(v) {
                this._text = String(v);
            },
            get innerHTML() {
                return this._html;
            },
            set innerHTML(v) {
                this._html = String(v);
                this._text = String(v).replace(/<[^>]*>/g, '');
                if (v === '') this.children = [];
                const ids = this._html.match(/id="([^"]+)"/g);
                if (ids)
                    ids.forEach((s) => {
                        const k = s.slice(4, -1);
                        if (!byId.has(k)) createElementStub('input', k);
                    });
            },
            appendChild(c) {
                c.parentNode = this;
                this.children.push(c);
                if (c.id) byId.set(c.id, c);
                return c;
            },
            get lastChild() {
                return this.children.at(-1);
            },
            append(...n) {
                n.forEach((x) => this.appendChild(x));
            },
            prepend(...n) {
                n.reverse().forEach((x) => {
                    x.parentNode = this;
                    this.children.unshift(x);
                });
            },
            removeChild(c) {
                this.children = this.children.filter((x) => x !== c);
            },
            remove() {
                if (this.parentNode) this.parentNode.removeChild(this);
                if (this.id) byId.delete(this.id);
            },
            insertAdjacentElement(_, c) {
                if (this.parentNode) this.parentNode.appendChild(c);
                if (c.id) byId.set(c.id, c);
            },
            setAttribute(k, v) {
                this.attributes[k] = v;
                if (k === 'id') {
                    this.id = v;
                    byId.set(v, el);
                }
            },
            removeAttribute(k) {
                delete this.attributes[k];
            },
            getBoundingClientRect() {
                return { left: 10, top: 10, width: 50, height: 50 };
            },
            addEventListener(ev, fn) {
                (this.listeners[ev] = this.listeners[ev] || []).push(fn);
            },
            dispatchEvent(ev) {
                (this.listeners[ev.type] || []).forEach((fn) => fn(ev));
            },
            click() {
                this.dispatchEvent({ type: 'click', target: this });
            },
            focus() {
                document.activeElement = this;
            },
            showModal() {
                this.open = true;
            },
            close() {
                this.open = false;
            },
            closest(s) {
                return s === '.cell' && this.className.includes('cell') ? this : null;
            },
            querySelector(s) {
                return this.querySelectorAll(s).at(0) || null;
            },
            querySelectorAll(s) {
                const out = [];
                const walk = (n) =>
                    n.children.forEach((c) => {
                        if (
                            (s === '.cell' && c.className.includes('cell')) ||
                            (s === '.tutorial-dot' && c.className.includes('tutorial-dot')) ||
                            (s === '.series-btn' && c.className.includes('series-btn'))
                        )
                            out.push(c);
                        else if (
                            s.startsWith('.tutorial-step') &&
                            c.className.includes('tutorial-step') &&
                            (s.endsWith('.active')
                                ? c.classList.contains('active')
                                : c.dataset.step === s.replace(/\D/g, ''))
                        )
                            out.push(c);
                        walk(c);
                    });
                walk(this);
                return out;
            }
        };
        if (id) byId.set(id, el);
        return el;
    }

    const body = createElementStub('body'),
        menuContainer = createElementStub('div'),
        gameContainer = createElementStub('div'),
        boardElement = createElementStub('div'),
        cellContainer = createElementStub('div', 'cell-container');
    menuContainer.className = 'mode-container';
    gameContainer.className = 'game-container';
    boardElement.className = 'game-board';
    boardElement.appendChild(cellContainer);
    const statusElement = createElementStub('div'),
        scoresElement = createElementStub('div', 'scores-text'),
        errorElement = createElementStub('div', 'error-text'),
        difficultyContainer = createElementStub('div'),
        symbolContainer = createElementStub('div'),
        specialFieldOptions = createElementStub('div', 'special-field-options');
    statusElement.className = 'status-text';
    difficultyContainer.className = 'difficulty-container';
    symbolContainer.className = 'symbol-container';
    specialFieldOptions.className = 'special-fields-options';
    const startButton = createElementStub('button'),
        restartButton = createElementStub('button'),
        menuButton = createElementStub('button'),
        helpButton = createElementStub('button');
    startButton.className = 'play-button';
    restartButton.className = 'restart-button';
    menuButton.className = 'menu-button';
    helpButton.className = 'help-button';

    const modeButtons = new Array('computer', 'human').map((id, i) => {
        const b = createElementStub('button', id);
        b.className = 'mode-button' + (i === 0 ? ' active' : '');
        return b;
    });
    const difficultyButtons = new Array('easy', 'middle', 'hard', 'adaptive').map((id, i) => {
        const b = createElementStub('button', id);
        b.className = 'difficulty-button' + (i === 1 ? ' active' : '');
        return b;
    });
    const sizeButtons = new Array('size-3', 'size-5', 'size-7').map((id, i) => {
        const b = createElementStub('button', id);
        b.className = 'board-size-button' + (i === 0 ? ' active' : '');
        return b;
    });
    const symbolButtons = new Array('X', 'O').map((s, i) => {
        const b = createElementStub('button');
        b.textContent = s;
        b.className = 'symbol-button' + (i === 0 ? ' active' : '');
        return b;
    });
    for (const button of [...modeButtons, ...difficultyButtons, ...sizeButtons, ...symbolButtons]) {
        if (button.className.endsWith(' active')) button.classList.add('active');
    }
    const toggles = new Array(
        'special-fields-toggle',
        'bomb-fields-toggle',
        'shield-fields-toggle',
        'swap-fields-toggle',
        'wild-fields-toggle',
        'cross-fields-toggle',
        'diagonal-fields-toggle',
        'shift-fields-toggle',
        'mirror-fields-toggle',
        'comeback-mechanism-toggle',
        'master-special-toggle'
    ).map((id) => createElementStub('input', id));
    const menuTutorial = createElementStub('button');
    const tutorialDialog = createElementStub('dialog'),
        tutorialDots = createElementStub('div'),
        tutorialPrevious = createElementStub('button'),
        tutorialNext = createElementStub('button'),
        tutorialClose = createElementStub('button'),
        tutorialSteps = [];
    tutorialDialog.className = 'tutorial-container';
    tutorialDots.className = 'tutorial-dots';
    tutorialPrevious.className = 'tutorial-prev';
    tutorialNext.className = 'tutorial-next';
    tutorialClose.className = 'tutorial-close';
    for (let i = 1; i <= 13; i++) {
        const s = createElementStub('div');
        s.className = 'tutorial-step' + (i === 1 ? ' active' : '');
        s.dataset.step = String(i);
        tutorialDialog.appendChild(s);
        tutorialSteps.push(s);
    }
    tutorialDialog.append(
        createElementStub('p', 'tutorial-progress'),
        tutorialPrevious,
        tutorialDots,
        tutorialNext,
        tutorialClose
    );
    menuContainer.appendChild(menuTutorial);
    const legendDialog = createElementStub('dialog'),
        legendClose = createElementStub('button');
    legendDialog.className = 'legend-container';
    legendClose.className = 'legend-close';
    legendDialog.appendChild(legendClose);
    menuContainer.append(
        difficultyContainer,
        symbolContainer,
        specialFieldOptions,
        createElementStub('div', 'playerNamesContainer'),
        createElementStub('input', 'player1Name'),
        createElementStub('input', 'player2Name'),
        errorElement,
        startButton,
        createElementStub('span', 'ai-memory-count'),
        createElementStub('button', 'ai-memory-reset'),
        createElementStub('div', 'ai-memory-bar'),
        ...modeButtons,
        ...difficultyButtons,
        ...sizeButtons,
        ...symbolButtons,
        ...toggles
    );
    gameContainer.append(statusElement, boardElement, restartButton, menuButton, helpButton, scoresElement);
    body.append(menuContainer, gameContainer, tutorialDialog, legendDialog);

    const documentListeners = {},
        elementsBySelector = {
            '.mode-button': modeButtons,
            '.mode-button.active': modeButtons.filter((b) => b.classList.contains('active')),
            '.difficulty-button': difficultyButtons,
            '.difficulty-button.active': difficultyButtons.filter((b) => b.classList.contains('active')),
            '.board-size-button': sizeButtons,
            '.board-size-button.active': sizeButtons.filter((b) => b.classList.contains('active')),
            '.symbol-button': symbolButtons,
            '.symbol-button.active': symbolButtons.filter((b) => b.classList.contains('active')),
            '.tutorial-step': tutorialSteps,
            '.tutorial-step.active': tutorialSteps.filter((x) => x.classList.contains('active')),
            '.mode-container': new Array(menuContainer),
            '.game-container': new Array(gameContainer),
            '.game-board': new Array(boardElement),
            '.status-text': new Array(statusElement),
            '.play-button': new Array(startButton),
            '.restart-button': new Array(restartButton),
            '.menu-button': new Array(menuButton),
            '.help-button': new Array(helpButton),
            '.difficulty-container': new Array(difficultyContainer),
            '.symbol-container': new Array(symbolContainer),
            '.special-fields-options': new Array(specialFieldOptions),
            '.tutorial-button': [menuTutorial],
            '.tutorial-container': new Array(tutorialDialog),
            '.legend-container': new Array(legendDialog),
            '.tutorial-prev': new Array(tutorialPrevious),
            '.tutorial-next': new Array(tutorialNext),
            '.tutorial-close': new Array(tutorialClose),
            '.tutorial-dots': new Array(tutorialDots),
            '.legend-close': new Array(legendClose)
        };
    const document = {
        body,
        head: createElementStub('head'),
        getElementById: (id) => byId.get(id) || null,
        createElement: (tag) => createElementStub(tag),
        createElementNS: (_, tag) => createElementStub(tag),
        addEventListener: (ev, fn) => {
            (documentListeners[ev] = documentListeners[ev] || []).push(fn);
        },
        dispatchEvent: (ev) => {
            (documentListeners[ev.type] || []).forEach((fn) => fn(ev));
        },
        querySelector: (s) => document.querySelectorAll(s).at(0) || null,
        querySelectorAll: (s) => elementsBySelector[s] || []
    };
    const intervalCallbacks = [];
    const browserWindow = {
        performance,
        document,
        localStorage: {
            getItem: (k) => (storage.has(k) ? storage.get(k) : null),
            setItem: (k, v) => storage.set(k, String(v)),
            removeItem: (k) => storage.delete(k)
        },
        AudioContext: class {
            constructor() {
                this.currentTime = 0;
                this.state = 'running';
                this.destination = {};
            }
            resume() {}
            createOscillator() {
                return {
                    type: '',
                    frequency: { setValueAtTime() {} },
                    connect() {},
                    disconnect() {},
                    start() {},
                    stop() {}
                };
            }
            createGain() {
                return {
                    gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
                    connect() {},
                    disconnect() {}
                };
            }
        },
        setTimeout: (fn) => {
            fn();
            return 1;
        },
        clearTimeout() {},
        setInterval: (fn) => intervalCallbacks.push(fn),
        clearInterval() {},
        URL: { createObjectURL: () => 'blob:x', revokeObjectURL() {} },
        Blob: class {},
        confirm: () => true,
        loadParticlesIfAvailable() {},
        triggerParticleEffect() {},
        triggerExplosionEffect() {},
        triggerShieldEffect() {},
        triggerSwapEffect() {},
        triggerWildEffect() {}
    };
    browserWindow.window = browserWindow;
    const scriptContext = vm.createContext(browserWindow);

    for (const [filename, script] of scripts) vm.runInContext(script, scriptContext, { filename });
    const modules = vm.runInContext(
        '({ TicTacGameState, TicTacFieldRegistry, TicTacInputController, TicTacConfig, TicTacSwapController, TicTacTurnController, TicTacFieldAnimations, TicTacBoardManager, TicTacAI, TicTacFieldPreview, TicTacMoveSearch, TicTacSpecialFieldActions, TicTacTournamentTimer, TicTacScoreController, TicTacUIController, TicTacWars })',
        scriptContext
    );
    function createMatch(options = {}) {
        const state = modules.TicTacGameState;
        const game = state.create();
        game.settings = state.createSettings(options);
        game.round = state.createRound(game.settings);
        return game;
    }
    return {
        createMatch,
        vm,
        browserWindow,
        scriptContext,
        ...modules,
        document,
        createElementStub,
        storage,
        cellContainer,
        statusElement,
        gameContainer,
        tutorialDialog,
        tutorialNext,
        tutorialPrevious,
        tutorialClose,
        tutorialDots,
        menuTutorial,
        intervalCallbacks,
        modeButtons,
        symbolButtons,
        sizeButtons,
        difficultyButtons,
        elementsBySelector,
        startButton
    };
};
