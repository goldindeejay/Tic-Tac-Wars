# Tic-Tac-Wars - Projektdokumentation

## Überblick
**Tic-Tac-Wars** ist ein modernes, taktisches Strategie- und Browserspiel auf Basis von **Tic-Tac-Toe**, erweitert um konfigurierbare Spielfeldgrößen, taktische Spezialfelder mit Auslösewahrscheinlichkeiten, ein dreistufiges Comeback-System, eine lernende KI sowie visuelle und akustische Effekte.

---

## Sprache, Hilfe und Musik

Die Oberfläche startet standardmäßig auf Deutsch. Der Menüschalter lädt das Spiel mit `?lang=de`, `?lang=en`, `?lang=tr` oder `?lang=es` neu. Die URL hat Vorrang vor der lokalen Einstellung `tictacwars_language`. Ohne Browserspeicher bleibt der URL-Parameter nutzbar. Die Übersetzung verarbeitet nur statische Vorlagen und vorgegebene Meldungen. Spielernamen werden nach der Übersetzung eingesetzt.

Auf kleinen Bildschirmen bis 768 CSS-Pixel Breite oder bei grobem Zeiger beginnt der Fokus auf der Tutorialüberschrift. Das automatische Tutorial springt beim Schließen dort nicht zum Menüknopf. Manuell geöffnete Dialoge geben den Fokus zurück. Die Legende startet oben. Die Beispiele für alle neun Felder verwenden ein eigenes 5×5-Brett und zeigen den erfolgreichen Verlauf. Schließen und erneutes Abspielen beenden ausstehende Animationen. Tutorial und Legende halten die gemeinsame Rundenuhr an. Blitz, Tauschzielwahl, KI und verzögerte Regelaktionen behalten ihre Restzeit. Rein visuelle Effekte und die Beispiele der Legende können weiterlaufen. Neustart und Menüwechsel löschen alle ausstehenden Rundenaufgaben.

Der Knopf ♫ startet den ausgewählten Titel. Arcade verwendet Web Audio, Neon und Lagoon sind lokal gespeicherte MP3-Dateien. Die Titelauswahl bleibt gespeichert. Die optionalen Spieloptionen liegen getrennt unter `tictacwars_match_v1` und enthalten keine Namen. Beim Abwählen werden sie gelöscht. Der Lautstärkeregler und die Stummschaltung gelten für Musik und Effekte. Bei ausgeblendetem Tab endet die Wiedergabe. Bei der Rückkehr startet sie erneut, wenn Musik eingeschaltet ist. Beim Laden der Seite ist die Musik aus.

## Spielmodi & Schwierigkeitsgrade
- **Gegen Computer**: Einzelspieler gegen eine 4-stufige KI:
  - **Leicht**: Zufällige Züge.
  - **Mittel**: Kombination aus Taktik und gelegentlichen Zufallszügen.
  - **Schwer**: Alpha-Beta-Suche mit Doppelbedrohungen, Spezialfeldvorschau und zeitgesteuerter Vertiefung.
  - **Lernende KI 🧠**: Adaptiver Gegner mit ergebnisbasierter Zugbewertung mit dauerhaftem `localStorage`-Gedächtnis (`tictacwars_ai_memory_v2`), der aus Siegen, Niederlagen und Unentschieden lernt.
- **Mensch vs. Mensch**: Lokales 2-Spieler-Duell mit benutzerdefinierten Spielernamen.

### Zugwahl der KI

Auf der Stufe Schwer und bei der lernenden KI bewertet die Suche offene Gewinnlinien, den Abstand zur Mitte in Zeilen und Spalten sowie direkte Siege und erzwungene Antworten. Zwei Drohungen zählen nur dann als Gabel, wenn sie **verschiedene freie Zielfelder** haben. Eine unmittelbar vollständige gegnerische Linie hat Vorrang vor dem Aufbau einer eigenen Gabel. Auf Mittel greift diese Suche bei den taktischen Zügen. Leicht wählt weiterhin zufällig.

