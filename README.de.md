# Tic-Tac-Wars

[English](README.md) · **Deutsch** · [GitHub Actions](https://github.com/goldindeejay/Tic-Tac-Wars/actions/workflows/tests.yml)

Spiele Tic-Tac-Toe zu zweit an einem Gerät oder gegen den Computer. Im klassischen Modus zählt jede Linie. Mit Spezialfeldern kannst du gegnerische Symbole übernehmen, eine Reihe verschieben oder einen Angriff abwehren.

## Losspielen

Öffne `index.html` in einem aktuellen Browser. Lass die Ordner `src/` und `styles/` neben der Datei liegen. Du brauchst keinen Build-Schritt. Nur die optionalen Partikeleffekte laden tsParticles aus einem CDN.

Alternativ kannst du im Projektordner `python3 -m http.server 8000` starten und [das Spiel auf localhost öffnen](http://localhost:8000/). Mit [Deutsch](http://localhost:8000/?lang=de) oder [English](http://localhost:8000/?lang=en) wählst du die Sprache schon vor dem Tutorial.

- **Sprache** lässt sich oben im Hauptmenü ändern. Der Wechsel lädt die Seite neu. Die Auswahl bleibt bei verfügbarem Browserspeicher erhalten. Ohne Vorgabe startet das Spiel auf Deutsch.
- **Tutorial und Legende** öffnen sich auf dem Smartphone am Anfang. Am Desktop ist im Tutorial „Weiter“ vorausgewählt. Mit Escape schließt du die Hilfe.
- **Musik** startest und stoppst du über ♫ bei den Audioreglern. Das Spiel erzeugt die Melodie im Browser. Sie ist beim Start aus, folgt dem Lautstärkeregler und verstummt bei stummgeschaltetem Ton oder einem ausgeblendeten Tab.
- **Tastatur** funktioniert mit Tab zum Betreten und Verlassen des Bretts, Pfeiltasten zur Auswahl und Eingabe oder Leertaste zum Setzen oder Tauschen.

## Spielregeln

Vervollständige eine Zeile, Spalte oder Diagonale. Auf 3×3 brauchst du drei, auf 5×5 fünf und auf 7×7 sieben Symbole. Der Startspieler wird ausgelost.

- Mit **Spezialfeldern** sind die vier Ecken aktiv. Sie gewähren einen Extrazug, der sich nicht verketten lässt. Dazu kannst du Bombe, Schild, Tausch, Joker, Kreuz, Diagonale, Shift und Spiegel auswählen. Auf 3×3 passen neben den Ecken höchstens fünf Typen aufs Brett.
- In der **Legende** kannst du alle neun Feldtypen auf einem separaten Brett ausprobieren. Die Beispiele zeigen erfolgreiche Effekte. Bei reduzierter Bewegung erscheint das Ergebnis sofort.
- **Comeback** kann bei Rückstand oder Gleichstand weitere Spezialfelder erzeugen. Das Spiel unterstützt Einzelrunden, Best of 3 und Best of 5.
- **Blitz** gibt Menschen zehn Sekunden pro Zug. Bei Zeitablauf wählt das Spiel ein zufälliges freies Feld oder ein gültiges Tauschziel. Die Uhr läuft auch bei geöffneter Hilfe weiter.
- Der **Spielverlauf** lässt sich als Textdatei exportieren. Die Gesamtbilanz zählt aus Sicht von Spieler 1. Statistik und KI-Gedächtnis lassen sich getrennt zurücksetzen.

## Computergegner

Leicht spielt zufällig, Mittel kombiniert Zufall und Taktik. Schwer sucht mit Alpha-Beta-Verfahren, erkennt Doppelbedrohungen und gewichtet mögliche Spezialeffekte im ersten Zug. Die weiteren Züge simulieren normale Platzierungen. Auf den großen Brettern strebt die Suche 10 ms an und verwendet die letzte vollständig berechnete Tiefe. Für klassisches 3×3 gibt es kein Zeitlimit. Die lernende KI berücksichtigt zusätzlich lokal gespeicherte Ergebnisse. [Details zur Zugwahl](documentation.md#zugwahl-der-ki)

## Entwicklung und Tests

Verwende Node.js 22 ab Version 22.13 oder Node.js 24 und neuer. Für `npm test` genügt Node.js. Die Tests vergleichen alle 4.520 erreichbaren, noch offenen klassischen 3×3-Stellungen mit X als Startspieler mit einer unabhängigen Minimax-Referenz und spielen 120 reproduzierbare Partien.

```sh
npm ci
npm run check
npm run test:coverage
npm run benchmark
npx playwright install chromium firefox webkit
npm run test:browser:all
```

| Befehl | Zweck |
| --- | --- |
| `npm run check` | Prüft Formatierung, ESLint und Node-Tests. |
| `npm run test:random -- 41` | Wiederholt die zwölf Varianten eines Startwerts. |
| `npm run test:coverage` | Schreibt die Node-Testabdeckung nach `coverage/lcov.info`. |
| `npm run benchmark` | Misst Brettauswertung und KI-Zugwahl und schreibt `benchmarks/results.json`. |
| `npm run test:browser` | Startet den Testserver und Chromium. Mit `-- firefox` oder `-- webkit` wählst du eine andere Engine. |
| `npm run test:browser:all` | Prüft alle drei Engines einschließlich Mobilansichten, vollständiger Partien und eines experimentellen Web Workers. |

Unter Linux kann `npx playwright install --with-deps chromium firefox webkit` zusätzliche Systembibliotheken installieren. Dafür können Administratorrechte nötig sein.

## Projektaufbau

| Ordner | Inhalt |
| --- | --- |
| `src/core/` | Konfiguration, Spielphasen, Brett, Runden, Punkte und Timer |
| `src/ai/` | Suche, Spezialfeldvorschau und KI-Gedächtnis |
| `src/fields/` | Feldtypen, Spezialaktionen, Konter und Comeback |
| `src/ui/` | Sprachen, Menü, Eingabe, Dialoge und Start |
| `src/effects/` | Animationen, Musik, Töne, Partikel und Statistik |
| `styles/` | CSS-Variablen, Komponenten und responsive Darstellung |
| `tests/` | Node-Tests, Browser-Szenarien, Messungen und Testumgebung |

Der [Spielcontroller](src/core/game-controller.js) verbindet die Module. Die [Spielkonfiguration](src/core/game-config.js) enthält Wahrscheinlichkeiten, Zeitangaben und KI-Gewichte. Farben und Größen findest du in [variables.css](styles/variables.css). Ergänze neue Skripte in Abhängigkeitsreihenfolge in `index.html` und in `expectedScriptOrder` in `run-all-tests.js`.

[Spielregeln und Architektur](documentation.md) · [Roadmap](ROADMAP.md) · [Änderungsprotokoll](CHANGELOG.md)

Tic-Tac-Wars ist ein Lern- und Portfolioprojekt, das im Team mit KI-Unterstützung entwickelt wird.
