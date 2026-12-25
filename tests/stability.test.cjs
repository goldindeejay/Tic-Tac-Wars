const strict = require('node:assert/strict');
const createGame = require('./game-fixture.cjs');
const { scripts } = require('./game-scripts.cjs');
const installRoundClock = require('./round-clock.cjs');

module.exports = function ({
    assert,
    vm,
    browserWindow,
    scriptContext,
    startButton,
    modeButtons,
    cellContainer,
    tutorialClose,
    TicTacWars: game,
    TicTacGameState: state,
    createMatch
}) {
    const { tick } = installRoundClock(browserWindow);
    vm.runInContext('Math.random=()=>0.9', scriptContext);
    modeButtons.find((button) => button.id === 'computer').click();
    startButton.click();
    const played = () => cellContainer.children.some((cell) => cell.textContent);
    tick(100);
    game.showTutorial();
    tick(15000);
    assert(!played(), 'Hilfe pausiert Computerzug');
    tutorialClose.click();
    tick(299);
    assert(!played(), 'Restzeit bleibt erhalten');
    tick(1);
    assert(played(), 'Computerzug nach exakt 400 ms Spielzeit');
    game.resetGame();
    game.showTutorial();
    game.returnToMainMenu();
    tutorialClose.click();
    tick(20000);
    game.validateState();

    const match = createMatch();
    strict.throws(() => state.validate(match, true), /timer/);
    match.round.board[0] = '?';
    strict.throws(() => state.validate(match), /board/);
    match.round.board[0] = '';
    match.round.swap = { source: 0 };
    strict.throws(() => state.validate(match), /swap/);
    assert(true, 'Defekte Runden, Timer und Tauschphasen erkannt');
    const statsKey = 'tictacwars_lifetime_stats_v1',
        memoryKey = 'tictacwars_ai_memory_v2';
    const fixture = createGame(scripts, {
        [memoryKey]: '[]',
        [statsKey]: JSON.stringify({ wins: '5', ties: 4, losses: -2, history: [null, {}], streak: 33 })
    });
    vm.runInContext('TicTacAudioStats.recordOutcome("win")', fixture.scriptContext);
    const saved = JSON.parse(fixture.storage.get(statsKey));
    assert(
        saved.wins === 1 && saved.ties === 4 && saved.losses === 0 && saved.streak === 1 && saved.history.length === 1,
        'Statistik übernimmt nur gültige Teile'
    );
    fixture.TicTacAI.chooseMove(fixture.createMatch({ difficulty: 'adaptive' }));
    fixture.TicTacAI.learnFromOutcome('ai_win');
    const restored = createGame(scripts, Object.fromEntries(fixture.storage));
    assert(restored.TicTacAI.getMemorySize() === 1, 'KI speichert nach beschädigtem Gedächtnis dauerhaft');

    const learning = fixture.createMatch({
        difficulty: 'adaptive',
        specialFieldsEnabled: true,
        enabledTypes: ['shield']
    });
    learning.round.board = ['O', 'O', '', 'X', 'X', '', '', '', ''];
    learning.round.specialFields.shield = [2];
    fixture.TicTacAI.chooseMove(learning);
    fixture.TicTacAI.learnFromOutcome('ai_win');
    const profile = 'tictacwars_field_memory_v1';
    assert(JSON.parse(fixture.storage.get(profile)).shield > 0, 'Adaptive KI merkt sich Erfahrung pro Feldtyp');
    fixture.TicTacAI.clearMemory();
    assert(
        !fixture.storage.has(profile) && !fixture.storage.has(memoryKey),
        'Zurücksetzen entfernt beide Gedächtnisse'
    );
};
