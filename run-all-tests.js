const fs = require('fs'), path = require('path'), vm = require('vm');
const BASE = __dirname;
let passed = 0, failed = 0;
const assert = (c, m) => c ? passed++ : (failed++, console.error('❌ ' + m));
const byId = new Map(), ls = new Map();

function makeEl(tag = 'div', id = '') {
    const el = {
        tagName: tag.toUpperCase(), id, className: '', children: new Array(), parentNode: null,
        dataset: {}, style: {}, attributes: {}, listeners: {}, checked: false, disabled: false, value: '', _text: '', _html: '',
        classList: { set: new Set(), add(...c) { c.forEach(x => this.set.add(x)); }, remove(...c) { c.forEach(x => this.set.delete(x)); }, toggle(c, f) { (f === undefined ? !this.set.has(c) : f) ? this.set.add(c) : this.set.delete(c); }, contains(c) { return this.set.has(c); } },
        get textContent() { return this._text; }, set textContent(v) { this._text = String(v); },
        get innerHTML() { return this._html; }, set innerHTML(v) { this._html = String(v); this._text = String(v).replace(/<[^>]*>/g, ''); if (v === '') this.children = new Array(); const ids = this._html.match(/id="([^"]+)"/g); if (ids) ids.forEach(s => { const k = s.slice(4, -1); if (!byId.has(k)) makeEl('input', k); }); },
        appendChild(c) { c.parentNode = this; this.children.push(c); if (c.id) byId.set(c.id, c); return c; },
        append(...n) { n.forEach(x => this.appendChild(x)); }, prepend(...n) { n.reverse().forEach(x => { x.parentNode = this; this.children.unshift(x); }); }, removeChild(c) { this.children = this.children.filter(x => x !== c); },
        remove() { if (this.parentNode) this.parentNode.removeChild(this); if (this.id) byId.delete(this.id); },
        insertAdjacentElement(_, c) { if (this.parentNode) this.parentNode.appendChild(c); if (c.id) byId.set(c.id, c); },
        setAttribute(k, v) { this.attributes[k] = v; if (k === 'id') { this.id = v; byId.set(v, el); } }, removeAttribute(k) { delete this.attributes[k]; },
        getBoundingClientRect() { return { left: 10, top: 10, width: 50, height: 50 }; },
        addEventListener(ev, fn) { (this.listeners[ev] = this.listeners[ev] || new Array()).push(fn); },
        dispatchEvent(ev) { (this.listeners[ev.type] || new Array()).forEach(fn => fn(ev)); }, click() { this.dispatchEvent({ type: 'click', target: this }); },
        focus() { document.activeElement = this; },
        showModal() { this.open = true; }, close() { this.open = false; },
        closest(s) { return s === '.cell' && this.className.includes('cell') ? this : null; },
        querySelector(s) { return this.querySelectorAll(s).at(0) || null; },
        querySelectorAll(s) { const out = new Array(); const walk = n => n.children.forEach(c => { if ((s === '.cell' && c.className.includes('cell')) || (s === '.tutorial-dot' && c.className.includes('tutorial-dot')) || (s === '.series-btn' && c.className.includes('series-btn'))) out.push(c); else if (s.startsWith('.tutorial-step') && c.className.includes('tutorial-step') && (s.endsWith('.active') ? c.classList.contains('active') : c.dataset.step === s.replace(/\D/g, ''))) out.push(c); walk(c); }); walk(this); return out; }
    };
    if (id) byId.set(id, el); return el;
}

const body = makeEl('body'), modeC = makeEl('div'), gameC = makeEl('div'), boardEl = makeEl('div'), cellC = makeEl('div', 'cell-container');
modeC.className = 'mode-container'; gameC.className = 'game-container'; boardEl.className = 'game-board'; boardEl.appendChild(cellC);
const statusEl = makeEl('div'), scoresEl = makeEl('div', 'scores-text'), errEl = makeEl('div', 'error-text'), diffC = makeEl('div'), symC = makeEl('div'), specO = makeEl('div', 'special-field-options');
statusEl.className = 'status-text'; diffC.className = 'difficulty-container'; symC.className = 'symbol-container'; specO.className = 'special-fields-options';
const playB = makeEl('button'), restB = makeEl('button'), menuB = makeEl('button'), helpB = makeEl('button');
playB.className = 'play-button'; restB.className = 'restart-button'; menuB.className = 'menu-button'; helpB.className = 'help-button';