Jeder mögliche erste Zug erhält eine Brettkopie. Der Erwartungswert gewichtet die möglichen Ergebnisse mit den Chancen aus `src/core/game-config.js`. Die Vorschau verändert weder den Rundenzustand noch die Zufallsfolge.

| Feld | Bewertung beim ersten Zug |
| --- | --- |
| Ecke | Der Computer zieht erneut, sofern er gerade keinen Extrazug ausführt. |
| Schild | Fester Wert für Schutz und Konter. Ein bereiter gegnerischer Schild unterbindet konterbare Effekte. |
| Bombe | Getrennte Bewertung des Blindgängers und der Explosion mit Verlusten beider Seiten. |
| Tausch | Der Spieler wählt das für ihn beste zulässige Ziel. Der Computer merkt sich das Ziel des letzten vollständig ausgewerteten Durchlaufs. Der Ausgangsstein wechselt dabei die Seite. |
| Joker | Mittelwert über mögliche Übernahmen und den Fall ohne Übernahme. |
| Kreuz und Diagonale | Gemeinsame Zielberechnung mit dem Spiel einschließlich Abprallern, belegten Feldern und Sperren. |
| Shift | Verschiebung der Zeile innerhalb der durch Schilde getrennten Abschnitte. |
| Spiegel | Kopie auf ein freies, gewöhnliches Gegenfeld. |

Ab der zweiten abgeschlossenen Suchtiefe spielt die KI auch die Antwort mit Spezialeffekten durch. Dabei trägt sie verbrauchte Felder, Schilde, Konter und Extrazüge in eine getrennte Stellung ein. Ab dem dritten Halbzug simuliert sie normale Platzierungen. Spätere Spezialeffekte, neue Comeback-Felder und die langfristige Wirkung von Schilden bleiben Näherungen. Die adaptive KI berücksichtigt zusätzlich lokal gelernte Zugwerte im bestehenden v2-Format. Für unbekannte Positionen verwendet sie einen begrenzten, gleitenden Erfahrungswert je Feldtyp in `tictacwars_field_memory_v1`. Der Reset löscht beide Datensätze.

### Suchtiefe und Zeitbudget

Die klassische 3×3-Suche läuft ohne Zeitlimit. Der Referenztest prüft alle 4.520 erreichbaren, noch spielbaren Stellungen mit X als Startspieler und beiden Seiten am Zug. Auf größeren Brettern wertet die KI zuerst alle direkten Optionen aus. Danach steigt die Suchtiefe pro Durchlauf um einen Halbzug. Bei Abbruch zählt ausschließlich der letzte vollständige Durchlauf.

`TicTacConfig.ai` enthält die Zielzeit von 10 ms, die Knotenobergrenze von 16.000 und die maximalen Suchtiefen von 9, 5 und 4 Halbzügen auf 3×3, 5×5 und 7×7. Die erste Bewertung wird immer abgeschlossen. Bei der Vertiefung prüft die Suche die Uhr vor jedem Durchlauf und alle 32 Knoten. Die tatsächliche Laufzeit kann das Ziel deshalb überschreiten. Die Zufallstests verwenden eine simulierte Suchuhr, damit sich die Entscheidungen auf unterschiedlichen Geräten wiederholen lassen.

### Web-Worker-Vergleich

`tests/browser/worker-probe.cjs` vergleicht dieselbe 7×7-Stellung im Hauptthread und in einem echten Web Worker. Der Browser-Test prüft die gewählte Gabel und protokolliert die Startzeit sowie nach einem Aufwärmlauf den Median von fünf Suchläufen. Die Worker-Zeit enthält den Nachrichtenaustausch. Die Zeitwerte dienen der Beobachtung und haben keine feste Bestehensgrenze.

Die Suche bleibt im Spiel vorerst synchron. Ein Worker kann den Hauptthread entlasten, benötigt aber zusätzliche Startzeit, Datenübertragung und eine Behandlung veralteter Antworten nach dem Neustart. Der Direktstart über `file://` bleibt unabhängig von der Worker-Unterstützung. Bei einem höheren Suchbudget oder messbaren Eingabeverzögerungen lohnt ein erneuter Vergleich mit einem dauerhaft laufenden Worker.

