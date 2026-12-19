module.exports = function ({ assert, vm, scriptContext, html }) {
    const english = vm.runInContext('TicTacEnglish', scriptContext);
    const placeholders = (value) => (value.match(/\{\d+\}/g) ?? []).sort().join();
    const mismatches = Object.keys(english).filter((key) => placeholders(key) !== placeholders(english[key]));
    assert(!mismatches.length, 'Platzhalter stimmen in Deutsch und Englisch überein ' + mismatches.join(', '));

    const common = new Set(['Tic-Tac-Wars', 'Deutsch', 'English', 'Tutorial', '3x3', '5x5', '7x7']);
    const markup = html.replace(/<!--[\s\S]*?-->/g, '');
    const labels = [...markup.matchAll(/>([^<>]+)<|(?:aria-label|placeholder|title)="([^"]+)"/g)].map((match) =>
        (match[1] ?? match[2]).trim().replace(/\s+/g, ' ')
    );
    const missing = labels.filter(
        (label) => /\p{L}{2}/u.test(label) && !common.has(label) && !Object.hasOwn(english, label)
    );
    assert(!missing.length, 'Übersetzungen für statische Texte fehlen ' + missing.join(', '));
};