const modeBtns = new Array('computer', 'human').map((id, i) => { const b = makeEl('button', id); b.className = 'mode-button' + (i === 0 ? ' active' : ''); return b; });
const diffBtns = new Array('easy', 'middle', 'hard', 'adaptive').map((id, i) => { const b = makeEl('button', id); b.className = 'difficulty-button' + (i === 1 ? ' active' : ''); return b; });
const sizeBtns = new Array('size-3', 'size-5', 'size-7').map((id, i) => { const b = makeEl('button', id); b.className = 'board-size-button' + (i === 0 ? ' active' : ''); return b; });
const symBtns = new Array('X', 'O').map((s, i) => { const b = makeEl('button'); b.textContent = s; b.className = 'symbol-button' + (i === 0 ? ' active' : ''); return b; });
const toggles = new Array('special-fields-toggle', 'bomb-fields-toggle', 'shield-fields-toggle', 'swap-fields-toggle', 'wild-fields-toggle', 'cross-fields-toggle', 'diagonal-fields-toggle', 'shift-fields-toggle', 'mirror-fields-toggle', 'comeback-mechanism-toggle', 'master-special-toggle').map(id => makeEl('input', id));
const menuTutorial = makeEl('button');
const tutC = makeEl('dialog'), tutDots = makeEl('div'), tutPrev = makeEl('button'), tutNext = makeEl('button'), tutClose = makeEl('button'), tutSteps = new Array();
tutC.className = 'tutorial-container'; tutDots.className = 'tutorial-dots'; tutPrev.className = 'tutorial-prev'; tutNext.className = 'tutorial-next'; tutClose.className = 'tutorial-close';
for (let i = 1; i <= 13; i++) { const s = makeEl('div'); s.className = 'tutorial-step' + (i === 1 ? ' active' : ''); s.dataset.step = String(i); tutC.appendChild(s); tutSteps.push(s); }
tutC.append(makeEl('p', 'tutorial-progress'), tutPrev, tutDots, tutNext, tutClose);
modeC.appendChild(menuTutorial);
const legC = makeEl('div'), legClose = makeEl('button'); legC.className = 'legend-container'; legClose.className = 'legend-close'; legC.appendChild(legClose);
modeC.append(diffC, symC, specO, makeEl('div', 'playerNamesContainer'), makeEl('input', 'player1Name'), makeEl('input', 'player2Name'), errEl, playB, makeEl('span', 'ai-memory-count'), makeEl('button', 'ai-memory-reset'), makeEl('div', 'ai-memory-bar'), ...modeBtns, ...diffBtns, ...sizeBtns, ...symBtns, ...toggles);
gameC.append(statusEl, boardEl, restB, menuB, helpB, scoresEl); body.append(modeC, gameC, tutC, legC);

const docListeners = {}, selMap = { '.mode-button': modeBtns, '.mode-button.active': modeBtns.filter(b => b.classList.contains('active')), '.difficulty-button': diffBtns, '.difficulty-button.active': diffBtns.filter(b => b.classList.contains('active')), '.board-size-button': sizeBtns, '.board-size-button.active': sizeBtns.filter(b => b.classList.contains('active')), '.symbol-button': symBtns, '.symbol-button.active': symBtns.filter(b => b.classList.contains('active')), '.tutorial-step': tutSteps, '.tutorial-step.active': tutSteps.filter(x => x.classList.contains('active')), '.mode-container': new Array(modeC), '.game-container': new Array(gameC), '.game-board': new Array(boardEl), '.status-text': new Array(statusEl), '.play-button': new Array(playB), '.restart-button': new Array(restB), '.menu-button': new Array(menuB), '.help-button': new Array(helpB), '.difficulty-container': new Array(diffC), '.symbol-container': new Array(symC), '.special-fields-options': new Array(specO), '.tutorial-button': [menuTutorial], '.tutorial-container': new Array(tutC), '.legend-container': new Array(legC), '.tutorial-prev': new Array(tutPrev), '.tutorial-next': new Array(tutNext), '.tutorial-close': new Array(tutClose), '.tutorial-dots': new Array(tutDots), '.legend-close': new Array(legClose) };
const document = { body, head: makeEl('head'), getElementById: id => byId.get(id) || null, createElement: tag => makeEl(tag), createElementNS: (_, tag) => makeEl(tag), addEventListener: (ev, fn) => { (docListeners[ev] = docListeners[ev] || new Array()).push(fn); }, dispatchEvent: ev => { (docListeners[ev.type] || new Array()).forEach(fn => fn(ev)); }, querySelector: s => document.querySelectorAll(s).at(0) || null, querySelectorAll: s => selMap[s] || new Array() };
const intervalCallbacks = [];
const win = { document, localStorage: { getItem: k => ls.has(k) ? ls.get(k) : null, setItem: (k, v) => ls.set(k, String(v)), removeItem: k => ls.delete(k) }, AudioContext: class { constructor() { this.currentTime = 0; this.state = 'running'; this.destination = {}; } resume() {} createOscillator() { return { type: '', frequency: { setValueAtTime() {} }, connect() {}, disconnect() {}, start() {}, stop() {} }; } createGain() { return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {}, disconnect() {} }; } }, setTimeout: fn => { fn(); return 1; }, clearTimeout() {}, setInterval: fn => intervalCallbacks.push(fn), clearInterval() {}, URL: { createObjectURL: () => 'blob:x', revokeObjectURL() {} }, Blob: class {}, confirm: () => true, safeParticlesLoad() {}, triggerParticleEffect() {}, triggerExplosionEffect() {}, triggerShieldEffect() {}, triggerSwapEffect() {}, triggerWildEffect() {} };
win.window = win; const ctx = vm.createContext(win);

