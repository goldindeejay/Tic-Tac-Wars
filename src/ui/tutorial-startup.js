/* global TicTacWars */

document.addEventListener('DOMContentLoaded', () => {
    if (typeof TicTacWars !== 'undefined' && typeof TicTacWars.showTutorial === 'function') {
        TicTacWars.showTutorial();
    }
});
