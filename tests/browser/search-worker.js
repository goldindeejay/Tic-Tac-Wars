/* global TicTacMoveSearch */

// Nur für den Vergleich im Testserver. Im Worker gibt es weder DOM noch lokalen KI-Speicher.
importScripts(
    '../../src/ui/translations.js',
    '../../src/ui/language.js',
    '../../src/core/game-config.js',
    '../../src/fields/special-field-registry.js',
    '../../src/core/board-geometry.js',
    '../../src/ai/field-preview.js',
    '../../src/ai/move-search.js'
);
self.onmessage = ({ data }) => self.postMessage(TicTacMoveSearch.analyze(data.state, data.learned));
self.postMessage('ready');