const html = fs.readFileSync(path.join(BASE, 'index.html'), 'utf8');
new Array('ai-engine.js', 'comeback-system.js', 'audio-stats.js', 'field-animations.js', 'special-field-logic.js', 'board-manager.js', 'ui-controller.js', 'tournament-timer.js', 'menu-controller.js', 'effects.js', 'game-logic.js').forEach(f => { assert(fs.existsSync(path.join(BASE, f)) && html.includes(`src="${f}"`), `Datei: ${f}`); vm.runInContext(fs.readFileSync(path.join(BASE, f), 'utf8').replace(/^const (TicTac\w+)/gm, 'window.$1'), ctx, { filename: f }); });
for (let s = 1; s <= 13; s++) assert(html.includes(`data-step="${s}"`), `Tutorial ${s}`);

const plan = ctx.TicTacFieldFx.plan;
const hits = (kind, size, source, allowed = () => true) =>
    Array.from(plan(kind, size, source, allowed), p => [p.index, p.bounce]);
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
assert(equal(hits('cross', 5, 10), [[5, false], [15, false], [11, false], [12, true]]),
    'Ricochet: Kreuz schlägt am linken Rand zwei Felder nach innen');
assert(equal(hits('cross', 5, 14), [[9, false], [19, false], [13, false], [12, true]]),
    'Ricochet: Kreuz am rechten Rand symmetrisch');
assert(equal(hits('cross', 5, 12), [[7, false], [17, false], [11, false], [13, false]]),
    'Ricochet: Kein Abpraller in der Brettmitte');
assert(equal(hits('diagonal', 5, 10), [[6, false], [16, false], [2, true], [22, true]]),
    'Ricochet: Diagonal spiegelt nur blockierte Achse');
assert(equal(hits('diagonal', 5, 0), [[6, false], [12, true]]),
    'Ricochet: Ecke spiegelt beide Achsen und doppelte Ziele zählen nur einmal');
assert(equal(hits('cross', 5, 10, i => i !== 12 && i !== 5), [[15, false], [11, false]]),
    'Ricochet: Gesperrte Direkt- und Abprallziele werden ausgelassen');
for (const size of [3, 5, 7]) {
    const valid = ['cross', 'diagonal'].every(kind => Array.from({ length: size * size }, (_, source) => {
        const destinations = plan(kind, size, source, () => true);
        return new Set(destinations.map(p => p.index)).size === destinations.length && destinations.every(p => {
            const distance = Math.max(Math.abs(Math.floor(p.index / size) - Math.floor(source / size)), Math.abs(p.index % size - source % size));
            return p.index >= 0 && p.index < size * size && distance === (p.bounce ? 2 : 1);
        });
    }).every(Boolean));
    assert(valid, 'Ricochet: Keine Überläufe, Doppelziele oder falsche Distanzen auf ' + size + '×' + size);
}
const bm = ctx.TicTacBoardManager;
new Array(3, 5, 7).forEach(sz => { const gs = { boardSize: sz, requiredToWin: sz, currentPlayer: 'X', board: Array(sz * sz).fill(''), combinationArray: new Array() }; for (let c = 0; c < sz - 1; c++) gs.board.splice(c, 1, 'X'); assert(bm.checkWinner(gs) === '', `${sz}x${sz} noch kein Sieg`); gs.board.splice(sz - 1, 1, 'X'); assert(bm.checkWinner(gs) === 'X', `${sz}x${sz} Sieg bei ${sz}`); });