## Spielfeldgrößen & Siegbedingungen
- **3x3**: Klassisches Spielfeld, **3** in einer Reihe zum Gewinnen.
- **5x5**: Erweitertes Spielfeld, **5** in einer Reihe zum Gewinnen.
- **7x7**: Großes Strategiespielfeld, **7** in einer Reihe zum Gewinnen.

---

## Spezialfelder

Die vier Ecken sind bei aktivierten Spezialfeldern reserviert. Auf 3×3 bleiben fünf Plätze. Bei mehr als fünf ausgewählten Typen lost das Spiel pro Runde fünf verschiedene Typen mit gleicher Chance aus.

- **Eckfelder (`⭐`)**: Die erste Ecke gewährt genau einen **Extrazug**. Wer dabei eine weitere Ecke belegt, gibt den Zug ab.
- **Bombenfeld (`💣`)**: Zündet mit **75 % Chance** und zerstört alle ungeschützten Symbole in der 3x3-Umgebung.
- **Schildfeld (`🛡️`)**: Schützt das Feld vor Bomben, Tausch, Übernahme-Joker und Shift-Verschiebungen. Jedes Schild kontert einmal einen gegnerischen Spezialeffekt. Ecken und weitere Schilde lösen keinen Konter aus. Das älteste bereite Schild kontert zuerst. Sein Rand wird gestrichelt und sein Feld bleibt bis zum Rundenende geschützt.
- **Tauschfeld (`🔄`)**: Tauscht zwei belegte, ungeschützte Spielfelder miteinander.
- **Übernahme-Joker (`🃏`)**: Bekehrt mit **65 % Chance** ein zufälliges, ungeschütztes gegnerisches Feld in das eigene Symbol.
- **Kreuzfeld (`➕`)**: Besetzt mit **85 % Chance** die vier orthogonal benachbarten freien Felder (oben, unten, links, rechts).
- **Diagonalfeld (`✖️`)**: Besetzt mit **85 % Chance** die vier diagonal benachbarten freien Felder.
- **Ricochet für Kreuz und Diagonale**: Verliefe eine Richtung aus dem Brett, wird nur die blockierte Achse gespiegelt (an der Ecke ggf. beide). Das Ziel liegt zwei Felder vom Start entfernt. Es muss frei und ohne Spezialfeld sein. Abpraller lösen keine weiteren Effekte aus und verwenden dieselbe 85-%-Zufallsprobe. Die Legende zeigt beide Varianten als antippbares Beispiel.
- **Shift-Feld (`⏩`)**: Schiebt mit **80 % Chance** alle ungeschützten Symbole der aktuellen Reihe nach rechts zusammen. Aktive Schildfelder bleiben wie feste Blöcke stehen; überrollte Spezialfelder werden sauber verbraucht.

- **Spiegelfeld (`🪞`)**: Kopiert mit 70 % Chance das Symbol auf das freie punktgespiegelte Feld.

## Turnier und Tempo
- Einzelspiel, Best of 3, Best of 5; optionaler 10-Sekunden-Zugtimer.

## Dynamischer Comeback-Mechanismus (optional zuschaltbar)
1. **Rundenstart** – Bei einem Punkt Rückstand entsteht mit 55 % Wahrscheinlichkeit ein Kreuz- oder Diagonalfeld, bei größerem Rückstand mit 80 %. Das Spiel wählt unter den bis zu vier freien, nicht speziellen Feldern nahe der Mitte.
2. **Gleichstand** – Bei 35 bis 65 % Brettbelegung und einer unmittelbar drohenden Gewinnlinie besteht pro Prüfung eine Chance von 35 % auf ein Schild- oder Jokerfeld im freien Feld dieser Linie.
3. **Notfall-Rettung** – Droht der führende Spieler die Runde zu gewinnen, besteht pro Prüfung eine Chance von 55 % auf ein Bombenfeld in der Nähe der Gewinnlinie.

Comeback-Felder gelten nur in der aktuellen Runde und ändern die Menüauswahl nicht. Die beiden Hilfen während der Runde können jeweils höchstens einmal erscheinen. Ein Spezialfeld kann nur auf einem freien Feld ohne anderen Effekt entstehen.

