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

const scriptNames = Array.from(html.matchAll(/<script\s+src="(src\/[\w/-]+\.js)"/g), (match) => match[1]);
const expectedScriptOrder = [
    'src/core/game-config.js',
    'src/fields/special-field-registry.js',
    'src/core/game-state.js',
    'src/effects/particle-effects.js',
    'src/effects/game-effects.js',
    'src/effects/field-animations.js',
    'src/effects/audio-and-stats.js',
    'src/ai/ai-engine.js',
    'src/core/board-manager.js',
    'src/fields/comeback-system.js',
    'src/core/tournament-and-blitz-timer.js',
    'src/ui/ui-controller.js',
    'src/ui/menu-controller.js',
    'src/fields/special-field-actions.js',
    'src/fields/shield-controller.js',
    'src/fields/swap-controller.js',
    'src/fields/corner-extra-turn.js',
    'src/fields/special-field-dispatcher.js',
    'src/core/turn-controller.js',
    'src/ui/input-controller.js',
    'src/core/score-controller.js',
    'src/core/round-controller.js',
    'src/core/game-controller.js',
    'src/ui/tutorial-startup.js'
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