const ai = ctx.TicTacAI; ai.clearMemory();
const aiS = { boardSize: 3, requiredToWin: 3, difficulty: 'adaptive', computerSymbol: 'O', playerSymbol: 'X', board: new Array('X', 'X', '', 'O', '', '', '', '', ''), specialFields: { enabled: false } };
assert(ai.chooseMove(aiS, () => bm.checkWinner(aiS), p => bm.checkWinnerForPlayer(aiS, p)) === 2, 'KI blockiert Sieg');
assert(ai.learnFromOutcome('ai_win') === 1 && ai.getMemorySize() === 1, 'KI speichert Gelerntes');


const mockUI = { cellContainer: cellC, statusText: statusEl, gameContainer: gameC };
for (let i = 0; i < 25; i++) { const c = document.createElement('div'); c.className = 'cell'; c.dataset.index = String(i); cellC.appendChild(c); }
const sState = { boardSize: 5, requiredToWin: 5, currentPlayer: 'X', board: new Array('X', '', 'O', '', 'X').concat(Array(20).fill('')), specialFields: { enabled: true, shiftEnabled: true, shiftFields: new Array(0), shieldEnabled: true, shieldFields: new Array(2), bombEnabled: true, bombFields: new Array(1), cornerFields: new Array(), swapFields: new Array(), wildFields: new Array(), crossFields: new Array(), diagonalFields: new Array() }, activeSpecialEffects: { shield: 2, shieldOwner: 'O', extraTurn: false, swapMode: false, swapFirstCell: null } };
vm.runInContext('globalThis.originalRandom = Math.random; Math.random = () => 0.1;', ctx);
ctx.TicTacSpecialFieldLogic.activateShiftField({ scheduleRoundTask: win.setTimeout, gameState: sState, ui: mockUI, consumeSpecialField: (i, t) => bm.consumeSpecialField(sState, mockUI, i, t), isSpecialFieldType: (i, t) => bm.isSpecialFieldType(sState, i, t), showSpecialEffectIndicator() {}, removeSpecialEffectIndicator() {}, checkGameStateAfterSpecialEffect() {}, checkForExtraMoveAndContinue() {} }, 0);
vm.runInContext('Math.random = originalRandom;', ctx);
assert(sState.board.at(0) === '' && sState.board.at(1) === 'X' && sState.board.at(2) === 'O', 'Shift: X rutscht bis vor Schild');
assert(!sState.specialFields.bombFields.includes(1), 'Shift: Überrollte Bombe verbraucht');

const tutorialKey = (key, shiftKey = false) => document.dispatchEvent({ type: 'keydown', key, shiftKey, preventDefault() {} });
ctx.TicTacWars.showTutorial();
assert(tutC.open && document.activeElement === tutNext, 'Tutorial: Fokus startet auf Weiter');
assert(tutPrev.style.display === 'none', 'Tutorial: Zurück-Button auf Schritt 1 unsichtbar');
tutorialKey('ArrowRight');
assert(tutPrev.style.display === 'inline-block', 'Tutorial: Pfeil-Rechts zeigt Zurück-Button');
tutPrev.focus();
tutPrev.click();
assert(document.activeElement === tutNext, 'Tutorial: Fokus bleibt erhalten, wenn Zurück ausgeblendet wird');
tutClose.focus();
tutorialKey('Tab');
assert(document.activeElement === tutDots.children[0], 'Tutorial: Tab bleibt im geöffneten Fenster');
tutorialKey('Tab', true);
assert(document.activeElement === tutClose, 'Tutorial: Umschalt+Tab bleibt im geöffneten Fenster');
tutDots.children[12].click();
assert(tutNext.textContent === 'Fertig' && tutDots.children[12].attributes['aria-current'] === 'step',
    'Tutorial: Letzter Schritt markiert, Fertig schließt das Fenster');