---

## Modulare Projektstruktur

`index.html` lädt klassische Browser-Skripte, damit das Spiel auch direkt von der Festplatte startet. Auf die Konfiguration folgen die Spezialfeld-Registry und die Zustandsverwaltung. `src/core/game-controller.js` übergibt den Controllern ihre Abhängigkeiten beim Erstellen. Die Tests prüfen die Skriptreihenfolge und laden für jede Testsuite eine eigene Umgebung.

### Partie und Runde

- `settings` enthält die beim Spielstart übernommenen Einstellungen, einschließlich Namen, Symbolen, Brettgröße, Feldtypen, Comeback, Serienziel und Blitz-Modus. Das Objekt und seine Feldtypenliste sind schreibgeschützt.
- `scores` enthält die Punkte der Partie. Sie bleiben bei einem Rundenneustart erhalten. Das Serienende und die Rückkehr zum Menü setzen sie zurück.
- `round` enthält unter anderem das Brett, die tatsächlichen Spezialfeldpositionen, Schilde, Comeback-Marker, den aktuellen Spieler und die Zugnummer. Jede Runde erhält ein eigenes Objekt. Ein dynamisch erzeugtes Feld verändert nur diese Runde.

### Spielphasen

| Phase | Bedeutung | Erlaubte nächste Phase innerhalb der Runde |
| --- | --- | --- |
| `menu` | Im Menü ist das Brett gesperrt. | Der Spielstart erstellt eine Runde in `starting`. |
| `starting` | Das Spiel baut das Brett auf und bestimmt den Startspieler. | `humanTurn` oder `computerTurn` |
| `humanTurn` | Eine freie Zelle kann gewählt werden. Im Blitzmodus kann die Zeit ablaufen. | `resolvingMove` |
| `computerTurn` | Die KI wählt einen Zug. | `resolvingMove` |
| `resolvingMove` | Das Spiel setzt das Symbol, verarbeitet Spezialeffekte und prüft das Ergebnis. | `selectingSwap`, `humanTurn`, `computerTurn` oder `finished` |
| `selectingSwap` | Zulässig sind ein markiertes Ziel, Abbruch oder automatische Auswahl nach Zeitablauf. | `resolvingMove` |
| `finished` | Das Ergebnis ist gewertet und das Brett gesperrt. | Keine |

Neustart und Menüwechsel ersetzen die Runde. Verzögerte Aktionen prüfen, ob sie noch zur aktuellen Runde gehören. Timer und KI prüfen zusätzlich die Zugnummer. Die Tauschzielwahl verwendet die Restzeit desselben Zugs. Ein Extrazug erhält eine neue Zugnummer.

### Spezialfelder erweitern

Für einen neuen Feldtyp definiert `src/fields/special-field-registry.js` den Typ, die Beschriftung, den Tooltip, die Konterregel und den Aufruf der Aktion. Aus dem Typ entstehen die CSS-Klasse und die ID des Menüschalters. Die vier Ecken sind automatisch aktiv, sobald Spezialfelder eingeschaltet sind. Für weitere wählbare Typen müssen auch Schalter, Legende, Gestaltung, Aktion und KI-Vorschau ergänzt werden. Der Dispatcher verbraucht ein belegtes Spezialfeld vor der Aktion oder dem Konter. Shift verbraucht zusätzlich überrollte Felder.

### Spielablauf

