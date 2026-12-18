module.exports = function ({ assert, TicTacConfig: config, TicTacUIController: ui, gameContainer, document, html }) {
    assert(
        Object.isFrozen(config) &&
            Object.values(config)
                .filter((value) => typeof value === 'object')
                .every(Object.isFrozen),
        'Konfiguration und Teilbereiche sind schreibgeschützt'
    );
    assert(
        Object.values(config.probabilities).every((value) => value >= 0 && value <= 1),
        'Alle Auslösewahrscheinlichkeiten liegen im gültigen Bereich'
    );
    for (const key of ['unknownTrigger', 'constructor', '__proto__']) {
        let message = '';
        try {
            config.chanceLabel(key);
        } catch (error) {
            message = error.message;
        }
        assert(message === 'Unknown probability key: ' + key, 'Unbekannter Schlüssel wird gemeldet: ' + key);
    }
    assert(!/\sstyle\s*=/.test(html), 'Statische HTML-Elemente verwenden das Stylesheet');
    const labels = Array.from(html.matchAll(/data-probability="(\w+)"/g), (match) => match[1]);
    assert(
        labels.length > 0 && labels.every((key) => Object.hasOwn(config.probabilities, key)),
        'Alle Prozentangaben im HTML sind mit der Konfiguration verbunden'
    );
    const limit = config.ui.maxVisibleLogEntries;
    for (let i = 0; i <= limit; i++) ui.addMoveLog({ gameContainer: gameContainer }, 'Eintrag ' + i);
    const entries = document.getElementById('move-log-list').children;
    assert(
        entries.length === limit && entries.at(-1).textContent.endsWith('Eintrag 1'),
        'Der sichtbare Spielverlauf entfernt zuerst den ältesten Eintrag'
    );
};