tutNext.click();
assert(!tutC.open && document.activeElement === menuTutorial, 'Tutorial: Fertig gibt Fokus ans Menü zurück');
menuTutorial.click();
tutC.dispatchEvent({ type: 'cancel', preventDefault() {} });
assert(!tutC.open && document.activeElement === menuTutorial, 'Tutorial: Escape gibt Fokus an Auslöser zurück');

const tourneyS = { scores: { player: 2, computer: 0, ties: 0 }, player1Name: 'Spieler', player2Name: 'Computer' };
ctx.TicTacTournamentTimer.injectMenuOptions(() => {});
ctx.TicTacTournamentTimer.setSeriesTarget(2);
assert(ctx.TicTacTournamentTimer.checkSeriesWinner(tourneyS, statusEl) === true, 'Turnier: Best of 3 erkennt Sieger');


let swapContinued = false;
ctx.TicTacSpecialFieldLogic.performSwap({ scheduleRoundTask: win.setTimeout, gameState: sState, ui: mockUI, delays: { animationDelay: 10 }, showSpecialEffectIndicator() {}, removeSpecialEffectIndicator() {}, checkGameStateAfterSpecialEffect() {}, checkForExtraMoveAndContinue() { swapContinued = true; } }, 1, 2);
assert(sState.board.at(1) === 'O' && sState.board.at(2) === 'X' && swapContinued === true, 'Swap: Tausch & anschließende Zugfreigabe laufen fehlerfrei durch');


const mState = { boardSize: 3, requiredToWin: 3, currentPlayer: 'X', board: new Array('X', '', '', '', '', '', '', '', ''), specialFields: { enabled: true, mirrorEnabled: true, mirrorFields: new Array(0), cornerFields: new Array(), bombFields: new Array(), shieldFields: new Array(), swapFields: new Array(), wildFields: new Array(), crossFields: new Array(), diagonalFields: new Array(), shiftFields: new Array() }, activeSpecialEffects: { shield: null } };
vm.runInContext('globalThis.originalRandom = Math.random; Math.random = () => 0.1;', ctx);
ctx.TicTacSpecialFieldLogic.activateMirrorField({ scheduleRoundTask: win.setTimeout, gameState: mState, ui: mockUI, consumeSpecialField: (i, t) => bm.consumeSpecialField(mState, mockUI, i, t), isAnySpecialField: () => false, showSpecialEffectIndicator() {}, removeSpecialEffectIndicator() {}, checkGameStateAfterSpecialEffect() {}, checkForExtraMoveAndContinue() {} }, 0, 'X');
vm.runInContext('Math.random = originalRandom;', ctx);
assert(mState.board.at(8) === 'X', 'Spiegelfeld: Kopiert X von Index 0 punktgespiegelt auf Index 8');

// Regression tests for state-key collisions and alpha-beta transposition bounds.
ai.clearMemory();
const makeState = board => ({ boardSize: 3, requiredToWin: 3, difficulty: 'adaptive',
    computerSymbol: 'O', playerSymbol: 'X', currentPlayer: 'O', board,
    specialFields: { enabled: false } });
const record = state => {
    const move = ai.chooseMove(state, () => bm.checkWinner(state), p => bm.checkWinnerForPlayer(state, p));
    ai.learnFromOutcome('ai_win');
    return move;
};
// Same sequence of occupied symbols, same forced move, but different empty cells.
const stateA = makeState(['X','X','','O','','','','','']);
const stateB = makeState(['X','X','','','O','','','','']);
assert(record(stateA) === 2 && record(stateB) === 2 && ai.getMemorySize() === 2,
    'Regression: separate learning keys for distinct board positions');
assert(JSON.parse(ls.get('tictacwars_ai_memory_v2') || '{}') &&
    Object.keys(JSON.parse(ls.get('tictacwars_ai_memory_v2') || '{}')).length === 2,
    'Regression: new memory format saved separately');
