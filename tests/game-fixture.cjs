const vm = require('node:vm');

module.exports = function createGame(scripts) {
    const byId = new Map(),
        ls = new Map();

    function makeEl(tag = 'div', id = '') {
        const el = {
            tagName: tag.toUpperCase(),
            id,
            className: '',
            children: new Array(),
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
                if (v === '') this.children = new Array();
                const ids = this._html.match(/id="([^"]+)"/g);
                if (ids)
                    ids.forEach((s) => {
                        const k = s.slice(4, -1);
                        if (!byId.has(k)) makeEl('input', k);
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
                (this.listeners[ev] = this.listeners[ev] || new Array()).push(fn);
            },
            dispatchEvent(ev) {
                (this.listeners[ev.type] || new Array()).forEach((fn) => fn(ev));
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
                const out = new Array();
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

    const body = makeEl('body'),
        modeC = makeEl('div'),
        gameC = makeEl('div'),
        boardEl = makeEl('div'),
        cellC = makeEl('div', 'cell-container');
    modeC.className = 'mode-container';
    gameC.className = 'game-container';
    boardEl.className = 'game-board';
    boardEl.appendChild(cellC);
    const statusEl = makeEl('div'),
        scoresEl = makeEl('div', 'scores-text'),
        errEl = makeEl('div', 'error-text'),
        diffC = makeEl('div'),
        symC = makeEl('div'),
        specO = makeEl('div', 'special-field-options');
    statusEl.className = 'status-text';
    diffC.className = 'difficulty-container';
    symC.className = 'symbol-container';
    specO.className = 'special-fields-options';
    const playB = makeEl('button'),
        restB = makeEl('button'),
        menuB = makeEl('button'),
        helpB = makeEl('button');
    playB.className = 'play-button';
    restB.className = 'restart-button';
    menuB.className = 'menu-button';
    helpB.className = 'help-button';

    const modeBtns = new Array('computer', 'human').map((id, i) => {
        const b = makeEl('button', id);
        b.className = 'mode-button' + (i === 0 ? ' active' : '');
        return b;
    });
    const diffBtns = new Array('easy', 'middle', 'hard', 'adaptive').map((id, i) => {
        const b = makeEl('button', id);
        b.className = 'difficulty-button' + (i === 1 ? ' active' : '');
        return b;
    });
    const sizeBtns = new Array('size-3', 'size-5', 'size-7').map((id, i) => {
        const b = makeEl('button', id);
        b.className = 'board-size-button' + (i === 0 ? ' active' : '');
        return b;
    });
    const symBtns = new Array('X', 'O').map((s, i) => {
        const b = makeEl('button');
        b.textContent = s;
        b.className = 'symbol-button' + (i === 0 ? ' active' : '');
        return b;
    });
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
    ).map((id) => makeEl('input', id));
    const menuTutorial = makeEl('button');
    const tutC = makeEl('dialog'),
        tutDots = makeEl('div'),
        tutPrev = makeEl('button'),
        tutNext = makeEl('button'),
        tutClose = makeEl('button'),
        tutSteps = new Array();
    tutC.className = 'tutorial-container';
    tutDots.className = 'tutorial-dots';
    tutPrev.className = 'tutorial-prev';
    tutNext.className = 'tutorial-next';
    tutClose.className = 'tutorial-close';
    for (let i = 1; i <= 13; i++) {
        const s = makeEl('div');
        s.className = 'tutorial-step' + (i === 1 ? ' active' : '');
        s.dataset.step = String(i);
        tutC.appendChild(s);
        tutSteps.push(s);
    }
    tutC.append(makeEl('p', 'tutorial-progress'), tutPrev, tutDots, tutNext, tutClose);
    modeC.appendChild(menuTutorial);
    const legC = makeEl('div'),
        legClose = makeEl('button');
    legC.className = 'legend-container';
    legClose.className = 'legend-close';
    legC.appendChild(legClose);
    modeC.append(
        diffC,
        symC,
        specO,
        makeEl('div', 'playerNamesContainer'),
        makeEl('input', 'player1Name'),
        makeEl('input', 'player2Name'),
        errEl,
        playB,
        makeEl('span', 'ai-memory-count'),
        makeEl('button', 'ai-memory-reset'),
        makeEl('div', 'ai-memory-bar'),
        ...modeBtns,
        ...diffBtns,
        ...sizeBtns,
        ...symBtns,
        ...toggles
    );
    gameC.append(statusEl, boardEl, restB, menuB, helpB, scoresEl);
    body.append(modeC, gameC, tutC, legC);

    const docListeners = {},
        selMap = {
            '.mode-button': modeBtns,
            '.mode-button.active': modeBtns.filter((b) => b.classList.contains('active')),
            '.difficulty-button': diffBtns,
            '.difficulty-button.active': diffBtns.filter((b) => b.classList.contains('active')),
            '.board-size-button': sizeBtns,
            '.board-size-button.active': sizeBtns.filter((b) => b.classList.contains('active')),
            '.symbol-button': symBtns,
            '.symbol-button.active': symBtns.filter((b) => b.classList.contains('active')),
            '.tutorial-step': tutSteps,
            '.tutorial-step.active': tutSteps.filter((x) => x.classList.contains('active')),
            '.mode-container': new Array(modeC),
            '.game-container': new Array(gameC),
            '.game-board': new Array(boardEl),
            '.status-text': new Array(statusEl),
            '.play-button': new Array(playB),
            '.restart-button': new Array(restB),
            '.menu-button': new Array(menuB),
            '.help-button': new Array(helpB),
            '.difficulty-container': new Array(diffC),
            '.symbol-container': new Array(symC),
            '.special-fields-options': new Array(specO),
            '.tutorial-button': [menuTutorial],
            '.tutorial-container': new Array(tutC),
            '.legend-container': new Array(legC),
            '.tutorial-prev': new Array(tutPrev),
            '.tutorial-next': new Array(tutNext),
            '.tutorial-close': new Array(tutClose),
            '.tutorial-dots': new Array(tutDots),
            '.legend-close': new Array(legClose)
        };
    const document = {
        body,
        head: makeEl('head'),
        getElementById: (id) => byId.get(id) || null,
        createElement: (tag) => makeEl(tag),
        createElementNS: (_, tag) => makeEl(tag),
        addEventListener: (ev, fn) => {
            (docListeners[ev] = docListeners[ev] || new Array()).push(fn);
        },
        dispatchEvent: (ev) => {
            (docListeners[ev.type] || new Array()).forEach((fn) => fn(ev));
        },
        querySelector: (s) => document.querySelectorAll(s).at(0) || null,
        querySelectorAll: (s) => selMap[s] || new Array()
    };
    const intervalCallbacks = [];
    const win = {
        document,
        localStorage: {
            getItem: (k) => (ls.has(k) ? ls.get(k) : null),
            setItem: (k, v) => ls.set(k, String(v)),
            removeItem: (k) => ls.delete(k)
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
        safeParticlesLoad() {},
        triggerParticleEffect() {},
        triggerExplosionEffect() {},
        triggerShieldEffect() {},
        triggerSwapEffect() {},
        triggerWildEffect() {}
    };
    win.window = win;
    const ctx = vm.createContext(win);

    for (const [filename, script] of scripts) vm.runInContext(script, ctx, { filename });
    const modules = vm.runInContext(
        '({ TicTacConfig, TicTacFieldFx, TicTacBoardManager, TicTacAI, TicTacSpecialFieldLogic, TicTacTournamentTimer, TicTacScoreController, TicTacUIController, TicTacWars })',
        ctx
    );
    return {
        vm,
        win,
        ctx,
        ...modules,
        document,
        makeEl,
        ls,
        cellC,
        statusEl,
        gameC,
        tutC,
        tutNext,
        tutPrev,
        tutClose,
        tutDots,
        menuTutorial,
        intervalCallbacks,
        modeBtns,
        symBtns,
        sizeBtns,
        diffBtns,
        selMap,
        playB
    };
};