| Datei | Aufgabe |
| --- | --- |
| `src/core/game-config.js` | Spielparameter, Zeitangaben in Millisekunden und Wahrscheinlichkeiten zwischen 0 und 1. `chanceLabel` meldet unbekannte Schlüssel und ungültige Werte. |
| `src/core/game-state.js` | Erstellt die Einstellungen und den Rundenzustand und prüft Phasenwechsel. |
| `src/core/game-controller.js` | Verbindet die Module, setzt Symbole und koordiniert den Zugabschluss. |
| `src/ui/input-controller.js` | Prüft und verarbeitet Klicks, Touch, Tastaturaktivierung, KI-Züge, Blitz-Zeitabläufe und Tauschentscheidungen. |
| `src/core/round-clock.js` | Plant abbrechbare Aktionen mit pausierbarer Restzeit. |
| `src/core/round-controller.js` | Startet, beendet und bereinigt Runden. Anhand des Rundenobjekts verwirft der Controller veraltete Aktionen. |
| `src/core/turn-controller.js` | Bestimmt den Startspieler und wechselt zwischen Mensch und Computer oder zwischen X und O. |
| `src/core/score-controller.js` | Wertet Siege und Remis aus. Die Statistik gilt aus Sicht von Spieler 1, die KI lernt aus ihrer eigenen Sicht. |
| `src/core/tournament-and-blitz-timer.js` | Verwaltet Serien und die Blitz-Uhr. Beim Tausch pausiert die Uhr während der Animation. Die Zielauswahl nutzt die restliche Zugzeit. |
| `src/ai/ai-engine.js` | Wählt die Strategie je Schwierigkeitsgrad und speichert gelernte Züge. |
| `src/ai/move-search.js` | Bewertet Linien und Gabeln, vertieft die Alpha-Beta-Suche und verwaltet das Zeitbudget. |
| `src/ai/field-preview.js` | Erzeugt die möglichen Brettzustände und Wahrscheinlichkeiten für einen KI-Zug. |
| `src/core/board-geometry.js` | Berechnet Gewinnlinien, Nachbarn, Abpraller und verschobene Zeilen für Spiel und KI. |
| `src/core/board-manager.js` | Platziert Spezialfelder, prüft Gewinnlinien und aktualisiert Tastaturfokus und Zellbeschriftungen. |

### Spezialfelder

| Datei | Aufgabe |
| --- | --- |
| `src/fields/special-field-registry.js` | Definiert die neun Feldtypen für Menü, Brett, KI, Darstellung und Aktionen. |
| `src/fields/special-field-dispatcher.js` | Erkennt den Feldtyp und ruft die zuständige Aktion oder den Schild-Konter auf. |
| `src/fields/special-field-actions.js` | Führt Bombe, Joker, Kreuz, Diagonale, Shift und Spiegel aus. |
| `src/fields/shield-controller.js` | Aktiviert den Schild und wehrt gegnerische Effekte ab. |
| `src/fields/swap-controller.js` | Bestimmt erlaubte Ziele, markiert sie und führt den Tausch oder Abbruch aus. |
| `src/fields/corner-extra-turn.js` | Gewährt höchstens einen Extrazug in Folge. |
| `src/fields/comeback-system.js` | Erkennt drohende Gewinnlinien und platziert zusätzliche Spezialfelder. |

### Oberfläche und Effekte

| Datei | Aufgabe |
| --- | --- |
| `index.html` | Enthält die Oberfläche und legt die Ladereihenfolge der Skripte und Stylesheets fest. |
| `src/ui/translations.js` | Enthält die vier Übersetzungskataloge mit nummerierten Platzhaltern. |
| `src/ui/language.js` | Liest die Sprache vor der Spielkonfiguration und übersetzt Vorlagen, Statusmeldungen und Bedienhilfen. |
| `src/effects/music.js` | Plant die acht Takte der Musik über die Web Audio API. |
| `src/ui/menu-controller.js` | Verarbeitet die Spielauswahl und das Zurücksetzen des KI-Gedächtnisses. |
| `src/ui/ui-controller.js` | Verwaltet die Spezialfeldoptionen, die Punkteanzeige, den Spielverlauf und die Dialoge für Tutorial und Legende. |
| `src/ui/tutorial-startup.js` | Öffnet das Tutorial nach dem Laden der Seite. |
| `src/effects/audio-and-stats.js` | Erzeugt Töne und speichert Audioeinstellungen und Statistik lokal. |
| `src/effects/particle-effects.js` | Zeichnet lokale Partikeleffekte mit Web Animations und berücksichtigt reduzierte Bewegung. |
| `src/effects/game-effects.js` | Zeigt Siegmarkierungen, Konfetti und Hinweise an. |
| `src/effects/field-animations.js` | Animiert Spezialfelder und Abpraller auf dem Brett und in der Legende. |

