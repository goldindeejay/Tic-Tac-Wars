const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { scriptNames } = require('./game-scripts.cjs');

const root = path.resolve(__dirname, '..');
const report = path.join(root, 'coverage', 'lcov.info');
fs.mkdirSync(path.dirname(report), { recursive: true });

execFileSync(
    process.execPath,
    [
        '--test',
        '--experimental-test-coverage',
        '--test-coverage-lines=80',
        '--test-coverage-branches=75',
        '--test-coverage-functions=78',
        '--test-coverage-include=src/**/*.js',
        '--test-reporter=spec',
        '--test-reporter-destination=stdout',
        '--test-reporter=lcov',
        '--test-reporter-destination=' + report,
        'run-all-tests.js'
    ],
    { cwd: root, stdio: 'inherit' }
);

// Node meldet auch bei leerem Bericht 100 %. Jede geladene Datei muss Messwerte liefern.
const covered = fs
    .readFileSync(report, 'utf8')
    .split('end_of_record')
    .filter((record) => /^DA:/m.test(record))
    .map((record) => path.relative(root, path.resolve(root, record.match(/^SF:(.+)$/m)[1])).replaceAll(path.sep, '/'));
assert.ok(covered.length > 0, 'Leerer Abdeckungsbericht');
assert.deepEqual(covered.sort(), scriptNames.toSorted(), 'Unvollständige Testabdeckung der Spielskripte');
console.log(covered.length + ' gemessene Spielskripte in coverage/lcov.info');
