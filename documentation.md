# Tic-Tac-Wars - Projektdokumentation

## Überblick
**Tic-Tac-Wars** ist ein modernes, taktisches Strategie- und Browserspiel auf Basis von **Tic-Tac-Toe**, erweitert um konfigurierbare Spielfeldgrößen, taktische Spezialfelder mit Auslösewahrscheinlichkeiten, ein dreistufiges Comeback-System, eine lernende KI sowie visuelle und akustische Effekte.

---

## Spielmodi & Schwierigkeitsgrade
- **Gegen Computer**: Einzelspieler gegen eine 4-stufige KI:
  - **Leicht**: Zufällige Züge.
  - **Mittel**: Kombination aus Taktik und gelegentlichen Zufallszügen.
  - **Schwer**: Optimierter Alpha-Beta-Minimax-Algorithmus mit Tiefen-Bonus (schnellster Gewinnweg) und Spezialfeld-Erkennung.
  - **Lernende KI 🧠**: Adaptiver Gegner mit ergebnisbasierter Zugbewertung mit dauerhaftem `localStorage`-Gedächtnis (`tictacwars_ai_memory_v2`), der aus Siegen, Niederlagen und Unentschieden lernt.
- **Mensch vs. Mensch**: Lokales 2-Spieler-Duell mit benutzerdefinierten Spielernamen.

## Spielfeldgrößen & Siegbedingungen
- **3x3**: Klassisches Spielfeld, **3** in einer Reihe zum Gewinnen.
- **5x5**: Erweitertes Spielfeld, **5** in einer Reihe zum Gewinnen.
- **7x7**: Großes Strategiespielfeld, **7** in einer Reihe zum Gewinnen.

---

## Spezialfelder (alle einmalig nutzbar, außer aktive Schilde)
- **Eckfelder (`⭐`)**: In den vier Ecken platziert; gewähren beim ersten Betreten genau einen **Extrazug**.
- **Bombenfeld (`💣`)**: Zündet mit **75 % Chance** und zerstört alle ungeschützten Symbole in der 3x3-Umgebung.
- **Schildfeld (`🛡️`)**: Schützt das Feld vor Bomben, Tausch, Übernahme-Joker und Shift-Verschiebungen. Zusätzlich neutralisiert ein aktives Schild einmalig den **nächsten gegnerischen Spezialeffekt** (Schild-Konter).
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

Die beiden Hilfen während der Runde können jeweils höchstens einmal erscheinen. Ein Spezialfeld kann nur auf einem freien Feld ohne anderen Effekt entstehen.

---

## Modulare Projektstruktur

`index.html` lädt klassische Browser-Skripte, damit das Spiel auch direkt von der Festplatte startet. Zuerst kommen die Konfiguration und die visuellen Effekte. Danach folgen Spielregeln und Controller. Der Testlauf in `run-all-tests.js` prüft die Reihenfolge und lädt die Skripte für jede Testsuite in einer eigenen Umgebung.

### Spielablauf

| Datei | Aufgabe |
| --- | --- |
| `game-config.js` | Spielparameter, Zeitangaben in Millisekunden und Wahrscheinlichkeiten zwischen 0 und 1. `chanceLabel` meldet unbekannte Schlüssel und ungültige Werte. |
| `game-state.js` | Erstellt den Spielzustand mit Brett, Spielern, Punkten und aktiven Effekten. |
| `game-controller.js` | Verbindet die Module, verarbeitet Eingaben und setzt Symbole für Mensch und Computer. |
| `round-controller.js` | Startet, beendet und bereinigt Runden. Über die Runden-ID verwirft der Controller verzögerte Aktionen aus alten Partien. |
| `turn-controller.js` | Bestimmt den Startspieler und wechselt zwischen Mensch und Computer oder zwischen X und O. |
| `score-controller.js` | Wertet Siege und Remis aus. Die Statistik gilt aus Sicht von Spieler 1, die KI lernt aus ihrer eigenen Sicht. |
| `tournament-and-blitz-timer.js` | Verwaltet Serien und die Blitz-Uhr. Beim Tausch pausiert die Uhr während der Animation. Die Zielauswahl nutzt die restliche Zugzeit. |
| `ai-engine.js` | Wählt Computerzüge mit Alpha-Beta-Suche und bewertet gelernte Züge. |
| `board-manager.js` | Platziert Spezialfelder, prüft Gewinnlinien und aktualisiert Tastaturfokus und Zellbeschriftungen. |

### Spezialfelder

| Datei | Aufgabe |
| --- | --- |
| `special-field-dispatcher.js` | Erkennt den Feldtyp und ruft die zuständige Aktion oder den Schild-Konter auf. |
| `special-field-actions.js` | Führt Bombe, Joker, Kreuz, Diagonale, Shift und Spiegel aus. |
| `shield-controller.js` | Aktiviert den Schild und wehrt gegnerische Effekte ab. |
| `swap-controller.js` | Prüft Tauschziele, behandelt Auswahl, Zeitablauf und Abbruch und tauscht die Symbole. |
| `corner-extra-turn.js` | Gewährt höchstens einen Extrazug in Folge. |
| `comeback-system.js` | Erkennt drohende Gewinnlinien und platziert zusätzliche Spezialfelder. |

### Oberfläche und Effekte

| Datei | Aufgabe |
| --- | --- |
| `index.html` und `styles.css` | Enthalten die Oberfläche, Layout und Animationen. |
| `menu-controller.js` | Verarbeitet die Spielauswahl und das Zurücksetzen des KI-Gedächtnisses. |
| `ui-controller.js` | Verwaltet die Spezialfeldoptionen, die Punkteanzeige, den Spielverlauf und die Dialoge für Tutorial und Legende. |
| `tutorial-startup.js` | Öffnet das Tutorial nach dem Laden der Seite. |
| `audio-and-stats.js` | Erzeugt Töne und speichert Audioeinstellungen und Statistik lokal. |
| `particle-effects.js` | Bindet optionale Partikeleffekte über tsParticles ein. |
| `game-effects.js` | Zeigt Siegmarkierungen, Konfetti und Hinweise an. |
| `field-animations.js` | Berechnet die Abpraller und animiert die Felder und die Beispiele in der Legende. |

### Namenskonventionen

Dateinamen verwenden englische Begriffe mit Bindestrichen. Funktionen benennen die Aktion, etwa `scheduleComputerMove` für das Planen des Computerzugs. `winningCellIndices` enthält die Indizes der Gewinnlinie, `boardInputEnabled` steuert die Eingabe auf dem Brett. `remainingTurnMs` gibt die Restzeit in Millisekunden an.