### Namenskonventionen

Dateinamen verwenden englische Begriffe mit Bindestrichen. Funktionen benennen die Aktion, etwa `beginSwapSelection` für den Start der Tauschzielwahl. `round.winningCellIndices` enthält die Indizes der Gewinnlinie. `round.phase` bestimmt die erlaubten Eingaben. `remainingTurnMs` gibt die Restzeit in Millisekunden an.


### Stylesheets

Die Reihenfolge der `<link>`-Elemente in `index.html` bestimmt die CSS-Kaskade. Alle Dateien liegen unter `styles/` und lassen sich ohne Build-Schritt bearbeiten.

| Datei | Aufgabe |
| --- | --- |
| `variables.css` | Gemeinsame Farben, Maße, Radien, Schatten und Übergangsdauer in `:root` |
| `base.css` | Seitenlayout, Titel und allgemeine Schaltflächen |
| `menu.css` | Spielauswahl, Namensfelder und Spezialfeldschalter |
| `board.css` | Spielfeld, Symbole, Status, Steuerung und Punktestand |
| `special-fields.css` | Feldsymbole, aktive Effekte und Hinweise |
| `dialogs.css` | Tutorial und Legende |
| `panels.css` | Audio, Statistik und Zugprotokoll |
| `animations.css` | Effekte und Bewegungsabläufe der Spezialfelder |
| `responsive.css` | Anpassungen für kleine Bildschirme, Touch und reduzierte Bewegung |

Für eine andere Farbe der Spielsteine ändere `--color-x` oder `--color-o` in `variables.css`. Komponenten beziehen gemeinsame Werte über `var(...)`. Lokale Werte wie `--switch-width` bleiben beim jeweiligen Steuerelement. Neue Stylesheets für Komponenten gehören vor `responsive.css`.

### Schnittstellen und Skriptabhängigkeiten

`src/core/game-state.js` beschreibt mit JSDoc die Typen `GameState`, `MatchSettings`, `RoundState` und `GamePhase`. Die Typen `FieldType` und `FieldDefinition` stehen in `src/fields/special-field-registry.js`. Die Kommentare an der Zugauswahl, der Tauschwahl und der Rundensteuerung dokumentieren Rückgabewerte, Zeitangaben und Nebenwirkungen.

Klassische Skripte deklarieren externe Namen im Dateikopf mit `/* global … */` und veröffentlichte Namen mit `/* exported … */`. Diese Angaben dienen ESLint. Der Browser lädt die Dateien über `index.html`. Ergänze bei einem neuen Skript auch `expectedScriptOrder` in `run-all-tests.js`.

## Entwicklung und Tests

Zum Spielen genügt ein Browser. Für die Entwicklungswerkzeuge unterstützt das Projekt Node.js 22 ab 22.13 innerhalb der 22er-Reihe sowie Node.js ab 24. Installiere die festgelegten Versionen mit `npm ci`. Die Node-Tests allein funktionieren ohne Paketinstallation.

| Befehl | Wirkung |
| --- | --- |
| `npm test` | Prüft die Projektstruktur und startet alle `tests/*.test.cjs` mit jeweils eigener DOM-Simulation. |
| `npm run lint` | Prüft Browser-Skripte, Tests, Teststarter und Konfiguration mit ESLint. Warnungen lassen die Prüfung fehlschlagen. |
| `npm run format:check` | Prüft die Formatierung von JavaScript, CSS, Tests und HTML. |
| `npm run format` | Schreibt die von Prettier formatierten Dateien. |
| `npm run check` | Führt Formatprüfung, ESLint und Node-Tests nacheinander aus. |
| `npm run test:random` | Spielt die Zufallspartien aus `npm test` separat. |
| `npm run test:random -- 41` | Wiederholt die zwölf Varianten für den Startwert 41. |
| `npm run test:coverage` | Führt die Node-Tests mit V8-Abdeckungsmessung aus und erzeugt `coverage/lcov.info`. |
| `npm run benchmark` | Misst Brettauswertung und KI-Zugwahl und schreibt `benchmarks/results.json`. |
| `npx playwright install chromium firefox webkit` | Installiert die passenden Testbrowser. Unter Linux installiert die Option `--with-deps` bei Bedarf zusätzlich Systempakete. |
| `npm run test:browser` | Startet die Browser-Suite standardmäßig mit Chromium. |
| `npm run test:browser -- firefox` | Wählt Firefox. Für WebKit lautet das Argument `webkit`. |
| `npm run test:browser:all` | Führt die Suite nacheinander in Chromium, Firefox und WebKit aus. |

