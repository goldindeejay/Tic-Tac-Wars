const fs = require('node:fs');
const path = require('node:path');
const createGame = require('./tests/game-fixture.cjs');
const testsDirectory = path.join(__dirname, 'tests');
let passed = 0;
let failed = 0;

function assert(condition, message) {
    if (condition) {
        passed++;
    } else {
        failed++;
        console.error('❌ ' + message);
    }
}

const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');

const scriptNames = Array.from(html.matchAll(/<script\s+src="([\w-]+\.js)"/g), (match) => match[1]);
const expectedScriptOrder = [
    'game-config.js',
    'particle-effects.js',
    'game-effects.js',
    'field-animations.js',
    'audio-and-stats.js',
    'ai-engine.js',
    'board-manager.js',
    'comeback-system.js',
    'tournament-and-blitz-timer.js',
    'ui-controller.js',
    'menu-controller.js',
    'special-field-actions.js',
    'shield-controller.js',
    'swap-controller.js',
    'corner-extra-turn.js',
    'special-field-dispatcher.js',
    'turn-controller.js',
    'score-controller.js',
    'game-state.js',
    'round-controller.js',
    'game-controller.js',
    'tutorial-startup.js'
];
for (const name of expectedScriptOrder) assert(scriptNames.includes(name), 'Datei: ' + name);
assert(
    scriptNames.join() === expectedScriptOrder.join(),
    'Die lokalen Skripte werden einmal und in Abhängigkeitsreihenfolge geladen'
);
const scripts = scriptNames.map((name) => [name, fs.readFileSync(path.join(__dirname, name), 'utf8')]);
for (const file of fs
    .readdirSync(testsDirectory)
    .filter((name) => name.endsWith('.test.cjs'))
    .sort()) {
    const runSuite = require(path.join(testsDirectory, file));
    runSuite({ ...createGame(scripts), html, assert });
}
console.log(`\n📊 TESTERGEBNIS: ${passed} bestanden | ${failed} fehlgeschlagen`);
if (failed > 0) process.exit(1);
