const js = require('@eslint/js');
const globals = require('globals');

module.exports = [
    js.configs.recommended,
    {
        files: ['src/**/*.js'],
        // Klassische Skripte deklarieren ihre projektinternen Abhängigkeiten jeweils im Dateikopf.
        languageOptions: { sourceType: 'script', globals: globals.browser }
    },
    {
        files: ['tests/**/*.cjs', 'scripts/*.cjs', 'run-all-tests.js', 'eslint.config.cjs'],
        languageOptions: { sourceType: 'commonjs', globals: globals.node }
    },
    {
        files: ['tests/browser/search-worker.js', 'sw.js'],
        languageOptions: { sourceType: 'script', globals: globals.worker }
    },
    {
        files: ['tests/browser/worker-probe.cjs'],
        languageOptions: { globals: { Worker: 'readonly', TicTacMoveSearch: 'readonly', TicTacGameState: 'readonly' } }
    },
    {
        files: ['tests/browser-smoke.cjs', 'tests/browser/**/*.cjs'],
        // Playwright führt die an page.evaluate übergebenen Funktionen im Browser aus.
        languageOptions: {
            globals: {
                document: 'readonly',
                getComputedStyle: 'readonly',
                TicTacConfig: 'readonly',
                TicTacFieldAnimations: 'readonly'
            }
        }
    }
];