ai.clearMemory();
// Reference minimax without pruning/caching. The engine is optimal for classical 3x3 games.
const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const winner = b => { for (const [a,c,d] of lines) if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a]; return b.every(Boolean) ? 'Tie' : ''; };
const referenceMemo = new Map();
function reference(b, turn) {
    const key = JSON.stringify([b,turn]);
    if (referenceMemo.has(key)) return referenceMemo.get(key);
    const w = winner(b);
    if (w) return w === 'O' ? 1 : w === 'X' ? -1 : 0;
    const values = [];
    for (let i=0;i<9;i++) if (!b[i]) { b[i]=turn; values.push(reference(b,turn==='O'?'X':'O')); b[i]=''; }
    const val = turn === 'O' ? Math.max(...values) : Math.min(...values);
    referenceMemo.set(key,val); return val;
}
const visited = new Set(); let checked = 0, mismatches = 0;
function enumerate(b, turn) {
    const key=JSON.stringify([b,turn]); if(visited.has(key)||winner(b)) return; visited.add(key);
    if(turn==='O') {
        const state=makeState([...b]);state.difficulty='hard';
        const move=ai.chooseMove(state,()=>bm.checkWinner(state),p=>bm.checkWinnerForPlayer(state,p));
        const expected=reference([...b],'O');
        if(move<0 || b[move]!=='' || JSON.stringify(state.board)!==JSON.stringify(b)) mismatches++;
        else { b[move]='O'; if(reference(b,'X')!==expected) mismatches++; b[move]=''; }
        checked++;
    }
    for(let i=0;i<9;i++) if(!b[i]) {b[i]=turn;enumerate(b,turn==='O'?'X':'O');b[i]='';}
}
enumerate(Array(9).fill(''),'X');
assert(checked > 2000 && mismatches===0, `Regression: classical 3x3 AI optimal in ${checked} positions (${mismatches} mismatches)`);
console.log(`Reference minimax: ${checked} positions, ${mismatches} mismatches`);
const mirrorChoice = makeState(Array(9).fill(''));
mirrorChoice.difficulty = 'hard';
mirrorChoice.specialFields = { enabled: true, mirrorFields: [0] };
assert(ai.chooseMove(mirrorChoice, () => bm.checkWinner(mirrorChoice), p => bm.checkWinnerForPlayer(mirrorChoice, p)) === 0,
    'Regression: mirror field counted as special in AI evaluation');
const unsafeName = '<img src=x onerror=alert(1)>';
const unsafeStatus = makeEl('div');
ctx.TicTacTournamentTimer.setSeriesTarget(2);
ctx.TicTacTournamentTimer.checkSeriesWinner({scores:{player:2,computer:0,ties:0},player1Name:unsafeName,player2Name:'O'},unsafeStatus);
assert(unsafeStatus.textContent.includes(unsafeName) && !unsafeStatus.innerHTML.includes('<img'), 'Regression: tournament player names rendered as text');

