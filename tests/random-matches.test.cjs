const check = require('node:assert/strict');
const { scripts } = require('./game-scripts.cjs');
const createGame = require('./game-fixture.cjs');
const installRoundClock = require('./round-clock.cjs');

// Ein eigener Zufallsstrom pro Partie hält Fehler unabhängig von der Reihenfolge reproduzierbar.
function seededRandom(seed) {
    let state = Math.imul(seed, 0x9e3779b1) >>> 0;
    return () => {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        return state / 2 ** 32;
    };
}

function prepareMatch({ size, mode, special, seed }, random) {
    const game = createGame(scripts);
    const { flush } = installRoundClock(game.browserWindow);
    // Feste Zeit pro Suchintervall hält die Zugfolge unabhängig von der Prozessorauslastung.
    let elapsed = 0;
    game.browserWindow.performance = { now: () => ++elapsed };
    game.vm.runInContext('Math', game.scriptContext).random = random;
    game.modeButtons.find((button) => button.id === mode).click();
    game.sizeButtons.find((button) => button.id === 'size-' + size).click();
    const difficulty = ['easy', 'middle', 'hard', 'adaptive'][seed % 4];
    game.difficultyButtons.find((button) => button.id === difficulty).click();
    game.symbolButtons[Math.floor(seed / 4) % 2].click();
    const element = (id) => game.document.getElementById(id);
    element('special-fields-toggle').checked = special;
    element('comeback-mechanism-toggle').checked = special;
    for (const field of game.TicTacFieldRegistry.selectable) element(field.toggleId).checked = special;
    game.startButton.click();
    flush();
    check.equal(game.cellContainer.children.length, size * size);
    check.equal(element('scores-text').textContent.includes('(X)'), mode === 'human');
    check.equal(
        game.cellContainer.children.some((cell) =>
            game.TicTacFieldRegistry.all.some((field) => cell.classList.contains(field.className))
        ),
        special
    );
    return { ...game, flush };
}

// Unabhängige Prüfung der sichtbaren Zeilen, Spalten und Diagonalen.
function hasLine(board, size, symbol) {
    const axis = Array.from({ length: size }, (_, i) => i);
    const line = (start, step) => axis.every((i) => board[start + i * step] === symbol);
    return line(0, size + 1) || line(size - 1, size - 1) || axis.some((i) => line(i, size) || line(i * size, 1));
}

function playMatch(options) {
    const random = seededRandom(options.seed);
    const { size, mode } = options;
    const { TicTacWars, cellContainer, statusElement, document, symbolButtons, flush } = prepareMatch(options, random);
    const cells = cellContainer.children;
    const board = () => cells.map((cell) => cell.textContent);
    const scores = () => document.getElementById('scores-text').textContent;
    const click = (target) => cellContainer.dispatchEvent({ type: 'click', target });
    // Bomben können belegte Felder wieder freigeben, Tausch benötigt eine zweite Auswahl.
    const limit = size * size * 5;
    let selections = 0;
    while (!/gewinnt!|Unentschieden!/.test(statusElement.textContent)) {
        check.ok(++selections <= limit, 'Partie endet nicht');
        const targets = cells.filter((cell) => cell.classList.contains('swap-target'));
        const choices = targets.length ? targets : cells.filter((cell) => !cell.textContent);
        check.ok(choices.length, 'Kein legaler Zug vor Rundenende');
        TicTacWars.validateState();
        click(choices[Math.floor(random() * choices.length)]);
        TicTacWars.validateState();
        flush();
        TicTacWars.validateState();
    }
    const firstSymbol =
        mode === 'human' ? 'X' : symbolButtons.find((button) => button.classList.contains('active')).textContent;
    const final = board();
    const score = scores();
    verifyResult(final, score, statusElement.textContent, firstSymbol, size);
    cells.forEach(click);
    flush();
    check.deepEqual(board(), final, 'Brett bleibt nach Spielende gesperrt');
    check.equal(scores(), score, 'Ergebnis bleibt unverändert');
}

function verifyResult(final, score, status, firstSymbol, size) {
    check.ok(final.every((symbol) => ['', 'X', 'O'].includes(symbol)));
    const points = Array.from(score.matchAll(/: (\d+)/g), (match) => Number(match[1]));
    check.equal(points.length, 3);
    check.equal(
        points.reduce((sum, n) => sum + n, 0),
        1,
        'Genau ein Rundenergebnis'
    );
    if (points[2]) {
        check.ok(final.every(Boolean) && !hasLine(final, size, 'X') && !hasLine(final, size, 'O'), 'Ungültiges Remis');
        check.equal(status, 'Unentschieden!');
    } else {
        const winner = points[0] ? firstSymbol : firstSymbol === 'X' ? 'O' : 'X';
        check.ok(hasLine(final, size, winner), 'Sieger ohne Gewinnlinie');
        check.match(status, /gewinnt!/);
    }
}

function simulate(seedStart, seeds) {
    let count = 0;
    for (const size of [3, 5, 7]) {
        for (const mode of ['human', 'computer']) {
            for (const special of [false, true]) {
                for (let seed = seedStart; seed < seedStart + seeds; seed++) {
                    const options = { size, mode, special, seed };
                    try {
                        playMatch(options);
                    } catch (error) {
                        throw new Error('Zufallspartie ' + JSON.stringify(options), { cause: error });
                    }
                    count++;
                }
            }
        }
    }
    console.log('Zufallspartien:', count, 'Seeds', seedStart, 'bis', seedStart + seeds - 1);
    return count;
}

module.exports = ({ assert }) => assert(simulate(41, 10) === 120, 'Alle Zufallspartien abgeschlossen');

module.exports.prepareMatch = prepareMatch;
module.exports.seededRandom = seededRandom;
if (require.main === module) {
    const seed = Number(process.argv[2] ?? 41);
    check.ok(
        Number.isInteger(seed) && seed >= 0 && seed <= 0xffffffff,
        'Seed muss eine vorzeichenlose 32-Bit-Zahl sein'
    );
    simulate(seed, process.argv[2] === undefined ? 10 : 1);
}
