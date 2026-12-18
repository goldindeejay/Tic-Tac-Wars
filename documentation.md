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
- **index.html**: Hauptseite mit Spielmenü, Spielfeld, Live-Spielverlauf-Log, Legende und Tutorial.
- **styles.css**: Responsive Dark-UI-Styling, Animationen und Hover-Tooltips.
- **game-config.js** enthält die zentralen Spielparameter und wird vor allen anderen lokalen Skripten geladen. Zeiten stehen in Millisekunden, Wahrscheinlichkeiten zwischen 0 und 1.
- **game-logic.js** verwaltet Spielzustand, Eingaben, Rundenstart und Neustart. Normale Züge und Spezialeffekte nutzen dieselbe Prüfung für das Rundenende.
- **turn-controller.js** bestimmt den Startspieler, wechselt die Züge und ruft die passende Zugfunktion für Mensch oder KI auf.
- **score-controller.js** wertet Ergebnisse aus, aktualisiert Punkte und Statistik und übergibt das Ergebnis aus Sicht der KI an das Lernsystem.
- **special-field-dispatcher.js** wählt den Feldeffekt und koordiniert Schild-Konter, Extrazüge und Tauschziele.
- **ai-engine.js**: KI-Modul (Alpha-Beta-Minimax, Heuristik & dauerhaftes ergebnisbasiertes Lerngedächtnis).
- **board-manager.js**: Brett-Initialisierung, Spezialfeld-Verteilung, Grenzprüfungen und Gewinnprüfung.
- **field-animations.js**: Abprallgeometrie, Spielfeld-Animationen und Legenden-Demo; bei reduzierter Bewegung bleiben statische Hinweise.
- **special-field-logic.js**: Aktivierungslogik für Bombe, Schild, Tausch, Joker, Kreuz, Diagonal, Shift und Spiegel.
- **comeback-system.js**: Bedrohungsanalyse und dynamische Spezialfeld-Spawns.
- **menu-controller.js**: Hauptmenü-Steuerung, Validierung und KI-Gedächtnis-Reset.
- **ui-controller.js**: Spielverlauf-Log, Punkteanzeige, Legenden- und Tutorial-Navigation.
- **audio-stats.js**: Synthetische Web-Audio-Sounds, Mute-Button und dauerhafte `localStorage`-Statistik.
- **special-fields.js** & **effects.js**: Partikel-, Explosions-, Konfetti- und Banner-Effekte (`tsParticles`).
- **tournament-timer.js**: Serienmodus und Zugtimer.
- **tutorial.js**: Interaktive Schritt-für-Schritt-Einführung beim Erststart.