### Zufallspartien reproduzieren

`tests/random-matches.test.cjs` kombiniert die Startwerte 41 bis 50 mit drei Brettgrößen, zwei Spielmodi und den Regelsätzen Klassisch und Chaos. Daraus entstehen 120 Partien. Jede startet mit eigenem Speicher und Zufallsgenerator. Der Startwert bestimmt auch die KI-Stufe und das Symbol im Computermodus. Die Testuhr in `tests/round-clock.cjs` arbeitet zeitversetzte Aktionen in der vorgesehenen Reihenfolge ab.

Bei einem Fehler nennt die Ausgabe Startwert, Größe, Modus und Spezialfeldoption. Übergib den Startwert als ganze Zahl von 0 bis 4294967295 an `npm run test:random --`. Der Test kontrolliert die Gewinnlinien unabhängig von der Spiellogik, prüft Remis und Wertung und versucht nach Rundenende weitere Züge. Obergrenzen für Eingaben und Timer erkennen festgefahrene Partien.

### Testabdeckung und Laufzeiten

`tests/game-scripts.cjs` liest die lokalen Skripte in HTML-Reihenfolge ein. Datei-URLs ordnen den Code aus der DOM-Simulation den Dateien unter `src/` zu. Die Messung erfasst Zeilen, Verzweigungen und Funktionen der Node-Tests. Browserläufe sind separat. Ein leerer Bericht oder ein fehlendes Spielskript lässt die Prüfung fehlschlagen.

`tests/benchmark.cjs` setzt X in die Mitte und misst für jede Brettgröße die Ergebnisprüfung sowie den ersten Zug der schweren KI als O. Auf fünf Aufwärmaufrufe folgen 30 Messungen. Für die kurze Ergebnisprüfung mittelt jede Messung 1000 Aufrufe. Die Tabelle zeigt Median und 95. Perzentil in Millisekunden pro Aufruf. Ein separater Suchlauf nennt die letzte abgeschlossene Suchtiefe, die besuchten Knoten und einen möglichen Abbruch bei der Vertiefung. Vergleiche deshalb dieselbe Brettgröße mit gleicher Node-Version auf vergleichbarer Hardware. Laufzeiten sind Messwerte ohne feste Zeitgrenze.

### Browser und GitHub Actions

`tests/browser-smoke.cjs` startet einen lokalen Server und bindet die Szenarien aus `tests/browser/` ein. Die sechs vollständigen Chaos-Partien öffnen `index.html` direkt. Firefox verwendet für mobile Ansichten kleine Fenster mit Touch-Eingabe, weil Playwright dort die Option `isMobile` nicht unterstützt.

Bei Push und Pull Request startet `.github/workflows/tests.yml` die Codeprüfungen samt Abdeckungsmessung, den Benchmark und je einen unabhängigen Job pro Browser. GitHub Actions stellt die Dateien `coverage/lcov.info` und `benchmarks/results.json` als Artefakte bereit. Git ignoriert die lokal erzeugten Berichte.

## Modulentscheidung und Qualitätssicherung

Das Spiel bleibt ohne Build per Doppelklick auf `index.html` spielbar. Native ES-Module würden die Abhängigkeiten über Imports sichtbar machen. Der Direktstart über `file://` ist dabei wegen der Origin-Prüfung in Browsern unzuverlässig. Bis ein verpflichtender Server oder ein gebündeltes Offline-Paket gewünscht ist, bleibt der Browsercode bei klassischen Skripten. Beim Hinzufügen eines Skripts sind `index.html` und `expectedScriptOrder` in `run-all-tests.js` gemeinsam anzupassen. Der Controller bezieht seine DOM-Elemente von der Ansicht. Die Eingabesteuerung gibt die Tauschzielwahl direkt mit dem jeweiligen menschlichen Zug weiter.

