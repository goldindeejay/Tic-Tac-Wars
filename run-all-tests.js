const fs = require('fs'),
    path = require('path');
const BASE = __dirname;
let passed = 0,
    failed = 0;
const assert = (c, m) => (c ? passed++ : (failed++, console.error('❌ ' + m)));

const createGame = require('./tests/game-fixture.cjs');
const html = fs.readFileSync(path.join(BASE, 'index.html'), 'utf8');

const files = Array.from(html.matchAll(/<script\s+src="([\w-]+\.js)"/g), (match) => match[1]);
const required = [
    'game-config.js',
    'ai-engine.js',
    'comeback-system.js',
    'audio-stats.js',
    'field-animations.js',
    'special-field-logic.js',
    'board-manager.js',
    'ui-controller.js',
    'tournament-timer.js',
    'menu-controller.js',
    'special-fields.js',
    'effects.js',
    'special-field-dispatcher.js',
    'turn-controller.js',
    'score-controller.js',
    'game-logic.js',
    'tutorial.js'
];
for (const name of required) assert(files.includes(name), 'Datei: ' + name);
assert(files[0] === 'game-config.js', 'Konfiguration wird zuerst geladen');
const scripts = files.map((name) => [name, fs.readFileSync(path.join(BASE, name), 'utf8')]);
for (const file of fs
    .readdirSync(path.join(BASE, 'tests'))
    .filter((name) => name.endsWith('.test.cjs'))
    .sort()) {
    const run = require('./tests/' + file);
    run({ ...createGame(scripts), html, assert });
}
console.log(`\n📊 TESTERGEBNIS: ${passed} bestanden | ${failed} fehlgeschlagen`);
if (failed > 0) process.exit(1);
