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

const { html, scriptNames, scripts } = require('./tests/game-scripts.cjs');
const expectedScriptOrder = [
    'src/ui/translations.js',
    'src/ui/language.js',
    'src/core/game-config.js',
    'src/fields/special-field-registry.js',
    'src/core/game-state.js',
    'src/effects/particle-effects.js',
    'src/effects/game-effects.js',
    'src/core/board-geometry.js',
    'src/effects/field-animations.js',
    'src/effects/music.js',
    'src/effects/audio-and-stats.js',
    'src/ai/field-preview.js',
    'src/ai/move-search.js',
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
    'src/core/round-clock.js',
    'src/core/round-controller.js',
    'src/core/game-controller.js',
    'src/ui/app-controls.js',
    'src/ui/tutorial-startup.js'
];
for (const name of expectedScriptOrder) assert(scriptNames.includes(name), 'Datei: ' + name);
assert(
    scriptNames.join() === expectedScriptOrder.join(),
    'Die lokalen Skripte werden einmal und in Abhängigkeitsreihenfolge geladen'
);
for (const file of fs
    .readdirSync(testsDirectory)
    .filter((name) => name.endsWith('.test.cjs'))
    .sort()) {
    const runSuite = require(path.join(testsDirectory, file));
    runSuite({ ...createGame(scripts), html, assert });
}
console.log(`\n📊 TESTERGEBNIS: ${passed} bestanden | ${failed} fehlgeschlagen`);
if (failed > 0) process.exit(1);