`src/ui/translations.js` ordnet jedem stabilen Schlüssel vier Texte zu. `data-i18n` nennt die Schlüssel der direkten Textknoten in Reihenfolge, etwa vor und nach einer Prozentzahl. Attribute haben eigene Schlüssel wie `data-i18n-aria-label`. Tests vergleichen die nummerierten Platzhalter einschließlich ihrer Häufigkeit. Die Reihenfolge darf je Sprache abweichen.

Die Mindestabdeckung für `npm run test:coverage` beträgt 80 % der Zeilen, 75 % der Verzweigungen und 78 % der Funktionen. Das gilt auch im CI-Lauf. Chromium vergleicht verkleinerte Bilddaten auf Farbabweichungen. Bei gewollten Layoutänderungen erzeugt `npm run screenshots` neue Referenzbilder in `docs/screenshots/`. Vor dem Übernehmen alle drei Bilder prüfen.

## KI-Vergleich

`npm run balance` lässt Schwer und Lernend mit denselben Startwerten und vertauschten Seiten gegeneinander spielen. Jede Kombination aus Brettgröße und Spezialfeldmodus hat ein eigenes Gedächtnis. Die Eingaben gehen über das echte Spielfeld mit virtueller Uhr. Die Auswertung nennt Siege je Stufe, Remis, Siege der startenden Seite und durchschnittliche Zugzahl. `benchmarks/balance.json` enthält auch einzelne Partien mit Startwert und ausgelösten Feldtypen. Mit `npm run balance -- 32 3` prüfst du 32 Startwerte nur auf 3×3. Die Ergebnisse sind für diese KI-Paarung aussagekräftig. Für Aussagen über menschliche Spielstärke sind weitere Spieltests nötig.

### Beobachtung in Version 1.1.0

Mit den Seeds 41 bis 72 und vertauschten Seiten auf 3×3 gewann bei aktivierten Spezialfeldern und Comeback die startende KI 60 der 64 Partien. Jede KI-Stufe gewann 32 Partien. Im klassischen Modus endeten alle 64 Partien unentschieden. Die Paarungen je Seed verwenden dieselbe Ausgangslage. Als nächster Balance-Versuch bietet sich ein Vergleich mit und ohne Extrazug in der ersten Runde an. Die Regeln dieser Version bleiben unverändert.

## Offline-Betrieb und Releases

Die Pages-Website verwendet relative Pfade. `src/ui/app-controls.js` bietet Vollbild und Installation je nach Browser an. Unter HTTPS oder auf localhost lädt `sw.js` den in `offline-assets.js` erfassten Spielumfang vorab. Das schließt beide MP3-Dateien ein. Bei der Aktivierung werden nur alte Caches dieser Anwendung in ihrem eigenen Geltungsbereich entfernt. Nach einem Update alle offenen Spieltabs schließen und das Spiel erneut öffnen. Die PWA benötigt zum ersten Laden Internet. Die ZIP-Datei lässt sich vollständig offline entpacken und öffnen.

Die Versionsnummer stammt aus `package.json`. Zum Vorbereiten einer neuen Version `npm version <Version> --no-git-tag-version` ausführen, die Hinweise unter `docs/releases/v<Version>.md` anlegen und beide README-Dateien und das Änderungsprotokoll aktualisieren. Nach dem Formatieren `npm run package` ausführen. Das Skript berechnet eine inhaltsabhängige Cache-Version und packt ausschließlich Spieldateien. `npm run check` prüft die Dateiliste. Ein Push auf main mit dem genauen Commit-Titel `Release v<Version>` erzeugt nach erfolgreichen GitHub-Actions-Tests den Tag, die Release-Seite und das ZIP. Gewöhnliche Commits veröffentlichen keine Releases.
