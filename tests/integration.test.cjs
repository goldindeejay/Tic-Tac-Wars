module.exports = function ({
    assert,
    vm,
    browserWindow,
    scriptContext,
    TicTacWars: game,
    document,
    intervalCallbacks,
    modeButtons,
    sizeButtons,
    startButton,
    cellContainer,
    statusElement
}) {
    const pending = [];
    let now = 0;
    browserWindow.setTimeout = (callback, delay = 0) => {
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

    const random = (n) => vm.runInContext('Math.random = () => ' + n, scriptContext);
    function begin(mode = 'human', size = 3, field = null, rng = 0.1, comeback = false) {
        game.returnToMainMenu();
        modeButtons.find((b) => b.id === mode).click();
        sizeButtons.find((button) => button.id === 'size-' + size).click();
        document.getElementById('player1Name').value = 'Alice';
        document.getElementById('player2Name').value = 'Bob';
        document.getElementById('special-fields-toggle').checked = Boolean(field);
        for (const name of [field].flat().filter(Boolean))
            document.getElementById(name + '-fields-toggle').checked = true;
        document.getElementById('comeback-mechanism-toggle').checked = comeback;
        random(rng);
        startButton.click();
    }
    const cell = (i) => cellContainer.children[i];
    const clickCell = (i) => cellContainer.dispatchEvent({ type: 'click', target: cell(i) });
    const symbols = () => cellContainer.children.map((c) => c.textContent);
    const fieldIndex = (name) => cellContainer.children.findIndex((c) => c.classList.contains(name + '-field'));

    begin();
    game.init();
    const boardFocusAt = (i) => document.activeElement === cell(i) && cell(i).tabIndex === 0;
    const press = (key) => {
        let cancelled = false;
        cellContainer.dispatchEvent({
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
            cellContainer.children.filter((c) => c.tabIndex === 0).length === 1,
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
        symbols().every((s) => s === '') && statusElement.textContent.includes('Alice ist am Zug'),
        'Neustart: alter Zug wechselt den Startspieler der neuen Runde nicht'
    );
    clickCell(4);
    tick(350);
    assert(
        cell(4).textContent === 'X' && statusElement.textContent.includes('Bob ist am Zug'),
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
        symbols().every((s) => s === '') && statusElement.textContent.includes('Alice ist am Zug'),
        'Neustart: unterbrochener Kreuzfeld-Effekt schreibt nichts aufs neue Brett'
    );

    begin('human', 5, 'cross');
    clickCell(fieldIndex('cross'));
    tick(300);
    begin('human', 3);
    tick(2000);
    assert(
        symbols().length === 9 &&
            symbols().every((s) => s === '') &&
            statusElement.textContent.includes('Alice ist am Zug'),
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
        symbols().filter(Boolean).join('') === 'O' && statusElement.textContent.includes('Dein Zug'),
        'KI: genau ein gültiger Computerzug in der neuen Runde'
    );

    begin('human', 5, 'swap');
    const swap = fieldIndex('swap');
    const plain = cellContainer.children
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
            statusElement.textContent.includes('Bob ist am Zug'),
        'Tausch: genau eine Zielauswahl und genau ein Zugwechsel'
    );

    begin('human', 5, ['shield', 'bomb']);
    const shield = fieldIndex('shield');
    const bomb = fieldIndex('bomb');
    clickCell(shield);
    tick(600);
    clickCell(bomb);
    tick(300);
    assert(statusElement.textContent.includes('Schild-Konter'), 'Schild blockiert die gegnerische Bombe');
    tick(1100);
    assert(
        cell(shield).textContent === 'X' &&
            cell(bomb).textContent === 'O' &&
            !cell(bomb).classList.contains('bomb-field') &&
            statusElement.textContent.includes('Alice ist am Zug'),
        'Nach dem Konter bleiben beide Symbole erhalten und der Zug wechselt einmal'
    );

    for (const type of ['shield', 'wild']) {
        begin('human', 5, type);
        clickCell(0);
        tick(300);
        clickCell(fieldIndex(type));
        tick(600);
        assert(statusElement.textContent.includes('Bob ist am Zug'), type + ' beendet den Extrazug');
        clickCell(4);
        tick(300);
        assert(statusElement.textContent.includes('Bob ist am Zug'), 'Eigener Extrazug nach gegnerischem ' + type);
        clickCell(20);
        tick(300);
        assert(statusElement.textContent.includes('Alice ist am Zug'), 'Keine Extrazugkette nach ' + type);
    }

    begin('human', 7, ['shield', 'bomb']);
    const shields = [];
    const counterReady = (i) => cell(i).attributes['aria-label'].includes('geschützt, Konter bereit');
    const counterSpent = (i) => cell(i).attributes['aria-label'].includes('geschützt, Konter verbraucht');
    for (let turn = 0; turn < 3; turn++) {
        const index = fieldIndex('shield');
        shields.push(index);
        clickCell(index);
        tick(600);
    }
    assert(shields.every(counterReady), 'Drei Schilde beider Spieler sind gleichzeitig bereit');
    for (const [turn, index] of shields.entries()) {
        clickCell(fieldIndex('bomb'));
        tick(300);
        assert(
            statusElement.textContent.includes('Schild-Konter') &&
                shields.slice(0, turn + 1).every(counterSpent) &&
                shields.slice(turn + 1).every(counterReady) &&
                cell(index).classList.contains('shield-spent'),
            'Nur das älteste gegnerische Schild kontert Angriff ' + (turn + 1)
        );
        tick(1100);
    }
    clickCell(fieldIndex('bomb'));
    tick(300);
    assert(
        statusElement.textContent.includes('Bombenfeld aktiviert'),
        'Verbrauchte Konter blockieren keinen weiteren Effekt'
    );
    tick(1600);
    assert(
        shields.every((i) => counterSpent(i) && cell(i).classList.contains('shield-active')) &&
            shields.map((i) => cell(i).textContent).join('') === 'XOX',
        'Feldschutz bleibt nach den Kontern für beide Spieler erhalten'
    );
    game.resetGame();
    assert(
        cellContainer.children.every(
            (c) =>
                !c.classList.contains('shield-active') &&
                !c.classList.contains('shield-spent') &&
                !c.attributes['aria-label'].includes('geschützt')
        ),
        'Neustart entfernt Schildschutz und Konteranzeige'
    );

    begin('human', 5, [], 0.1, true);
    for (const index of [1, 5, 2, 6, 3, 7, 10, 8, 13]) {
        clickCell(index);
        tick(400);
    }
    const comebackShield = fieldIndex('shield');
    assert(
        comebackShield >= 0 && cell(comebackShield).attributes['aria-label'].includes('Schildfeld'),
        'Während des Zugs erzeugte Comeback-Felder sind beim Spielerwechsel beschriftet'
    );

    begin('human', 5, [], 0.1, true);
    for (const index of [5, 11, 6, 12, 7, 13, 8, 16, 9]) {
        clickCell(index);
        tick(500);
    }
    assert(statusElement.textContent.includes('Alice gewinnt'), 'Comeback-Test beginnt mit einem Punkt Vorsprung');
    for (let restart = 1; restart <= 2; restart++) {
        game.resetGame();
        const crosses = cellContainer.children.filter((c) => c.classList.contains('cross-field'));
        assert(
            crosses.length === 1 && crosses[0] === cell(12) && cell(12).attributes['aria-label'].includes('Kreuzfeld'),
            'Nur ein dynamisches Kreuzfeld nach Neustart ' + restart
        );
    }
    clickCell(12);
    tick(1200);
    assert(symbols().filter(Boolean).length === 5, 'Dynamisches Kreuzfeld funktioniert auch ohne Menüauswahl');
    random(0.99);
    game.resetGame();
    assert(fieldIndex('cross') === -1, 'Ohne neues Comeback bleibt der Feldtyp ausgeschaltet');

    begin('human', 5, 'mirror');
    clickCell(0);
    tick(300);
    assert(statusElement.textContent.includes('Alice ist am Zug'), 'Ecke gibt einen Extrazug');
    clickCell(4);
    tick(300);
    assert(statusElement.textContent.includes('Bob ist am Zug'), 'Zweite Ecke verlängert den Extrazug nicht');

    begin('human', 5);

    assert(
        cell(0).attributes['aria-label'] === 'Zeile 1, Spalte 1, leer',
        'Klassische Runde übernimmt keine Spezialfelder'
    );
    clickCell(0);
    tick(300);
    assert(statusElement.textContent.includes('Bob ist am Zug'), 'Im klassischen Modus gibt es keinen Extrazug');

    begin('human', 5, 'bomb');
    const dud = fieldIndex('bomb');
    random(0.99);
    clickCell(dud);
    tick(300);
    assert(statusElement.textContent.includes('Blindgänger'), 'Eine fehlgeschlagene Bombe wird gemeldet');
    tick(900);
    assert(
        cell(dud).textContent === 'X' &&
            !cell(dud).classList.contains('bomb-field') &&
            statusElement.textContent.includes('Bob ist am Zug'),
        'Blindgänger verbraucht das Feld und beendet den Zug'
    );
};
