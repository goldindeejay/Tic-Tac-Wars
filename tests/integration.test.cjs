module.exports = function ({
    assert,
    vm,
    win,
    ctx,
    TicTacWars: game,
    document,
    intervalCallbacks,
    modeBtns,
    symBtns,
    sizeBtns,
    diffBtns,
    selMap,
    playB,
    cellC,
    statusEl
}) {
    const pending = [];
    let now = 0;
    win.setTimeout = (callback, delay = 0) => {
        pending.push({ callback, at: now + delay });
        return pending.length;
    };
    function tick(ms) {
        const end = now + ms;
        while (pending.length) {
            pending.sort((a, b) => a.at - b.at);
            if (pending[0].at > end) break;
            const task = pending.shift();
            now = task.at;
            task.callback();
        }
        now = end;
    }

    const random = (n) => vm.runInContext('Math.random = () => ' + n, ctx);
    function begin(mode = 'human', size = 3, field = null, rng = 0.1) {
        game.returnToMainMenu();
        modeBtns.find((b) => b.id === mode).click();
        selMap['.mode-button.active'] = [modeBtns.find((b) => b.id === mode)];
        selMap['.symbol-button.active'] = [symBtns[0]];
        selMap['.board-size-button.active'] = [sizeBtns.find((b) => b.id === 'size-' + size)];
        selMap['.difficulty-button.active'] = [diffBtns[1]];
        document.getElementById('player1Name').value = 'Alice';
        document.getElementById('player2Name').value = 'Bob';
        document.getElementById('special-fields-toggle').checked = Boolean(field);
        for (const name of [field].flat().filter(Boolean))
            document.getElementById(name + '-fields-toggle').checked = true;
        random(rng);
        playB.click();
    }
    const cell = (i) => cellC.children[i];
    const clickCell = (i) => cellC.dispatchEvent({ type: 'click', target: cell(i) });
    const symbols = () => cellC.children.map((c) => c.textContent);
    const fieldIndex = (name) => cellC.children.findIndex((c) => c.classList.contains(name + '-field'));

    begin();
    const boardFocusAt = (i) => document.activeElement === cell(i) && cell(i).tabIndex === 0;
    const press = (key) => {
        let cancelled = false;
        cellC.dispatchEvent({
            type: 'keydown',
            key,
            target: document.activeElement,
            preventDefault() {
                cancelled = true;
            },
            stopPropagation() {}
        });
        return cancelled;
    };
    assert(cell(0).tagName === 'BUTTON' && boardFocusAt(0), 'Tastatur: Spielbeginn fokussiert Schaltfläche');
    assert(press('ArrowLeft') && boardFocusAt(0), 'Tastatur: linker Rand läuft nicht um');
    assert(
        press('ArrowDown') &&
            press('ArrowRight') &&
            boardFocusAt(4) &&
            cellC.children.filter((c) => c.tabIndex === 0).length === 1,
        'Tastatur: Zeile/Spalte stimmen, genau ein Tab-Stopp'
    );
    assert(cell(4).attributes['aria-label'] === 'Zeile 2, Spalte 2, leer', 'Tastatur: leeres Feld benannt');
    clickCell(4);
    assert(
        cell(4).textContent === 'X' && cell(4).attributes['aria-label'] === 'Zeile 2, Spalte 2, X',
        'Integration: erster Zug wurde gesetzt und beschriftet'
    );
    game.resetGame();
    tick(350);
    assert(
        symbols().every((s) => s === '') && statusEl.textContent.includes('Alice ist am Zug'),
        'Neustart: alter Zug wechselt den Startspieler der neuen Runde nicht'
    );
    clickCell(4);
    tick(350);
    assert(
        cell(4).textContent === 'X' && statusEl.textContent.includes('Bob ist am Zug'),
        'Neustart: regulärer Zug und Zugwechsel bleiben funktionsfähig'
    );

    begin();
    clickCell(4);
    // Old watchdog intervals could unblock input while the first move was still resolving.
    intervalCallbacks.forEach((callback) => callback());
    clickCell(1);
    tick(350);
    assert(
        symbols().filter(Boolean).join('') === 'X',
        'Zugabwicklung: schneller zweiter Klick setzt kein zweites Symbol'
    );

    begin('human', 5, 'cross');
    const cross = fieldIndex('cross');
    assert(cross >= 0, 'Integration: Kreuzfeld vorhanden');
    clickCell(cross);
    tick(300);
    tick(200);
    assert(symbols().filter(Boolean).length > 1, 'Integration: Kreuzfeld-Effekt läuft');
    game.resetGame();
    tick(2000);
    assert(
        symbols().every((s) => s === '') && statusEl.textContent.includes('Alice ist am Zug'),
        'Neustart: unterbrochener Kreuzfeld-Effekt schreibt nichts aufs neue Brett'
    );

    begin('human', 5, 'cross');
    clickCell(fieldIndex('cross'));
    tick(300);
    begin('human', 3);
    tick(2000);
    assert(
        symbols().length === 9 && symbols().every((s) => s === '') && statusEl.textContent.includes('Alice ist am Zug'),
        'Menüwechsel: Effekt auf altem 5×5-Brett erreicht neues 3×3-Brett nicht'
    );

    begin('computer', 3, null, 0.9);
    tick(100);
    game.resetGame();
    tick(300);
    assert(
        symbols().every((s) => s === ''),
        'KI: älterer geplanter Computerzug verfällt'
    );
    tick(100);
    assert(
        symbols().filter(Boolean).join('') === 'O' && statusEl.textContent.includes('Dein Zug'),
        'KI: genau ein gültiger Computerzug in der neuen Runde'
    );

    begin('human', 5, 'swap');
    const swap = fieldIndex('swap');
    const plain = cellC.children
        .map((_, i) => i)
        .filter((i) => !cell(i).classList.contains('corner-field') && !cell(i).classList.contains('swap-field'));
    const [x1, o1, x2, o2] = plain;
    for (const index of [x1, o1, x2, o2]) {
        clickCell(index);
        tick(300);
    }
    clickCell(swap);
    tick(300);
    assert(
        cell(swap).textContent === 'X' &&
            cell(o1).classList.contains('swap-target') &&
            cell(o2).classList.contains('swap-target'),
        'Integration: zwei gültige Tauschziele'
    );
    clickCell(o1);
    clickCell(o2);
    tick(300);
    assert(
        cell(swap).textContent === 'O' &&
            cell(o1).textContent === 'X' &&
            cell(o2).textContent === 'O' &&
            statusEl.textContent.includes('Bob ist am Zug'),
        'Tausch: genau eine Zielauswahl und genau ein Zugwechsel'
    );

    begin('human', 5, ['shield', 'bomb']);
    const shield = fieldIndex('shield');
    const bomb = fieldIndex('bomb');
    clickCell(shield);
    tick(600);
    clickCell(bomb);
    tick(300);
    assert(statusEl.textContent.includes('Schild-Konter'), 'Schild blockiert die gegnerische Bombe');
    tick(1100);
    assert(
        cell(shield).textContent === 'X' &&
            cell(bomb).textContent === 'O' &&
            !cell(bomb).classList.contains('bomb-field') &&
            statusEl.textContent.includes('Alice ist am Zug'),
        'Nach dem Konter bleiben beide Symbole erhalten und der Zug wechselt einmal'
    );

    begin('human', 5, 'mirror');
    clickCell(0);
    tick(300);
    assert(statusEl.textContent.includes('Alice ist am Zug'), 'Ecke gibt einen Extrazug');
    clickCell(4);
    tick(300);
    assert(statusEl.textContent.includes('Bob ist am Zug'), 'Zweite Ecke verlängert den Extrazug nicht');
};