// Drive real game event handlers with a deterministic clock and the simulated DOM.
{
    const pending = [];
    let now = 0;
    win.setTimeout = (callback, delay = 0) => {
        pending.push({ callback, at: now + delay });
        return pending.length;
    };
    function tick(ms) {
        const end = now + ms;
        while (pending.length) {
            pending.sort((a, b) => a.at - b.at);
            if (pending[0].at > end) break;
            const task = pending.shift();
            now = task.at;
            task.callback();
        }
        now = end;
    }
    const game = ctx.TicTacWars;
    const random = n => vm.runInContext('Math.random = () => ' + n, ctx);
    function begin(mode = 'human', size = 3, field = null, rng = 0.1) {
        game.returnToMainMenu();
        modeBtns.find(b => b.id === mode).click();
        selMap['.mode-button.active'] = [modeBtns.find(b => b.id === mode)];
        selMap['.symbol-button.active'] = [symBtns[0]];
        selMap['.board-size-button.active'] = [sizeBtns.find(b => b.id === 'size-' + size)];
        selMap['.difficulty-button.active'] = [diffBtns[1]];
        document.getElementById('player1Name').value = 'Alice';
        document.getElementById('player2Name').value = 'Bob';
        document.getElementById('special-fields-toggle').checked = Boolean(field);
        if (field) document.getElementById(field + '-fields-toggle').checked = true;
        random(rng);
        playB.click();
    }
    const cell = i => cellC.children[i];
    const clickCell = i => cellC.dispatchEvent({ type: 'click', target: cell(i) });
    const symbols = () => cellC.children.map(c => c.textContent);
    const fieldIndex = name => cellC.children.findIndex(c => c.classList.contains(name + '-field'));

    begin();
    const boardFocusAt = i => document.activeElement === cell(i) && cell(i).tabIndex === 0;
    const press = key => {
        let cancelled = false;
        cellC.dispatchEvent({ type: 'keydown', key, target: document.activeElement,
            preventDefault() { cancelled = true; }, stopPropagation() {} });
        return cancelled;
    };
    assert(cell(0).tagName === 'BUTTON' && boardFocusAt(0), 'Tastatur: Spielbeginn fokussiert Schaltfläche');
    assert(press('ArrowLeft') && boardFocusAt(0), 'Tastatur: linker Rand läuft nicht um');
    assert(press('ArrowDown') && press('ArrowRight') && boardFocusAt(4)
        && cellC.children.filter(c => c.tabIndex === 0).length === 1,
        'Tastatur: Zeile/Spalte stimmen, genau ein Tab-Stopp');
    assert(cell(4).attributes['aria-label'] === 'Zeile 2, Spalte 2, leer', 'Tastatur: leeres Feld benannt');
    clickCell(4);
    assert(cell(4).textContent === 'X' && cell(4).attributes['aria-label'] === 'Zeile 2, Spalte 2, X',
        'Integration: erster Zug wurde gesetzt und beschriftet');
    game.resetGame();
    tick(350);
    assert(symbols().every(s => s === '') && statusEl.textContent.includes('Alice ist am Zug'),
        'Neustart: alter Zug wechselt den Startspieler der neuen Runde nicht');
    clickCell(4);
    tick(350);
    assert(cell(4).textContent === 'X' && statusEl.textContent.includes('Bob ist am Zug'),
        'Neustart: regulärer Zug und Zugwechsel bleiben funktionsfähig');

    begin();
    clickCell(4);
    // Old watchdog intervals could unblock input while the first move was still resolving.
    intervalCallbacks.forEach(callback => callback());
    clickCell(1);
    tick(350);
    assert(symbols().filter(Boolean).join('') === 'X',
        'Zugabwicklung: schneller zweiter Klick setzt kein zweites Symbol');

    begin('human', 5, 'cross');
    const cross = fieldIndex('cross');
    assert(cross >= 0, 'Integration: Kreuzfeld vorhanden');
    clickCell(cross);
    tick(300);
    tick(200);
    assert(symbols().filter(Boolean).length > 1, 'Integration: Kreuzfeld-Effekt läuft');
    game.resetGame();
    tick(2000);
    assert(symbols().every(s => s === '') && statusEl.textContent.includes('Alice ist am Zug'),
        'Neustart: unterbrochener Kreuzfeld-Effekt schreibt nichts aufs neue Brett');

    begin('human', 5, 'cross');
    clickCell(fieldIndex('cross'));
    tick(300);
    begin('human', 3);
    tick(2000);
    assert(symbols().length === 9 && symbols().every(s => s === '') && statusEl.textContent.includes('Alice ist am Zug'),
        'Menüwechsel: Effekt auf altem 5×5-Brett erreicht neues 3×3-Brett nicht');

    begin('computer', 3, null, 0.9);
    tick(100);
    game.resetGame();
    tick(300);
    assert(symbols().every(s => s === ''), 'KI: älterer geplanter Computerzug verfällt');
    tick(100);
    assert(symbols().filter(Boolean).join('') === 'O' && statusEl.textContent.includes('Dein Zug'),
        'KI: genau ein gültiger Computerzug in der neuen Runde');

    begin('human', 5, 'swap');
    const swap = fieldIndex('swap');
    const plain = cellC.children.map((_, i) => i)
        .filter(i => !cell(i).classList.contains('corner-field') && !cell(i).classList.contains('swap-field'));
    const [x1, o1, x2, o2] = plain;
    for (const index of [x1, o1, x2, o2]) { clickCell(index); tick(300); }
    clickCell(swap);
    tick(300);
    assert(cell(swap).textContent === 'X' && cell(o1).classList.contains('swap-target')
        && cell(o2).classList.contains('swap-target'), 'Integration: zwei gültige Tauschziele');
    clickCell(o1);
    clickCell(o2);
    tick(300);
    assert(cell(swap).textContent === 'O' && cell(o1).textContent === 'X'
        && cell(o2).textContent === 'O' && statusEl.textContent.includes('Bob ist am Zug'),
        'Tausch: genau eine Zielauswahl und genau ein Zugwechsel');

    vm.runInContext('Math.random = originalRandom;', ctx);
}

console.log(`\n📊 TESTERGEBNIS: ${passed} bestanden | ${failed} fehlgeschlagen`);
if (failed > 0) process.exit(1);
